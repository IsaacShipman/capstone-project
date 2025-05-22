import { Button } from '@mui/material';
import Navigation from './Navigation';
import ThemeSwitch from './ThemeSwitch';

interface SidebarProps {}

const Sidebar: React.FC<SidebarProps> = () => {
    return (
        <div className="w-48 sm:w-64 bg-[#125ea9] dark:bg-[#3f51a5] flex flex-col shadow-md shadow-black z-10 h-screen">
            <a href="/dashboard">
                <img
                    src="/evolocitylogo.webp"
                    alt="Evolocity Logo"
                    className="w-[90%] p-4 sm:pl-6"
                />
            </a>
            <Navigation />
            <ThemeSwitch />
        </div>
    );
};

export default Sidebar;
