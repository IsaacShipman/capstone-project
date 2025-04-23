import { useParams } from "react-router-dom";

const RacesList = () => {
    const { eventId } = useParams<{ eventId: string; }>();

    return (
        <div className="flex flex-col gap-4 rounded-lg p-4">
            <header className="mb-4">
                <h1 className="text-3xl font-extrabold text-[#2C3E50] ">Event {eventId} | Races</h1>
            </header>

        </div>
    );
}

export default RacesList;