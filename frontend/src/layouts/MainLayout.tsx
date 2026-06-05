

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
            <div className="print:hidden sticky top-0 z-[200] w-full">
                <Navbar account={account} handleLogout={handleLogout} />
            </div>

            {/* Main Content Area — Full Bleed */}
            <main className='flex-1 w-full overflow-x-hidden bg-white'>
                <div className='min-h-[calc(100vh-10rem)] max-w-[1680px] mx-auto w-full relative print:min-h-0 print:h-auto'>
                    <Outlet />
                </div>
            </main>

            {/* Footer Component */}
            <div className="print:hidden">
                <Footer />
            </div>
        </div>
    )
}

export default MainLayout;

