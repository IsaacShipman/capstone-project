import time, random
import requests

URL = "http://localhost:8000/devices/register"

while True:
    for _ in range(random.randint(1, 5)):
        fake_id = f"kart{random.randint(1,30):02d}"
        data = {
            "kart_id": fake_id,
            "hostname": f"{fake_id}.local",
            "ip": f"192.168.50.{random.randint(2,254)}"
        }
        r = requests.post(URL, json=data)
        print("posted", data, "→", r.status_code)
    time.sleep(30)
