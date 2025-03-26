import random

# Use a simple filename (saves in the root directory of Pico W)
csv_path = "data.csv"

# Create a CSV file with 800 rows of sample data
with open(csv_path, "w") as file:
    file.write("Time,Voltage,Current,Power\n")  # CSV header
    
    for i in range(800):
        hour = 10 + (i // 60)  # Simulating time from 10:00 onward
        minute = i % 60
        time = f"{hour:02d}:{minute:02d}"
        
        voltage = round(random.uniform(4.8, 5.2), 2)  # Simulating voltage between 4.8V - 5.2V
        current = round(random.uniform(1.0, 1.5), 2)  # Simulating current between 1.0A - 1.5A
        power = round(voltage * current, 2)  # Calculating power

        file.write(f"{time},{voltage},{current},{power}\n")

print("CSV file with 800 entries created.")
