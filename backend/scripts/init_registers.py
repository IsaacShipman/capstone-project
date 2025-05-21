import time, random
import requests


URL = "http://localhost:8000/devices/register/{mac_address}"  

def main():

    for _ in range(1):  #
        fake_id = f"kart{random.randint(1,30):02d}"
        mac_address = "00-1A-2B-3C-4D-5E"
        data = {
            "kart_id": fake_id,
            "mac_address": "00-1A-2B-4D-8F-C2"
        }
        # Format the URL with the MAC address
        formatted_url = URL.format(mac_address=mac_address)
        r = requests.post(formatted_url, json=data)
        print("posted", data, "→", r.status_code)


if __name__ == "__main__":
    main()