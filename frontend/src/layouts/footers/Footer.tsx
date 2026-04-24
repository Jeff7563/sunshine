const Footer = () => {
    return (
        <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-slate-500">
                        © {new Date().getFullYear()} <span className="font-bold text-slate-900">SUNSHINE Management</span>. All rights reserved.
                    </p>
                    <div className="flex gap-6 text-sm font-medium text-slate-400">
                        <a href="#" className="hover:text-orange-500 transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-orange-500 transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-orange-500 transition-colors">Contact Support</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
