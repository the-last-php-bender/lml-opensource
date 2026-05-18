import React, { useState, useEffect } from 'react';
import apiClient from '../services/axios';
import { Save, User, Search, Hash, Award, Loader2, CheckCircle, AlertCircle, FileText } from 'lucide-react';

const ResultEntry = () => {
    const [students, setStudents] = useState([]);
    const [scores, setScores] = useState({});
    const [subjectId, setSubjectId] = useState('1');
    const [session, setSession] = useState('2025/2026');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [searchTerm, setSearchTerm] = useState('');

    const [subjects, setSubjects] = useState([]);
    const [semester, setSemester] = useState('1');

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const [studentRes, subjectRes] = await Promise.all([
                apiClient.get('/students'),
                apiClient.get('/subjects/allocated')
            ]);
            setStudents(studentRes.data.data);
            setSubjects(subjectRes.data.data);
            if (subjectRes.data.data.length > 0) {
                setSubjectId(subjectRes.data.data[0].id);
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Institutional records could not be retrieved.' });
        } finally {
            setLoading(false);
        }
    };

    const handleScoreChange = (studentId, value) => {
        setScores({ ...scores, [studentId]: value });
    };

    const handleSaveAll = async () => {
        setSaving(true);
        setMessage({ type: '', text: '' });

        const resultsArray = Object.keys(scores).map(id => ({
            student_id: id,
            score: scores[id]
        }));

        if (resultsArray.length === 0) {
            setMessage({ type: 'error', text: 'No academic data entered for submission.' });
            setSaving(false);
            return;
        }

        try {
            const response = await apiClient.post('/results/bulk-store', {
                subject_id: subjectId,
                session: session,
                semester: semester,
                results: resultsArray
            });

            if (response.data.status === 'success') {
                setMessage({ type: 'success', text: 'Academic records updated and archived successfully.' });
            } else {
                setMessage({ type: 'error', text: response.data.message });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Transmission error. Please re-authenticate and try again.' });
        } finally {
            setSaving(false);
        }
    };

    const filteredStudents = students.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.matric_no.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-8 md:p-16">
            <div className="max-w-6xl mx-auto">
                {/* Academic Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 border-b-2 border-slate-200 pb-10">
                    <div>
                        <div className="flex items-center gap-3 text-academic-gold mb-4">
                            <FileText size={24} />
                            <span className="text-xs font-black uppercase tracking-[0.3em]">Official Academic Record</span>
                        </div>
                        <h1 className="text-5xl font-serif font-black text-academic-navy tracking-tight">Grade Examination Entry</h1>
                        <p className="text-academic-slate mt-2 font-medium">Authorized staff portal for {session} academic session.</p>
                    </div>
                    <button
                        onClick={handleSaveAll}
                        disabled={saving || loading}
                        className="flex items-center justify-center gap-3 px-10 py-5 bg-academic-navy hover:bg-academic-navy/90 disabled:opacity-50 text-white font-black uppercase tracking-[0.2em] text-xs shadow-2xl transition-all active:scale-95"
                    >
                        {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                        Archive All Grades
                    </button>
                </div>

                {/* Management Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-academic-navy transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Search Student Registry..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 bg-white border-b-2 border-slate-200 focus:border-academic-navy outline-none text-sm font-semibold transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-3 bg-white border-b-2 border-slate-200 px-4 py-2">
                        <Award className="text-slate-300" size={18} />
                        <select 
                            value={subjectId} 
                            onChange={(e) => setSubjectId(e.target.value)}
                            className="bg-transparent w-full focus:outline-none text-academic-navy font-bold text-sm"
                        >
                            {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                            {subjects.length === 0 && <option>No Subjects Allocated</option>}
                        </select>
                    </div>
                    <div className="flex items-center gap-3 bg-white border-b-2 border-slate-200 px-4 py-2">
                        <Hash className="text-slate-300" size={18} />
                        <select 
                            value={semester} 
                            onChange={(e) => setSemester(e.target.value)}
                            className="bg-transparent w-full focus:outline-none text-academic-navy font-bold text-sm"
                        >
                            <option value="1">First Semester</option>
                            <option value="2">Second Semester</option>
                        </select>
                    </div>
                </div>

                {message.text && (
                    <div className={`mb-12 p-5 border-l-4 font-bold text-sm animate-in fade-in slide-in-from-top-2 ${
                        message.type === 'success' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-red-50 border-red-500 text-red-800'
                    }`}>
                        {message.text}
                    </div>
                )}

                {/* Registry Table */}
                <div className="bg-white border border-slate-100 shadow-[0_30px_80px_rgba(0,0,0,0.03)] overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50">
                                <th className="px-8 py-6 text-[10px] font-black text-academic-navy uppercase tracking-[0.2em] border-b border-slate-100">Student Identity</th>
                                <th className="px-8 py-6 text-[10px] font-black text-academic-navy uppercase tracking-[0.2em] border-b border-slate-100">Matriculation No.</th>
                                <th className="px-8 py-6 text-[10px] font-black text-academic-navy uppercase tracking-[0.2em] border-b border-slate-100">Academic Department</th>
                                <th className="px-8 py-6 text-[10px] font-black text-academic-navy uppercase tracking-[0.2em] border-b border-slate-100 w-48 text-center">Final Score</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-32 text-center">
                                        <Loader2 className="animate-spin mx-auto text-academic-gold mb-4" size={40} />
                                        <p className="text-academic-slate font-bold uppercase tracking-widest text-xs">Accessing Archives...</p>
                                    </td>
                                </tr>
                            ) : filteredStudents.length > 0 ? (
                                filteredStudents.map((student) => (
                                    <tr key={student.student_id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-slate-100 flex items-center justify-center text-slate-400 font-bold group-hover:bg-academic-navy group-hover:text-white transition-all">
                                                    {student.name.charAt(0)}
                                                </div>
                                                <span className="font-bold text-academic-navy">{student.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-academic-slate font-black tracking-widest text-xs">{student.matric_no}</td>
                                        <td className="px-8 py-6 text-academic-slate font-semibold text-sm">{student.department}</td>
                                        <td className="px-8 py-6">
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={scores[student.student_id] || ''}
                                                onChange={(e) => handleScoreChange(student.student_id, e.target.value)}
                                                className="w-full bg-slate-50 border-b-2 border-slate-100 focus:border-academic-navy py-3 text-center text-academic-navy font-black text-lg outline-none transition-all"
                                                placeholder="00"
                                            />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-8 py-32 text-center text-academic-slate font-medium uppercase tracking-widest text-xs">
                                        No registry entries found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ResultEntry;
