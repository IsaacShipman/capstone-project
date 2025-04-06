import { useParams } from 'react-router-dom';

export default function TeamDetail() {
    const id = Number(useParams().teamId);
    return (
        <div>
            <h1>Team detail Page</h1>
            <p>This is the team detail page of team {id}.</p>
        </div>
    );
}