interface EventSummaryNodeProps {
    title: string;
    value: string | number;
}

const EventSummaryNode: React.FC<EventSummaryNodeProps> = ({ title, value }) => {
    return (
        <div className="flex-1 p-4 bg-white text-black rounded-lg shadow-md max-w-[20vw] ">
            <div className="flex flex-col">
                <h2 className="text-sm text-[#7F8C8D]/50 mb-1">{title}</h2>
                <h1 className="text-xl font-bold text-[#2C3E50] ml-1">{value}</h1>
            </div>
        </div>
    );
};

export default EventSummaryNode;
