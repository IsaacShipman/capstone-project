import { useEffect, useState } from 'react';
import { NavItem } from '../../types/Types';
import { Link } from 'react-router-dom';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const ICON_COLOR = '#bfbfbf';

interface NavButtonProps {
    item: NavItem;
    currentPath: string;
}

function hasMatchingDescendant(item: NavItem, path: string): boolean {
    if (item.destination && path.startsWith(item.destination)) {
        return true;
    }

    return (item.children || []).some((child) => hasMatchingDescendant(child, path));
}

const NavButton = ({ item, currentPath }: NavButtonProps) => {
    const [open, setOpen] = useState(false);
    const isActive = currentPath === item.destination || currentPath === item.destination + '/';

    // recursively check if any child should be open, so that we can open the parent
    useEffect(() => {
        setOpen(hasMatchingDescendant(item, currentPath));
    }, [currentPath, item]);

    const renderButton = () => (
        <div
            className={`text-xs sm:text-sm flex items-center cursor-pointer text-md text-white hover:bg-[#024e89] dark:hover:bg-[#223e79] px-0 sm:px-2 py-0 sm:py-1 rounded-md transition-all duration-200 ${isActive ? 'bg-[#024e89] dark:bg-[#223e79]' : ''}
                `}
            onClick={() => item.children && setOpen(!open)}
        >
            <span className={`${!item.children && 'opacity-0'}`}>
                {open ? (
                    <ExpandMoreIcon sx={{ color: ICON_COLOR }} />
                ) : (
                    <ChevronRightIcon sx={{ color: ICON_COLOR }} />
                )}
            </span>

            <div className="flex items-center ml-1">
                {item.icon && <span>{item.icon}</span>}
                <span className="ml-2 mt-[0.5px]">{item.title}</span>
            </div>
        </div>
    );

    return (
        <div className="py-1 select-none">
            {/* No need to have Link if NavItem has no path (has children)*/}
            {item.children ? (
                renderButton()
            ) : (
                <Link
                    to={item.destination || currentPath}
                    replace={item.destination?.includes('/teams/')}
                >
                    {renderButton()}
                </Link>
            )}

            {/* Render children if open */}
            {open && item.children && (
                <div className="ml-4 mt-1">
                    {item.children.map((child, index) => (
                        <NavButton key={index} item={child} currentPath={currentPath} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default NavButton;
