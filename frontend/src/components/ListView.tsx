import List from '@mui/material/List';
import TeamListItem from './listitems/TeamListItem';
import EventListItem from './listitems/EventListItem';
import MonitorListItem from './listitems/MonitorListItem';
import './listview.css';

interface ListViewProps {
    items: any[]; // Array of items to display
    items_type: string; // Type of items (events, teams, or devices)
}

const ListView = ({ items, items_type }: ListViewProps) => {
    if (items_type === "events") {
        return (
            <div>

                {/*Create a list of Events using EventListItem component*/}
                <List>
                    {items.map((item) => (
                        <EventListItem key={item.id} event={item} />
                    ))}
                </List>
            </div >
        );
    } else if (items_type === "teams") {
        return (
            <div className="list-view">

                {/*Create a list of Teams using TeamListItem component*/}
                <List>
                    <h1>Teams</h1>
                    {items.map((item) => (
                        <TeamListItem key={item.id} team={item} />
                    ))}
                </List>
            </div>
        );
    } else if (items_type === "devices") {
        return (
            <div className="list-view">
                <h1>Devices</h1>
                <List>
                    {items.map((item) => (
                        <MonitorListItem 
                            key={item.id} 
                            team={item} 
                            linkDevice={(deviceId) => {/* Add logic to link the device */}} 
                            unlinkDevice={() => {/* Add logic to unlink the device */}} 
                            fetchData={(deviceId) => {/* Add logic to fetch data */}}
                        />
                    ))}
                </List>
            </div>
        );
    } else {
        return null;
    }
}

export default ListView;