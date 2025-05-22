import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { useNavigate } from 'react-router-dom';

interface BackButtonProps {
    route: string;
}

const BackButton: React.FC<BackButtonProps> = ({ route }) => {
    const navigate = useNavigate();
    return (
        <div className="flex items-center">
            <button
                className="flex items-center p-1 text-gray-500 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-white"
                onClick={() => {
                    navigate(route);
                }}
            >
                <ChevronLeftIcon className="w-10 h-10" style={{ fontSize: '32px' }} />
            </button>
        </div>
    );
};

export default BackButton;
