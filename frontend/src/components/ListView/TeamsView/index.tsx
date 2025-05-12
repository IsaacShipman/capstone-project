import List from '@mui/material/List';
import TeamListItem from './TeamListItem';

interface TeamsViewProps {
    items: any[];
    renderItem?: (item: any) => React.ReactNode; // Optional custom render function
}

const TeamsView: React.FC<TeamsViewProps> = ({ items, renderItem }) => {
    return (
        <List>
            {items.map((item) =>
                renderItem ? renderItem(item) : <TeamListItem key={item.id} team={item} />
            )}
        </List>
    );
};

export default TeamsView;
