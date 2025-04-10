import csv
import requests
from datetime import datetime
import io
import pandas as pd

def populate_team_data_from_csv(csv_data, base_url, team_id, race_id, batch_size=50):

    # Check if the team and race exist
    try:
        # Convert string CSV data to DataFrame
        csv_buffer = io.StringIO(csv_data)
        df = pd.read_csv(csv_buffer)
        
        # Check if DataFrame has required columns
        required_columns = ['Time', 'Voltage', 'Current', 'Power']
        if not all(col in df.columns for col in required_columns):
            return {"error": "CSV data missing required columns: Time, Voltage, Current, Power"}
        
        # Format time with date info (assuming current date)
        today = datetime.now().strftime("%Y-%m-%d")
        
        # Create batch of records for bulk insertion
        batch_records = []
        
        for _, row in df.iterrows():
            # Parse time and create ISO format datetime
            time_str = row['Time']
            try:
                # Convert time to datetime object
                time_obj = datetime.strptime(f"{today} {time_str}", "%Y-%m-%d %H:%M")
                iso_time = time_obj.isoformat()
            except ValueError:
                # Handle potential time format issues
                return {"error": f"Invalid time format: {time_str}"}
            
            # Create record
            record = {
                "team_id": team_id,
                "race_id": race_id,
                "time": iso_time,
                "voltage": float(row['Voltage']),
                "current": float(row['Current']),
                "power": float(row['Power'])
            }
            
            batch_records.append(record)
            
            # If batch size reached, send to API
            if len(batch_records) >= batch_size:
                response = send_batch_to_api(batch_records, base_url)
                batch_records = []
                
                if "error" in response:
                    return response
        
        # Send any remaining records
        if batch_records:
            response = send_batch_to_api(batch_records, base_url)
            return response
        
        return {"success": "All data uploaded successfully"}
    
    except Exception as e:
        return {"error": f"Failed to process data: {str(e)}"}


def send_batch_to_api(records, base_url):
    """
    Send a batch of records to the API endpoint.
    """
    try:
        url = f"{base_url}/team-data/bulk"
        response = requests.post(url, json=records)
        
        if response.status_code == 201: 
            return response.json()
        else:
            return {"error": f"API error: {response.status_code} - {response.text}"}
    
    except requests.RequestException as e:
        return {"error": f"Request failed: {str(e)}"}



def read_csv_file(file_path):

    try:
        with open(file_path, 'r') as file:
            return file.read()
    except Exception as e:
        print(f"Error reading file: {str(e)}")
        return None

# Example usage
if __name__ == "__main__":
    file_path = "scripts/data.csv"  
    csv_data = read_csv_file(file_path)
    
    if csv_data:
        base_url = "http://127.0.0.1:8000/"  
        team_id = 1  
        race_id = 1 
        
        result = populate_team_data_from_csv(csv_data, base_url, team_id, race_id)
        print(result)
    else:
        print("Failed to read CSV file")