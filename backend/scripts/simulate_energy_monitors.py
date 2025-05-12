import httpx
import asyncio
import random
import time

BASE_URL = "http://localhost:8000/devices" 

async def get_registered_devices():
   
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{BASE_URL}/registered")
        response.raise_for_status()
        return response.json()

async def send_heartbeat(ip):
 
    async with httpx.AsyncClient() as client:
        payload = {"ip": ip}
        response = await client.post(f"{BASE_URL}/heartbeat", json=payload)
        response.raise_for_status()
        print(f"Heartbeat sent for device {ip}: {response.json()}")

async def simulate_heartbeats():

    while True:
        try:
            devices = await get_registered_devices()
            if not devices:
                print("No registered devices found.")
                await asyncio.sleep(120)  # Wait 2 minutes before retrying
                continue

            # Pick 5 random devices
            selected_devices = random.sample(devices, min(5, len(devices)))
            print(f"Selected devices for heartbeat: {[device['ip'] for device in selected_devices]}")

            # Send heartbeats for the selected devices
            tasks = [send_heartbeat(device["ip"]) for device in selected_devices]
            await asyncio.gather(*tasks)

        except Exception as e:
            print(f"Error during simulation: {e}")

        # Wait 2 minutes before the next round
        await asyncio.sleep(120)

if __name__ == "__main__":
    asyncio.run(simulate_heartbeats())