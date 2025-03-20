from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from database import get_db_connection, init_db

app = FastAPI()

# Initialize the database
init_db()

# CORS Middleware to allow requests from the React app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React app running on this port
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Mock API is running"}

@app.get("/teams")
def get_teams():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM teams")
    teams = cursor.fetchall()
    conn.close()
    return [dict(team) for team in teams]

@app.post("/teams")
def add_team(team: dict = Body(...)):  # Using Body to accept JSON
    team_name = team.get("team_name")
    vehicle_class = team.get("vehicle_class")

    if not team_name or not vehicle_class:
        raise HTTPException(status_code=400, detail="Team name and vehicle class are required")

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO teams (team_name, class) VALUES (?, ?)", (team_name, vehicle_class))
    conn.commit()
    conn.close()
    return {"message": "team was added successfully"}

@app.delete("/teams/{team_id}")
def delete_user(team_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM teams WHERE id = ?", (team_id,))
    conn.commit()
    conn.close()
    return {"message": f"team {team_id} deleted"}
