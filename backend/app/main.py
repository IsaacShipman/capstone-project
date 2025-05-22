from fastapi import FastAPI, HTTPException, Body, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import List

# app/main.py
from fastapi import FastAPI
from app.api.routes import events, races, teams, devices
from app.api.routes import team_data as team_data_router
from app.models import event, race, team, team_data, device, power_violation
from app.models import score
from app.api.routes import scores
from app.api.routes import power_violations
from app.database import engine



# Create database tables from models 
event.Base.metadata.create_all(bind=engine)
race.Base.metadata.create_all(bind=engine)
team.Base.metadata.create_all(bind=engine)
team_data.Base.metadata.create_all(bind=engine)
score.Base.metadata.create_all(bind=engine)
power_violation.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Evolocity API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React app running on this port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Set the routes for the API, these are the endpoints that will be available ie /events/{id}
app.include_router(events.router, prefix="/events", tags=["events"])
app.include_router(races.router, prefix="/races", tags=["races"])
app.include_router(teams.router, prefix="/teams", tags=["teams"])
app.include_router(team_data_router.router, prefix="/team-data", tags=["team-data"])
app.include_router(devices.router, prefix="/devices", tags=["devices"])
app.include_router(scores.router, prefix="/scores", tags=["scores"])
app.include_router(power_violations.router, prefix="/power-violations", tags=["power-violations"])

# Store connected clients
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_json(self, data: dict):
        for connection in self.active_connections:
            await connection.send_json(data)

manager = ConnectionManager()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    # Handle CORS for WebSockets
    origin = websocket.headers.get('origin', '')
    print(f"Connection attempt from origin: {origin}")

    allowed_origins = {"http://localhost:3000"}
    if origin not in allowed_origins:
        print(f"Rejecting connection from unauthorized origin: {origin}")
        await websocket.close(code=1008, reason="Not authorized")
        return
    
    await manager.connect(websocket)
    print(f"WebSocket connected. Active connections: {len(manager.active_connections)}")
    
    try:
        while True:
            # Keep the connection alive
            data = await websocket.receive_text()
            print(f"Received message: {data}")
    except WebSocketDisconnect:
        print("WebSocket disconnected")
        manager.disconnect(websocket)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Racing API"}