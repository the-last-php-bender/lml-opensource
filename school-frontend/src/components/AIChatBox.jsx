import React, { useState, useRef, useEffect } from 'react';
import apiClient from '../services/axios';
import { MessageSquare, Send, X, Bot, User, Loader2, MinusCircle, ShieldCheck } from 'lucide-react';

const AIChatBox = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'ai', text: 'Good day. I am your SIWES Academy academic assistant. How may I facilitate your inquiries today?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const user = JSON.parse(localStorage.getItem('school_user') || '{}');
        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await apiClient.post('/ai/chat', { 
                prompt: input,
                context: {
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    student_id: user.student_id
                }
            });
            if (response.data.status === 'success') {
                setMessages(prev => [...prev, { role: 'ai', text: response.data.data.message }]);
            } else {
                setMessages(prev => [...prev, { role: 'ai', text: 'I apologize, but I am currently unable to access the academic registry.' }]);
            }
        } catch (err) {
            setMessages(prev => [...prev, { role: 'ai', text: 'An error occurred while communicating with the server.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-10 right-10 z-50 font-sans">
            {/* Academic Floating Toggle */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-20 h-20 bg-academic-navy hover:bg-academic-navy/90 text-academic-gold rounded-none shadow-[0_20px_50px_rgba(0,0,0,0.2)] flex items-center justify-center transition-all hover:-translate-y-2 active:scale-95 border-b-4 border-academic-gold group"
                >
                    <MessageSquare size={32} />
                    <div className="absolute -top-2 -right-2 bg-academic-crimson text-white text-[8px] font-black px-2 py-1 uppercase tracking-widest border border-white">Online</div>
                </button>
            )}

            {/* Academic Chat Window */}
            {isOpen && (
                <div className="w-[450px] h-[650px] bg-white border border-slate-200 shadow-[0_50px_100px_rgba(0,0,0,0.2)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-300">
                    {/* Header: Institutional Branding */}
                    <div className="p-8 bg-academic-navy text-white flex items-center justify-between shadow-xl relative">
                        <div className="absolute bottom-0 left-0 w-full h-1 bg-academic-gold"></div>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/10 flex items-center justify-center border border-white/20">
                                <ShieldCheck size={28} className="text-academic-gold" />
                            </div>
                            <div>
                                <h3 className="font-serif font-black text-lg tracking-tight italic">Academic Assistant</h3>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50">SIWES Academy Intelligence</p>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-2 transition-colors">
                            <X size={24} />
                        </button>
                    </div>

                    {/* Registry Message Area */}
                    <div 
                        ref={scrollRef}
                        className="flex-1 overflow-y-auto p-8 space-y-6 bg-academic-ivory/30"
                    >
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                    <div className={`w-10 h-10 flex-shrink-0 flex items-center justify-center font-black text-xs ${
                                        msg.role === 'user' ? 'bg-academic-gold text-academic-navy' : 'bg-academic-navy text-white'
                                    }`}>
                                        {msg.role === 'user' ? 'US' : 'AI'}
                                    </div>
                                    <div className={`p-5 text-sm leading-relaxed shadow-sm border ${
                                        msg.role === 'user' 
                                            ? 'bg-academic-navy text-white border-academic-navy' 
                                            : 'bg-white text-academic-navy border-slate-200 font-medium'
                                    }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="flex gap-4 max-w-[85%]">
                                    <div className="w-10 h-10 bg-academic-navy flex items-center justify-center text-white">
                                        AI
                                    </div>
                                    <div className="p-5 bg-white text-academic-slate border border-slate-200 flex items-center gap-3">
                                        <Loader2 size={16} className="animate-spin text-academic-gold" />
                                        <span className="text-[10px] font-black uppercase tracking-widest italic">Reviewing Archives...</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Authorized Input Area */}
                    <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-100">
                        <div className="relative flex items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Inquire about academic records..."
                                className="w-full bg-slate-50 border-b-2 border-slate-200 text-academic-navy text-sm pl-4 pr-16 py-5 focus:outline-none focus:border-academic-navy transition-all font-semibold"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || loading}
                                className="absolute right-0 p-4 text-academic-navy hover:text-academic-gold disabled:opacity-30 transition-all"
                            >
                                <Send size={24} />
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default AIChatBox;
