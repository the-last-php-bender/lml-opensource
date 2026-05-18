import React, { useState, useEffect } from 'react';
import apiClient from '../services/axios';
import { CreditCard, ShieldCheck, Wallet, Loader2, CheckCircle2, Landmark, History } from 'lucide-react';

const PayFees = () => {
    const [amount, setAmount] = useState('50000');
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isCleared, setIsCleared] = useState(false);

    useEffect(() => {
        // Check for existing clearance
        const checkClearance = async () => {
            try {
                const user = JSON.parse(localStorage.getItem('school_user') || '{}');
                // We'll use a dashboard or profile endpoint to check status
                const response = await apiClient.get(`/dashboard/student/${user.student_id}`);
                if (response.data.status === 'success' && response.data.data.payment_status === 'success') {
                    setIsCleared(true);
                }
            } catch (err) {
                console.error("Status check failed", err);
            }
        };
        checkClearance();

        const script = document.createElement('script');
        script.src = "https://js.paystack.co/v1/inline.js";
        script.async = true;
        document.body.appendChild(script);
        return () => { document.body.removeChild(script); };
    }, []);

    const handlePayment = async () => {
        if (!window.PaystackPop) {
            setStatus({ type: 'error', message: 'Institutional Gateway Syncing: Please wait 2 seconds and try again.' });
            return;
        }

        setLoading(true);
        setStatus({ type: '', message: '' });

        try {
            const user = JSON.parse(localStorage.getItem('school_user') || '{}');
            const response = await apiClient.post('/payments/paystack/init', {
                student_id: user.student_id,
                email: user.email,
                amount: amount
            });

            if (response.data.status === 'success') {
                const pData = response.data.data;
                const handler = window.PaystackPop.setup({
                    key: 'pk_test_8480d337c97f14c39bdcd693eee483a9f0e15926',
                    email: user.email,
                    amount: amount * 100, // Kobo
                    ref: pData.reference,
                    onClose: () => {
                        setLoading(false);
                        setStatus({ type: 'error', message: 'Transaction abandoned by student.' });
                    },
                    callback: function(response) {
                        setLoading(true);
                        // Using an internal async wrapper to keep Paystack happy
                        const verifyPayment = async () => {
                            try {
                                const verify = await apiClient.post('/payments/paystack/verify', { reference: response.reference });
                                if (verify.data.status === 'success') {
                                    setStatus({ type: 'success', message: 'Institutional Clearance Granted. Your account is now active.' });
                                } else {
                                    setStatus({ type: 'error', message: 'Verification failed. Please contact the Bursary.' });
                                }
                            } catch (vErr) {
                                setStatus({ type: 'error', message: 'Verification gateway unreachable.' });
                            }
                            setLoading(false);
                        };
                        verifyPayment();
                    }
                });
                handler.openIframe();
            } else {
                setStatus({ type: 'error', message: response.data.message || 'Initialization failed.' });
                setLoading(false);
            }
        } catch (err) {
            console.error('Payment Error:', err);
            setStatus({ type: 'error', message: `Institutional Error: ${err.message || 'Gateway connection lost'}` });
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-academic-ivory py-20 px-4 flex flex-col items-center font-sans">
            <div className="max-w-4xl w-full">
                {/* Academic Financial Header */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-academic-navy text-academic-gold mb-6 shadow-2xl">
                        <Landmark size={40} />
                    </div>
                    <h1 className="text-5xl font-serif font-black text-academic-navy tracking-tight mb-3 italic">Bursary Department</h1>
                    <p className="text-academic-slate uppercase tracking-[0.3em] text-xs font-bold">Secure Financial Portal | SIWES Academy</p>
                </div>

                <div className="bg-white border border-slate-200 shadow-[0_50px_120px_rgba(0,0,0,0.06)] grid grid-cols-1 md:grid-cols-2">
                    {/* Left Side: Fee Details */}
                    <div className="p-12 md:border-r border-slate-100">
                        <h2 className="text-2xl font-serif font-black text-academic-navy mb-8 border-b-2 border-academic-gold inline-block">Tuition Authorization</h2>
                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black text-academic-slate uppercase tracking-widest block mb-2">Student Name</label>
                                <p className="text-lg font-bold text-academic-navy">{JSON.parse(localStorage.getItem('school_user') || '{}').name || 'Jonathan Student'}</p>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-academic-slate uppercase tracking-widest block mb-2">Academic Session</label>
                                <p className="text-lg font-bold text-academic-navy italic">{new Date().getFullYear()}/{new Date().getFullYear() + 1}</p>
                            </div>
                            <div className="pt-6 border-t border-slate-100">
                                <label className="text-[10px] font-black text-academic-slate uppercase tracking-widest block mb-2">Statement of Account</label>
                                <div className="flex items-center gap-2 text-academic-crimson">
                                    <History size={16} />
                                    <span className="text-xs font-bold uppercase tracking-widest">Pending Clearance</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Payment Form */}
                    <div className="p-12 bg-slate-50">
                        <div className="mb-10">
                            <label className="text-[10px] font-black text-academic-navy uppercase tracking-[0.2em] block mb-4">Amount to Remit (NGN)</label>
                            <div className="flex items-center gap-3 border-b-4 border-academic-navy pb-2">
                                <span className="text-4xl font-serif font-black text-academic-navy">₦</span>
                                <input 
                                    type="number" 
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="text-4xl font-serif font-black text-academic-navy bg-transparent outline-none w-full"
                                />
                            </div>
                        </div>

                        <div className="space-y-4 mb-10">
                            <div className="flex items-center gap-3 text-academic-slate">
                                <ShieldCheck size={18} className="text-academic-gold" />
                                <span className="text-xs font-bold uppercase tracking-widest">Remita Secure Gateway</span>
                            </div>
                            <div className="flex items-center gap-3 text-academic-slate">
                                <CreditCard size={18} />
                                <span className="text-xs font-bold uppercase tracking-widest">Authorized Transaction</span>
                            </div>
                        </div>

                        {status.message && (
                            <div className={`mb-8 p-4 border-l-4 text-xs font-black uppercase tracking-widest ${
                                status.type === 'success' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-red-50 border-red-500 text-red-800'
                            }`}>
                                {status.message}
                            </div>
                        )}

                        {isCleared ? (
                            <div className="bg-academic-navy text-academic-gold p-8 border-l-8 border-academic-gold shadow-2xl flex flex-col items-center text-center animate-in fade-in zoom-in duration-500">
                                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4">
                                    <ShieldCheck size={32} className="text-academic-gold" />
                                </div>
                                <h3 className="text-lg font-serif font-black italic uppercase tracking-wider mb-2">Financial Clearance Verified</h3>
                                <p className="text-[10px] font-bold text-white/60 uppercase tracking-[0.2em]">Institutional Access Fully Authorized</p>
                            </div>
                        ) : (
                            <button
                                onClick={handlePayment}
                                disabled={loading}
                                className="w-full py-6 bg-academic-navy hover:bg-academic-navy/90 text-white font-black uppercase tracking-[0.4em] text-xs transition-all flex items-center justify-center gap-3 shadow-2xl active:scale-95"
                            >
                                {loading ? <Loader2 className="animate-spin" size={20} /> : 'Process Remittance'}
                            </button>
                        )}
                    </div>
                </div>

                <div className="mt-12 text-center">
                    <p className="text-academic-slate text-[10px] font-bold uppercase tracking-[0.3em]">
                        Issued by the SIWES Academy Office of Financial Affairs
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PayFees;
