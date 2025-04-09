import React, { ReactNode } from 'react';
import Sidebar from './components/Sidebar';
import { Outlet } from 'react-router-dom';

interface LayoutProps {
    children?: ReactNode;
}

const Layout: React.FC<LayoutProps> = () => {
    return (
        <>
            <Sidebar />
            <Outlet />
        </>
    );
}

export default Layout