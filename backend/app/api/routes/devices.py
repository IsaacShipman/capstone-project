from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from app.api.dependancies import get_db
from app.models.device import Device as DeviceModel
from app.schemas.device import Device as DeviceSchema  # Import the Device schema
from pydantic import BaseModel
import time
from app.utils.config import get_ongoing_event_id
from app.api.routes.team_data import upload_csv_data
import os  # Add this import

router = APIRouter()

class DeviceRegistrationRequest(BaseModel):
    ip: str

@router.post("/register")
async def register_device(info: dict, db: Session = Depends(get_db)):
    ip = info["ip"]
    mac_address = info["mac_address"]  # Get mac_address from request
    hostname = info.get("hostname", "Unknown")  # Optional hostname
    assigned_team = info.get("assigned_team")  # Get assigned_team from request
    now = time.time()

   
    device = db.query(DeviceModel).filter(DeviceModel.ip == ip).first()
    if device:
        device.last_seen = now  # Update last_seen if device exists
        device.mac_address = mac_address  # Update mac_address
        device.assigned_team = assigned_team  # Update assigned_team
    else:
       
        device = DeviceModel(
            ip=ip,
            mac_address=mac_address,
            name=hostname,
            status="Active",
            last_seen=now,
            assigned_team=assigned_team,
        )
        db.add(device)
    db.commit()
    return {"status": "registered"}

@router.post("/heartbeat")
async def device_heartbeat(info: dict, db: Session = Depends(get_db)):
    ip = info["ip"]
    now = time.time()

    # Check if the device already exists
    device = db.query(DeviceModel).filter(DeviceModel.ip == ip).first()
    if device:
        device.last_seen = now  # Update last_seen if device exists
        db.commit()
        return {"status": "heartbeat updated"}
    else:
        # Create a new device entry if not registered
        device = DeviceModel(ip=ip, name="Unknown", status="Active", last_seen=now)
        db.add(device)
        db.commit()
        return {"status": "heartbeat accepted (auto-registered)"}

@router.get("/active", response_model=List[DeviceSchema])
async def get_active_devices(db: Session = Depends(get_db)):
    now = time.time()
    timeout = 120  # 2 minutes
    # Query devices seen within the timeout period
    active_devices = db.query(DeviceModel).filter(DeviceModel.last_seen >= now - timeout).all()
    return [DeviceSchema.from_orm(device) for device in active_devices]

@router.get("/registered", response_model=List[DeviceSchema])
def get_registered_devices(db: Session = Depends(get_db)):
    # Query all registered devices
    registered_devices = db.query(DeviceModel).all()
    return [DeviceSchema.from_orm(device) for device in registered_devices]

class AssignDeviceRequest(BaseModel):
    device_id: int
    assigned_team: str

@router.post("/assign-team")
async def assign_device_to_team(request: AssignDeviceRequest, db: Session = Depends(get_db)):
    """
    Assign a team to a device by device_id.
    """
    device = db.query(DeviceModel).filter(DeviceModel.id == request.device_id).first()

    if not device:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Device with ID {request.device_id} not found."
        )

    # Update the assigned team
    device.assigned_team = request.assigned_team
    print(f"Assigned team {request.assigned_team} to device {request.device_id}")
    db.commit()

    return {"status": "success", "message": f"Device {request.device_id} assigned to team {request.assigned_team}"}

@router.post("/unlink/{device_id}")
async def unlink_device(device_id: int, db: Session = Depends(get_db)):
    """
    Unlink a device by setting its assigned team to null.
    """
    device = db.query(DeviceModel).filter(DeviceModel.id == device_id).first()

    if not device:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Device with ID {device_id} not found."
        )

    # Set the assigned team to null
    device.assigned_team = None
    db.commit()

    return {"status": "success", "message": f"Device {device_id} unlinked successfully."}



@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_device_data(file: UploadFile = File(...), db: Session = Depends(get_db)):

    # Extract only the file name in case a full path is provided
    filename = os.path.basename(file.filename)
    try:
        mac_address, race_number = filename.split("_")
        race_number = int(race_number.split(".")[0])  # Remove file extension
        print(f"Parsed mac_address: {mac_address}")
        print(f"Race number:  {race_number}")

    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file name format. Expected format: <mac_address>_<race_number>.csv")


    device = db.query(DeviceModel).filter(DeviceModel.mac_address == mac_address).first()
    if not device or not device.assigned_team:
        raise HTTPException(status_code=404, detail="Device or assigned team not found.")

    team_id = device.assigned_team

    # Get the ongoing event ID
    try:
        event_id = get_ongoing_event_id(db)
    except ValueError as e:   
        raise HTTPException(status_code=400, detail=str(e))


    return await upload_csv_data(event_id, team_id, race_number, file, db)






