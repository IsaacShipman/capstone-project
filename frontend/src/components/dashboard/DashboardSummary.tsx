import SummaryNode from './SummaryNode';

interface DashboardSummaryProps {
    // Not needed currently
}

const DashboardSummary: React.FC<DashboardSummaryProps> = () => {
    return (
        <div className="flex gap-4 rounded-lg justify-evenly h-[20vh]">
            <SummaryNode
                title="Current/Upcoming Event"
                data={'Summer Grand Prix 2025'}
                description="Event has begun 11/04/25 14:04:10 PM "
            />
            <SummaryNode title="Registered Teams" data={32} description="" />
            <SummaryNode title="Next Race" data={'T-01:21:00'} description="11/04/25 17:00:00 PM" />
        </div>
    );
};

export default DashboardSummary;
