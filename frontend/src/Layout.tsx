import React, { ReactNode } from 'react';
import Sidebar from './components/Sidebar';
import { Outlet } from 'react-router-dom';

interface LayoutProps {
    children?: ReactNode;
}

const Layout: React.FC<LayoutProps> = () => {
    return (
        <div className="flex flex-col h-screen">
            <div className='flex flex-1'>
                <Sidebar />
                <div className='flex-1 p-4'>
                    <Outlet />
                </div>
            </div>
        </div>
    );
}

export default Layout