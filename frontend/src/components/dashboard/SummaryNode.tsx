interface SummaryNodeProps {
    title: string;
    data: string | number;
    description?: string;
}

const SummaryNode: React.FC<SummaryNodeProps> = ({ title, data, description }) => {
    return (
        <div className="flex flex-col flex-1 p-3 px-6 bg-white text-black rounded-lg shadow-md max-w-[30vw] h-full">
            {/* Heading */}
            <h2 className="text-md text-[#7F8C8D] mb-1">
                {title}
            </h2>

            {/* Data */}
            <h1 className="text-3xl font-black text-[#2C3E50] mb-2">
                {data}
            </h1>

            {/* Optional Description */}
            {description && (
                <p className="text-sm text-[#7F8C8D] mt-1">
                    {description}
                </p>
            )}
        </div>
    );
}

export default SummaryNode;