import CarLogo from './CarLogo';
import './ResponseStyling.css'

const Loading = () => (
    <div className="flex items-center justify-center h-full space-x-3">
        <div className="car-drive-container">
            <CarLogo />
        </div>
    </div>
);
export default Loading;
