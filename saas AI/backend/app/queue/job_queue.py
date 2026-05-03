import json
from app.queue.redis_queue import redis_client

QUEUE_NAME = "generation_jobs"


def enqueue_job(job_id: str):

    payload = {
        "job_id": job_id
    }

    redis_client.rpush(
        QUEUE_NAME,
        json.dumps(payload)
    )


def dequeue_job():

    result = redis_client.blpop(QUEUE_NAME)

    if not result:
        return None

    _, data = result

    return json.loads(data)