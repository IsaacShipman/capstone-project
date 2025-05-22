import requests
import json
from datetime import datetime, timedelta
import random


BASE_URL = "http://localhost:8000"  

VEHICLE_TYPES = ["bike", "kart"]
VEHICLE_CLASSES = ["open", "standard"]
RACE_TYPES = ["drag", "agility", "endurance"]

# Modified team names to have 4 teams per event (assuming 4 events)
team_names = [
    "Team A1", "Team A2", "Team A3", "Team A4",  # Event 1 teams
    "Team B1", "Team B2", "Team B3", "Team B4",  # Event 2 teams
    "Team C1", "Team C2", "Team C3", "Team C4",  # Event 3 teams
    "Team D1", "Team D2", "Team D3", "Team D4",  # Event 4 teams
]

# We'll assign teams to events in the create_teams function

event_names = [
    "Event 1",
    "Event 2",
    "Event 3",
    "Event 4"
]

locations = [
    "Australia",
    "USA",
    "Germany",
    "France",
    "Italy"
]

event_data = []
today = datetime.now()

for i in range(len(event_names)):
    event_date = today + timedelta(days=random.randint(30, 365))
    
    event_data.append({
        "name": event_names[i],
        "date": event_date.isoformat(),  # Format for the datetime field
        "location": locations[i % len(locations)],
        "description": f"A competition for sustainable vehicles."
    })

# Race name suggestions for different race types
race_names = {
    "drag": ["Quarter Mile Sprint", "Speed Run", "Acceleration Test"],
    "agility": ["Technical Circuit", "Slalom Course", "Precision Track"],
    "endurance": ["Marathon Race", "Long Distance Run", "Efficiency Challenge"]
}

def create_teams(events):
    """Create teams using the API - 4 teams per event"""
    created_teams = []
    
    # For each event, create exactly 4 teams
    for event_index, event in enumerate(events):
        for team_index in range(4):
            # Calculate the absolute index in the team_names list
            name_index = event_index * 4 + team_index
            
            # Create team data with random vehicle attributes
            team = {
                "name": team_names[name_index],
                "vehicle_type": random.choice(VEHICLE_TYPES),
                "vehicle_class": random.choice(VEHICLE_CLASSES),
                "event_id": event["id"]
            }
            
            try:
                response = requests.post(f"{BASE_URL}/teams/", json=team)
                response.raise_for_status()
                created_team = response.json()
                created_teams.append(created_team)
                print(f"Created team: {created_team['name']} (ID: {created_team['id']}) - Event: {event['name']} (ID: {event['id']})")
            except requests.exceptions.RequestException as e:
                print(f"Failed to create team {team['name']} for event {event['name']}: {str(e)}")
    
    return created_teams

def create_events():
    """Create events using the API"""
    created_events = []
    
    for event in event_data:
        try:
            response = requests.post(f"{BASE_URL}/events/", json=event)
            response.raise_for_status()
            created_event = response.json()
            created_events.append(created_event)
            print(f"Created event: {created_event['name']} (ID: {created_event['id']})")
        except requests.exceptions.RequestException as e:
            print(f"Failed to create event {event['name']}: {str(e)}")
    
    return created_events

def create_races(events):
    """Create exactly 3 races (one of each type) for each event"""
    created_races = []
    
    for event in events:
        event_date = datetime.fromisoformat(event['date'])
        
        # Create one race of each type
        for i, race_type in enumerate(RACE_TYPES):
            # Select a name for this race type
            race_name = f"{random.choice(race_names[race_type])}"
            
            # Set start and end times relative to the event date
            start_time = event_date + timedelta(hours=i*3)  # Races start every 3 hours
            
            # Set race duration based on type
            duration = 1 if race_type == "drag" else 2 if race_type == "agility" else 5
            end_time = start_time + timedelta(hours=duration)
            
            race_data = {
                "name": race_name,
                "race_type": race_type,
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "event_id": event['id']
            }
            
            try:
                response = requests.post(f"{BASE_URL}/races/", json=race_data)
                response.raise_for_status()
                created_race = response.json()
                created_races.append(created_race)
                print(f"Created race: {created_race['name']} (ID: {created_race['id']}) - Type: {created_race['race_type']} for Event: {event['name']}")
            except requests.exceptions.RequestException as e:
                print(f"Failed to create race {race_name} for event {event['name']}: {str(e)}")
    
    return created_races

def register_teams_to_races(teams, races, events):
    """Register teams to races within their assigned event"""
    for race in races:
        # Find the event this race belongs to
        race_event_id = race['event_id']
        
        # Find all teams assigned to this event
        event_teams = [team for team in teams if team['event_id'] == race_event_id]
        
        # Register each team to this race
        for team in event_teams:
            try:
                response = requests.post(f"{BASE_URL}/races/{race['id']}/register-team/{team['id']}")
                response.raise_for_status()
                print(f"Registered team {team['name']} to race {race['name']}")
            except requests.exceptions.RequestException as e:
                print(f"Failed to register team {team['name']} to race {race['name']}: {str(e)}")

def main():
    print("Starting database population script...")
    
    print("\nCreating events...")
    events = create_events()

    print("\nCreating teams (4 per event)...")
    teams = create_teams(events)
    
    print("\nCreating races for events (3 per event, one of each type)...")
    races = create_races(events)
    
    print("\nRegistering teams to races...")
    register_teams_to_races(teams, races, events)
    
    print("\nDatabase population completed!")

if __name__ == "__main__":
    main()