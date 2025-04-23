from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.api.dependancies import get_db
from app.models.device import Device as DeviceModel
from app.schemas.device import Device as DeviceSchema  # Import the Device schema

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import httpx
import asyncio
import socket
import ipaddress
from typing import List, Dict, Optional

import time


router = APIRouter()

class DeviceRegistrationRequest(BaseModel):
    ip: str

@router.post("/register")
async def register_device(info: dict, db: Session = Depends(get_db)):
    ip = info["ip"]
    hostname = info.get("hostname", "Unknown")  # Optional hostname
    now = time.time()

    # Check if the device already exists
    device = db.query(DeviceModel).filter(DeviceModel.ip == ip).first()
    if device:
        device.last_seen = now  # Update last_seen if device exists
    else:
        # Create a new device entry
        device = DeviceModel(ip=ip, name=hostname, status="Active", last_seen=now)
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

@router.get("/")
async def get_active_devices(db: Session = Depends(get_db)):
    now = time.time()
    timeout = 120  # 2 minutes
    # Query devices seen within the timeout period
    active_devices = db.query(DeviceModel).filter(DeviceModel.last_seen >= now - timeout).all()
    return [DeviceSchema.from_orm(device) for device in active_devices]

