import socket
import time
import os

def test_file_transfer(host, port, upload_path, race_num, mac_address,
                      chunk_size=4096, inter_chunk_delay=0.25):
    """
    Test function that simulates the exact socket connection method used in firmware
    """
    # Create a test CSV file if it doesn't exist
    filename = f"{race_num}_{mac_address}.csv"
    record_count = 0
    
    if not os.path.exists(filename):
        print(f"Creating test file: {filename}")
        with open(filename, "w") as f:
            # Create a header row
            f.write("time,voltage,current,energy\n")
            record_count += 1
            # Add some sample data rows
            for i in range(36000):
                t = i / 10.0
                v = 3.3 + (i % 5) * 0.1
                c = 0.5 + (i % 3) * 0.05
                e = v * c * t
                f.write(f"{t:.3f},{v:.3f},{c:.3f},{e:.3f}\n")
                record_count += 1
    else:
        # Count records if file exists
        with open(filename, 'r') as f:
            record_count = sum(1 for _ in f)
    
    # Get the file size
    size = os.path.getsize(filename)
    size_mb = size / (1024 * 1024)
    total_chunks = (size + chunk_size - 1) // chunk_size
    
    print(f"File: {filename}")
    print(f"Size: {size} bytes ({size_mb:.2f} MB)")
    print(f"Records: {record_count}")
    print(f"Uploading in {total_chunks} chunks...")
    
    # Start timing the entire transfer
    transfer_start = time.time()
    
    # Stream each chunk exactly like firmware does
    try:
        with open(filename, "rb") as f:
            chunk_id = 0
            while True:
                data = f.read(chunk_size)
                if not data:
                    break

                start = time.time()
                
                # Create socket connection for each chunk
                s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                s.connect((host, port))
                
                # Construct HTTP headers exactly like firmware
                headers = (
                    f"POST {upload_path} HTTP/1.1\r\n"
                    f"Host: {host}\r\n"
                    "Content-Type: application/octet-stream\r\n"
                    f"Content-Length: {len(data)}\r\n"
                    f"X-MAC: {mac_address}\r\n"
                    f"X-Race-Number: {race_num}\r\n"
                    f"X-Chunk-Start: {'true' if chunk_id == 0 else 'false'}\r\n"
                    f"X-Chunk-End: {'true' if chunk_id == total_chunks - 1 else 'false'}\r\n"
                    "Connection: close\r\n\r\n"
                )
                
                # Send request and data
                s.sendall(headers.encode() + data)
                
                # Read response
                response = b""
                while True:
                    chunk = s.recv(512)
                    if not chunk:
                        break
                    response += chunk
                
                s.close()
                
                elapsed = time.time() - start
                percent = ((chunk_id + 1) / total_chunks) * 100
                
                # Parse HTTP response code
                try:
                    status_line = response.split(b'\r\n')[0].decode()
                    status_code = int(status_line.split()[1])
                    print(f"Chunk {chunk_id+1}/{total_chunks}: Status {status_code} in {elapsed:.2f}s [{percent:.1f}%]")
                    
                    if status_code not in (200, 204):
                        print(f"Error response: {response.decode()}")
                        return False
                except Exception as e:
                    print(f"Error parsing response: {e}")
                    return False
                
                chunk_id += 1
                
                # Pause between chunks
                time.sleep(inter_chunk_delay)
        
        # Calculate and display total transfer statistics
        transfer_end = time.time()
        total_time = transfer_end - transfer_start
        transfer_rate_kb = size / total_time / 1024  # KB/s
        transfer_rate_mb = transfer_rate_kb / 1024  # MB/s
        
        print("\nTransfer Summary:")
        print(f"Records transferred: {record_count-1}")  # Subtract header
        print(f"File size: {size_mb:.2f} MB")
        print(f"Total transfer time: {total_time:.2f} seconds")
        print(f"Average transfer rate: {transfer_rate_kb:.2f} KB/s ({transfer_rate_mb:.3f} MB/s)")
        
        return True
    except Exception as e:
        print(f"Error during upload: {e}")
        return False

if __name__ == "__main__":
    # Configuration - update these values to match your server
    HOST = "localhost"  # or "192.168.137.1" if testing against a remote server
    PORT = 8000
    UPLOAD_PATH = "/devices/upload"
    RACE_NUM = 1
    MAC_ADDRESS = "00-1A-2B-3C-4D-5E"
    
    # Run the test with the exact same parameters as firmware
    success = test_file_transfer(
        host=HOST,
        port=PORT,
        upload_path=UPLOAD_PATH, 
        race_num=RACE_NUM,
        mac_address=MAC_ADDRESS,
        chunk_size=4096,   
        inter_chunk_delay=0.1
    )
    
    print(f"Test completed with {'success' if success else 'failure'}")