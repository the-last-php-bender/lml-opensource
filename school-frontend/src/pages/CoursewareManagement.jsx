import React, { useState, useEffect } from 'react';
import apiClient from '../services/axios';
import { FileUp, FileText, Video, Trash2, BookOpen, Loader2, ShieldCheck, Plus } from 'lucide-react';

const CoursewareManagement = () => {
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });

    // Upload Form State
    const [title, setTitle] = useState('');
    const [fileType, setFileType] = useState('pdf');
    const [file, setFile] = useState(null);

    useEffect(() => {
        fetchAssignedCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse) {
            fetchMaterials(selectedCourse);
        }
    }, [selectedCourse]);

    const fetchAssignedCourses = async () => {
        setLoading(true);
        try {
            const response = await apiClient.get('/subjects/allocated');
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
        try {
            const response = await apiClient.get(`/courseware/subject/${subjectId}`);
            if (response.data.status === 'success') {
                setMaterials(response.data.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!selectedCourse || !file || !title) return;

        setUploading(true);
        setStatus({ type: '', message: '' });

        const user = JSON.parse(localStorage.getItem('school_user') || '{}');
        const formData = new FormData();
        formData.append('subject_id', selectedCourse);
        formData.append('staff_id', user.id);
        formData.append('title', title);
        formData.append('type', fileType);
        formData.append('file', file);

        try {
            const response = await apiClient.post('/courseware/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.status === 'success') {
                setStatus({ type: 'success', message: 'Institutional Resource Published Successfully.' });
                setTitle('');
                setFile(null);
                fetchMaterials(selectedCourse);
            } else {
                setStatus({ type: 'error', message: response.data.message });
            }
        } catch (err) {
            setStatus({ type: 'error', message: 'Archival connection failure.' });
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to revoke this resource?')) return;
        
        const user = JSON.parse(localStorage.getItem('school_user') || '{}');
        try {
            const response = await apiClient.post('/courseware/delete', { id, staff_id: user.id });
            if (response.data.status === 'success') {
                fetchMaterials(selectedCourse);
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen bg-academic-ivory p-8 lg:p-16 font-sans">
            <div className="max-w-7xl mx-auto">
                {/* Header: Institutional Branding */}
                <div className="mb-16 border-l-8 border-academic-gold pl-8 py-4 bg-academic-navy text-white shadow-2xl">
                    <h1 className="text-5xl font-serif font-black tracking-tight italic uppercase">Academic Studio</h1>
                    <p className="text-academic-gold text-xs font-black uppercase tracking-[0.4em] mt-2">Courseware Management & Resource Publishing</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Left: Studio Controls */}
                    <div className="lg:col-span-4 space-y-8">
                        <div className="bg-white p-8 border border-slate-200 shadow-xl">
                            <h2 className="text-xl font-serif font-black text-academic-navy mb-8 border-b-2 border-academic-gold inline-block">Authorized Subjects</h2>
                            
                            <div className="space-y-4">
                                {loading ? (
                                    <div className="flex items-center gap-2 text-academic-slate animate-pulse">
                                        <Loader2 className="animate-spin" size={16} />
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Retrieving Allocations...</span>
                                    </div>
                                ) : (
                                    courses.map((course) => (
                                        <button
                                            key={course.id}
                                            onClick={() => setSelectedCourse(course.subject_id)}
                                            className={`w-full p-5 text-left transition-all border-l-4 ${
                                                selectedCourse === course.subject_id 
                                                ? 'bg-academic-navy text-white border-academic-gold shadow-lg translate-x-2' 
                                                : 'bg-slate-50 text-academic-navy border-slate-300 hover:bg-slate-100'
                                            }`}
                                        >
                                            <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{course.subject_code}</div>
                                            <div className="font-bold text-sm">{course.subject_name}</div>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Resource Uploader */}
                        {selectedCourse && (
                            <form onSubmit={handleUpload} className="bg-academic-navy text-white p-8 shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <FileUp size={80} />
                                </div>
                                
                                <h2 className="text-xl font-serif font-black text-academic-gold mb-8 italic">Publish Resource</h2>
                                
                                <div className="space-y-6 relative z-10">
                                    <div>
                                        <label className="text-[10px] font-black text-academic-gold uppercase tracking-[0.2em] block mb-2">Material Title</label>
                                        <input
                                            type="text"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            placeholder="Lecture Topic or Summary"
                                            className="w-full bg-white/10 border-b border-white/30 text-white p-3 focus:outline-none focus:border-academic-gold transition-all text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-black text-academic-gold uppercase tracking-[0.2em] block mb-2">Archive Type</label>
                                        <div className="flex gap-4">
                                            <button
                                                type="button"
                                                onClick={() => setFileType('pdf')}
                                                className={`flex-1 py-3 border flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-all ${
                                                    fileType === 'pdf' ? 'bg-academic-gold text-academic-navy border-academic-gold' : 'border-white/30 text-white/50'
                                                }`}
                                            >
                                                <FileText size={14} /> PDF
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setFileType('video')}
                                                className={`flex-1 py-3 border flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-all ${
                                                    fileType === 'video' ? 'bg-academic-gold text-academic-navy border-academic-gold' : 'border-white/30 text-white/50'
                                                }`}
                                            >
                                                <Video size={14} /> Video
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-black text-academic-gold uppercase tracking-[0.2em] block mb-2">Secure File Selection</label>
                                        <input
                                            type="file"
                                            onChange={(e) => setFile(e.target.files[0])}
                                            className="w-full text-xs text-white/60 file:mr-4 file:py-2 file:px-4 file:border-0 file:bg-academic-gold file:text-academic-navy file:font-black file:uppercase file:text-[10px] file:tracking-widest cursor-pointer"
                                            accept={fileType === 'pdf' ? '.pdf' : '.mp4,.webm'}
                                        />
                                    </div>

                                    {status.message && (
                                        <div className={`p-4 text-[10px] font-black uppercase tracking-widest border-l-4 ${
                                            status.type === 'success' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200' : 'bg-academic-crimson/20 border-academic-crimson text-red-200'
                                        }`}>
                                            {status.message}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={uploading || !file || !title}
                                        className="w-full py-5 bg-academic-gold text-academic-navy font-black uppercase tracking-[0.3em] text-[10px] hover:bg-white transition-all shadow-xl disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                                    >
                                        {uploading ? <Loader2 className="animate-spin" size={16} /> : 'Publish to Students'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>

                    {/* Right: Material Archive */}
                    <div className="lg:col-span-8">
                        {!selectedCourse ? (
                            <div className="h-full bg-white border border-slate-200 flex flex-col items-center justify-center p-20 text-center space-y-6">
                                <div className="w-24 h-24 bg-academic-ivory flex items-center justify-center rounded-full text-academic-navy/20">
                                    <BookOpen size={48} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-serif font-black text-academic-navy mb-2">Ready for Publication</h3>
                                    <p className="text-academic-slate text-sm font-medium">Select an authorized subject to manage its digital materials.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between mb-8">
                                    <h2 className="text-3xl font-serif font-black text-academic-navy italic">Material Archive</h2>
                                    <div className="flex items-center gap-2 text-academic-slate">
                                        <ShieldCheck size={18} className="text-academic-gold" />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Authorized Access Only</span>
                                    </div>
                                </div>

                                {materials.length === 0 ? (
                                    <div className="p-20 bg-white border border-dashed border-slate-300 text-center">
                                        <p className="text-academic-slate font-bold uppercase tracking-widest text-xs italic">No resources published for this course yet.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {materials.map((m) => (
                                            <div key={m.id} className="bg-white border border-slate-200 p-6 group hover:border-academic-gold transition-all hover:shadow-2xl">
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className={`p-3 ${m.file_type === 'pdf' ? 'bg-red-50 text-academic-crimson' : 'bg-blue-50 text-blue-600'}`}>
                                                        {m.file_type === 'pdf' ? <FileText size={24} /> : <Video size={24} />}
                                                    </div>
                                                    <button 
                                                        onClick={() => handleDelete(m.id)}
                                                        className="p-2 text-slate-300 hover:text-academic-crimson transition-colors"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                                <h3 className="font-bold text-academic-navy mb-1 line-clamp-1">{m.title}</h3>
                                                <p className="text-[10px] text-academic-slate uppercase tracking-widest font-black mb-4">Published {new Date(m.created_at).toLocaleDateString()}</p>
                                                <a 
                                                    href={m.file_url} 
                                                    target="_blank" 
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-academic-gold hover:text-academic-navy transition-colors"
                                                >
                                                    View Resource <Plus size={12} />
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CoursewareManagement;
