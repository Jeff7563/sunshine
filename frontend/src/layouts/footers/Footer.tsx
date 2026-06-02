const Footer = () => {
    return (
        <footer className="bg-white/80 backdrop-blur-xl border-t border-slate-100 py-8 mt-auto">
            <div className="w-full px-6 lg:px-12">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex flex-col items-center md:items-start">
                        <p className="text-[13px] font-black text-slate-900 tracking-wide uppercase">
                            SUN<span className="text-orange-500">SHINE</span>
                        </p>
                        <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                            Management System &copy; {new Date().getFullYear()}
                        </p>
                    </div>
                    
                    <div className="flex gap-8 text-[11px] font-bold text-slate-500">
                        <a href="#" className="hover:text-slate-700 transition-colors uppercase tracking-widest">Privacy</a>
                        <a href="#" className="hover:text-slate-700 transition-colors uppercase tracking-widest">Terms</a>
                        <a href="#" className="hover:text-slate-700 transition-colors uppercase tracking-widest">Support</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;

