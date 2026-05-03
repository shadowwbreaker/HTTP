import requests

NSFW_API_URL = "https://api.hive.ai/api/v3/image/nsfw"  # пример Hive API
NSFW_API_KEY = "CHANGE_ME"

def check_image_safety(image_url: str) -> bool:
    resp = requests.post(NSFW_API_URL, json={"url": image_url}, headers={"Authorization": f"Bearer {NSFW_API_KEY}"})
    data = resp.json()
    # пример: если NSFW score > 0.5 — блокируем
    return data.get("result", {}).get("nsfw_score", 0) < 0.5