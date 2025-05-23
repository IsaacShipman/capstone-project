from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from app.api.dependancies import get_db
from app.models.device import Device as DeviceModel
from app.schemas.device import Device as DeviceSchema  
from pydantic import BaseModel
import time
from app.utils.config import get_ongoing_event_id
from app.api.routes.team_data import upload_csv_data
import os 
import csv
import json
from app.schemas.score import ScoreCreate
from app.api.routes.scores import create_score

router = APIRouter()

class DeviceRegistrationRequest(BaseModel):
    mac_address: str  

@router.post("/register/{mac_address}")
async def register_device(mac_address: str, db: Session = Depends(get_db)):
    """
    Register a device or update its last_seen timestamp based on the provided MAC address.
    """
    now = time.time()

    # Check if the device already exists
    device = db.query(DeviceModel).filter(DeviceModel.mac_address == mac_address).first()
    if device:
        device.last_seen = now
    else:
        device = DeviceModel(
            mac_address=mac_address,
            name="Unknown",
            status="Active",
            last_seen=now,
            assigned_team=None,
        )
        db.add(device)

    db.commit()
    return {"status": "registered", "mac_address": mac_address}

@router.post("/heartbeat")
async def device_heartbeat(info: dict, db: Session = Depends(get_db)):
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
    filename = os.path.basename(file.filename)
    print(f"Received file: {filename}")
    try:
        race_number, mac_address = filename.split("_")
        mac_address = mac_address.split(".")[0]
        print(f"Parsed mac_address: {mac_address}")
        print(f"Race number:  {race_number}")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file name format. Expected format: <race_number>_<mac_address>.csv")

    device = db.query(DeviceModel).filter(DeviceModel.mac_address == mac_address).first()
    if not device or not device.assigned_team:
        raise HTTPException(status_code=404, detail="Device or assigned team not found.")

    team_id = device.assigned_team
    device_name = device.id or mac_address

    # Read the file contents
    contents = await file.read()
    
    # Get max power from check_data_thresholds
    max_power = await check_data_thresholds(contents, device_name, team_id, int(race_number))
    
    # Process energy consumption and race time
    max_energy, total_time = await process_energy_and_time(contents)
    
    # Reset file position for subsequent reading
    await file.seek(0)

    try:
        event_id = get_ongoing_event_id(db)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Store the score
    score_data = ScoreCreate(
        team_id=int(team_id),
        race_id=race_number,
        max_energy_consumption=max_energy,
        total_time=total_time,
        max_power=max_power 
    )
    
    # Use the API endpoint instead of direct database manipulation
    create_score(score_data)
    
    # Proceed with original upload logic
    return await upload_csv_data(team_id, race_number, file, db)

# Update process_energy_and_time function
async def process_energy_and_time(contents: bytes):
    lines = contents.decode('utf-8').splitlines()
    reader = csv.reader(lines)
    
    # Skip header
    next(reader)
    
    rows = list(reader)
    if not rows:
        raise HTTPException(status_code=400, detail="Empty CSV file")
    
    last_row = rows[-1]
    max_energy = float(last_row[3])  
    
    # Get time in seconds - convert to float first
    start_time = float(rows[0][0])  
    end_time = float(last_row[0])   
    
    # Calculate total time in seconds
    total_time = end_time - start_time
    
    print(f"Calculated max_energy: {max_energy}, total_time: {total_time} seconds")
    
    return max_energy, total_time

async def check_data_thresholds(contents: bytes, device_name: str, team_id: str, race_id: int):
    POWER_MAX = 7.5  # Power threshold in watts
    max_power = 0  # Initialize max power
    
    try:
        lines = contents.decode('utf-8').splitlines()
        reader = csv.reader(lines[1:]) 
        total_rows = list(reader)
        
        if not total_rows:
            return
            
        # Convert milliseconds to seconds
     
        start_time = float(total_rows[0][0])
        end_time = float(total_rows[-1][0])
        total_time = end_time - start_time
        
        # Reset reader for full processing
        csv_reader = csv.reader(lines[1:])
        
        anomalies = []
        power_violations = []
    
        
        for i, row in enumerate(csv_reader, start=2):
            if len(row) >= 4:
                time_sec = float(row[0])
            
                power = float(row[1]) * float(row[2])
                
                # Track maximum power
                max_power = max(max_power, power)
                
                if power > POWER_MAX:
                    position_percent = ((time_sec - start_time) / total_time) * 100
                    
                    power_violations.append({
                        "time_sec": time_sec,
                        "power": power,
                        "position_percent": position_percent
                    })
        
        violation_count = len(power_violations)
        print(f"Found {violation_count} power violations")
        
        # Create a single summary notification if violations were found
        if violation_count > 0:
            anomalies.append({
                "type": "warning",
                "message": f"Team {team_id}: {violation_count} high power violations detected during race"
            })
        
        # Store power violations in database
        await store_power_violations(team_id, race_id, power_violations)
        
        # Send notifications for anomalies
        await send_anomaly_notifications(anomalies)

        return max_power
                
    except Exception as e:
        print(f"Error checking thresholds: {e}")
        await send_anomaly_notifications([{
            "type": "error",
            "message": f"Error processing data from device {device_name}: {str(e)}"
        }])
        return 0 

async def send_anomaly_notifications(anomalies):
    """
    Send notifications to the frontend via WebSocket
    """
    if not anomalies:
        return
    
    print(f"Attempting to send {len(anomalies)} notifications")
    
    from app.main import manager
    
    active_connections = len(manager.active_connections)
    print(f"Active WebSocket connections: {active_connections}")
    
    if active_connections == 0:
        print("Warning: No active WebSocket connections to send notifications to")
    
    for anomaly in anomalies:
        print(f"Sending notification: {anomaly}")
        await manager.send_json(anomaly)
        print("Notification sent")



async def store_power_violations(team_id, race_id, violations):
    """Store power violations in the database"""
    from app.models.power_violation import PowerViolation
    from app.database import SessionLocal
    
    db = SessionLocal()
    try:
        # Delete existing violations for this team/race
        db.query(PowerViolation).filter(
            PowerViolation.team_id == str(team_id),
            PowerViolation.race_id == int(race_id)
        ).delete(synchronize_session=False)
        
        # Create new violation records
        violation_objects = []
        for violation in violations:
            violation_obj = PowerViolation(
                team_id=str(team_id),
                race_id=int(race_id),
                time_sec=violation["time_sec"],
                power=violation["power"],
                position_percent=violation["position_percent"]
            )
            violation_objects.append(violation_obj)
        
        # Bulk save all objects
        if violation_objects:
            db.bulk_save_objects(violation_objects)
            db.commit()
            
        print(f"Stored {len(violation_objects)} power violations for team {team_id}, race {race_id}")
    
    except Exception as e:
        db.rollback()
        print(f"Error storing power violations: {e}")
    finally:
        db.close()


