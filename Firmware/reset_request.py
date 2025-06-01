import network
import time
import urequests

def request_from_server(url, endpoint):
    
    try:
        response = urequests.get(f"{url}/{endpoint}")
        if response.status_code == 200:
            return response.text.strip().lower() == "true"
        
    except Exception as e:
        print("Request failed:", e)
