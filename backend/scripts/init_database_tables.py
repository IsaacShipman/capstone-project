# New script to initialize all tables
# Does not include flags for customization

import requests
import random
from datetime import datetime, timedelta
import csv
import io

BASE_URL = "http://localhost:8000"  

# Event Types
NUM_EVENTS = 2
BASE_EVENT_NAME = "Event "
LOCATIONS = [
    "Australia",
    "USA",
    "Germany",
    "France",
    "Italy"
]

# Team types
NUM_TEAMS = 2
BASE_TEAM_NAME = "Team "
VEHICLE_TYPES = ["bike", "kart"]
VEHICLE_CLASSES = ["open", "standard"]

# Race types
NUM_RACES_PER_EVENT = 3
BASE_RACE_NAME = "Race "
RACE_TYPES = ["drag", "agility", "endurance"]

# Team Data Types
NUM_TEAM_DATA_POINTS = 150
DEFAULT_START_TIME = datetime.now().replace(hour=10, minute=0, second=0, microsecond=0)
DEFAULT_TIME_INTERVAL = 1  # in minutes

def generate_events():
    events = []
    for i in range(NUM_EVENTS):
        event_date = datetime.now() + timedelta(days=random.randint(30, 365))
        event = {
            "name": f"{BASE_EVENT_NAME}{i + 1}",
            "date": event_date.isoformat(),
            "location": random.choice(LOCATIONS),
            "description": f"A competition for sustainable vehicles."
        }
        events.append(event)

    for event in events:
        response = requests.post(f"{BASE_URL}/events/", json=event)
        if response.status_code == 201:
            print(f"Event created: {response.json()}")
        else:
            print(f"Failed to create event: {response.status_code}, {response.text}")

def generate_teams():
    teams = []
    for i in range(NUM_TEAMS):
        team = {
            "name": f"{BASE_TEAM_NAME}{i + 1}",
            "vehicle_type": random.choice(VEHICLE_TYPES),
            "vehicle_class": random.choice(VEHICLE_CLASSES),
            "event_id": (i % NUM_EVENTS) + 1,  # Assign event ID in a round-robin fashion
        }
        teams.append(team)

    for team in teams:
        response = requests.post(f"{BASE_URL}/teams/", json=team)
        if response.status_code == 201:
            print(f"Team created: {response.json()}")
        else:
            print(f"Failed to create team: {response.status_code}, {response.text}")

def generate_races():
    races = []
    for event_id in range(1, NUM_EVENTS + 1):
        for i in range(NUM_RACES_PER_EVENT):
            race = {
                "name": f"{BASE_RACE_NAME}{i + 1} (Event {event_id})",
                "race_type": RACE_TYPES[i],
                "start_time": (datetime.now() + timedelta(days=random.randint(1, 30), hours=random.randint(8, 18))).isoformat(),
                "end_time": (datetime.now() + timedelta(days=random.randint(1, 30), hours=random.randint(18, 24))).isoformat(),
                "event_id": event_id,
            }
            races.append(race)

    for race in races:
        response = requests.post(f"{BASE_URL}/races/", json=race)
        if response.status_code == 201:
            print(f"Race created: {response.json()}")
        else:
            print(f"Failed to create race: {response.status_code}, {response.text}")
        

def generate_team_data():
    data = []
    team_id = 1
    race_id = 2

    for i in range(NUM_TEAM_DATA_POINTS):
        data_point = {
            "time": (DEFAULT_START_TIME + timedelta(minutes=i * DEFAULT_TIME_INTERVAL)).isoformat(),
            "voltage": random.uniform(10.0, 14.0),
            "current": random.uniform(0.0, 100.0),
            "power": random.uniform(0.0, 1000.0),
        }
        data.append(data_point)
    
    output = io.StringIO()
    fieldnames = ["time", "voltage", "current", "power"]
    
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(data)

    csv_data = output.getvalue()

    csv_file = io.StringIO(csv_data)

    files = {
        'file': ('team_data.csv', csv_file, 'text/csv')
    }
    
    response = requests.post(
        f"{BASE_URL}/team-data/csv/{team_id}/{race_id}",
        files=files
    )
    if response.status_code == 201:
        print(f"Team data uploaded for team ID {team_id}, race ID {race_id}: {response.json()}")
    else:
        print(f"Failed to upload team data for team ID {team_id}, race ID {race_id}: {response.status_code}, {response.text}")



if __name__ == "__main__":
    print("Initializing database tables...\n")
    generate_events()
    print("\n" + "="*50 + "\n")
    generate_races()
    print("\n" + "="*50 + "\n")
    generate_teams()
    print("\n" + "="*50 + "\n")
    generate_team_data()
    print("\n" + "="*50 + "\n")