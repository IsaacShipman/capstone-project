# Capstone Project 2025 - Team 27

## Prerequisites
- Poetry (Python package manager)
- npm (Node.js package manager)

## Setting up the Backend

### Install dependencies
```bash
cd backend
pip install poetry  # If you don't have it installed yet
poetry install
```

### Start the FastAPI server
```bash
poetry run uvicorn app.main:app --reload
```

Run this from backend folder

Backend runs on: http://127.0.0.1:8000


### Setup and Run the Frontend
```bash
cd frontend
npm install  
npm start    
```

Frontend runs on: http://localhost:3000


### Dependancies
Add any other libraries you need using npm install for frontend or poetry add for backend





























# Firmware Setup Guide

1. **Set up Mobile Hotspot on Laptop**  
   Ensure the laptop has an active internet connection. One way to do this is by connecting the laptop to a mobile hotspot from your phone (either using Wi-Fi sharing or mobile data).

2. **Run `ip.py` to Get RPi IP Address**  
   Execute the `ip.py` script to retrieve the Raspberry Pi's IP address.

3. **Run `connect.py` (Update Hotspot Credentials)**  
   Run the `connect.py` script and update the hotspot credentials as needed.

4. **Install Flask on Local Device (Laptop)**  
   On your laptop, install Flask by running:
   ```bash
   pip install flask

5. **Run `receive_files.py` on Your Local Device**  
   Make sure the port number in `receive_files.py` is the same as the one in `file_transfer.py`.

6. **Get IPv4 Address of Local Device**  
   Open the command prompt and run the following command to find the IPv4 address of the local device running the Flask server:
   ```bash
   ipconfig
   
7. **Run `file_transfer.py`**  
   Run the `file_transfer.py` script, and make sure to update the hotspot credentials and the local device IP address in the script.

8. **Ensure Correct URL Format**  
   The URL for uploading files should be in this format:
   ```text
   http://<LAPTOP_IP>:8080/upload

9. **Watch Files Appear on Your Local Device**  
   After running the process, the files will magically appear on your local device.

### Important Note:
- If your `.csv` file has a different name, make sure to update the file path in `file_transfer.py` on this line:
  ```python
  with open("data.csv", "r") as file:










