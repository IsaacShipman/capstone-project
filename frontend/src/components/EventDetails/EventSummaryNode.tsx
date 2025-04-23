interface EventSummaryNodeProps {
    title: string;
    value: string | number;
}

const EventSummaryNode: React.FC<EventSummaryNodeProps> = ({ title, value }) => {
    return (
        <div className="flex-1 p-4 bg-white text-black rounded-lg shadow-md max-w-[20vw] ">
            <div className="flex flex-col p-4">
                <h2 className="text-md text-[#7F8C8D] mb-2">{title}</h2>
                <h1 className="text-2xl font-bold text-[#2C3E50]">{value}</h1>

            </div>
        </div>
    )
}

export default EventSummaryNode;