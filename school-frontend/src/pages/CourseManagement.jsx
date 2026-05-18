import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, List, Loader2, CheckCircle, AlertCircle, Hash, FileText, Layers, Clock, Building2 } from 'lucide-react';
import apiClient from '../services/axios';

const CourseManagement = () => {
    const [subjects, setSubjects] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [form, setForm] = useState({ name: '', code: '', level: '100', semester: '1', units: 2, department_ids: [] });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [subRes, deptRes] = await Promise.all([
                apiClient.get('/subjects'),
                apiClient.get('/admin/departments')
            ]);
            setSubjects(subRes.data.data);
            setDepartments(deptRes.data.data);
        } catch (err) {
            console.error('Failed to fetch institutional data');
        } finally {
            setLoading(false);
        }
    };

    const handleDeptToggle = (deptId) => {
        const current = [...form.department_ids];
        const index = current.indexOf(deptId);
        if (index > -1) {
            current.splice(index, 1);
        } else {
            current.push(deptId);
        }
        setForm({ ...form, department_ids: current });
    };

    const handleCreateSubject = async (e) => {
        e.preventDefault();
        if (form.department_ids.length === 0) {
            setMessage({ type: 'error', text: 'Select at least one department for this subject.' });
            return;
        }
        setSaving(true);
        setMessage({ type: '', text: '' });

        try {
            const res = await apiClient.post('/subjects/create', form);
            if (res.data.status === 'success') {
                setMessage({ type: 'success', text: res.data.message });
                setForm({ name: '', code: '', level: '100', semester: '1', department_ids: [] });
                fetchData();
            } else {
                setMessage({ type: 'error', text: res.data.message });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Institutional registry communication failed.' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="p-8 md:p-16">
            <div className="max-w-7xl mx-auto">
                <header className="mb-16 border-b-2 border-slate-200 pb-10 flex justify-between items-end">
                    <div>
                        <h1 className="text-5xl font-serif font-black text-academic-navy mb-4 tracking-tight">Curriculum Control</h1>
                        <p className="text-academic-slate font-medium uppercase tracking-widest text-xs">Academic Subject & Departmental Sync</p>
                    </div>
                    <BookOpen className="text-academic-gold" size={48} />
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    {/* Course Creation Form */}
                    <div className="lg:col-span-5">
                        <div className="bg-white p-10 border border-slate-200 shadow-sm sticky top-8">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-academic-navy text-white flex items-center justify-center">
                                    <Plus size={24} />
                                </div>
                                <h3 className="text-xl font-serif font-black text-academic-navy">Register New Subject</h3>
                            </div>
                            <form onSubmit={handleCreateSubject} className="space-y-8">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="col-span-2">
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-3">Course Title</label>
                                        <div className="relative border-b-2 border-slate-200 focus-within:border-academic-navy transition-all py-2">
                                            <FileText className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                            <input
                                                type="text"
                                                value={form.name}
                                                onChange={(e) => setForm({...form, name: e.target.value})}
                                                className="w-full bg-transparent text-academic-navy font-bold focus:outline-none placeholder:text-slate-300"
                                                placeholder="e.g. Advanced Calculus"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-3">Course Code</label>
                                        <div className="relative border-b-2 border-slate-200 focus-within:border-academic-navy transition-all py-2">
                                            <Hash className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                            <input
                                                type="text"
                                                value={form.code}
                                                onChange={(e) => setForm({...form, code: e.target.value})}
                                                className="w-full bg-transparent text-academic-navy font-bold focus:outline-none placeholder:text-slate-300"
                                                placeholder="e.g. MTH 201"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-4 col-span-2">
                                        <div className="flex-1">
                                            <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-3">Level</label>
                                            <select 
                                                value={form.level}
                                                onChange={e => setForm({...form, level: e.target.value})}
                                                className="w-full bg-slate-50 border-none p-3 font-bold text-sm text-academic-navy"
                                            >
                                                <option value="100">100L</option>
                                                <option value="200">200L</option>
                                                <option value="300">300L</option>
                                                <option value="400">400L</option>
                                            </select>
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-3">Semester</label>
                                            <select 
                                                value={form.semester}
                                                onChange={e => setForm({...form, semester: e.target.value})}
                                                className="w-full bg-slate-50 border-none p-3 font-bold text-sm text-academic-navy"
                                            >
                                                <option value="1">First</option>
                                                <option value="2">Second</option>
                                            </select>
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-3">Units</label>
                                            <input 
                                                type="number"
                                                min="1"
                                                max="6"
                                                value={form.units}
                                                onChange={e => setForm({...form, units: e.target.value})}
                                                className="w-full bg-slate-50 border-none p-3 font-bold text-sm text-academic-navy"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-4">Departmental Availability</label>
                                    <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                                        {departments.map((dept, i) => (
                                            <label key={i} className={`flex items-center gap-3 p-3 border cursor-pointer transition-all ${
                                                form.department_ids.includes(dept.id) ? 'bg-academic-navy text-white border-academic-navy' : 'bg-slate-50 border-slate-100 hover:border-academic-gold'
                                            }`}>
                                                <input 
                                                    type="checkbox" 
                                                    className="hidden" 
                                                    checked={form.department_ids.includes(dept.id)}
                                                    onChange={() => handleDeptToggle(dept.id)}
                                                />
                                                <Building2 size={14} className={form.department_ids.includes(dept.id) ? 'text-academic-gold' : 'text-slate-300'} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">{dept.name} ({dept.code})</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {message.text && (
                                    <div className={`p-4 border-l-4 font-bold text-xs flex items-center gap-3 ${
                                        message.type === 'success' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-red-50 border-red-500 text-red-800'
                                    }`}>
                                        {message.type === 'success' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                                        {message.text}
                                    </div>
                                )}

                                <button 
                                    disabled={saving}
                                    className="w-full py-5 bg-academic-navy text-white font-black uppercase tracking-[0.3em] text-xs shadow-xl active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                                >
                                    {saving ? <Loader2 className="animate-spin" size={18} /> : 'Authorize Subject Registration'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Subject Directory */}
                    <div className="lg:col-span-7 space-y-8">
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-academic-navy border-b border-academic-gold pb-4 flex items-center gap-2">
                            <List size={18} /> Institutional Subject Registry
                        </h3>
                        
                        <div className="bg-white border border-slate-200 shadow-sm overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="p-4 text-[10px] font-black text-academic-slate uppercase tracking-widest">Code</th>
                                        <th className="p-4 text-[10px] font-black text-academic-slate uppercase tracking-widest">Subject Title</th>
                                        <th className="p-4 text-[10px] font-black text-academic-slate uppercase tracking-widest">Lvl</th>
                                        <th className="p-4 text-[10px] font-black text-academic-slate uppercase tracking-widest">Sem</th>
                                        <th className="p-4 text-[10px] font-black text-academic-slate uppercase tracking-widest">Units</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="5" className="p-10 text-center">
                                                <Loader2 className="animate-spin mx-auto text-academic-gold" />
                                            </td>
                                        </tr>
                                    ) : subjects.map((sub, i) => (
                                        <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="p-4 font-black text-academic-gold text-xs tracking-widest">{sub.code}</td>
                                            <td className="p-4 font-bold text-academic-navy text-sm uppercase">{sub.name}</td>
                                            <td className="p-4"><span className="text-[10px] font-black bg-slate-100 px-2 py-1 text-academic-navy">{sub.level}L</span></td>
                                            <td className="p-4 text-[10px] font-black text-academic-slate">{sub.semester === 1 ? '1st' : '2nd'}</td>
                                            <td className="p-4 font-black text-academic-navy text-xs">{sub.units}</td>
                                        </tr>
                                    ))}
                                    {!loading && subjects.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="p-10 text-center text-academic-slate italic text-xs">No subjects identified in registry.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseManagement;
