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
        <div className='min-h-screen flex flex-col bg-[#f2f2f7] font-sans text-slate-900'>
            {/* Navbar Component */}
            <Navbar account={account} handleLogout={handleLogout} />

            {/* Main Content Area - Full Width iOS Style */}
            <main className='flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 overflow-x-hidden'>
                <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] shadow-[0_8px_32px_0_rgba(0,0,0,0.05)] border border-white/40 p-6 lg:p-8 min-h-[calc(100vh-10rem)]">
                    <Outlet />
                </div>
            </main>

            {/* Footer Component */}
            <Footer />
        </div>
    )
}

export default MainLayout;
