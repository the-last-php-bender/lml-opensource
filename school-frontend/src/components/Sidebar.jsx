import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
    Users, GraduationCap, CreditCard, LogOut,
    Award, Layers, FileText, ShieldCheck, BookOpen
} from 'lucide-react';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user] = useState(JSON.parse(localStorage.getItem('school_user') || '{}'));

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    const NavItem = ({ icon, label, path, active }) => (
        <button 
            onClick={() => navigate(path)}
            className={`w-full flex items-center gap-4 px-6 py-4 transition-all duration-300 font-bold uppercase tracking-widest text-[10px] ${
                active ? 'bg-white/10 text-academic-gold border-l-4 border-academic-gold' : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
        >
            {icon}
            {label}
        </button>
    );

    return (
        <aside className="w-full lg:w-72 bg-academic-navy text-white p-8 flex flex-col justify-between min-h-screen sticky top-0">
            <div>
                <div className="flex items-center gap-3 mb-16 cursor-pointer" onClick={() => navigate('/dashboard')}>
                    <GraduationCap size={32} className="text-academic-gold" />
                    <span className="text-xl font-serif font-black tracking-widest">SIWES</span>
                </div>

                <nav className="space-y-4">
                    <NavItem icon={<Layers size={20} />} label="Overview" path="/dashboard" active={isActive('/dashboard')} />
                    
                    {user.role === 'admin' && (
                        <>
                            <NavItem icon={<ShieldCheck size={20} />} label="Faculty Mgr" path="/staff-management" active={isActive('/staff-management')} />
                            <NavItem icon={<FileText size={20} />} label="Registry Hub" path="/batch-enroll" active={isActive('/batch-enroll')} />
                            <NavItem icon={<Users size={20} />} label="Departments" path="/department-management" active={isActive('/department-management')} />
                            <NavItem icon={<BookOpen size={20} />} label="Curriculum" path="/course-management" active={isActive('/course-management')} />
                        </>
                    )}

                    {user.role === 'staff' && (
                        <>
                            <NavItem icon={<Award size={20} />} label="Grade Entry" path="/results" active={isActive('/results')} />
                            <NavItem icon={<FileText size={20} />} label="Course Studio" path="/staff/courseware" active={isActive('/staff/courseware')} />
                        </>
                    )}

                    {user.role === 'student' && (
                        <>
                            <NavItem icon={<BookOpen size={20} />} label="Enrollment" path="/course-registration" active={isActive('/course-registration')} />
                            <NavItem icon={<FileText size={20} />} label="Digital Library" path="/student/courseware" active={isActive('/student/courseware')} />
                            <NavItem icon={<Award size={20} />} label="My Results" path="/collation" active={isActive('/collation')} />
                            <NavItem icon={<CreditCard size={20} />} label="Institutional Fees" path="/pay-fees" active={isActive('/pay-fees')} />
                        </>
                    )}
                    
                    <NavItem icon={<ShieldCheck size={20} />} label="Security" path="/profile" active={isActive('/profile')} />
                </nav>
            </div>

            <div>
                <div className="mb-8 p-4 bg-white/5 border border-white/10 flex items-center gap-3">
                    <div className="w-10 h-10 bg-academic-gold flex items-center justify-center font-black text-academic-navy">
                        {user.name?.charAt(0)}
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest">{user.name?.split(' ')[0]}</p>
                        <div className="flex items-center gap-1 text-[8px] text-emerald-400 font-bold uppercase">
                            <ShieldCheck size={10} /> Active
                        </div>
                    </div>
                </div>
                <button 
                    onClick={handleLogout}
                    className="flex items-center gap-3 text-white/50 hover:text-white transition-colors font-bold text-sm uppercase tracking-widest"
                >
                    <LogOut size={20} />
                    Terminate
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
