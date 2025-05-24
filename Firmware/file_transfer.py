import urequests
import time
import os

def transferFile(host, port, upload_path, raceNum, macAddress,
                 chunk_size=4096, max_retries=2, timeout_sec=10, inter_chunk_delay=0.25):
    """
    Uploads <raceNum>_<macAddress>.csv to http://host:port/upload_path in binary chunks.
    Returns True if all chunks posted successfully, False otherwise.
    """
    filename = f"{raceNum}_{macAddress}.csv"
    
    # --- 1) Verify file exists & non‐empty ---
    if filename not in os.listdir():
        print(" File not found:", filename)
        return False
    try:
        size = os.stat(filename)[6]
        if size == 0:
            print("Empty file:", filename)
            return False
    except OSError as e:
        print("File access error:", e)
        return False

    total_chunks = (size + chunk_size - 1) // chunk_size
    print(f"Uploading {filename} ({size} bytes) in {total_chunks} chunks…")

    # --- 2) Stream each chunk ---
    try:
        with open(filename, "rb") as f:
            for chunk_id in range(total_chunks):
                chunk = f.read(chunk_size)
                if not chunk:
                    break

                success = False
                for attempt in range(1, max_retries + 2):  # e.g. attempts 1,2,3
                    try:
                        url = f"http://{host}:{port}{upload_path}"
                        
                        # Enhanced headers for chunked upload
                        headers = {
                            "Content-Type": "application/octet-stream",
                            "X-MAC": macAddress,
                            "X-Race-Number": str(raceNum),
                            "X-Chunk-Start": "true" if chunk_id == 0 else "false",
                            "X-Chunk-End": "true" if chunk_id == total_chunks - 1 else "false",
                        }
                        
                        start = time.time()
                        resp = urequests.post(url, data=chunk, headers=headers, timeout=timeout_sec)
                        elapsed = time.time() - start

                        if resp.status_code in (200, 204):
                            print(f" Chunk {chunk_id+1}/{total_chunks} uploaded "
                                  f"(attempt {attempt}) in {elapsed:.2f}s")
                            success = True
                            resp.close()
                            break
                        else:
                            print(f" Chunk {chunk_id+1} attempt {attempt} failed "
                                  f"– status {resp.status_code}")
                            resp.close()
                    except Exception as e:
                        print(f" Chunk {chunk_id+1} attempt {attempt} error:", e)

                    # if not last attempt, wait before retrying
                    if attempt <= max_retries:
                        time.sleep(0.5)

                if not success:
                    print(f" Giving up on chunk {chunk_id+1}/{total_chunks}")
                    return False

                # small pause between chunks
                time.sleep(inter_chunk_delay)

    except Exception as e:
        print("Unexpected error during upload:", e)
        return False

    print("All chunks uploaded successfully.")
    return True

