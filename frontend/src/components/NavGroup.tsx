import React from "react";
import { useNavigate } from "react-router-dom";

interface NavGroupProps {
    title: string;
    children: React.ReactNode;
    depth: number;
    route: string;
    isOpen: boolean;
    onToggle: () => void;
}

const NavGroup: React.FC<NavGroupProps> = ({ title, children, depth, route, isOpen, onToggle }) => {

    const navigate = useNavigate();

    const handleClick = () => {
        if (route && !isOpen) {
            navigate(route);
        }
    };

    return (
        <div>
            <button
                onClick={() => {
                    onToggle();
                    handleClick();
                }}
                className={`text-sm text-left px-[10%] py-3 ${depth !== 0 ? "border-l-2 border-gray-500" : ""} ${isOpen ? "text-gray-400" : "text-white"}`}
                style={{ marginLeft: `${depth * 0.5}rem` }}
            >
                {title}
            </button>

            {/* Children */}
            {isOpen && (
                <div className="mt-1">
                    {React.Children.map(children, (child) => {
                        if (React.isValidElement(child)) {
                            return React.cloneElement(child as React.ReactElement<{ depth?: number }>, {
                                depth: ((child.props as { depth?: number }).depth ?? 0) + 1,
                            });
                        }
                        return child;
                    })}
                </div>
            )}
        </div>
    );
};

export default NavGroup;
