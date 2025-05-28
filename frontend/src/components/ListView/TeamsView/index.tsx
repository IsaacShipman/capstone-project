import { Team } from '../../../types/Types';
import ListView from '../ListView';
import TeamListItem from './TeamListItem';

interface TeamsViewProps {
    items: Team[];
    showButtons?: boolean;
    onLinkDevice?: (teamId: string) => void;
    onUnlinkDevice?: (teamId: string) => void;
}

const TeamsView: React.FC<TeamsViewProps> = ({
    items,
    showButtons = false,
    onLinkDevice,
    onUnlinkDevice,
}) => (
    <ListView
        items={items}
        renderItem={(team) => (
            <TeamListItem
                key={team.id}
                team={team}
                showButtons={showButtons}
                onLinkDevice={onLinkDevice}
                onUnlinkDevice={onUnlinkDevice}
            />
        )}
    />
);

export default TeamsView;
