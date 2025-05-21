import time, random
import requests


URL = "http://localhost:8000/devices/register/{mac_address}"  # Replace with your actual URL

def main():

    for _ in range(10):  # Loop exactly 10 times
        fake_id = f"kart{random.randint(1,30):02d}"
        mac_address = f"00-1A-2B-{random.randint(0, 255):02X}-{random.randint(0, 255):02X}-{random.randint(0, 255):02X}"
        data = {
            "kart_id": fake_id,
            "hostname": f"{fake_id}.local",
            "mac_address": mac_address
        }
        # Format the URL with the MAC address
        formatted_url = URL.format(mac_address=mac_address)
        r = requests.post(formatted_url, json=data)
        print("posted", data, "→", r.status_code)


if __name__ == "__main__":
    main()