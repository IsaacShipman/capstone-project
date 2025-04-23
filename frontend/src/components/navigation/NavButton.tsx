import { useState } from 'react';
import { NavItem } from '../../types/Types';
import { Link } from 'react-router-dom';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const ICON_COLOR = "#bfbfbf";

interface NavButtonProps {
    item: NavItem;
    level?: number;
}

const NavButton = ({ item }: NavButtonProps) => {
    const [open, setOpen] = useState(false);
    const currentPath = window.location.pathname;

    return (
        // Based on nested depth, move more towards left
        <Link to={item.destination || currentPath} className='select-none'>
            <div className={`py-1`}>
                {/* If navigation button has nested items, open/close on click */}
                <div
                    className="flex items-center cursor-pointer text-md text-white hover:bg-[#1C2E40] px-2 py-1 rounded-md transition-all duration-200"
                    onClick={() => item.children && setOpen(!open)}
                >
                    {/* Show arrow if item has children, relating to open state */}
                    <span className={`${!item.children && "opacity-0"}`}>{open ? <ExpandMoreIcon sx={{ color: ICON_COLOR }} /> : <ChevronRightIcon sx={{ color: ICON_COLOR }} />}</span>

                    <div className="flex items-center ml-1">
                        {item.icon && <span>{item.icon}</span>}
                        <span className='ml-2 mt-[0.5px]'>{item.title}</span>
                    </div>

                </div>

                {/* Render children if open */}
                {
                    open && item.children && (
                        <div className="ml-4 mt-1">
                            {item.children.map((child, index) => (
                                <NavButton key={index} item={child} />
                            ))}
                        </div>
                    )
                }
            </div>
        </Link>
    );
};

export default NavButton;
