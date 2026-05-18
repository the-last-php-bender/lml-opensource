import React, { useState, useEffect } from 'react';
import { BookMarked, CheckCircle2, Loader2, AlertCircle, Calendar, GraduationCap, Building2 } from 'lucide-react';
import apiClient from '../services/axios';

const CourseRegistration = () => {
    const [availableCourses, setAvailableCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [studentInfo, setStudentInfo] = useState(null);
    const [semester, setSemester] = useState('1'); // Default to 1st semester

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('school_user'));
        if (user) {
            setStudentInfo(user);
            fetchAvailableCourses(user.student_id, semester);
        }
    }, [semester]);

    const fetchAvailableCourses = async (studentId, sem) => {
        setLoading(true);
        try {
            const res = await apiClient.get(`/student/available-courses?student_id=${studentId}&semester=${sem}`);
            setAvailableCourses(res.data.data);
        } catch (err) {
            console.error('Failed to fetch courses');
        } finally {
            setLoading(false);
        }
    };

    const toggleCourse = (id) => {
        const current = [...selectedIds];
        const index = current.indexOf(id);
        if (index > -1) current.splice(index, 1);
        else current.push(id);
        setSelectedIds(current);
    };

    const handleRegister = async () => {
        if (selectedIds.length === 0) {
            setMessage({ type: 'error', text: 'Please select at least one course.' });
            return;
        }

        setRegistering(true);
        setMessage({ type: '', text: '' });

        try {
            const res = await apiClient.post('/student/register-courses', {
                student_id: studentInfo.student_id,
                subject_ids: selectedIds,
                session: '2025/2026',
                semester: parseInt(semester)
            });

            if (res.data.status === 'success') {
                setMessage({ type: 'success', text: res.data.message });
                setSelectedIds([]);
            } else {
                setMessage({ type: 'error', text: res.data.message });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Course registration failed. You might have already registered these subjects.' });
        } finally {
            setRegistering(false);
        }
    };

    return (
        <div className="p-8 md:p-16 bg-[#FDFDFD] min-h-screen">
            <div className="max-w-5xl mx-auto">
                <header className="mb-12">
                    <div className="flex items-center gap-3 text-academic-gold mb-4">
                        <GraduationCap size={20} />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Academic Enrollment</span>
                    </div>
                    <h1 className="text-5xl font-serif font-black text-academic-navy mb-6 tracking-tight">Course Registration</h1>
                    <div className="flex flex-wrap gap-4 items-center">
                        <div className="flex items-center gap-2 bg-white px-4 py-2 border border-slate-200 shadow-sm">
                            <Calendar className="text-academic-gold" size={14} />
                            <span className="text-[10px] font-black uppercase text-academic-navy">Session: 2025/2026</span>
                        </div>
                        <select 
                            value={semester}
                            onChange={(e) => setSemester(e.target.value)}
                            className="bg-academic-navy text-white px-4 py-2 text-[10px] font-black uppercase tracking-widest outline-none shadow-lg cursor-pointer"
                        >
                            <option value="1">First Semester</option>
                            <option value="2">Second Semester</option>
                        </select>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 space-y-6">
                        {loading ? (
                            <div className="py-20 text-center">
                                <Loader2 className="animate-spin mx-auto text-academic-gold mb-4" size={32} />
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Consulting Institutional Registry...</p>
                            </div>
                        ) : availableCourses.length > 0 ? (
                            <div className="grid grid-cols-1 gap-4">
                                {availableCourses.map((course, i) => (
                                    <div 
                                        key={i} 
                                        onClick={() => toggleCourse(course.id)}
                                        className={`group relative p-6 border-2 transition-all cursor-pointer flex items-center justify-between ${
                                            selectedIds.includes(course.id) 
                                            ? 'bg-academic-navy border-academic-navy text-white translate-x-2' 
                                            : 'bg-white border-slate-100 text-academic-navy hover:border-academic-gold'
                                        }`}
                                    >
                                        <div className="flex items-center gap-6">
                                            <div className={`w-12 h-12 flex items-center justify-center font-black text-xs tracking-widest ${
                                                selectedIds.includes(course.id) ? 'bg-academic-gold text-white' : 'bg-slate-50 text-academic-gold'
                                            }`}>
                                                {course.code}
                                            </div>
                                            <div>
                                                <h4 className="font-serif font-black text-lg">{course.name}</h4>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <span className={`text-[10px] font-black uppercase tracking-widest ${selectedIds.includes(course.id) ? 'text-slate-300' : 'text-slate-400'}`}>
                                                        Level: {course.level}L
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <CheckCircle2 className={`transition-all ${selectedIds.includes(course.id) ? 'text-academic-gold scale-125' : 'text-slate-100'}`} />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-slate-50 p-16 text-center border-2 border-dashed border-slate-200">
                                <AlertCircle className="mx-auto text-slate-300 mb-4" size={40} />
                                <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">No courses identified for your current level & department.</p>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-1">
                        <div className="bg-white p-8 border border-slate-200 shadow-sm sticky top-8">
                            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-academic-navy border-b border-academic-gold pb-4 mb-6">Enrollment Summary</h3>
                            
                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    <span>Selected Subjects</span>
                                    <span className="text-academic-navy">{selectedIds.length}</span>
                                </div>
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    <span>Semester Units</span>
                                    <span className="text-academic-navy">---</span>
                                </div>
                            </div>

                            {message.text && (
                                <div className={`p-4 mb-6 text-[10px] font-bold uppercase tracking-widest ${
                                    message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                                }`}>
                                    {message.text}
                                </div>
                            )}

                            <button 
                                onClick={handleRegister}
                                disabled={registering || selectedIds.length === 0}
                                className="w-full py-5 bg-academic-navy text-white font-black uppercase tracking-[0.3em] text-xs shadow-xl active:scale-95 disabled:opacity-50"
                            >
                                {registering ? <Loader2 className="animate-spin inline mr-2" /> : 'Authorize Registration'}
                            </button>
                            
                            <p className="mt-6 text-[9px] text-center text-slate-400 uppercase font-bold leading-relaxed">
                                By authorizing, you confirm that these subjects are aligned with your departmental curriculum for the 2025/2026 session.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseRegistration;
