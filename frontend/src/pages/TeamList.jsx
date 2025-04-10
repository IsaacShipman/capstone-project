import ListView from "../components/ListView";

//Placeholder data to populate the list
const fake_teams = [
    { id: 1, name: 'Team 1', vehicle_type: 'Kart', vehicle_class: 'Open'},
    { id: 2, name: 'Team 2', vehicle_type: 'Kart', vehicle_class: 'Open'},
    { id: 3, name: 'Team 3', vehicle_type: 'Bike', vehicle_class: 'Standard'},    
]

export default function TeamList() {
    return (
        <div>
            <h1>Team list Page</h1>
            <p>This is the teamList page of the application.</p>
            <ListView items={fake_teams} items_type="teams"/>
        </div>
    );
}