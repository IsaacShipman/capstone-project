import network
import time

def connectToInternet(ssid, password):
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    wlan.connect(ssid, password)

    # Wait for connection
    while not wlan.isconnected():
        time.sleep(1)
        print("Connecting...")

    print("Connected to Wi-Fi!")
    print("IP Address:", wlan.ifconfig()[0])

