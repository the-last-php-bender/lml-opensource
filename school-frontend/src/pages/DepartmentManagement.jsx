import React, { useState, useEffect } from 'react';
import { Building2, Plus, ListChecks, Loader2, ShieldCheck } from 'lucide-react';
import apiClient from '../services/axios';

const DepartmentManagement = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ name: '', code: '' });
    const [msg, setMsg] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            const res = await apiClient.get('/admin/departments');
            setDepartments(res.data.data);
        } catch (err) { console.error(err); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMsg({ type: '', text: '' });
        try {
            const res = await apiClient.post('/admin/departments', form);
            if (res.data.status === 'success') {
                setMsg({ type: 'success', text: res.data.message });
                setForm({ name: '', code: '' });
                fetchDepartments();
            } else {
                setMsg({ type: 'error', text: res.data.message });
            }
        } catch (err) { setMsg({ type: 'error', text: 'Department authorization failed.' }); }
        finally { setLoading(false); }
    };

    return (
        <div className="p-8 md:p-16">
            <div className="max-w-6xl mx-auto">
                <header className="mb-16 border-b-2 border-slate-200 pb-10 flex justify-between items-end">
                    <div>
                        <h1 className="text-5xl font-serif font-black text-academic-navy mb-4 tracking-tight">Departmental Registry</h1>
                        <p className="text-academic-slate font-medium uppercase tracking-widest text-xs flex items-center gap-2">
                            <Building2 className="text-academic-gold" size={16} /> Institutional Branch Management
                        </p>
                    </div>
                    <ShieldCheck className="text-academic-gold" size={48} />
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                    {/* Creation Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-10 border border-slate-200 shadow-sm sticky top-8">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-academic-navy text-white flex items-center justify-center">
                                    <Plus size={24} />
                                </div>
                                <h3 className="text-xl font-serif font-black text-academic-navy">New Department</h3>
                            </div>
                            
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-academic-navy">Department Name</label>
                                    <input 
                                        type="text" 
                                        autoComplete="off"
                                        placeholder="e.g., Computer Science" 
                                        value={form.name}
                                        onChange={e => setForm(prev => ({...prev, name: e.target.value}))}
                                        className="w-full bg-slate-100 p-4 font-bold text-sm text-academic-navy outline-none border-b-2 border-slate-200 focus:border-academic-gold transition-all relative z-10"
                                        required 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-academic-navy">Department Code</label>
                                    <input 
                                        type="text" 
                                        autoComplete="off"
                                        placeholder="e.g., CSC" 
                                        value={form.code}
                                        onChange={e => setForm(prev => ({...prev, code: e.target.value}))}
                                        className="w-full bg-slate-100 p-4 font-bold text-sm text-academic-navy outline-none border-b-2 border-slate-200 focus:border-academic-gold transition-all relative z-10"
                                        required 
                                    />
                                </div>

                                {msg.text && (
                                    <div className={`p-4 text-[10px] font-bold uppercase tracking-widest animate-in fade-in ${msg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                                        {msg.text}
                                    </div>
                                )}

                                <button 
                                    disabled={loading}
                                    className="w-full py-5 bg-academic-navy text-white font-black uppercase tracking-[0.3em] text-xs shadow-xl active:scale-95 disabled:opacity-50"
                                >
                                    {loading ? <Loader2 className="animate-spin inline mr-2" /> : 'Register Department'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Department List */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="flex items-center justify-between border-b border-academic-gold pb-4">
                            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-academic-navy flex items-center gap-2">
                                <ListChecks size={18} /> Active Institutional Branches
                            </h3>
                            <span className="text-[10px] font-black text-academic-gold">{departments.length} Units Authorized</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {departments.map((dept, i) => (
                                <div key={i} className="bg-white p-8 border border-slate-100 shadow-sm hover:border-academic-gold transition-all group">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="w-10 h-10 bg-slate-50 flex items-center justify-center text-xs font-black text-academic-navy group-hover:bg-academic-navy group-hover:text-white transition-all">
                                            {dept.code}
                                        </div>
                                        <Building2 className="text-slate-200 group-hover:text-academic-gold transition-colors" size={20} />
                                    </div>
                                    <h4 className="text-lg font-serif font-black text-academic-navy mb-1">{dept.name}</h4>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-academic-gold opacity-60">Academic Unit {dept.id}</p>
                                </div>
                            ))}
                        </div>

                        {departments.length === 0 && (
                            <div className="bg-slate-50 p-20 text-center border-2 border-dashed border-slate-200">
                                <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">No departments registered in the registry.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DepartmentManagement;
