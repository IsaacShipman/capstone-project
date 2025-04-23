import EventSummaryNode from "./EventSummaryNode";

const EventSummary: React.FC = () => {
    return (
        <div className='flex flex-1 gap-4 max-h-[15vh]'>
            <EventSummaryNode title="Total Teams" value={28} />
            <EventSummaryNode title="Race Status" value="2/3 Completed" />
        </div>
    );
}

export default EventSummary;