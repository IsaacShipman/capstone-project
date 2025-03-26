import network

ssid = "LAPTOP-R22"
password = "135791113"

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect(ssid, password)

while not wlan.isconnected():
    pass  

print("Connected to WiFi:", wlan.ifconfig()) 
    