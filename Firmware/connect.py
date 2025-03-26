import network

# Connect to Wi-Fi (Replace with your hotspot credentials)
ssid = "hotspot_username"
password = "hotspot_password"

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect(ssid, password)

while not wlan.isconnected():
    pass  

print("Connected to WiFi:", wlan.ifconfig()) 
    