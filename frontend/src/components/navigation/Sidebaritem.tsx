import { useState } from 'react';
import { NavItem } from '../../types/Types';
import { Link } from 'react-router-dom';

interface SidebarItemProps {
    item: NavItem;
    level?: number;
}

export const SidebarItem = ({ item, level = 0 }: SidebarItemProps) => {
    const [open, setOpen] = useState(false);

    return (
        <div className={`pl-${level * 4} py-1`}>
            <div
                className="flex items-center justify-between cursor-pointer text-sm text-gray-700 bg-white hover:bg-gray-100 px-2 py-1 rounded-md"
                onClick={() => item.children && setOpen(!open)}
            >
                <div className="flex items-center space-x-2">
                    {item.icon && <span>{item.icon}</span>}
                    {item.destination ? (
                        <Link to={item.destination} className="text-sm hover:underline">
                            {item.title}
                        </Link>
                    ) : (
                        <span>{item.title}</span>
                    )}
                </div>

                {item.children && <span>{open ? 'v' : '>'}</span>}
            </div>

            {/* Render children if open */}
            {open && item.children && (
                <div className="ml-2 mt-1">
                    {item.children.map((child, index) => (
                        <SidebarItem key={index} item={child} level={level + 1} />
                    ))}
                </div>
            )}
        </div>
    );
};
