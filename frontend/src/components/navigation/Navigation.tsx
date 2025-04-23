import React, { useState } from 'react';
import DeviceManagerPopup from '../EnergyMonitor/DeviceManagerPopup';
import { SidebarItem } from './Sidebaritem';
import { NavItem } from '../../types/Types';

export const navItems: NavItem[] = [
    {
        title: 'Dashboard',
        destination: '/dashboard',
    },
];

const Navigation: React.FC = () => {
    const [isPopupVisible, setIsPopupVisible] = useState(false);

    const togglePopup = () => {
        setIsPopupVisible((prev) => !prev);
    };

    return (
        <nav className="p-4 flex flex-col space-y-2 bg-[#24394E] rounded-lg h-[90vh] w-full overflow-y-auto">
            {navItems.map((item, index) => (
                <SidebarItem key={index} item={item} />
            ))}

            <div className="flex-grow flex items-end">
                <button
                    onClick={togglePopup}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg w-full"
                >
                    Manage Devices
                </button>
            </div>
            {isPopupVisible && <DeviceManagerPopup onClose={togglePopup} />}
        </nav>
    );
};

export default Navigation;
