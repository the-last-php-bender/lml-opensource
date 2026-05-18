import React, { useState, useEffect } from 'react';
import { UserPlus, UserCheck, Shield, Book, Loader2, ListChecks } from 'lucide-react';
import apiClient from '../services/axios';

const StaffManagement = () => {
    const [staffList, setStaffList] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });

    // Forms
    const [staffForm, setStaffForm] = useState({ name: '', email: '' });
    const [allocForm, setAllocForm] = useState({ staff_id: '', subject_id: '', session: '2025/2026', semester: '1' });
    const [generatedPass, setGeneratedPass] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [sRes, subRes] = await Promise.all([
                apiClient.get('/admin/staff'),
                apiClient.get('/subjects/allocated') // Get available subjects for allocation
            ]);
            setStaffList(sRes.data.data);
            setSubjects(subRes.data.data);
        } catch (err) { console.error(err); }
    };

    const handleCreateStaff = async (e) => {
        e.preventDefault();
        setLoading(true);
        setGeneratedPass('');
        try {
            const res = await apiClient.post('/admin/create-staff', staffForm);
            if (res.data.status === 'success') {
                setGeneratedPass(res.data.data.generated_password);
                setMsg({ type: 'success', text: 'Faculty authorized successfully.' });
                setStaffForm({ name: '', email: '' });
                fetchData();
            }
        } catch (err) { setMsg({ type: 'error', text: 'Failed to create staff account.' }); }
        finally { setLoading(false); }
    };

    const handleAllocate = async (e) => {
        e.preventDefault();
        setMsg({ type: '', text: '' });
        setLoading(true);
        try {
            const res = await apiClient.post('/admin/allocate-subject', allocForm);
            if (res.data.status === 'success') {
                setMsg({ type: 'success', text: res.data.message });
            } else {
                setMsg({ type: 'error', text: res.data.message });
            }
        } catch (err) { setMsg({ type: 'error', text: 'Institutional link failed.' }); }
        finally { setLoading(false); }
    };

    return (
        <div className="p-8 md:p-16">
            <div className="max-w-6xl mx-auto">
                <header className="mb-16 border-b-2 border-slate-200 pb-10 flex justify-between items-end">
                    <div>
                        <h1 className="text-5xl font-serif font-black text-academic-navy mb-4 tracking-tight">Staff & Allocations</h1>
                        <p className="text-academic-slate font-medium uppercase tracking-widest text-xs">SIWES Academy Faculty Management</p>
                    </div>
                    <Shield className="text-academic-gold" size={48} />
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                    {/* Staff Creation */}
                    <div className="space-y-10">
                        <div className="bg-white p-10 border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-academic-navy text-white flex items-center justify-center">
                                    <UserPlus size={24} />
                                </div>
                                <h3 className="text-xl font-serif font-black text-academic-navy">Authorize Faculty Member</h3>
                            </div>
                            <form onSubmit={handleCreateStaff} className="space-y-6">
                                <FormInput label="Full Name" type="text" value={staffForm.name} onChange={e => setStaffForm({...staffForm, name: e.target.value})} />
                                <FormInput label="Institutional Email" type="email" value={staffForm.email} onChange={e => setStaffForm({...staffForm, email: e.target.value})} />
                                
                                {generatedPass && (
                                    <div className="bg-academic-navy text-white p-6 shadow-inner animate-in fade-in zoom-in-95">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-academic-gold mb-2">Secure Credentials Generated</p>
                                        <div className="flex items-center justify-between">
                                            <code className="text-lg font-mono font-bold tracking-widest">{generatedPass}</code>
                                            <span className="text-[10px] font-bold uppercase opacity-50">Copy & Send</span>
                                        </div>
                                    </div>
                                )}

                                <button className="w-full py-5 bg-academic-navy text-white font-black uppercase tracking-[0.3em] text-xs shadow-xl active:scale-95 disabled:opacity-50">
                                    {loading ? <Loader2 className="animate-spin inline mr-2" /> : 'Authorize Faculty Account'}
                                </button>
                            </form>
                        </div>

                        {/* Subject Allocation */}
                        <div className="bg-white p-10 border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-academic-gold text-white flex items-center justify-center">
                                    <Book size={24} />
                                </div>
                                <h3 className="text-xl font-serif font-black text-academic-navy">Course Allocation</h3>
                            </div>
                            <form onSubmit={handleAllocate} className="space-y-6">
                                <FormSelect label="Faculty Member" options={staffList.map(s => ({label: s.name, value: s.id}))} value={allocForm.staff_id} onChange={e => setAllocForm({...allocForm, staff_id: e.target.value})} />
                                <FormSelect label="Academic Subject" options={subjects.map(s => ({label: `${s.name} (${s.code})`, value: s.id}))} value={allocForm.subject_id} onChange={e => setAllocForm({...allocForm, subject_id: e.target.value})} />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="Session" type="text" value={allocForm.session} onChange={e => setAllocForm({...allocForm, session: e.target.value})} />
                                    <FormSelect label="Semester" options={[{label: 'First', value: '1'}, {label: 'Second', value: '2'}]} value={allocForm.semester} onChange={e => setAllocForm({...allocForm, semester: e.target.value})} />
                                </div>
                                
                                {msg.text && (
                                    <div className={`p-4 text-[10px] font-black uppercase tracking-widest flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${
                                        msg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-l-4 border-emerald-500' : 'bg-red-50 text-red-700 border-l-4 border-red-500'
                                    }`}>
                                        {msg.text}
                                    </div>
                                )}

                                <button 
                                    disabled={loading}
                                    className="w-full py-5 bg-academic-gold text-white font-black uppercase tracking-[0.3em] text-xs shadow-xl active:scale-95 disabled:opacity-50"
                                >
                                    {loading ? <Loader2 className="animate-spin inline mr-2" /> : 'Assign Responsibility'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Staff List / Status */}
                    <div className="space-y-8">
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-academic-navy border-b border-academic-gold pb-4 flex items-center gap-2">
                            <ListChecks size={18} /> Active Faculty Directory
                        </h3>
                        <div className="space-y-4">
                            {staffList.map((staff, i) => (
                                <div key={i} className="bg-white p-6 border border-slate-100 flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-slate-50 flex items-center justify-center text-xs font-black text-academic-navy">{i+1}</div>
                                        <div>
                                            <p className="font-bold text-academic-navy">{staff.name}</p>
                                            <p className="text-[10px] font-black text-academic-gold uppercase tracking-widest">{staff.email}</p>
                                        </div>
                                    </div>
                                    <UserCheck className="text-slate-200 group-hover:text-emerald-500 transition-colors" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const FormInput = ({ label, type, value, onChange }) => (
    <div>
        <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-2">{label}</label>
        <input 
            type={type} 
            value={value} 
            onChange={onChange}
            className="w-full bg-slate-50 border-none p-4 font-bold text-sm text-academic-navy placeholder-slate-300 focus:ring-2 focus:ring-academic-gold"
        />
    </div>
);

const FormSelect = ({ label, options, value, onChange }) => (
    <div>
        <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-2">{label}</label>
        <select 
            value={value} 
            onChange={onChange}
            className="w-full bg-slate-50 border-none p-4 font-bold text-sm text-academic-navy focus:ring-2 focus:ring-academic-gold appearance-none"
        >
            <option value="">Select Option</option>
            {options.map((opt, i) => <option key={i} value={opt.value}>{opt.label}</option>)}
        </select>
    </div>
);

export default StaffManagement;
