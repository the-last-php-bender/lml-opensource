import React, { useState } from 'react';
import apiClient from '../services/axios';
import { User, Mail, Lock, BookOpen, Layers, Camera, Loader2, CheckCircle2, Shield } from 'lucide-react';

const RegisterStudent = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        department: '',
        level: ''
    });
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [generatedPass, setGeneratedPass] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        if (selectedFile) {
            const reader = new FileReader();
            reader.onloadend = () => setPreview(reader.result);
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setGeneratedPass('');
        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (file) data.append('profile_pix', file);

        try {
            const response = await apiClient.post('/register-student', data);
            if (response.data.status === 'success') {
                setMessage({ type: 'success', text: `Enrollment Successful. Matric No: ${response.data.data.matric_no}` });
                setGeneratedPass(response.data.data.generated_password);
                setFormData({ name: '', email: '', department: '', level: '' });
                setFile(null);
                setPreview(null);
            } else {
                setMessage({ type: 'error', text: response.data.message });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Enrollment system currently unavailable.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-academic-ivory py-16 px-4 md:px-10 font-sans">
            <div className="max-w-4xl mx-auto bg-white border border-slate-200 shadow-[0_40px_100px_rgba(0,0,0,0.05)] overflow-hidden">
                <div className="flex flex-col md:flex-row">
                    {/* Sidebar: Institutional Branding */}
                    <div className="md:w-1/3 bg-academic-navy p-10 text-white flex flex-col justify-between">
                        <div>
                            <Shield size={48} className="text-academic-gold mb-6" />
                            <h1 className="text-3xl font-serif font-black mb-4 leading-tight">Student Enrollment</h1>
                            <p className="text-white/60 text-sm leading-relaxed font-light">
                                Begin your academic legacy at SIWES Academy. Please provide accurate information to secure your student records.
                            </p>
                        </div>
                        <div className="pt-10 border-t border-white/10">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-academic-gold">Registrar's Office</p>
                            <p className="text-xs text-white/40 mt-1">SIWES Academy Institute</p>
                        </div>
                    </div>

                    {/* Main Form Area */}
                    <div className="md:w-2/3 p-10 md:p-16">
                        {message.text && (
                            <div className={`mb-10 p-5 border-l-4 font-bold text-sm ${
                                message.type === 'success' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-red-50 border-red-500 text-red-800'
                            }`}>
                                {message.text}
                            </div>
                        )}

                        {generatedPass && (
                            <div className="mb-10 bg-academic-navy text-white p-6 shadow-inner animate-in fade-in zoom-in-95">
                                <p className="text-[10px] font-black uppercase tracking-widest text-academic-gold mb-2">Secure Access Key Generated</p>
                                <div className="flex items-center justify-between">
                                    <code className="text-lg font-mono font-bold tracking-widest">{generatedPass}</code>
                                    <span className="text-[10px] font-bold uppercase opacity-50">Save for Login</span>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-10">
                            {/* Profile Pix Section */}
                            <div className="flex items-center gap-6">
                                <div className="relative">
                                    <div className="w-24 h-24 bg-slate-100 border-2 border-slate-200 rounded-none overflow-hidden flex items-center justify-center group transition-colors hover:border-academic-gold">
                                        {preview ? (
                                            <img src={preview} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <Camera size={32} className="text-slate-300" />
                                        )}
                                    </div>
                                    <input type="file" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-academic-navy uppercase tracking-widest mb-1">Official Photograph</h3>
                                    <p className="text-xs text-academic-slate font-medium">JPEG or PNG format, max 2MB.</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-academic-navy uppercase tracking-widest">Full Legal Name</label>
                                    <input name="name" value={formData.name} onChange={handleChange} className="w-full bg-slate-50 border-b-2 border-slate-200 focus:border-academic-navy transition-all py-3 font-semibold text-sm outline-none px-2" placeholder="Johnathan Doe" required />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-academic-navy uppercase tracking-widest">Academic Email</label>
                                    <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-slate-50 border-b-2 border-slate-200 focus:border-academic-navy transition-all py-3 font-semibold text-sm outline-none px-2" placeholder="j.doe@siwes.edu" required />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-academic-navy uppercase tracking-widest">Department</label>
                                    <select name="department" value={formData.department} onChange={handleChange} className="w-full bg-slate-50 border-b-2 border-slate-200 focus:border-academic-navy transition-all py-3 font-semibold text-sm outline-none px-2" required>
                                        <option value="">Select Department</option>
                                        <option value="CS">Computer Science</option>
                                        <option value="ENG">Engineering</option>
                                        <option value="LAW">Faculty of Law</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-academic-navy uppercase tracking-widest">Entry Level</label>
                                    <select name="level" value={formData.level} onChange={handleChange} className="w-full bg-slate-50 border-b-2 border-slate-200 focus:border-academic-navy transition-all py-3 font-semibold text-sm outline-none px-2" required>
                                        <option value="">Select Level</option>
                                        <option value="100">Year 1 (100L)</option>
                                        <option value="200">Year 2 (200L)</option>
                                    </select>
                                </div>
                            </div>

                            <button type="submit" disabled={loading} className="w-full py-5 bg-academic-navy hover:bg-academic-navy/90 text-white font-black uppercase tracking-[0.4em] text-xs transition-all flex items-center justify-center gap-4">
                                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Submit Enrollment Application'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegisterStudent;
