import usocket
import time
import os
import network
from machine import ADC, Pin
from mac_address import getMac
from connect import connectToInternet
from resetRequest import request_from_server

# Configuration Constants
HOST = "192.168.137.25"
PORT = 8000
REGISTER_PATH = "/devices/register/"
UPLOAD_PATH = "/devices/upload"
SSID = "R"
PASSWORD = "12345678910"

VREF = 3.3
POWER_THRESHOLD = 0.73
INACTIVITY_TIME = 120
DURATION = 94

SAMPLE_HZ = 250
SAMPLE_PERIOD_MS = int(1000 / SAMPLE_HZ)
SAMPLES_PER_AVG = 25
V_GAIN = 3.75
I_GAIN = 22*0.049
CHUNK_SIZE = 2048
CHUNK_DELAY = 0.25

# Connect to Wi-Fi
wlan = network.WLAN(network.STA_IF)
wlan.active(True)
nets = wlan.scan()
for net in nets:
    print("Found network:", net[0].decode())
connectToInternet(SSID, PASSWORD)
print("Connected to Wi-Fi.")

# Get MAC address
mac = getMac()


# Initialize ADC channels
current_adc = ADC(Pin(26))
voltage_adc = ADC(Pin(27))
print("ADC channels initialized.")

# Manage race number
if "race_number.txt" not in os.listdir():
    with open("race_number.txt", "w") as f:
        f.write("1")
with open("race_number.txt", "r") as f:
    race_number = int(f.read().strip())
print("Race number loaded:", race_number)

# Create CSV file
csv_name = f"{race_number}_{mac}.csv"
with open(csv_name, "w") as f:
    f.write("time,voltage,current,energy\n")
print("CSV initialized:", csv_name)

# Sampling Loop
start_ms = time.ticks_ms()
last_sample_ms = start_ms
energy = 0.0
low_power_start = None
v_sum = 0.0
c_sum = 0.0
sample_count = 0
duration_per_avg = (SAMPLES_PER_AVG * SAMPLE_PERIOD_MS) / 1000.0  # in seconds

print("Starting data collection…")

while time.ticks_diff(time.ticks_ms(), start_ms) / 1000 < DURATION:
    now = time.ticks_ms()
    elapsed = time.ticks_diff(now, last_sample_ms)

    if elapsed >= SAMPLE_PERIOD_MS:
        last_sample_ms = now
        v_raw = voltage_adc.read_u16() >> 4
        c_raw = current_adc.read_u16() >> 4

        v = (v_raw / 4095) * VREF
        c = (c_raw / 4095) * VREF

        v_sum += v
        c_sum += c
        sample_count += 1

        if sample_count == SAMPLES_PER_AVG:
            avg_v = v_sum / SAMPLES_PER_AVG
            avg_c = c_sum / SAMPLES_PER_AVG

            disp_v = V_GAIN * avg_v
            disp_i = avg_c / I_GAIN

            p = disp_v * disp_i
            energy += p * duration_per_avg
            t_s = time.ticks_diff(now, start_ms) / 1000.0
            with open(csv_name, "a") as f:
                f.write(f"{t_s:.6f},{disp_v:.6f},{disp_i:.6f},{energy:.6f}\n")


            print(f"T={t_s:.3f}s V={disp_v:.3f}V I={disp_i:.3f}A E={energy:.3f}J")

            if p < POWER_THRESHOLD:
                if low_power_start is None:
                    low_power_start = now
                elif time.ticks_diff(now, low_power_start) >= INACTIVITY_TIME * 1000:
                    print(
                        "Low power detected for",
                        INACTIVITY_TIME,
                        "seconds. Ending data collection early.",
                    )
                    break
            else:
                low_power_start = None

            # Reset for next window
            v_sum = 0.0
            c_sum = 0.0
            sample_count = 0

print("Data collection complete. Uploading CSV:", csv_name)

# Upload Function
def transmit_file_in_chunks(filename):
    try:
        filesize = os.stat(filename)[6]
        total_chunks = (filesize + CHUNK_SIZE - 1) // CHUNK_SIZE

        with open(filename, "rb") as f:
            chunk_id = 0
            while True:
                data = f.read(CHUNK_SIZE)
                if not data:
                    break

                addr = usocket.getaddrinfo(HOST, PORT)[0][-1]
                s = usocket.socket()
                s.connect(addr)

                headers = (
                    f"POST {UPLOAD_PATH} HTTP/1.1\r\n"
                    f"Host: {HOST}\r\n"
                    "Content-Type: application/octet-stream\r\n"
                    f"Content-Length: {len(data)}\r\n"
                    f"X-MAC: {mac}\r\n"
                    f"X-Race-Number: {race_number}\r\n"
                    f"X-Chunk-Start: {'true' if chunk_id == 0 else 'false'}\r\n"
                    f"X-Chunk-End: {'true' if chunk_id == total_chunks - 1 else 'false'}\r\n"
                    "Connection: close\r\n\r\n"
                )
                s.write(headers.encode() + data)
                while s.read(512):
                    pass
                s.close()

                chunk_id += 1
                percent = (chunk_id / total_chunks) * 100
                print(
                    f"→ Chunk {chunk_id}/{total_chunks} sent ({len(data)} bytes) [{percent:.1f}%]"
                )
                time.sleep(CHUNK_DELAY)

        print("All chunks sent successfully.")

    except Exception as exc:
        print("Upload error:", exc)


# Upload CSV
transmit_file_in_chunks(csv_name)

# Check for reset request
if request_from_server(f"http://{HOST}:{PORT}{UPLOAD_PATH}", "reset"):
    print("Reset request received from server. Deleting CSV files…")
    for fn in os.listdir():
        if fn.endswith(".csv"):
            try:
                os.remove(fn)
                print("Deleted", fn)
            except Exception as e:
                print(f"Failed to delete {fn}: {e}")

# Increment race number
race_number += 1
with open("race_number.txt", "w") as f:
    f.write(str(race_number))
print("Race number incremented to:", race_number)

print("Upload process finished. Program complete.")

