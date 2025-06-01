import urequests
import time
import network


def get_mac_address():
    # Initialize Wi-Fi in STA (station/client) mode
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)  # Activate the interface (but no connection needed)
    # Get the MAC address (returns bytes)
    mac = wlan.config('mac')
    # Format as a readable string (e.g., "A4:B1:C2:D3:E4:F5")
    mac_address = '-'.join(['%02X' % b for b in mac])

    print("MAC Address:", mac_address)

    return mac_address

def register_mac_address(reg_url, mac_address, max_retries=3, timeout_sec=5):
    """
    Register a MAC address with the server.
    
    Args:
        reg_url (str): Base registration URL (e.g., "http://server/devices/register/")
        mac_address (str): Device MAC address to register
        max_retries (int): Number of retry attempts (default: 3)
        timeout_sec (int): Request timeout in seconds (default: 5)
        
    Returns:
        bool: True if registration succeeded, False otherwise
    """
    full_url = reg_url + mac_address
    print(f"Attempting to register MAC: {mac_address}")
    print(f"Endpoint: {full_url}")

    for attempt in range(max_retries):
        response = None
        try:
            print(f"Attempt {attempt + 1}/{max_retries}")
            response = urequests.post(
                full_url,
                headers={'Content-Type': 'application/json'},
                timeout=timeout_sec
            )
            
            print(f"HTTP Status: {response.status_code}")
            print(f"Response: {response.text}")
            
            if response.status_code in (200, 201):
                print("Registration successful!")
                return True
            else:
                print(f"Registration failed with status {response.status_code}")
                
        except Exception as e:
            print(f"Error during registration: {str(e)}")
            
        finally:
            if response:
                response.close()
                
        if attempt < max_retries - 1:
            print(f"Retrying in {timeout_sec} seconds...")
            time.sleep(timeout_sec)
    
    print(f"Failed to register after {max_retries} attempts")
    return False


def main():
    reg_url = "http://192.168.137.25:8000/devices/register/"  # Replace with actual server URL
    mac = get_mac_address()
    success = register_mac_address(reg_url, mac)
    if success:
        print("Device registered successfully.")
    else:
        print("Device registration failed.")


# Run the main function
if __name__ == "__main__":
    main()





