import React, { useState, useEffect } from 'react';
import apiClient from '../services/axios';
import { Book, FileText, Video, ExternalLink, Library, Loader2, Search, Download } from 'lucide-react';

const CoursewareViewer = () => {
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchingMaterials, setFetchingMaterials] = useState(false);

    useEffect(() => {
        fetchRegisteredCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse) {
            fetchMaterials(selectedCourse);
        }
    }, [selectedCourse]);

    const fetchRegisteredCourses = async () => {
        setLoading(true);
        try {
            // Get all subjects as a library for now
            const response = await apiClient.get('/subjects');
            if (response.data.status === 'success') {
                setCourses(response.data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchMaterials = async (subjectId) => {
        setFetchingMaterials(true);
        try {
            const response = await apiClient.get(`/courseware/subject/${subjectId}`);
            if (response.data.status === 'success') {
                setMaterials(response.data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setFetchingMaterials(false);
        }
    };

    return (
        <div className="min-h-screen bg-academic-ivory flex font-sans">
            {/* Sidebar: Institutional Library Index */}
            <div className="w-80 bg-academic-navy text-white flex flex-col shadow-2xl border-r-4 border-academic-gold">
                <div className="p-8 border-b border-white/10">
                    <div className="flex items-center gap-3 mb-6">
                        <Library className="text-academic-gold" size={28} />
                        <h1 className="text-xl font-serif font-black tracking-tight italic">Academy Library</h1>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={14} />
                        <input 
                            type="text" 
                            placeholder="Search curriculum..."
                            className="w-full bg-white/5 border-b border-white/20 p-2 pl-10 text-[10px] font-bold uppercase tracking-widest focus:outline-none focus:border-academic-gold transition-all"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {loading ? (
                        <div className="flex items-center justify-center p-10 animate-pulse">
                            <Loader2 className="animate-spin text-academic-gold" size={24} />
                        </div>
                    ) : (
                        courses.map((course) => (
                            <button
                                key={course.id}
                                onClick={() => setSelectedCourse(course.id)}
                                className={`w-full p-4 text-left transition-all group ${
                                    selectedCourse === course.id 
                                    ? 'bg-academic-gold text-academic-navy shadow-lg' 
                                    : 'hover:bg-white/5 text-white/70'
                                }`}
                            >
                                <div className={`text-[8px] font-black uppercase tracking-[0.2em] mb-1 ${
                                    selectedCourse === course.id ? 'text-academic-navy/60' : 'text-academic-gold'
                                }`}>
                                    {course.code}
                                </div>
                                <div className="text-sm font-bold leading-snug group-hover:translate-x-1 transition-transform">
                                    {course.name}
                                </div>
                            </button>
                        ))
                    )}
                </div>

                <div className="p-6 bg-black/20 text-[8px] font-black uppercase tracking-[0.3em] text-white/40 text-center italic">
                    SIWES Academy Resource Repository
                </div>
            </div>

            {/* Main Content: Material Reader */}
            <div className="flex-1 overflow-y-auto p-12 lg:p-20">
                {!selectedCourse ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in zoom-in duration-500">
                        <div className="w-32 h-32 bg-white flex items-center justify-center shadow-2xl border-4 border-academic-gold rotate-3">
                            <Book size={64} className="text-academic-navy" />
                        </div>
                        <div>
                            <h2 className="text-4xl font-serif font-black text-academic-navy mb-4 italic tracking-tight">Institutional Knowledge Hub</h2>
                            <p className="max-w-md text-academic-slate font-medium text-lg italic leading-relaxed">
                                Select a subject from the library index to access secure PDF lectures and video tutorials.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="max-w-5xl mx-auto space-y-12">
                        {/* Course Header */}
                        <div className="border-b-4 border-academic-navy pb-8">
                            <div className="text-academic-gold text-[10px] font-black uppercase tracking-[0.4em] mb-3">Currently Reviewing</div>
                            <h2 className="text-5xl font-serif font-black text-academic-navy italic tracking-tight">
                                {courses.find(c => c.id === selectedCourse)?.name}
                            </h2>
                        </div>

                        {fetchingMaterials ? (
                            <div className="flex items-center gap-4 text-academic-slate p-20 justify-center">
                                <Loader2 className="animate-spin" size={32} />
                                <span className="font-serif font-black italic text-xl">Accessing Archives...</span>
                            </div>
                        ) : materials.length === 0 ? (
                            <div className="p-20 bg-white border border-slate-200 text-center shadow-sm">
                                <p className="text-academic-slate font-bold uppercase tracking-widest text-sm italic">
                                    No institutional resources have been published for this course yet.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {materials.map((m) => (
                                    <div key={m.id} className="bg-white border border-slate-200 shadow-sm group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                                        <div className={`h-48 flex items-center justify-center relative overflow-hidden ${
                                            m.file_type === 'pdf' ? 'bg-red-50 text-academic-crimson' : 'bg-blue-50 text-blue-600'
                                        }`}>
                                            {m.file_type === 'pdf' ? <FileText size={80} strokeWidth={1} /> : <Video size={80} strokeWidth={1} />}
                                            <div className="absolute inset-0 bg-academic-navy/0 group-hover:bg-academic-navy/80 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                                                <a 
                                                    href={m.file_url} 
                                                    target="_blank" 
                                                    rel="noreferrer"
                                                    className="bg-academic-gold text-academic-navy p-4 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:bg-white transition-colors"
                                                >
                                                    Open Resource <ExternalLink size={14} />
                                                </a>
                                            </div>
                                        </div>
                                        <div className="p-8">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-academic-gold">
                                                    {m.file_type === 'pdf' ? 'PDF Lecture' : 'Video Tutorial'}
                                                </span>
                                                <span className="text-[8px] font-black uppercase tracking-[0.2em] text-academic-slate">
                                                    {new Date(m.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <h3 className="text-xl font-bold text-academic-navy mb-4 line-clamp-2 leading-tight uppercase tracking-tight">
                                                {m.title}
                                            </h3>
                                            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                                                <div className="text-[10px] font-bold text-academic-slate italic">
                                                    Lecturer: {m.lecturer_name}
                                                </div>
                                                <a 
                                                    href={m.file_url} 
                                                    download 
                                                    className="text-academic-navy hover:text-academic-gold transition-colors"
                                                    title="Download for offline study"
                                                >
                                                    <Download size={18} />
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CoursewareViewer;
