const aiService = require("./aiService");
const layoutGenerator = require("./layoutGenerator");
const componentFusion = require("./componentFusion");
const siteBuilder = require("./siteBuilder");
const logger = require("../core/logger");
const db = require("../database/db");
const AppError = require("../core/AppError");
const metrics = require("../monitoring/metrics");
const storageService = require("./storage/uploadService");

const PIPELINE_STEPS = {
  TOKENS: 'tokens',
  LAYOUT: 'layout',
  COMPONENTS: 'components',
  CONTENT: 'content',
  BUILD: 'build'
};

const STEP_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED'
};

const PIPELINE_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  FAILED: 'FAILED',
  COMPLETED: 'COMPLETED',
  ROLLED_BACK: 'ROLLED_BACK'
};

class AtomicPipeline {
  constructor() {
    this.pipelineContext = {
      generationId: null,
      userId: null,
      steps: [],
      status: PIPELINE_STATUS.PENDING,
      tempData: {}
    };
  }

  async execute(generationId, userId, { prompt, reference }) {
    const startTime = Date.now();
    metrics.pipelineSteps.inc({ step: 'total', status: 'started' });

    try {
      // Initialize pipeline context
      this.pipelineContext.generationId = generationId;
      this.pipelineContext.userId = userId;
      this.pipelineContext.status = PIPELINE_STATUS.PROCESSING;

      // Initialize pipeline record in database
      await this._initializePipelineRecord(generationId, userId);

      // Define all pipeline steps with their execution functions
      const pipelineSteps = [
        {
          name: PIPELINE_STEPS.TOKENS,
          executor: async () => await aiService.generateDesignTokens(prompt, reference),
          status: STEP_STATUS.PENDING
        },
        {
          name: PIPELINE_STEPS.LAYOUT,
          executor: async () => await layoutGenerator.generateLayout(prompt, this._getStepResult(PIPELINE_STEPS.TOKENS)),
          status: STEP_STATUS.PENDING
        },
        {
          name: PIPELINE_STEPS.COMPONENTS,
          executor: async () => await componentFusion.mapComponents(
            this._getStepResult(PIPELINE_STEPS.LAYOUT),
            this._getStepResult(PIPELINE_STEPS.TOKENS)
          ),
          status: STEP_STATUS.PENDING
        },
        {
          name: PIPELINE_STEPS.CONTENT,
          executor: async () => await aiService.generateContent(prompt, this._getStepResult(PIPELINE_STEPS.LAYOUT)),
          status: STEP_STATUS.PENDING
        },
        {
          name: PIPELINE_STEPS.BUILD,
          executor: async () => await siteBuilder.buildSite({
            layout: this._getStepResult(PIPELINE_STEPS.LAYOUT),
            components: this._getStepResult(PIPELINE_STEPS.COMPONENTS),
            content: this._getStepResult(PIPELINE_STEPS.CONTENT),
            designTokens: this._getStepResult(PIPELINE_STEPS.TOKENS)
          }),
          status: STEP_STATUS.PENDING
        }
      ];

      // Execute each step in sequence
      for (const step of pipelineSteps) {
        this.pipelineContext.currentStep = step.name;
        step.status = STEP_STATUS.PROCESSING;

        // Update step status in database
        await this._updateStepStatus(step.name, STEP_STATUS.PROCESSING);

        const stepStart = Date.now();
        try {
          logger.info(`Executing pipeline step: ${step.name}`);

          // Execute the step with centralized error handling
          const result = await this._executeStep(step.executor, step.name);

          // Store the result
          this._storeStepResult(step.name, result);
          step.status = STEP_STATUS.COMPLETED;

          // Record step completion
          await this._updateStepStatus(step.name, STEP_STATUS.COMPLETED);
          this._recordStepMetrics(step.name, STEP_STATUS.COMPLETED, stepStart);

          logger.info(`Step ${step.name} completed successfully`);

        } catch (error) {
          step.status = STEP_STATUS.FAILED;
          step.error = error.message;

          // Update step failure status
          await this._updateStepStatus(step.name, STEP_STATUS.FAILED, error.message);

          // Record failure metrics
          this._recordStepMetrics(step.name, STEP_STATUS.FAILED, stepStart);

          logger.error(`Step ${step.name} failed: ${error.message}`);
          throw error;
        }
      }

      const totalDuration = Date.now() - startTime;
      this.pipelineContext.status = PIPELINE_STATUS.COMPLETED;

      // Record successful completion metrics
      metrics.pipelineSteps.inc({ step: 'total', status: 'completed' });
      metrics.generationDuration.observe({ status: 'completed' }, totalDuration / 1000);
      metrics.siteGenerations.inc({ status: 'completed', user_type: 'standard' });

      logger.info(`Pipeline ${generationId} completed successfully in ${totalDuration}ms`);
      return this._getStepResult(PIPELINE_STEPS.BUILD);

    } catch (error) {
      const totalDuration = Date.now() - startTime;
      this.pipelineContext.status = PIPELINE_STATUS.FAILED;
      this.pipelineContext.error = error;

      // Record failure metrics
      metrics.pipelineSteps.inc({ step: this.pipelineContext.currentStep, status: 'failed' });
      metrics.pipelineSteps.inc({ step: 'total', status: 'failed' });
      metrics.generationDuration.observe({ status: 'failed' }, totalDuration / 1000);
      metrics.errors.inc({ type: 'pipeline', source: this.pipelineContext.currentStep, severity: 'high' });

      logger.error(`Pipeline ${generationId} failed at step ${this.pipelineContext.currentStep}: ${error.message}`);

      // Rollback on failure
      await this._rollback(generationId, error);
      throw error;
    }
  }

  async _executeStep(stepFunction, stepName) {
    try {
      return await stepFunction();
    } catch (error) {
      logger.error(`Step ${stepName} execution failed: ${error.message}`);
      throw new AppError(`Pipeline step ${stepName} failed: ${error.message}`, 500, {
        step: stepName,
        originalError: error.message
      });
    }
  }

  async _rollback(generationId, error) {
    try {
      logger.info(`Starting rollback for pipeline ${generationId}`);

      // Determine which steps need rollback based on current step
      const stepsToRollback = this._getStepsToRollback();

      // Execute rollback for each step in reverse order
      for (const stepName of stepsToRollback) {
        await this._executeStepRollback(stepName, generationId);
      }

      // Clean up temporary data
      await this._cleanupTempData(generationId);

      // Update pipeline status to rolled back
      await this._updatePipelineStatus(generationId, PIPELINE_STATUS.ROLLED_BACK);

      // Record rollback metrics
      metrics.pipelineSteps.inc({ step: 'total', status: 'rolled_back' });
      metrics.errors.inc({ type: 'pipeline_rollback', source: 'atomic_pipeline', severity: 'high' });

      logger.info(`Rollback completed for pipeline ${generationId}`);

    } catch (rollbackError) {
      logger.error(`Rollback failed for pipeline ${generationId}: ${rollbackError.message}`);
      // Continue throwing original error
    }
  }

  _getStepsToRollback() {
    const stepsToRollback = [];

    // Determine which steps need rollback based on current step
    switch (this.pipelineContext.currentStep) {
      case PIPELINE_STEPS.BUILD:
        stepsToRollback.push(PIPELINE_STEPS.BUILD);
      case PIPELINE_STEPS.CONTENT:
        stepsToRollback.push(PIPELINE_STEPS.CONTENT);
      case PIPELINE_STEPS.COMPONENTS:
        stepsToRollback.push(PIPELINE_STEPS.COMPONENTS);
      case PIPELINE_STEPS.LAYOUT:
        stepsToRollback.push(PIPELINE_STEPS.LAYOUT);
      case PIPELINE_STEPS.TOKENS:
        stepsToRollback.push(PIPELINE_STEPS.TOKENS);
        break;
      default:
        // No steps to rollback
        break;
    }

    return stepsToRollback;
  }

  async _executeStepRollback(stepName, generationId) {
    try {
      logger.info(`Rolling back step: ${stepName}`);

      switch (stepName) {
        case PIPELINE_STEPS.BUILD:
          await this._cleanupBuildArtifacts(generationId);
          break;
        case PIPELINE_STEPS.CONTENT:
          await this._cleanupContent(generationId);
          break;
        case PIPELINE_STEPS.COMPONENTS:
          await this._cleanupComponents(generationId);
          break;
        case PIPELINE_STEPS.LAYOUT:
          await this._cleanupLayout(generationId);
          break;
        case PIPELINE_STEPS.TOKENS:
          await this._cleanupTokens(generationId);
          break;
      }

      // Update step status to rolled back
      await this._updateStepStatus(stepName, PIPELINE_STATUS.ROLLED_BACK);

    } catch (error) {
      logger.error(`Rollback failed for step ${stepName}: ${error.message}`);
      throw error;
    }
  }

  async _cleanupBuildArtifacts(generationId) {
    await storageService.cleanupTempStorage(generationId);
    logger.info(`Cleaned up build artifacts for pipeline ${generationId}`);
  }

  async _cleanupContent(generationId) {
    // Clean up any generated content
    logger.info(`Cleaning up content for pipeline ${generationId}`);
  }

  async _cleanupComponents(generationId) {
    // Clean up any generated components
    logger.info(`Cleaning up components for pipeline ${generationId}`);
  }

  async _cleanupLayout(generationId) {
    // Clean up any generated layouts
    logger.info(`Cleaning up layout for pipeline ${generationId}`);
  }

  async _cleanupTokens(generationId) {
    // Clean up any generated design tokens
    logger.info(`Cleaning up design tokens for pipeline ${generationId}`);
  }

  async _cleanupTempData(generationId) {
    // Clean up any temporary data stored in the pipeline context
    this.pipelineContext.tempData = {};
    logger.info(`Cleaned up temporary data for pipeline ${generationId}`);
  }

  async _initializePipelineRecord(generationId, userId) {
    try {
      await db.pool.query(
        `INSERT INTO generation_pipelines
        (id, user_id, status, current_step, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
        ON CONFLICT (id) DO UPDATE
        SET status = EXCLUDED.status,
            user_id = EXCLUDED.user_id,
            current_step = EXCLUDED.current_step,
            updated_at = NOW()`,
        [generationId, userId, PIPELINE_STATUS.PROCESSING, PIPELINE_STEPS.TOKENS]
      );

      // Initialize all steps in the database
      for (const stepName of Object.values(PIPELINE_STEPS)) {
        await db.pool.query(
          `INSERT INTO pipeline_steps
          (pipeline_id, step_name, status, created_at, updated_at)
          VALUES ($1, $2, $3, NOW(), NOW())
          ON CONFLICT (pipeline_id, step_name) DO UPDATE
          SET status = EXCLUDED.status,
              updated_at = NOW()`,
          [generationId, stepName, STEP_STATUS.PENDING]
        );
      }
    } catch (error) {
      logger.error(`Failed to initialize pipeline record for ${generationId}: ${error.message}`);
    }
  }

  async _updateStepStatus(stepName, status, error = null) {
    try {
      const query = error
        ? `UPDATE pipeline_steps
           SET status = $1, error = $2, updated_at = NOW()
           WHERE pipeline_id = $3 AND step_name = $4`
        : `UPDATE pipeline_steps
           SET status = $1, updated_at = NOW()
           WHERE pipeline_id = $2 AND step_name = $3`;

      const params = error
        ? [status, error, this.pipelineContext.generationId, stepName]
        : [status, this.pipelineContext.generationId, stepName];

      await db.pool.query(query, params);
    } catch (error) {
      logger.error(`Failed to update step status for ${stepName}: ${error.message}`);
    }
  }

  _recordStepMetrics(stepName, status, startTime) {
    const duration = Date.now() - startTime;
    metrics.pipelineSteps.inc({ step: stepName, status });
    metrics.pipelineStepDuration.observe({ step: stepName, status }, duration / 1000);
  }

  async _updatePipelineStatus(generationId, status) {
    try {
      const updateFields = { status, updated_at: 'NOW()' };

      if (status === PIPELINE_STATUS.COMPLETED) {
        updateFields.completed_at = 'NOW()';
      } else if (status === PIPELINE_STATUS.FAILED) {
        updateFields.failed_at = 'NOW()';
      } else if (status === PIPELINE_STATUS.ROLLED_BACK) {
        updateFields.rolled_back_at = 'NOW()';
      }

      const query = `
        UPDATE generation_pipelines
        SET status = $1,
            updated_at = NOW(),
            ${status === PIPELINE_STATUS.COMPLETED ? 'completed_at = NOW(),' : ''}
            ${status === PIPELINE_STATUS.FAILED ? 'failed_at = NOW(),' : ''}
            ${status === PIPELINE_STATUS.ROLLED_BACK ? 'rolled_back_at = NOW(),' : ''}
            current_step = NULL
        WHERE id = $2
      `;

      await db.pool.query(query, [status, generationId]);
    } catch (error) {
      logger.error(`Failed to update pipeline status for ${generationId}: ${error.message}`);
    }
  }

  _storeStepResult(stepName, result) {
    this.pipelineContext.steps.push({
      name: stepName,
      status: STEP_STATUS.COMPLETED,
      result: result,
      error: null
    });
  }

  _getStepResult(stepName) {
    const step = this.pipelineContext.steps.find(s => s.name === stepName);
    return step ? step.result : null;
  }

  getPipelineStatus(generationId) {
    return this.pipelineContext.status;
  }

  getCurrentStep() {
    return this.pipelineContext.currentStep;
  }

  getStepResult(stepName) {
    return this._getStepResult(stepName);
  }

  getPipelineContext() {
    return {
      generationId: this.pipelineContext.generationId,
      userId: this.pipelineContext.userId,
      status: this.pipelineContext.status,
      steps: this.pipelineContext.steps,
      tempData: this.pipelineContext.tempData
    };
  }
}

const pipeline = new AtomicPipeline();

async function generateWebsite({ prompt, reference }, generationId, userId) {
  return pipeline.execute(generationId, userId, { prompt, reference });
}

module.exports = {
  generateWebsite,
  AtomicPipeline,
  PIPELINE_STEPS,
  STEP_STATUS,
  PIPELINE_STATUS
};
