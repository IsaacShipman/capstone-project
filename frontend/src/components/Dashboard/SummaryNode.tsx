import { useNavigate } from 'react-router-dom';

interface SummaryNodeProps {
    title: string;
    data: string | number;
    description?: string;
    titleRoute?: string;
}

const SummaryNode: React.FC<SummaryNodeProps> = ({ title, data, description, titleRoute }) => {
    const navigate = useNavigate();
    const handleTitleClick = () => {
        if (titleRoute) {
            navigate(titleRoute);
        }
    };
    return (
        <div className="flex flex-col flex-1 p-4 sm:p-6 bg-white dark:bg-[#282b2f] rounded-lg shadow-md max-w-full sm:max-w-[30vw] h-full">
            {/* Heading */}
            <h2 className={`text-sm sm:text-md text-[#7F8C8D] dark:text-white mb-1`}>{title}</h2>

            {/* Data */}
            <h1
                className={`text-2xl sm:text-3xl font-black text-[#2C3E50] dark:text-white mb-2 ${
                    titleRoute ? 'cursor-pointer' : ''
                }`}
                onClick={handleTitleClick}
            >
                {data}
            </h1>

            {/* Optional Description */}
            {description && (
                <p className="text-xs sm:text-sm text-[#7F8C8D] dark:text-neutral-300 mt-1">
                    {description}
                </p>
            )}
        </div>
    );
};

export default SummaryNode;
