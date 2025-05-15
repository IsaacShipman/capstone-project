import time, random
import requests


URL = "http://localhost:8000/devices/register"

def main():

    for _ in range(10):  # Loop exactly 10 times
        fake_id = f"kart{random.randint(1,30):02d}"
        data = {
            "kart_id": fake_id,
            "hostname": f"{fake_id}.local",
            "ip": f"192.168.50.{random.randint(2,254)}",
            "mac_address": f"00:1A:2B:{random.randint(0, 255):02X}:{random.randint(0, 255):02X}:{random.randint(0, 255):02X}"  # Add mac_address
        }
        r = requests.post(URL, json=data)
        print("posted", data, "→", r.status_code)


if __name__ == "__main__":
    main()