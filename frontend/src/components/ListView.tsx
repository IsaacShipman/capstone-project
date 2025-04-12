import List from '@mui/material/List';
import TeamListItem from './listitems/TeamListItem';
import EventListItem from './listitems/EventListItem';
import './listview.css';

interface ListViewProps {
    items: any[]; // Array of items to display
    items_type: string; // Type of items (events or teams)
}

const ListView = ({ items, items_type }: ListViewProps) => {
    if (items_type === "events") {
        return (
            <div className="list-view">

                {/*Create a list of Events using EventListItem component*/}
                <List>
                    <h1>Events</h1>
                    {items.map((item) => (
                        <EventListItem key={item.id} event={item} />
                    ))}
                </List>
            </div>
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
    } else {
        return null;
    }
}

export default ListView;