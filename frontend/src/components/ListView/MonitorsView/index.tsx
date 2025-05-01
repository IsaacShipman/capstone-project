import List from '@mui/material/List';
import MonitorListItem from './MonitorListItem';

interface MonitorsViewProps {
    items: any[];
}

const MonitorsView: React.FC<MonitorsViewProps> = ({ items }) => {
    return (
        <List>
            {items.map((item) => (
                <MonitorListItem
                    key={item.id}
                    team={item}
                    linkDevice={(deviceId) => {
                        /* Add logic to link the device */
                    }}
                    unlinkDevice={() => {
                        /* Add logic to unlink the device */
                    }}
                    fetchData={(deviceId) => {
                        /* Add logic to fetch data */
                    }}
                />
            ))}
        </List>
    );
};

export default MonitorsView;
