import React from "react";
import { useNavigate } from "react-router-dom";

interface NavItemProps {
    title: string;
    route: string;
    depth: number;
}

const NavItem: React.FC<NavItemProps> = ({ title, route, depth }) => {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => navigate(route)}
            className={`text-sm text-white text-left px-[10%] py-3 ${depth !== 0 ? "border-l-2 border-gray-500" : ""}`}
            style={{ marginLeft: `${depth * 0.5}rem` }}
        >
            {title}
        </button >
    );
};

export default NavItem;
