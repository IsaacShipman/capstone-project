import List from '@mui/material/List';
import TeamListItem from './TeamListItem';

interface TeamsViewProps {
    items: any[];
}

const TeamsView: React.FC<TeamsViewProps> = ({ items }) => {
    return (
        <List>
            {items.map((item) => (
                <TeamListItem key={item.id} team={item} />
            ))}
        </List>
    );
};

export default TeamsView;
