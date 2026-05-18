import React, { useState } from 'react';
import { Mail, Lock, School, ArrowRight, ShieldCheck } from 'lucide-react';
import apiClient from '../services/axios';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await apiClient.post('/login', { email, password });
            if (response.data.status === 'success') {
                localStorage.setItem('school_jwt_token', response.data.token);
                localStorage.setItem('school_user', JSON.stringify(response.data.user));
                window.location.href = '/dashboard';
            } else {
                setError(response.data.message);
            }
        } catch (err) {
            setError('Invalid credentials or server error');
        }
    };

    return (
        <div className="min-h-screen flex font-sans bg-academic-ivory">
            {/* Left Column: Prestigious Visuals */}
            <div className="hidden lg:flex lg:w-3/5 relative overflow-hidden">
                <img 
                    src="/prestigious_university_building_1776941449980.png" 
                    alt="University Campus" 
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-academic-navy/60 backdrop-blur-[2px]"></div>
                
                <div className="relative z-10 p-20 flex flex-col justify-between h-full text-white">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white flex items-center justify-center rounded-lg shadow-xl">
                            <School size={28} className="text-academic-navy" />
                        </div>
                        <span className="text-2xl font-serif font-black tracking-widest uppercase">SIWES Academy</span>
                    </div>

                    <div>
                        <h1 className="text-7xl font-serif font-black mb-6 leading-tight">
                            Excellence in <br />
                            <span className="text-academic-gold italic">Higher Learning.</span>
                        </h1>
                        <p className="text-xl text-white/80 max-w-lg leading-relaxed font-light">
                            Welcome to the official SIWES Academy academic portal. Access your student records, 
                            manage enrollment, and monitor your academic journey with precision and ease.
                        </p>
                    </div>

                    <div className="flex items-center gap-8 text-sm font-semibold tracking-widest uppercase text-white/60">
                        <span className="flex items-center gap-2"><ShieldCheck size={16} /> Secure Portal</span>
                        <span>Est. 1924</span>
                        <span>Academic Integrity</span>
                    </div>
                </div>
            </div>

            {/* Right Column: Clean, Traditional Form */}
            <div className="w-full lg:w-2/5 flex flex-col justify-center px-8 md:px-20 py-12 bg-white shadow-[-20px_0_50px_rgba(0,0,0,0.05)] z-20">
                <div className="max-w-md mx-auto w-full">
                    <div className="mb-12">
                        <h2 className="text-4xl font-serif font-black text-academic-navy mb-3">Sign In</h2>
                        <p className="text-academic-slate font-medium">Please enter your authorized credentials to proceed.</p>
                    </div>

                    {error && (
                        <div className="mb-8 p-4 bg-academic-crimson/5 border-l-4 border-academic-crimson text-academic-crimson text-sm font-semibold animate-in fade-in slide-in-from-left-2">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-8">
                        <div className="space-y-3">
                            <label className="text-xs font-black text-academic-navy uppercase tracking-[0.2em]">Academic Email</label>
                            <div className="relative border-b-2 border-slate-200 focus-within:border-academic-navy transition-all py-2">
                                <Mail className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-transparent text-academic-navy font-semibold focus:outline-none placeholder:text-slate-300"
                                    placeholder="yourname@siwes.edu"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <label className="text-xs font-black text-academic-navy uppercase tracking-[0.2em]">Password</label>
                                <a href="#" className="text-[10px] font-black text-academic-gold uppercase tracking-widest hover:text-academic-navy transition-colors">Forgot Access?</a>
                            </div>
                            <div className="relative border-b-2 border-slate-200 focus-within:border-academic-navy transition-all py-2">
                                <Lock className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-transparent text-academic-navy font-semibold focus:outline-none placeholder:text-slate-300"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-5 bg-academic-navy hover:bg-academic-navy/90 text-white font-black rounded-none shadow-2xl shadow-academic-navy/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 uppercase tracking-[0.3em] text-sm group"
                        >
                            Authorize Entry
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>

                    <div className="mt-12 p-6 bg-slate-50 border-l-4 border-academic-gold">
                        <p className="text-[10px] font-black text-academic-navy uppercase tracking-widest mb-2">Student Authorization</p>
                        <p className="text-xs text-academic-slate leading-relaxed font-medium">
                            Use your institutional email and your **Matric Number** as your initial secure password.
                        </p>
                    </div>

                    <p className="mt-12 text-center text-academic-slate text-xs font-medium">
                        Confidential System. Unauthorized access is strictly prohibited under 
                        <span className="text-academic-navy font-bold"> Academic Article 4.</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
