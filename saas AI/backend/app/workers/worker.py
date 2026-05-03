import asyncio
import os
import aiohttp
import tempfile
import shutil
from pathlib import Path

from sqlalchemy.orm import Session
from app.queue.job_queue import dequeue_job
from app.db.session import SessionLocal
from app.db.job_model import Job
from app.services.storage_service import storage_service

# Имитация workflow ComfyUI (для продакшн подключите реальный)
async def run_comfy_workflow(input_face, input_video, generation_params, output_path):
    # Здесь вызывается ComfyUI / Stable Diffusion
    # Для теста просто копируем видео
    shutil.copy(input_video, output_path)
    await asyncio.sleep(2)  # имитация времени генерации
    return output_path


async def process_job(job_payload):
    job_id = job_payload["job_id"]
    db: Session = SessionLocal()

    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        db.close()
        return

    try:
        job.status = "processing"
        db.commit()

        # временные файлы
        temp_dir = Path(tempfile.mkdtemp())
        face_file = temp_dir / "face"
        video_file = temp_dir / "video"
        output_file = temp_dir / "result.mp4"

        # скачиваем файлы
        async with aiohttp.ClientSession() as session:
            async with session.get(job.face_image_url) as r:
                r.raise_for_status()
                with open(face_file, "wb") as f:
                    f.write(await r.read())

            async with session.get(job.source_video_url) as r:
                r.raise_for_status()
                with open(video_file, "wb") as f:
                    f.write(await r.read())

        # Получаем параметры генерации
        generation_params = job.generations[0]  # 1:1 связь

        # запускаем workflow
        await run_comfy_workflow(face_file, video_file, generation_params, output_file)

        # загрузка результата
        r2_key = f"results/{job.user_id}/{job.id}.mp4"
        storage_service.client.upload_file(
            str(output_file),
            storage_service.client.meta.endpoint_url,
            f"{storage_service.client.meta.bucket_name}/{r2_key}"
        )

        job.result_video_url = f"{storage_service.client.meta.endpoint_url}/{r2_key}"
        job.status = "completed"
        db.commit()

    except Exception as e:
        job.status = "failed"
        db.commit()
        print("Job failed:", e)

    finally:
        db.close()
        shutil.rmtree(temp_dir)


async def worker_loop():
    while True:
        job_payload = dequeue_job()
        if job_payload:
            await process_job(job_payload)
        else:
            await asyncio.sleep(1)


def start_worker():
    asyncio.run(worker_loop())


if __name__ == "__main__":
    start_worker()