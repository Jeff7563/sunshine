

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

            {/* Main Content Area — Full Bleed */}
            <main className='flex-1 w-full overflow-x-hidden bg-white'>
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

