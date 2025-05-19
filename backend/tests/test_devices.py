# Test cases for the upload endpoint
import pytest
from fastapi.testclient import TestClient
from ..app.main import app

client = TestClient(app)

def test_upload_success(mocker):
    # Mock the database and dependencies
    mock_db = mocker.patch("app.api.routes.devices.get_db")
    mock_upload_csv_data = mocker.patch("app.api.routes.devices.upload_csv_data", return_value={"status": "success"})

    # Mock file upload
    file_content = b"test data"
    file_name = "00:1B:44:11:3A:B7_123.csv"
    files = {"file": (file_name, file_content)}

    # Send POST request to the /upload endpoint
    response = client.post("/upload", files=files)

    assert response.status_code == 201
    assert response.json() == {"status": "success"}

def test_upload_invalid_filename():
    # Mock file upload with an invalid filename
    file_content = b"test data"
    file_name = "invalid_filename.txt"
    files = {"file": (file_name, file_content)}

    # Send POST request to the /upload endpoint
    response = client.post("/upload", files=files)

    assert response.status_code == 400
    assert response.json() == {"detail": "Invalid file name format. Expected format: <mac_address>_<race_number>.csv"}

def test_upload_device_not_found(mocker):
    # Mock the database query to return None
    mocker.patch("app.api.routes.devices.get_db")
    mocker.patch("app.api.routes.devices.DeviceModel", return_value=None)

    # Mock file upload
    file_content = b"test data"
    file_name = "00:1B:44:11:3A:B7_123.csv"
    files = {"file": (file_name, file_content)}

    # Send POST request to the /upload endpoint
    response = client.post("/upload", files=files)

    assert response.status_code == 404
    assert response.json() == {"detail": "Device or assigned team not found."}
