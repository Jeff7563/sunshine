import { Outlet } from 'react-router-dom';

// แสดงคำว่า Hello World ใน MainLayout
const MainLayout = () => {
    return (
        <div className='w-full h-full p-10 bg-slate-50'>
            <h1 className="text-4xl font-black text-slate-900 mb-6">Hello World</h1>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <Outlet />
            </div>
        </div>
    )
}

export default MainLayout;
