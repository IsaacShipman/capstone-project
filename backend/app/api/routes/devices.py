from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.api.dependancies import get_db
from app.models.device import Device as DeviceModel

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import httpx
import asyncio
import socket
import ipaddress
from typing import List, Dict, Optional

# Store discovered devices
discovered_devices = {}

router = APIRouter()


# Scan the network for Picos
@app.get("/scan", response_model=List[Device])
async def scan_network(db: Session = Depends(get_db)):
    discovered_devices.clear()
    # Get local IP to determine network range
    hostname = socket.gethostname()
    local_ip = socket.gethostbyname(hostname)
    network = ipaddress.IPv4Network(f"{local_ip}/24", strict=False)
    
    async def check_device(ip):
        try:
            async with httpx.AsyncClient(timeout=1.0) as client:
                response = await client.get(f"http://{ip}/info")
                if response.status_code == 200:
                    device_info = response.json()
                    device = Device(
                        ip=str(ip),
                        name=device_info.get("name", f"Unknown-{ip}"),
                        type=device_info.get("type", "Unknown"),
                        status="online"
                    )
                    discovered_devices[str(ip)] = device

                    # Add or update device in the database
                    db_device = db.query(DeviceModel).filter(DeviceModel.ip == str(ip)).first()
                    if db_device:
                        db_device.name = device.name
                        db_device.type = device.type
                        db_device.status = device.status
                    else:
                        db_device = DeviceModel(
                            ip=device.ip,
                            name=device.name,
                            type=device.type,
                            status=device.status
                        )
                        db.add(db_device)
                    db.commit()
        except:
            pass
    
    # Scan all IPs in parallel
    tasks = [check_device(ip) for ip in network.hosts()]
    await asyncio.gather(*tasks)
    
    return list(discovered_devices.values())

# Get list of discovered devices
@app.get("/devices", response_model=List[Device])
async def get_devices():
    return list(discovered_devices.values())

# Send command to specific device
@app.post("/devices/{device_ip}/command")
async def send_command(device_ip: str, command: Command):
    if device_ip not in discovered_devices:
        raise HTTPException(status_code=404, detail="Device not found")
    
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.post(
                f"http://{device_ip}/command",
                json={"command": command.command, "params": command.params}
            )
            return response.json()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to communicate with device: {str(e)}")