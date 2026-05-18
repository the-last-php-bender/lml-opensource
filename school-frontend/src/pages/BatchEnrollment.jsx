import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, Download, UserPlus, Users, ArrowUp } from 'lucide-react';
import apiClient from '../services/axios';

const BatchEnrollment = () => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [students, setStudents] = useState([]);
    const [departments, setDepartments] = useState([]);
    
    // Single Enrollment Form
    const [singleForm, setSingleForm] = useState({ name: '', email: '', department: '', level: '100' });
    const [singleMsg, setSingleMsg] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const deptRes = await apiClient.get('/admin/departments');
            setDepartments(deptRes.data.data);
            if (deptRes.data.data.length > 0) {
                setSingleForm(prev => ({ ...prev, department: deptRes.data.data[0].name }));
            }
            fetchStudents();
        } catch (err) { console.error(err); }
    };

    const fetchStudents = async () => {
        try {
            const res = await apiClient.get('/students');
            setStudents(res.data.data);
        } catch (err) { console.error(err); }
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleBulkUpload = async (e) => {
        e.preventDefault();
        if (!file) return;
        setLoading(true);
        const formData = new FormData();
        formData.append('csv_file', file);
        try {
            const response = await apiClient.post('/students/bulk-enroll', formData);
            setResult(response.data);
            fetchStudents();
        } catch (err) { setResult({ status: 'error', message: 'Registry communication failed.' }); }
        finally { setLoading(false); }
    };

    const handleSingleEnroll = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSingleMsg({ type: '', text: '' });
        try {
            const res = await apiClient.post('/register-student', singleForm);
            if (res.data.status === 'success') {
                setSingleMsg({ type: 'success', text: `Authorized: ${res.data.data.matric_no}` });
                setSingleForm({ name: '', email: '', department: '', level: '100' });
                fetchStudents();
            }
        } catch (err) { setSingleMsg({ type: 'error', text: 'Authorization failed.' }); }
        finally { setLoading(false); }
    };

    const handlePromote = async (studentId, currentLevel) => {
        const nextLevel = (parseInt(currentLevel) + 100).toString();
        if (parseInt(nextLevel) > 400) {
            alert("Institutional Limit: Student has reached the final academic level.");
            return;
        }
        try {
            await apiClient.post('/students/update-level', { student_id: studentId, new_level: nextLevel });
            fetchStudents();
        } catch (err) { alert("Promotion failed."); }
    };

    const downloadTemplate = () => {
        const csvContent = "data:text/csv;charset=utf-8,Name,Email,Department,Level\nJohn Doe,john@example.com,Computer Science,100";
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "jamb_template.csv");
        document.body.appendChild(link);
        link.click();
    };

    return (
        <div className="p-8 md:p-16">
            <div className="max-w-6xl mx-auto">
                <header className="mb-16 border-b-2 border-slate-200 pb-10 flex justify-between items-end">
                    <div>
                        <h1 className="text-5xl font-serif font-black text-academic-navy mb-4 tracking-tight">Institutional Registry Hub</h1>
                        <p className="text-academic-slate font-medium uppercase tracking-widest text-xs flex items-center gap-2">
                            <Users className="text-academic-gold" size={16} /> Mass Enrollment & Registry Management
                        </p>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-16">
                    {/* Bulk Enrollment (JAMB Style) */}
                    <div className="bg-white p-10 border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-academic-navy text-white flex items-center justify-center">
                                <FileText size={24} />
                            </div>
                            <h3 className="text-xl font-serif font-black text-academic-navy">JAMB Bulk Integration</h3>
                        </div>
                        <p className="text-xs text-academic-slate mb-8 leading-relaxed">Upload admission CSV for mass authorization. The system will auto-generate matric numbers.</p>
                        
                        <form onSubmit={handleBulkUpload} className="space-y-6">
                            <div className="border-2 border-dashed border-slate-200 p-8 text-center bg-slate-50 hover:bg-white hover:border-academic-gold transition-all group">
                                <input type="file" accept=".csv" onChange={handleFileChange} id="csv-bulk" className="hidden" />
                                <label htmlFor="csv-bulk" className="cursor-pointer text-xs font-black uppercase tracking-widest text-academic-navy group-hover:text-academic-gold">
                                    {file ? file.name : 'Select Registry CSV'}
                                </label>
                            </div>
                            <div className="flex gap-4">
                                <button onClick={downloadTemplate} type="button" className="flex-1 py-4 border-2 border-slate-200 text-academic-navy text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">Template</button>
                                <button type="submit" disabled={loading || !file} className="flex-[2] py-4 bg-academic-navy text-white text-[10px] font-black uppercase tracking-widest shadow-lg disabled:opacity-50 hover:bg-slate-900 transition-colors">
                                    {loading ? <Loader2 className="animate-spin inline" /> : 'Process Bulk Enrollment'}
                                </button>
                            </div>
                        </form>
                        {result && <div className={`mt-6 p-4 text-[10px] font-black uppercase tracking-widest border-l-4 ${result.status === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-500' : 'bg-red-50 text-red-800 border-red-500'}`}>{result.message}</div>}
                    </div>

                    {/* Single Authorization */}
                    <div className="bg-white p-10 border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-academic-gold text-white flex items-center justify-center">
                                <UserPlus size={24} />
                            </div>
                            <h3 className="text-xl font-serif font-black text-academic-navy">Single Authorization</h3>
                        </div>
                        <form onSubmit={handleSingleEnroll} className="grid grid-cols-2 gap-6">
                            <div className="col-span-2">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-2">Student Full Name</label>
                                <input type="text" placeholder="e.g. John Doe" value={singleForm.name} onChange={e => setSingleForm({...singleForm, name: e.target.value})} className="w-full bg-slate-100 p-4 font-bold text-sm text-academic-navy outline-none border-b-2 border-slate-200 focus:border-academic-navy transition-all" required />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-2">Institutional Email</label>
                                <input type="email" placeholder="student@siwesacademy.edu" value={singleForm.email} onChange={e => setSingleForm({...singleForm, email: e.target.value})} className="w-full bg-slate-100 p-4 font-bold text-sm text-academic-navy outline-none border-b-2 border-slate-200 focus:border-academic-navy transition-all" required />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-2">Department</label>
                                <select 
                                    value={singleForm.department} 
                                    onChange={e => setSingleForm({...singleForm, department: e.target.value})} 
                                    className="w-full bg-slate-100 p-4 font-bold text-sm text-academic-navy outline-none border-b-2 border-slate-200 focus:border-academic-navy transition-all"
                                    required
                                >
                                    {departments.length === 0 && <option value="">No Departments Found</option>}
                                    {departments.map((dept, idx) => (
                                        <option key={idx} value={dept.name}>{dept.name} ({dept.code})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-academic-navy mb-2">Academic Level</label>
                                <select value={singleForm.level} onChange={e => setSingleForm({...singleForm, level: e.target.value})} className="w-full bg-slate-100 p-4 font-bold text-sm text-academic-navy outline-none border-b-2 border-slate-200">
                                    <option value="100">100L</option>
                                    <option value="200">200L</option>
                                    <option value="300">300L</option>
                                    <option value="400">400L</option>
                                </select>
                            </div>
                            <button className="col-span-2 py-5 bg-academic-gold text-white text-[10px] font-black uppercase tracking-[0.3em] shadow-xl active:scale-95 transition-all">Authorize Student Enrollment</button>
                        </form>
                        {singleMsg.text && <div className={`mt-6 p-4 text-[10px] font-black uppercase tracking-widest border-l-4 ${singleMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-500' : 'bg-red-50 text-red-800 border-red-500'}`}>{singleMsg.text}</div>}
                    </div>
                </div>

                {/* Registry Directory */}
                <div className="bg-white border-2 border-slate-200 overflow-hidden shadow-xl">
                    <div className="p-8 border-b-2 border-slate-100 bg-slate-50/50 flex justify-between items-center">
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-academic-navy">Active Student Directory</h3>
                        <span className="text-[10px] font-black bg-academic-navy text-white px-4 py-2 uppercase tracking-widest">{students.length} Authorized Records</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-100">
                                <tr>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-academic-navy border-b border-slate-200">Full Name</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-academic-navy border-b border-slate-200">Matriculation No.</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-academic-navy border-b border-slate-200">Academic Level</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-academic-navy border-b border-slate-200 text-center">Authorization Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y-2 divide-slate-50">
                                {students.map((s, i) => (
                                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-6 font-bold text-academic-navy text-sm">{s.name}</td>
                                        <td className="p-6 text-xs font-black text-academic-gold tracking-widest">{s.matric_no}</td>
                                        <td className="p-6">
                                            <span className="px-4 py-2 bg-slate-100 text-academic-navy text-[10px] font-black uppercase tracking-widest border border-slate-200">
                                                {s.level}L
                                            </span>
                                        </td>
                                        <td className="p-6 text-center">
                                            <button 
                                                onClick={() => handlePromote(s.id, s.level)}
                                                className="inline-flex items-center gap-3 px-6 py-3 bg-academic-navy text-white text-[9px] font-black uppercase tracking-widest hover:bg-emerald-600 hover:shadow-lg transition-all active:scale-95"
                                            >
                                                <ArrowUp size={14} /> Promote to Next Level
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {students.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="p-20 text-center text-slate-400 font-black uppercase tracking-[0.3em] text-xs">No records identified in the institutional registry.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BatchEnrollment;
