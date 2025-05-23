import requests


API_URL = "http://localhost:8000/devices/upload" 

FILE_PATH = "/Users/isaacshipman/Desktop/Uni Year 4/770/capstoneProjectCode/backend/scripts/1_00-1A-2B-3C-4D-5E.csv"  


def upload_file(file_path):
    with open(file_path, 'rb') as file:
        files = {'file': (file_path, file)}
        response = requests.post(API_URL, files=files)
        
        if response.status_code == 201:
            print("File uploaded successfully:", response.json())
        else:
            print("Failed to upload file:", response.status_code, response.text)

if __name__ == "__main__":
    upload_file(FILE_PATH)