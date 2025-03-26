import network
import urequests
import time

# Connect to Wi-Fi (Replace with your hotspot credentials)
wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("<hotspot_username>", "<hotspot_password>")

# Wait for the connection
while not wlan.isconnected():
    time.sleep(1)
print("Connected to Wi-Fi!")

# Read the CSV file
with open("data.csv", "r") as file:
    csv_data = file.read()

# Send the CSV data to Flask server via POST request
# Run "ipconfig" to get your laptop's IPv4 address
# In this case 8080 is the port number
url = "http://<LAPTOP_IP>:8080/upload"  # Replace <LAPTOP_IP> with your laptop's IP address

response = urequests.post(url, data=csv_data.encode())  
print("Response from server:", response.text)
response.close()
