import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../services/axios';
import {
    Users, BookOpen, GraduationCap, CreditCard,
    ArrowUpRight, Clock, ShieldCheck, LogOut,
    Award, Layers, ChevronRight, MessageSquare, FileText
} from 'lucide-react';

const Dashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('school_user') || '{}'));
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user.id) {
            navigate('/login');
            return;
        }
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const endpoint = user.role === 'student' ? `/dashboard/student/${user.id}` : '/dashboard/admin';
            const response = await apiClient.get(endpoint);
            if (response.data.status === 'success') {
                setData(response.data.data);
            }
        } catch (err) {
            console.error('Failed to fetch dashboard metrics');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    if (loading) return (
        <div className="min-h-screen bg-academic-ivory flex items-center justify-center">
            <div className="animate-pulse flex flex-col items-center gap-4">
                <div className="w-16 h-16 bg-academic-navy rounded-none"></div>
                <p className="text-academic-navy font-black tracking-[0.3em] text-xs uppercase">Authenticating Session...</p>
            </div>
        </div>
    );

    return (
        <div className="p-8 md:p-16">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-16 border-b border-slate-200 pb-10">
                    <div>
                        <h1 className="text-4xl font-serif font-black text-academic-navy mb-2">
                            Welcome, {user.name.split(' ')[0]}
                        </h1>
                        <p className="text-academic-slate font-medium">Authorized {user.role} access | SIWES Academy Portal</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-[10px] font-black text-academic-navy uppercase tracking-widest">Security Status</p>
                            <div className="flex items-center gap-2 text-emerald-600">
                                <ShieldCheck size={14} />
                                <span className="text-xs font-bold uppercase">Encrypted</span>
                            </div>
                        </div>
                        <div className="w-14 h-14 bg-white border-2 border-academic-gold flex items-center justify-center overflow-hidden">
                            {user.profile_pix ? (
                                <img src={`http://localhost/practice/school-management-system/school-backend/uploads/${user.profile_pix}`} alt="User" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-xl font-black text-academic-navy">{user.name.charAt(0)}</span>
                            )}
                        </div>
                    </div>
                </header>

                {user.role === 'student' ? (
                    /* Student Dashboard View */
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                        {/* Summary Cards */}
                        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <DashboardCard
                                title="Academic Standing"
                                value={data?.profile?.level ? `${data.profile.level} Level` : 'N/A'}
                                subValue={data?.profile?.department || 'Department Pending'}
                                icon={<GraduationCap className="text-academic-gold" size={32} />}
                            />
                            <DashboardCard
                                title="Financial Status"
                                value={data?.profile?.payment_status === 'success' ? 'Settled' : 'Pending'}
                                subValue="Session: 2025/2026"
                                icon={<CreditCard className={data?.profile?.payment_status === 'success' ? 'text-emerald-500' : 'text-academic-crimson'} size={32} />}
                                color={data?.profile?.payment_status === 'success' ? 'bg-emerald-50' : 'bg-red-50'}
                            />

                            {/* Recent Results Table */}
                            <div className="md:col-span-2 bg-white border border-slate-200 p-8 shadow-sm">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-xl font-serif font-black text-academic-navy">Recent Academic Records</h3>
                                    <button className="text-[10px] font-black text-academic-gold uppercase tracking-[0.2em] flex items-center gap-2">View Full Transcript <ArrowUpRight size={14} /></button>
                                </div>
                                <div className="space-y-4">
                                    {data?.results?.length > 0 ? data.results.map((res, i) => (
                                        <div key={i} className="flex items-center justify-between py-4 border-b border-slate-50 last:border-none">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-slate-50 flex items-center justify-center font-bold text-academic-navy text-xs">{i + 1}</div>
                                                <div>
                                                    <p className="font-bold text-sm text-academic-navy">{res.subject_name}</p>
                                                    <p className="text-[10px] font-bold text-academic-slate uppercase tracking-widest">{res.session}</p>
                                                </div>
                                            </div>
                                            <div className="text-xl font-serif font-black text-academic-navy">{res.score}</div>
                                        </div>
                                    )) : <p className="text-center py-10 text-academic-slate text-sm italic">No academic records found for current session.</p>}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar Information */}
                        <div className="space-y-6">
                            <div className="bg-academic-navy text-white p-8">
                                <h4 className="text-xs font-black uppercase tracking-[0.3em] text-academic-gold mb-6">Important Notice</h4>
                                <p className="text-sm leading-relaxed text-white/70 font-light italic">
                                    "Your final examination results for MTH101 will be released shortly. Ensure all pending fees are cleared to avoid archive restrictions."
                                </p>
                            </div>
                            <div className="bg-white border border-slate-200 p-8 flex items-center justify-between group cursor-pointer" onClick={() => navigate('/pay-fees')}>
                                <div>
                                    <h4 className="text-xs font-black uppercase tracking-widest text-academic-navy mb-1">Tuition Remittance</h4>
                                    <p className="text-[10px] font-bold text-academic-slate uppercase">Authorized Gateway</p>
                                </div>
                                <ChevronRight className="text-academic-gold group-hover:translate-x-2 transition-transform" />
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Staff/Admin Dashboard View */
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                        <div className="lg:col-span-2 space-y-10">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <DashboardCard
                                    title="Enrolled Scholars"
                                    value={data?.total_students || '0'}
                                    subValue="Current Academic Session"
                                    icon={<Users className="text-academic-navy" size={32} />}
                                />
                                <DashboardCard
                                    title="Active Courses"
                                    value={data?.total_subjects || '0'}
                                    subValue="Institutional Registry"
                                    icon={<BookOpen className="text-academic-gold" size={32} />}
                                />
                            </div>

                            {/* Recent Enrollments Registry */}
                            <div className="bg-white border border-slate-200 p-8 shadow-sm">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-xl font-serif font-black text-academic-navy">Recent Enrollments</h3>
                                    <button onClick={() => navigate('/register')} className="text-[10px] font-black text-academic-gold uppercase tracking-[0.2em] flex items-center gap-2">View Full Registry <ArrowUpRight size={14} /></button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-slate-100">
                                                <th className="pb-4 text-[10px] font-black text-academic-slate uppercase tracking-widest">Name</th>
                                                <th className="pb-4 text-[10px] font-black text-academic-slate uppercase tracking-widest">Matric No.</th>
                                                <th className="pb-4 text-[10px] font-black text-academic-slate uppercase tracking-widest">Department</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {data?.recent_students?.map((s, i) => (
                                                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="py-4 text-sm font-bold text-academic-navy">{s.name}</td>
                                                    <td className="py-4 text-xs font-black text-academic-slate tracking-widest">{s.matric_no}</td>
                                                    <td className="py-4 text-xs font-bold text-academic-navy italic">{s.department}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Admin Action Panel */}
                        <div className="space-y-6">
                            <div className="bg-academic-navy text-white p-8">
                                <h4 className="text-xs font-black uppercase tracking-[0.3em] text-academic-gold mb-6">Staff Authority</h4>
                                <p className="text-sm leading-relaxed text-white/70 font-light mb-6">
                                    You have authorization to record academic scores and register new scholars into the institutional database.
                                </p>
                                <button
                                    onClick={() => navigate('/results')}
                                    className="w-full py-4 bg-white text-academic-navy font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-academic-gold hover:text-white transition-all"
                                >
                                    Access Grade Archive
                                </button>
                            </div>
                            <div className="bg-white border border-slate-200 p-8 flex items-center justify-between group cursor-pointer" onClick={() => navigate('/register')}>
                                <div>
                                    <h4 className="text-xs font-black uppercase tracking-widest text-academic-navy mb-1">Scholastic Registry</h4>
                                    <p className="text-[10px] font-bold text-academic-slate uppercase">New Admissions</p>
                                </div>
                                <ChevronRight className="text-academic-gold group-hover:translate-x-2 transition-transform" />
                            </div>
                        </div>
                    </div>
                )}
        </div>
    );
};

// Helper Components
const NavItem = ({ icon, label, active, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-4 px-6 py-4 transition-all duration-300 font-bold uppercase tracking-widest text-[10px] ${active ? 'bg-white/10 text-academic-gold border-l-4 border-academic-gold' : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
    >
        {icon}
        {label}
    </button>
);

const DashboardCard = ({ title, value, subValue, icon, color = 'bg-white' }) => (
    <div className={`${color} border border-slate-200 p-8 flex items-start justify-between shadow-sm`}>
        <div>
            <p className="text-[10px] font-black text-academic-slate uppercase tracking-widest mb-3">{title}</p>
            <h3 className="text-3xl font-serif font-black text-academic-navy mb-1">{value}</h3>
            <p className="text-[10px] font-bold text-academic-navy/40 uppercase tracking-widest italic">{subValue}</p>
        </div>
        <div className="w-12 h-12 flex items-center justify-center bg-slate-50">
            {icon}
        </div>
    </div>
);

export default Dashboard;
