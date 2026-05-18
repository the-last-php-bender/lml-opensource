import React, { useState, useRef } from 'react';
import { Shield, Lock, Loader2, KeyRound, Camera, CheckCircle2 } from 'lucide-react';
import apiClient from '../services/axios';

const Profile = () => {
    const [passwords, setPasswords] = useState({
        old_password: '',
        new_password: '',
        confirm_password: ''
    });
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });
    const fileInputRef = useRef(null);

    const [user, setUser] = useState(JSON.parse(localStorage.getItem('school_user') || '{}'));

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        if (selectedFile) {
            const reader = new FileReader();
            reader.onloadend = () => setPreview(reader.result);
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        
        if (passwords.new_password && passwords.new_password !== passwords.confirm_password) {
            setMsg({ type: 'error', text: 'New passwords do not match.' });
            return;
        }

        setLoading(true);
        setMsg({ type: '', text: '' });

        const formData = new FormData();
        formData.append('user_id', user.id);
        formData.append('old_password', passwords.old_password);
        if (passwords.new_password) {
            formData.append('new_password', passwords.new_password);
        }
        if (file) {
            formData.append('profile_pix', file);
        }

        try {
            const res = await apiClient.post('/auth/update-profile', formData);

            if (res.data.status === 'success') {
                setMsg({ type: 'success', text: res.data.message });
                setPasswords({ old_password: '', new_password: '', confirm_password: '' });
                setFile(null);
                setPreview(null);
                
                // Update local storage and state
                const updatedUser = res.data.user;
                localStorage.setItem('school_user', JSON.stringify(updatedUser));
                setUser(updatedUser);
            } else {
                setMsg({ type: 'error', text: res.data.message });
            }
        } catch (err) {
            setMsg({ type: 'error', text: 'Failed to update profile.' });
        } finally {
            setLoading(false);
        }
    };

    const getProfilePix = () => {
        if (preview) return preview;
        if (!user.profile_pix || user.profile_pix === 'default_avatar.png') return 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name) + '&background=002147&color=fff';
        return `http://localhost/practice/school-management-system/school-backend/uploads/${user.profile_pix}`;
    };

    return (
        <div className="p-8 md:p-16">
            <div className="max-w-4xl mx-auto">
                <header className="mb-16 border-b-2 border-slate-200 pb-10 flex justify-between items-end">
                    <div>
                        <h1 className="text-5xl font-serif font-black text-academic-navy mb-4 tracking-tight">Profile Settings</h1>
                        <p className="text-academic-slate font-medium uppercase tracking-widest text-xs">Manage your institutional identity</p>
                    </div>
                    <Shield className="text-academic-gold" size={48} />
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                    {/* User Info & Avatar */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-academic-navy p-8 text-white shadow-xl relative overflow-hidden group">
                            <div className="relative z-10">
                                <div className="relative w-24 h-24 mb-6 group cursor-pointer" onClick={() => fileInputRef.current.click()}>
                                    <div className="w-full h-full bg-academic-gold/20 flex items-center justify-center overflow-hidden border-2 border-academic-gold/30">
                                        <img src={getProfilePix()} alt="Profile" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Camera className="text-white" size={24} />
                                    </div>
                                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                                </div>
                                
                                <h3 className="text-xl font-serif font-black mb-2">{user.name}</h3>
                                <p className="text-[10px] font-black uppercase tracking-widest text-academic-gold opacity-80">{user.role}</p>
                                <p className="text-[10px] font-medium text-white/50 mt-1">{user.email}</p>

                                <div className="mt-8 pt-8 border-t border-white/10 text-white/60 text-[10px] leading-relaxed uppercase tracking-wider font-bold">
                                    Account Status: <span className="text-emerald-400">Verified</span>
                                </div>
                            </div>
                            <Shield className="absolute -right-10 -bottom-10 text-white/5 w-48 h-48" />
                        </div>
                    </div>

                    {/* Update Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white p-10 border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-4 mb-8 border-b border-slate-100 pb-6">
                                <Lock className="text-academic-navy" size={24} />
                                <h3 className="text-xl font-serif font-black text-academic-navy">Modify Credentials</h3>
                            </div>

                            {msg.text && (
                                <div className={`mb-8 p-4 text-xs font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${
                                    msg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-l-4 border-emerald-500' : 'bg-red-50 text-red-700 border-l-4 border-red-500'
                                }`}>
                                    {msg.type === 'success' && <CheckCircle2 size={16} />}
                                    {msg.text}
                                </div>
                            )}

                            <form onSubmit={handleUpdate} className="space-y-8">
                                <div className="space-y-2 opacity-60 cursor-not-allowed">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-academic-navy">Institutional Name (Read-Only)</label>
                                    <input 
                                        type="text" 
                                        value={user.name} 
                                        className="w-full bg-slate-100 border-none p-4 font-bold text-sm text-academic-navy pointer-events-none"
                                        readOnly 
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-academic-navy">Institutional Email (Read-Only)</label>
                                    <input 
                                        type="email" 
                                        value={user.email} 
                                        className="w-full bg-slate-100 border-none p-4 font-bold text-sm text-academic-navy pointer-events-none"
                                        readOnly 
                                    />
                                </div>

                                <div className="pt-4 border-t border-slate-100">
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-academic-gold mb-6">Security Update</h4>
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-academic-navy">Current Password</label>
                                            <input 
                                                type="password" 
                                                value={passwords.old_password} 
                                                onChange={e => setPasswords({...passwords, old_password: e.target.value})}
                                                className="w-full bg-slate-50 border-none p-4 font-bold text-sm text-academic-navy focus:ring-2 focus:ring-academic-gold"
                                                placeholder="••••••••"
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-academic-navy">New Password</label>
                                                <input 
                                                    type="password" 
                                                    value={passwords.new_password} 
                                                    onChange={e => setPasswords({...passwords, new_password: e.target.value})}
                                                    className="w-full bg-slate-50 border-none p-4 font-bold text-sm text-academic-navy focus:ring-2 focus:ring-academic-gold"
                                                    placeholder="••••••••"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-academic-navy">Confirm Password</label>
                                                <input 
                                                    type="password" 
                                                    value={passwords.confirm_password} 
                                                    onChange={e => setPasswords({...passwords, confirm_password: e.target.value})}
                                                    className="w-full bg-slate-50 border-none p-4 font-bold text-sm text-academic-navy focus:ring-2 focus:ring-academic-gold"
                                                    placeholder="••••••••"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={loading}
                                    className="w-full py-5 bg-academic-navy text-white font-black uppercase tracking-[0.3em] text-xs shadow-xl active:scale-95 disabled:opacity-50 transition-all hover:bg-academic-navy/95"
                                >
                                    {loading ? <Loader2 className="animate-spin inline mr-2" /> : 'Authorize Profile Changes'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
