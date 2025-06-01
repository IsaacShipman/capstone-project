import network
import ubinascii


def getMac():
    # Initialize Wi-Fi in STA (station/client) mode
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)  # Activate the interface (but no connection needed)

    # Get the MAC address (returns bytes)
    mac = wlan.config('mac')

    # Format as a readable string (e.g., "A4:B1:C2:D3:E4:F5")
    mac_address = '-'.join(['%02X' % b for b in mac])

    print("MAC Address:", mac_address)

    return mac_address
