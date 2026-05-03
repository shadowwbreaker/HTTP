const { AtomicPipeline, PIPELINE_STEPS, STEP_STATUS, PIPELINE_STATUS } = require("./generationPipeline");
const siteBuilder = require("./siteBuilder");
const storageService = require("./storage/uploadService");
const generationBilling = require("./billing/generationBillingService");
const logger = require("../core/logger");
const metrics = require("../monitoring/metrics");
const AppError = require("../core/AppError");
const db = require("../database/db");

class PipelineOrchestrator {
  constructor() {
    this.pipeline = new AtomicPipeline();
    this.pipelineContext = {
      generationId: null,
      userId: null,
      tempStoragePath: null,
      finalStoragePath: null,
      createdFiles: [],
      stepsState: {}
    };
  }

  async executeFullPipeline(generationId, userId, { prompt, reference, idempotencyKey, isRetry = false, attemptNumber = 1 }) {
    try {
      // Initialize pipeline context
      this.pipelineContext.generationId = generationId;
      this.pipelineContext.userId = userId;
      this.pipelineContext.idempotencyKey = idempotencyKey;
      this.pipelineContext.isRetry = isRetry;
      this.pipelineContext.attemptNumber = attemptNumber;
      this.pipelineContext.tempStoragePath = storageService.getTempGenerationPath(generationId);

      logger.info(`Starting full pipeline execution for generation ${generationId} (attempt ${attemptNumber})`);

      // Check if this is a retry - load existing pipeline state
      if (isRetry) {
        await this._loadExistingPipelineState();
      }

      // Step 1: Execute the atomic pipeline (without storage finalization)
      const site = await this.pipeline.execute(generationId, userId, { prompt, reference });

      // Step 2: Build and store site in temp location
      await this._buildAndStoreSite(site);

      // Step 3: Finalize storage (atomic operation)
      await this._finalizeStorage();

      // Step 4: Complete billing (only if everything succeeded AND this is not a retry)
      if (!isRetry) {
        await this._completeBilling();
      } else {
        logger.info(`Skipping billing for retry attempt ${attemptNumber} of generation ${generationId}`);
      }

      logger.info(`Full pipeline completed successfully for generation ${generationId}`);
      return {
        success: true,
        generationId,
        site,
        storagePath: this.pipelineContext.finalStoragePath
      };

    } catch (error) {
      logger.error(`Full pipeline failed for generation ${generationId} (attempt ${attemptNumber}): ${error.message}`);

      // Rollback everything
      await this._fullRollback(error);

      throw error;
    }
  }

  async _buildAndStoreSite(site) {
    try {
      logger.info(`Building and storing site for generation ${this.pipelineContext.generationId}`);

      // Build site and store in temp location
      const result = await siteBuilder.buildAndStoreSite(
        this.pipelineContext.generationId,
        site
      );

      this.pipelineContext.createdFiles = ['index.html', 'styles.css', 'script.js'];
      if (site.tokens?.assets) {
        this.pipelineContext.createdFiles.push(...site.tokens.assets.map(a => a.fileName));
      }

      logger.info(`Site built and stored in temp location: ${result.storagePath}`);
      return result;

    } catch (error) {
      logger.error(`Failed to build and store site: ${error.message}`);
      throw new AppError(`Site building and storage failed: ${error.message}`, 500);
    }
  }

  async _finalizeStorage() {
    try {
      logger.info(`Finalizing storage for generation ${this.pipelineContext.generationId}`);

      // Finalize storage (move from temp to final location)
      const finalPath = await siteBuilder.finalizeSiteStorage(this.pipelineContext.generationId);

      // Validate the final files
      await storageService.validateGenerationFiles(this.pipelineContext.generationId);

      this.pipelineContext.finalStoragePath = finalPath;
      logger.info(`Storage finalized: ${finalPath}`);

      // Update pipeline status to completed
      await this.pipeline._updatePipelineStatus(
        this.pipelineContext.generationId,
        PIPELINE_STATUS.COMPLETED
      );

    } catch (error) {
      logger.error(`Storage finalization failed: ${error.message}`);
      throw new AppError(`Storage finalization failed: ${error.message}`, 500);
    }
  }

  async _completeBilling() {
    try {
      logger.info(`Completing billing for generation ${this.pipelineContext.generationId}`);

      // Only charge if pipeline completed successfully
      // Pass idempotency key from pipeline context if available
      const idempotencyKey = this.pipelineContext.idempotencyKey;
      await generationBilling.completeGeneration(this.pipelineContext.generationId, idempotencyKey);

      metrics.billingOperations.inc({ operation: 'charge', status: 'success' });
      logger.info(`Billing completed successfully`);

    } catch (error) {
      logger.error(`Billing completion failed: ${error.message}`);
      metrics.billingOperations.inc({ operation: 'charge', status: 'failed' });
      if (error.message.includes("Idempotency key conflict")) {
        throw new AppError(`Idempotency key conflict: ${error.message}`, 409);
      }
      throw new AppError(`Billing completion failed: ${error.message}`, 500);
    }
  }

  async _fullRollback(error) {
    try {
      logger.info(`Starting full rollback for generation ${this.pipelineContext.generationId}`);

      // Step 1: Clean up storage
      await siteBuilder.cleanupSiteStorage(this.pipelineContext.generationId);

      // Step 2: Rollback billing if it was partially completed
      try {
        await generationBilling.failGeneration(this.pipelineContext.generationId);
        logger.info(`Billing rolled back successfully`);
      } catch (billingError) {
        logger.error(`Billing rollback failed: ${billingError.message}`);
      }

      // Step 3: Update pipeline status
      await this.pipeline._updatePipelineStatus(
        this.pipelineContext.generationId,
        PIPELINE_STATUS.ROLLED_BACK
      );

      // Record rollback metrics
      metrics.pipelineSteps.inc({ step: 'total', status: 'rolled_back' });
      metrics.errors.inc({ type: 'pipeline_rollback', source: 'orchestrator', severity: 'high' });

      logger.info(`Full rollback completed for generation ${this.pipelineContext.generationId}`);

    } catch (rollbackError) {
      logger.error(`Full rollback failed: ${rollbackError.message}`);
      // Continue throwing original error
    }
  }

  async getPipelineStatus(generationId) {
    try {
      const result = await db.pool.query(
        `SELECT status, current_step, created_at, updated_at
        FROM generation_pipelines
        WHERE id = $1`,
        [generationId]
      );

      if (result.rowCount === 0) {
        return { status: 'not_found' };
      }

      return result.rows[0];
    } catch (error) {
      logger.error(`Failed to get pipeline status: ${error.message}`);
      throw new AppError(`Failed to retrieve pipeline status`, 500);
    }
  }

  async getPipelineContext(generationId) {
    try {
      // Get the full pipeline context from the atomic pipeline
      const pipelineContext = this.pipeline.getPipelineContext();

      // Enhance with storage information
      const tempPath = storageService.getTempGenerationPath(generationId);
      const finalPath = storageService.getFinalGenerationPath(generationId);

      const tempExists = fs.existsSync(tempPath);
      const finalExists = fs.existsSync(finalPath);

      return {
        ...pipelineContext,
        tempStorageExists: tempExists,
        finalStorageExists: finalExists,
        tempPath: tempExists ? tempPath : null,
        finalPath: finalExists ? finalPath : null
      };

    } catch (error) {
      logger.error(`Failed to get pipeline context: ${error.message}`);
      throw new AppError(`Failed to retrieve pipeline context`, 500);
    }
  }

  async getStorageInfo(generationId) {
    try {
      const tempPath = storageService.getTempGenerationPath(generationId);
      const finalPath = storageService.getFinalGenerationPath(generationId);

      const tempExists = fs.existsSync(tempPath);
      const finalExists = fs.existsSync(finalPath);

      return {
        generationId,
        tempStorageExists: tempExists,
        finalStorageExists: finalExists,
        tempPath: tempExists ? tempPath : null,
        finalPath: finalExists ? finalPath : null
      };

    } catch (error) {
      logger.error(`Failed to get storage info: ${error.message}`);
      throw new AppError(`Failed to retrieve storage info`, 500);
    }
  }
}

const orchestrator = new PipelineOrchestrator();

async function executeFullPipeline(generationId, userId, { prompt, reference }) {
  return orchestrator.executeFullPipeline(generationId, userId, { prompt, reference });
}

module.exports = {
  executeFullPipeline,
  PipelineOrchestrator,
  PIPELINE_STEPS,
  STEP_STATUS,
  PIPELINE_STATUS
};
