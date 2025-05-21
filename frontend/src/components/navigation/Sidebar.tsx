import { Button } from '@mui/material';
import Navigation from './Navigation';

interface SidebarProps {}

const Sidebar: React.FC<SidebarProps> = () => {
    return (
        <div className="w-48 sm:w-64 bg-[#2C3E50] flex flex-col shadow-md shadow-black z-10 min-h-screen">
            <h2 className="text-base sm:text-lg font-black text-white w-[80%] sm:w-[60%] tracking-widest p-4 pl-4 sm:pl-6 italic">
                EVOLOCITY RACING
            </h2>
            <div className="border-b-2 w-full border-gray-500" />
            <Navigation />
        </div>
    );
};

export default Sidebar;
