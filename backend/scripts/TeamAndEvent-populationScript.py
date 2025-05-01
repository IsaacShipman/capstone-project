import requests
import json
from datetime import datetime, timedelta
import random


BASE_URL = "http://localhost:8000"  

VEHICLE_TYPES = ["bike", "kart"]
VEHICLE_CLASSES = ["open", "standard"]
RACE_TYPES = ["drag", "agility", "endurance"]


team_names = [
    "Team 1",
    "Team 2",
    "Team 3",
    "Team 4"
]

team_data = [
    {
        "name": name,
        "vehicle_type": random.choice(VEHICLE_TYPES),
        "vehicle_class": random.choice(VEHICLE_CLASSES)
    }
    for name in team_names
]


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
    "drag": ["Quarter Mile Sprint"],
    "agility": ["Technical Circuit"],
    "endurance": ["Marathon Race"]
}

def create_teams():
    """Create teams using the API"""
    created_teams = []
    
    for team in team_data:
        try:
            response = requests.post(f"{BASE_URL}/teams/", json=team)
            response.raise_for_status()
            created_team = response.json()
            created_teams.append(created_team)
            print(f"Created team: {created_team['name']} (ID: {created_team['id']}) - {created_team['vehicle_type']} {created_team['vehicle_class']}")
        except requests.exceptions.RequestException as e:
            print(f"Failed to create team {team['name']}: {str(e)}")
    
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
    """Create races for each event"""
    created_races = []
    
    for event in events:
        # Create 2-4 races for each event
        num_races = random.randint(2, 4)
        event_date = datetime.fromisoformat(event['date'])
        
        for i in range(num_races):
            race_type = random.choice(RACE_TYPES)
            race_name = f"{random.choice(race_names[race_type])} - {event['name']}"
            
            # Set start and end times relative to the event date
            start_time = event_date + timedelta(hours=i*3)  # Races start every 3 hours
            end_time = start_time + timedelta(hours=1 if race_type == "drag" else 
                                             2 if race_type == "agility" else 5)
            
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

def register_teams_to_events(teams, events):

    for event in events:
        # Register 2-4 random teams to each event (adjusted for smaller team count)
        num_teams = random.randint(2, min(4, len(teams)))
        selected_teams = random.sample(teams, num_teams)
        
        for team in selected_teams:
            try:
                response = requests.post(f"{BASE_URL}/events/{event['id']}/register-team/{team['id']}")
                response.raise_for_status()
                print(f"Registered team {team['name']} to event {event['name']}")
            except requests.exceptions.RequestException as e:
                print(f"Failed to register team {team['name']} to event {event['name']}: {str(e)}")

def register_teams_to_races(teams, races, events):
 
    # Create a mapping of event_id to teams registered for that event
    event_teams = {}
    
    # First, get all teams registered for each event
    for event in events:
        try:
            response = requests.get(f"{BASE_URL}/events/{event['id']}")
            response.raise_for_status()
            event_data = response.json()
            if 'teams' in event_data:
                event_teams[event['id']] = event_data['teams']
            else:
                # If API doesn't return teams, get it from our local registration
                event_teams[event['id']] = []
        except requests.exceptions.RequestException as e:
            print(f"Failed to get teams for event {event['name']}: {str(e)}")
            event_teams[event['id']] = []
    
    # Now register teams to races
    for race in races:
        event_id = race['event_id']
        # Get teams registered for this race's event
        available_teams = event_teams.get(event_id, [])
        
        if not available_teams:
            # If we couldn't get the teams from the API, use all teams
            available_teams = teams
        
        # Register 1-3 teams to each race
        num_teams = random.randint(1, min(3, len(available_teams)))
        selected_teams = random.sample(available_teams, num_teams)
        
        for team in selected_teams:
            try:
                response = requests.post(f"{BASE_URL}/races/{race['id']}/register-team/{team['id']}")
                response.raise_for_status()
                print(f"Registered team {team['name']} to race {race['name']}")
            except requests.exceptions.RequestException as e:
                print(f"Failed to register team {team['name']} to race {race['name']}: {str(e)}")

def main():
    print("Starting database population script...")
    
    print("\nCreating teams...")
    teams = create_teams()
    
    print("\nCreating events...")
    events = create_events()
    
    print("\nRegistering teams to events...")
    register_teams_to_events(teams, events)
    
    print("\nCreating races for events...")
    races = create_races(events)
    
    print("\nRegistering teams to races...")
    register_teams_to_races(teams, races, events)
    
    print("\nDatabase population completed!")

if __name__ == "__main__":
    main()