import sqlalchemy
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker
import pandas as pd
from tabulate import tabulate
from datetime import datetime
from sqlalchemy import text

# Configure your database connection string
DATABASE_URL = "sqlite:///./evolocity_app.db"  # Change this to match your actual database URL

# Create engine and session
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

# Function to format datetime for better readability
def format_time(dt):
    if dt is None:
        return "N/A"
    if isinstance(dt, str):
        try:
            dt = datetime.fromisoformat(dt.replace('Z', '+00:00'))
        except ValueError:
            return dt
    return dt.strftime("%Y-%m-%d %H:%M")



# Function to display table data
def display_table_data(table_name):
    """Display data from a table in a nicely formatted way"""
    print(f"\n{'=' * 80}")
    print(f"{table_name.upper()} TABLE".center(80))
    print(f"{'=' * 80}")
    
    # Execute SQL query to get all data from the table
    result = db.execute(text(f"SELECT * FROM {table_name}"))
    
    # Get column names
    columns = result.keys()
    
    # Fetch all rows
    rows = result.fetchall()
    
    if not rows:
        print(f"No data found in {table_name} table.")
        return []
    
    # Convert to pandas DataFrame for better display
    df = pd.DataFrame(rows, columns=columns)
    
    # Format datetime columns for better readability
    datetime_cols = [col for col in df.columns if 'time' in col.lower() or 'date' in col.lower() 
                     or 'created_at' in col.lower() or 'updated_at' in col.lower()]
    for col in datetime_cols:
        if col in df.columns:
            df[col] = df[col].apply(format_time)
    
    # Print the table
    print(tabulate(df, headers="keys", tablefmt="pretty", showindex=False))
    print(f"Total records: {len(df)}")
    
    return df

# Function to display event race team summary
def display_event_race_team_summary():
    """Display a summary of events, races, and teams"""
    print("\n\n")
    print(f"{'=' * 80}")
    print("EVENT SUMMARY".center(80))
    print(f"{'=' * 80}")
    
    # Query to count races per event
    races_per_event = db.execute(text("""
        SELECT e.id, e.name, COUNT(r.id) as race_count
        FROM events e
        LEFT JOIN races r ON e.id = r.event_id
        GROUP BY e.id, e.name
        ORDER BY e.id
    """)).fetchall()
    
    # Query to count teams per event (through the event_team table)
    teams_per_event = db.execute(text("""
        SELECT e.id, e.name, COUNT(et.team_id) as team_count
        FROM events e
        LEFT JOIN event_team et ON e.id = et.event_id
        GROUP BY e.id, e.name
        ORDER BY e.id
    """)).fetchall()
    
    # Combine the data
    summary_data = []
    for event in races_per_event:
        event_id, event_name, race_count = event
        team_count = 0
        for team_event in teams_per_event:
            if team_event[0] == event_id:
                team_count = team_event[2]
                break
        summary_data.append({
            "Event ID": event_id,
            "Event Name": event_name,
            "Races": race_count,
            "Teams": team_count
        })
    
    # Convert to DataFrame and display
    summary_df = pd.DataFrame(summary_data)
    if not summary_df.empty:
        print(tabulate(summary_df, headers="keys", tablefmt="pretty", showindex=False))
    else:
        print("No event summary data available.")

# Function to display race type distribution
def display_race_type_distribution():
    """Display distribution of race types"""
    print("\n\n")
    print(f"{'=' * 80}")
    print("RACE TYPE DISTRIBUTION".center(80))
    print(f"{'=' * 80}")
    
    race_types = db.execute(text("""
        SELECT race_type, COUNT(*) as count
        FROM races
        GROUP BY race_type
    """)).fetchall()
    
    if race_types:
        race_type_df = pd.DataFrame(race_types, columns=['Race Type', 'Count'])
        print(tabulate(race_type_df, headers="keys", tablefmt="pretty", showindex=False))
    else:
        print("No race type data available.")

# Function to display vehicle distribution
def display_vehicle_distribution():
    """Display distribution of vehicle types and classes"""
    print("\n\n")
    print(f"{'=' * 80}")
    print("VEHICLE DISTRIBUTION".center(80))
    print(f"{'=' * 80}")
    
    vehicle_data = db.execute(text("""
        SELECT vehicle_type, vehicle_class, COUNT(*) as count
        FROM teams
        GROUP BY vehicle_type, vehicle_class
    """)).fetchall()
    
    if vehicle_data:
        vehicle_df = pd.DataFrame(vehicle_data, columns=['Vehicle Type', 'Vehicle Class', 'Count'])
        print(tabulate(vehicle_df, headers="keys", tablefmt="pretty", showindex=False))
    else:
        print("No vehicle distribution data available.")

# Function to display team participation in races
def display_team_participation():
    """Display which teams are participating in which races"""
    print("\n\n")
    print(f"{'=' * 80}")
    print("TEAM RACE PARTICIPATION".center(80))
    print(f"{'=' * 80}")
    
    try:
        team_races = db.execute(text("""
            SELECT t.name as team_name, r.name as race_name, e.name as event_name
            FROM teams t
            JOIN race_team rt ON t.id = rt.team_id
            JOIN races r ON rt.race_id = r.id
            JOIN events e ON r.event_id = e.id
            ORDER BY e.name, r.name, t.name
        """)).fetchall()
        
        if team_races:
            team_races_df = pd.DataFrame(team_races, columns=['Team', 'Race', 'Event'])
            print(tabulate(team_races_df, headers="keys", tablefmt="pretty", showindex=False))
        else:
            print("No team-race participation data available.")
    except Exception as e:
        print(f"Could not retrieve team participation data: {str(e)}")

def display_team_data():
    """Display team data and print column names."""
    print("\n\n")
    print(f"{'=' * 80}")
    print("TEAM DATA".center(80))
    print(f"{'=' * 80}")
    
    try:
        # Get column names
        result = db.execute(text("SELECT * FROM team_data LIMIT 1"))
        columns = result.keys()
        print(f"Columns in team_data table: {', '.join(columns)}\n")
        
        # Fetch and display team data
        team_data = db.execute(text("""
            SELECT td.team_id, td.race_id, td.time, td.voltage, td.current, td.power
            FROM team_data td
            JOIN teams t ON td.team_id = t.id
            ORDER BY td.time DESC
        """)).fetchall()
        
        if team_data:
            team_data_df = pd.DataFrame(team_data, columns=['Team ID', 'Race ID', 'Time', 'Voltage', 'Current', 'Power'])
            print(tabulate(team_data_df, headers="keys", tablefmt="pretty", showindex=False))
        else:
            print("No team data available.")
    except Exception as e:
        print(f"Could not retrieve team data: {str(e)}")


def main():
    print("\n\n" + "=" * 80)
    print("DATABASE CONTENTS".center(80))
    print("=" * 80)
    
    try:
        # Get all table names
        inspector = inspect(engine)
        table_names = inspector.get_table_names()
        
        print(f"\nFound tables: {', '.join(table_names)}\n")
        
        # Display data from main tables
        print("\nPRIMARY TABLES:")
        display_table_data("teams") if "teams" in table_names else print("Teams table not found")
        display_table_data("events") if "events" in table_names else print("Events table not found")
        display_table_data("races") if "races" in table_names else print("Races table not found")

        # Display team data
        display_team_data() if "team_data" in table_names else print("Team Data table not found")
        
        # Display junction tables
        print("\nRELATIONSHIP TABLES:")
        display_table_data("event_team") if "event_team" in table_names else print("Event-Team table not found")
        display_table_data("race_team") if "race_team" in table_names else print("Race-Team table not found")
        
        # Display summaries
        display_event_race_team_summary()
        display_race_type_distribution()
        display_vehicle_distribution()
        display_team_participation()
            
    except Exception as e:
        print(f"Error: {str(e)}")
    finally:
        db.close()
        print("\n" + "=" * 80)
        print("Database display completed!".center(80))
        print("=" * 80 + "\n")

if __name__ == "__main__":
    main()