

import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';
import Navbar from './navbars/Navbar';
import Footer from './footers/Footer';

const MainLayout = () => {
    const { account, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className='min-h-screen flex flex-col font-sans text-slate-900 bg-white'>

            {/* Navbar Component */}
            <Navbar account={account} handleLogout={handleLogout} />

            {/* Main Content Area — Flat & Clean (No outer Card) */}
            <main className='flex-1 w-full px-4 sm:px-6 lg:px-8 py-4 overflow-x-hidden bg-slate-50/50'>
                <div className='min-h-[calc(100vh-10rem)]'>
                    <Outlet />
                </div>
            </main>

            {/* Footer Component */}
            <Footer />
        </div>
    )
}

export default MainLayout;

