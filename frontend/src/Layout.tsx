import React, { ReactNode, useEffect } from 'react';
import Sidebar from './components/navigation/Sidebar';
import { Outlet, useLocation } from 'react-router-dom';

interface LayoutProps {
    children?: ReactNode;
}

// Gives document title based on route.
const usePageTitle = () => {
    const location = useLocation();

    useEffect(() => {
        const pathToTitle: Record<string, string> = {
            '/dashboard': 'Dashboard',
            '/events': 'Events',
            '/events/:eventId': 'Event Details',
            '/events/:eventId/results': 'Results',
            '/events/:eventId/teams': 'Teams',
            '/events/:eventId/teams/:teamId': 'Team Details',
        };

        if (pathToTitle[location.pathname] === undefined) {
            document.title = 'EVolocity';
        } else {
            const page = pathToTitle[location.pathname];
            document.title = `EVolocity | ${page}`;
        }
    }, [location.pathname]);
};

const Layout: React.FC<LayoutProps> = () => {
    usePageTitle();
    return (
        <div className="flex flex-col h-screen">
            <div className="flex flex-1">
                <Sidebar />
                <div className="flex-1 overflow-auto bg-[#f3f3f3] p-4">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default Layout;
