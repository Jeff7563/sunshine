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
        <div className='min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900'>
            {/* Navbar Component */}
            <Navbar account={account} handleLogout={handleLogout} />

            {/* Main Content Area */}
            <main className='flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8'>
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 lg:p-10 min-h-[calc(100vh-12rem)]">
                    <Outlet />
                </div>
            </main>

            {/* Footer Component */}
            <Footer />
        </div>
    )
}

export default MainLayout;
