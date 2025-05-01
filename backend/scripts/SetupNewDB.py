import subprocess
import os

def run_script(script_name, *args):
    """Run a script using subprocess with optional arguments."""
    script_path = os.path.join(os.path.dirname(__file__), script_name)
    command = ['python3', script_path] + list(args)
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode == 0:
        print(f"Successfully ran {script_name} with args {args}")
    else:
        print(f"Error running {script_name} with args {args}: {result.stderr}")

if __name__ == "__main__":
    print("Starting initialization scripts...")
    
    # Run init_teams_and_events.py
    run_script('init_teams_and_events.py')
    
    # Run init_team_data.py for different races and teams
    print("\nRunning init_team_data.py for multiple races and teams...")
    race_team_combinations = [
        {'event_id': 1, 'team_id': 1, 'race_id': 1},
        {'event_id': 1, 'team_id': 2, 'race_id': 1},
        {'event_id': 1, 'team_id': 3, 'race_id': 1},
        {'event_id': 1, 'team_id': 4, 'race_id': 1},
        {'event_id': 1, 'team_id': 1, 'race_id': 2},
        {'event_id': 1, 'team_id': 2, 'race_id': 2},
        {'event_id': 1, 'team_id': 3, 'race_id': 2},
        {'event_id': 1, 'team_id': 4, 'race_id': 2},
    ]
    
    for combo in race_team_combinations:
        run_script(
            'init_team_data.py',
            '--event', str(combo['event_id']),
            '--team', str(combo['team_id']),
            '--race', str(combo['race_id']),
            '--upload'
        )
    
    # Run init_registers.py
    run_script('init_registers.py')
    
    print("All initialization scripts completed!")