from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Request
from fastapi.responses import JSONResponse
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
import tempfile
from pathlib import Path
import shutil
from fastapi import UploadFile
from tempfile import SpooledTemporaryFile
import io
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)
logger = logging.getLogger("device_api")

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



# Dictionary to track partial uploads
chunk_storage = {}

@router.post("/upload")
async def upload_device_data(request: Request, db: Session = Depends(get_db)):
    """
    Handle chunked uploads from devices sending binary data
    """
    # Get request details for logging
    client_host = request.client.host if request.client else "unknown"
    
    # Log request receipt
    logger.info(f"[UPLOAD] Received upload request from {client_host}")
    
    # Verify content type
    content_type = request.headers.get("Content-Type", "")
    if "application/octet-stream" not in content_type:
        logger.warning(f"[UPLOAD] Invalid content type: {content_type}")
        raise HTTPException(status_code=400, detail="Expected application/octet-stream")
    
    # Get MAC address from header
    mac_address = request.headers.get("X-MAC")
    if not mac_address:
        logger.warning("[UPLOAD] Missing MAC address in headers")
        raise HTTPException(status_code=400, detail="Missing X-MAC header")
    
    logger.info(f"[UPLOAD] Processing request from device MAC: {mac_address}")
    
    # Look up device
    device = db.query(DeviceModel).filter(DeviceModel.mac_address == mac_address).first()
    if not device or not device.assigned_team:
        logger.warning(f"[UPLOAD] Device not found or not assigned to a team: {mac_address}")
        raise HTTPException(status_code=404, detail="Device or assigned team not found")
    
    team_id = device.assigned_team
    logger.info(f"[UPLOAD] Device {mac_address} is assigned to team {team_id}")
    
    # Read the binary chunk
    chunk_data = await request.body()
    chunk_size = len(chunk_data) if chunk_data else 0
    if not chunk_data:
        logger.warning("[UPLOAD] Empty chunk received")
        raise HTTPException(status_code=400, detail="Empty chunk")
    
    # Determine the filename - use race number from query param or header
    race_number = request.query_params.get("race")
    if not race_number:
        race_number = request.headers.get("X-Race-Number")
        
    if not race_number:
        logger.warning("[UPLOAD] Missing race number in request")
        raise HTTPException(status_code=400, detail="Missing race number")
        
    filename = f"{race_number}_{mac_address}.csv"
    
    # Set up temp directory for storing chunks
    temp_dir = Path(tempfile.gettempdir()) / "device_uploads"
    os.makedirs(temp_dir, exist_ok=True)
    file_path = temp_dir / filename
    
    # Check if this is the first/final chunk
    is_first_chunk = request.headers.get("X-Chunk-Start") == "true"
    is_final_chunk = request.headers.get("X-Chunk-End") == "true"
    
    # Write chunk to temp file
    mode = "wb" if is_first_chunk else "ab"
    with open(file_path, mode) as f:
        f.write(chunk_data)
    
    if is_first_chunk:
        logger.info(f"[UPLOAD] Started new file: {filename} (chunk size: {chunk_size} bytes)")
    else:
        logger.info(f"[UPLOAD] Appended chunk to {filename} (chunk size: {chunk_size} bytes)")
        
    if is_final_chunk:
        total_size = os.path.getsize(file_path)
        logger.info(f"[UPLOAD] Final chunk received for {filename}. Total file size: {total_size} bytes")
        
        try:
            logger.info(f"[UPLOAD] Processing complete file: {filename}")
            
            # Read the complete file
            with open(file_path, "rb") as f:
                contents = f.read()
            
            # Extract race information
            try:
                race_number = int(race_number)
                logger.info(f"[UPLOAD] Processing race number: {race_number}")
            except ValueError:
                logger.error(f"[UPLOAD] Invalid race number format: {race_number}")
                raise HTTPException(status_code=400, detail="Invalid race number")
            
            device_name = device.id or mac_address
            
            # Process the file data
            logger.info(f"[UPLOAD] Checking data thresholds for device {device_name}")
            max_power = await check_data_thresholds(contents, device_name, team_id, race_number)
            logger.info(f"[UPLOAD] Maximum power detected: {max_power} watts")
            
            logger.info(f"[UPLOAD] Calculating energy consumption and race time")
            max_energy, total_time = await process_energy_and_time(contents)
            logger.info(f"[UPLOAD] Energy: {max_energy:.2f}J, Race time: {total_time:.2f} seconds")
            
            # Get event ID
            try:
                event_id = get_ongoing_event_id(db)
                logger.info(f"[UPLOAD] Associated with event ID: {event_id}")
            except ValueError as e:
                logger.error(f"[UPLOAD] Event ID error: {str(e)}")
                raise HTTPException(status_code=400, detail=str(e))
            
            # Store score
            logger.info(f"[UPLOAD] Creating score record for team {team_id}, race {race_number}")
            score_data = ScoreCreate(
                team_id=int(team_id),
                race_id=race_number,
                max_energy_consumption=max_energy,
                total_time=total_time,
                max_power=max_power
            )
            create_score(score_data)
            logger.info(f"[UPLOAD] Score saved successfully")
            
            # Prepare file for upload_csv_data
            logger.info(f"[UPLOAD] Preparing file for CSV processing")
            spool = SpooledTemporaryFile()
            spool.write(contents)
            spool.seek(0)
            
            file = UploadFile(file=spool, filename=filename)
            
            # Call the upload_csv_data function
            logger.info(f"[UPLOAD] Forwarding to CSV processing for team {team_id}, race {race_number}")
            result = await upload_csv_data(team_id, race_number, file, db)
            
            # Clean up
            os.unlink(file_path)
            logger.info(f"[UPLOAD] Temporary file {filename} removed")
            logger.info(f"[UPLOAD] Processing complete for {filename}")
            return result
            
        except Exception as e:
            logger.error(f"[UPLOAD] ERROR processing file {filename}: {str(e)}", exc_info=True)
            # Clean up on error
            if os.path.exists(file_path):
                os.unlink(file_path)
                logger.info(f"[UPLOAD] Temporary file {filename} removed after error")
            raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")
    
    # If not final chunk
    return JSONResponse(content={"message": "Chunk received"}, status_code=200)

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
    
    
    from app.main import manager
    
    active_connections = len(manager.active_connections)
 
    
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


