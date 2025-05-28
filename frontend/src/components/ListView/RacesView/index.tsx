import RaceListItem from './RaceListItem';
import { Race } from '../../../types/Types';
import ListView from '../ListView';

interface RacesViewProps {
    items: Race[];
}

const RacesView: React.FC<RacesViewProps> = ({ items }) => {
    return (
        <ListView
            items={items}
            renderItem={(race) => <RaceListItem key={race.id} race={race} />}
        />
    );
};

export default RacesView;
