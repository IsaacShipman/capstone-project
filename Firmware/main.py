import usocket
import time
import os
import network

from machine import ADC, Pin
from mac_address import getMac
from connect import connectToInternet
from resetRequest import request_from_server
from register_macaddress import register_mac_address

HOST             = "192.168.137.1"
PORT             = 8000
REGISTER_PATH    = "/devices/register/"
UPLOAD_PATH      = "/devices/upload"
SSID             = "LAPTOP-R22"
PASSWORD         = "135791113"

VREF             = 3.3  
POWER_THRESHOLD  = 0.1  
INACTIVITY_TIME  = 30  
DURATION         = 2   

SAMPLE_HZ        = 250  
AVG_WINDOW_SEC   = 0.1  
CHUNK_SIZE       = 4096   # byte size sent per POST request 
CHUNK_DELAY      = 0.25   # in seconds


# Networking setup
wlan = network.WLAN(network.STA_IF)
print("IP config:", wlan.ifconfig())
connectToInternet(SSID, PASSWORD)
print("Connected to Wi-Fi.")

# MAC registration
mac = getMac()
register_mac_address(f"http://{HOST}:{PORT}{REGISTER_PATH}", mac)
print("Device registered with MAC address:", mac)

# ADC setup
current_adc = ADC(Pin(26))
voltage_adc = ADC(Pin(27))
print("ADC channels initialized.")

# Derived timing
sample_interval_ms = int(1000 / SAMPLE_HZ)
samples_per_avg    = int(AVG_WINDOW_SEC * SAMPLE_HZ)
if samples_per_avg < 1:
    raise ValueError("Averaging window too short for sampling rate.")

# Race-number persistence
if "race_number.txt" not in os.listdir():
    with open("race_number.txt", "w") as f:
        f.write("1")
with open("race_number.txt","r") as f:
    race_number = int(f.read().strip())
print("Race number loaded:", race_number)

# CSV filename
csv_name = f"{race_number}_{mac}.csv"
with open(csv_name, "w") as f:
    f.write("time,voltage,current,energy\n")
print("CSV initialized:", csv_name)

# State for sampling
start_ms        = time.ticks_ms()
energy          = 0.0
voltage_acc     = 0.0
current_acc     = 0.0
sample_count    = 0
low_power_start = None

print("Starting data collection…")
while (time.ticks_diff(time.ticks_ms(), start_ms) / 1000) < DURATION:
    # 12-bit readings
    v_raw = voltage_adc.read_u16() >> 4
    c_raw = current_adc.read_u16() >> 4
    v = (v_raw / 4095) * VREF
    c = (c_raw / 4095) * VREF

    voltage_acc += v
    current_acc += c
    sample_count += 1

    if sample_count >= samples_per_avg:
        avg_v = voltage_acc / sample_count
        avg_c = current_acc / sample_count
        disp_v = 3.75 * avg_v
        disp_i = avg_c / (22 * 0.049)
        p      = disp_v * disp_i
        energy += p * AVG_WINDOW_SEC

        t_s = time.ticks_diff(time.ticks_ms(), start_ms) / 1000  # now in seconds
        with open(csv_name, "a") as f:
            f.write(f"{t_s:.3f},{disp_v:.3f},{disp_i:.3f},{energy:.3f}\n")

        print(f"T={t_s:.3f}s V={disp_v:.3f}V I={disp_i:.3f}A E={energy:.3f}J")

        # inactivity check
        if p < POWER_THRESHOLD:
            if low_power_start is None:
                low_power_start = time.ticks_ms()
            elif time.ticks_diff(time.ticks_ms(), low_power_start) >= INACTIVITY_TIME * 1000:
                print("Low power detected for", INACTIVITY_TIME, "seconds. Ending data collection early.")
                break
        else:
            low_power_start = None

        # reset accumulators
        voltage_acc = current_acc = 0.0
        sample_count = 0

    time.sleep_ms(sample_interval_ms)

# bump race number for next run
race_number += 1
with open("race_number.txt","w") as f:
    f.write(str(race_number))
print("Race number incremented to:", race_number)

print("Data collection complete. Uploading CSV:", csv_name)

def transmit_file_in_chunks(filename):
    try:
        filesize = os.stat(filename)[6]
        total_chunks = (filesize + CHUNK_SIZE - 1) // CHUNK_SIZE  # ceiling division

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

                # drain response (optional)
                while s.read(512):
                    pass
                s.close()

                chunk_id += 1
                percent = (chunk_id / total_chunks) * 100
                print(f"→ Chunk {chunk_id}/{total_chunks} sent ({len(data)} bytes) [{percent:.1f}%]")
                time.sleep(CHUNK_DELAY)

        print("All chunks sent successfully.")

    except Exception as exc:
        print("Upload error:", exc)


# call the chunked uploader
transmit_file_in_chunks(csv_name)

# final reset/delete if requested by server
if request_from_server(f"http://{HOST}:{PORT}{UPLOAD_PATH}", "reset"):
    print("Reset request received from server. Deleting CSV files…")
    for fn in os.listdir():
        if fn.endswith(".csv"):
            try:
                os.remove(fn)
                print("Deleted", fn)
            except Exception as e:
                print(f"Failed to delete {fn}: {e}")

print("Upload process finished. Program complete.")

