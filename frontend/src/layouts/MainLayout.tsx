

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

            {/* Main Content Area */}
            <main className='flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 overflow-x-hidden'>
                <div className='rounded-3xl border border-slate-100 bg-white p-6 lg:p-8 min-h-[calc(100vh-10rem)]'>
                    <Outlet />
                </div>
            </main>

            {/* Footer Component */}
            <Footer />
        </div>
    )
}

export default MainLayout;

