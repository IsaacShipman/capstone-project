#!/usr/bin/env python3
import requests
import csv
import random
import datetime
import io
import argparse
from typing import List, Dict, Union, Optional

# Configuration variables - Change these as needed
BASE_URL = "http://localhost:8000"  # Update with your actual API base URL
API_ENDPOINT = "/team-data/csv"

# CHANGE THESE TO WHATEVER TEAM YOU WANT
DEFAULT_EVENT_ID = 1
DEFAULT_TEAM_ID = 1
DEFAULT_RACE_ID = 2

# Data generation parameters
DEFAULT_START_TIME = datetime.datetime.now().replace(hour=10, minute=0, second=0, microsecond=0)
DEFAULT_NUM_POINTS = 150
DEFAULT_TIME_INTERVAL = 1  


def generate_random_data(
    start_time: datetime.datetime,
    num_points: int,
    time_interval: int,
    voltage_range: tuple = (4.8, 5.2),
    current_range: tuple = (1.1, 1.5),
    variation_pct: float = 0.05
) -> List[Dict[str, Union[str, float]]]:
    """
    Generate random team data that looks realistic by having small variations between points.
    """
    data = []
    
    # Start with values in the middle of the ranges
    current_voltage = sum(voltage_range) / 2
    current_current = sum(current_range) / 2
    
    for i in range(num_points):
        # Calculate time
        point_time = start_time + datetime.timedelta(minutes=i * time_interval)
        
        # Add small random variations to the values
        voltage_variation = (voltage_range[1] - voltage_range[0]) * variation_pct
        current_variation = (current_range[1] - current_range[0]) * variation_pct
        
        # Update values with small random changes, but keep within ranges
        current_voltage += random.uniform(-voltage_variation, voltage_variation)
        current_voltage = max(voltage_range[0], min(voltage_range[1], current_voltage))
        
        current_current += random.uniform(-current_variation, current_variation)
        current_current = max(current_range[0], min(current_range[1], current_current))
        
        # Calculate power
        power = round(current_voltage * current_current, 2)
        
        # Format data point
        data_point = {
            "time": point_time.strftime("%Y-%m-%d %H:%M:%S"),
            "voltage": round(current_voltage, 2),
            "current": round(current_current, 2),
            "power": power
        }
        
        data.append(data_point)
    
    return data


def create_csv_from_data(data: List[Dict[str, Union[str, float]]]) -> str:
    output = io.StringIO()
    fieldnames = ["time", "voltage", "current", "power"]
    
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(data)
    
    return output.getvalue()


def post_csv_data(event_id: int, team_id: int, race_id: int, csv_data: str) -> dict:
    """
    Post CSV data to the API endpoint
    """
    url = f"{BASE_URL}{API_ENDPOINT}/{event_id}/{team_id}/{race_id}"
    
    # Create a file-like object from the CSV string
    csv_file = io.StringIO(csv_data)
    
    # Create the files dictionary for requests
    files = {
        'file': ('team_data.csv', csv_file, 'text/csv')
    }
    
    try:
        response = requests.post(url, files=files)
        return {
            "status_code": response.status_code,
            "response": response.json() if response.status_code == 200 or response.status_code == 201 else response.text
        }
    except requests.exceptions.RequestException as e:
        return {
            "status_code": 0,
            "response": f"Error: {str(e)}"
        }




def main():
    # Set up argument parser
    parser = argparse.ArgumentParser(description='Generate and upload random team data')
    parser.add_argument('--event', type=int, default=DEFAULT_EVENT_ID, help='Event ID')
    parser.add_argument('--team', type=int, default=DEFAULT_TEAM_ID, help='Team ID')
    parser.add_argument('--race', type=int, default=DEFAULT_RACE_ID, help='Race ID')
    parser.add_argument('--upload', action='store_true', help='Upload data to API')
    
    args = parser.parse_args()
    

    # Generate random data
    print(f"Generating {DEFAULT_NUM_POINTS} data points starting at {DEFAULT_START_TIME}...")
    data = generate_random_data(
        start_time=DEFAULT_START_TIME,
        num_points=DEFAULT_NUM_POINTS,
        time_interval=DEFAULT_TIME_INTERVAL,
    )
    
    # Create CSV
    csv_data = create_csv_from_data(data)
    

    print(f"Uploading data for Event ID: {args.event}, Team ID: {args.team}, Race ID: {args.race}...")
    result = post_csv_data(args.event, args.team, args.race, csv_data)
    
    if result["status_code"] in [200, 201]:
        print("Upload successful!")
        print(f"Response: {result['response']}")
    else:
        print(f"Upload failed with status code: {result['status_code']}")
        print(f"Response: {result['response']}")
    


if __name__ == "__main__":
    main()