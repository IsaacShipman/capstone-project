import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import NavItem from "./NavItem";
import NavGroup from "./NavGroup";
import DeviceManagerPopup from "../EnergyMonitor/DeviceManagerPopup"; // Import the popup component
import { Button } from "@mui/material";

// Type definition for navigation items to ensure type safety
type NavNode = {
    title: string;
    route?: string;
    children?: NavNode[];
};

// Hardcoded navigation structure
// Actual structure will be gathered from backend
const navStructure: NavNode[] = [
    { title: "Dashboard", route: "/dashboard", children: [] },
    {
        title: "Events",
        route: "/events",
        children: [
            {
                title: "Event 1",
                route: "/events/1",
                children: [
                    {
                        title: "Teams",
                        route: "/events/1/teams",
                        children: [
                            { title: "Team 1", route: "/events/1/teams/1" },
                            { title: "Team 2", route: "/events/1/teams/2" },
                        ],
                    },
                    { title: "Races", route: "/events/1/races" },
                    { title: "Results", route: "/events/1/results" },
                ]
            },
            {
                title: "Event 2",
                route: "/events/2",
                children: [
                    {
                        title: "Teams",
                        route: "/events/2/teams",
                        children: [
                            { title: "Team 1", route: "/events/2/teams/1" },
                            { title: "Team 2", route: "/events/2/teams/2" },
                        ],
                    },
                    { title: "Races", route: "/events/2/races" },
                    { title: "Results", route: "/events/2/results" },
                ],
            },
        ],
    },{
        title: "Energy Monitor",
        route: "/monitor",
    }
];

const Navigation: React.FC = () => {
    const location = useLocation();
    const hasAutoOpened = useRef(false);
    const [openKeys, setOpenKeys] = useState<Record<string, string | null>>({});
    const [isPopupVisible, setIsPopupVisible] = useState(false); // State to manage popup visibility

    const togglePopup = () => {
        setIsPopupVisible((prev) => !prev);
    };

    // Opens to appropraite NavItem or NavGroup based on route
    // Need to fix case where route has children
    useEffect(() => {
        // Ensures execution happens on mount only
        if (hasAutoOpened.current) return;

        const newOpenKeys: Record<string, string | null> = {};
        const path = location.pathname;

        const findPath = (
            nodes: NavNode[],
            depthKey: string
        ): boolean => {
            for (const node of nodes) {
                if (node.route === path) return true;

                if (node.children) {
                    if (findPath(node.children, node.title)) {
                        newOpenKeys[depthKey] = node.title;
                        return true;
                    }
                }
            }
            return false;
        };

        findPath(navStructure, "root");
        setOpenKeys(newOpenKeys);
        hasAutoOpened.current = true;
    }, [location.pathname]);

    const handleToggle = (depthKey: string, title: string) => {
        setOpenKeys((prev) => ({
            ...prev,
            [depthKey]: prev[depthKey] === title ? null : title,
        }));
    };

    const renderNav = (items: NavNode[], depthKey = "root", depth: number): React.ReactNode => {
        return items.map((item) => {
            const isOpen = openKeys[depthKey] === item.title;

            // If node has childre, render as NavGroup
            if (item.children) {
                return (
                    <NavGroup
                        key={item.title}
                        title={item.title}
                        isOpen={isOpen}
                        route={item.route!}
                        onToggle={() => handleToggle(depthKey, item.title)}
                        depth={depth}
                    >
                        {renderNav(item.children, item.title, depth + 1)}
                    </NavGroup>
                );
            }

            // If node has no children, render as NavItem
            return <NavItem key={item.title} title={item.title} route={item.route!} depth={depth} />;
        });
    };

    return (
        <nav className="p-4 flex flex-col space-y-2 bg-[#24394E] rounded-lg h-[90vh] w-full overflow-y-auto">
            {renderNav(navStructure, "root", 0)}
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
