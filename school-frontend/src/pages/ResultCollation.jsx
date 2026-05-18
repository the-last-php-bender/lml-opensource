import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Download, GraduationCap, Award, FileSpreadsheet, FileText, ChevronLeft, Loader2, Table } from 'lucide-react';
import apiClient from '../services/axios';

const ResultCollation = () => {
    const { studentId } = useParams();
    const navigate = useNavigate();
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user] = useState(JSON.parse(localStorage.getItem('school_user') || '{}'));

    useEffect(() => {
        fetchResults();
    }, [studentId]);

    const fetchResults = async () => {
        try {
            const sid = studentId || user.student_id || user.id;
            const res = await apiClient.get(`/results/collate/${sid}`);
            setResults(res.data.data);
        } catch (err) {
            console.error('Collation failed');
        } finally {
            setLoading(false);
        }
    };

    // Group results by Level and then by Semester
    const groupedResults = results.reduce((acc, res) => {
        const level = res.level || '100';
        if (!acc[level]) acc[level] = {};
        if (!acc[level][res.semester]) acc[level][res.semester] = [];
        acc[level][res.semester].push(res);
        return acc;
    }, {});

    const calculateGPA = (semesterResults) => {
        if (!semesterResults || semesterResults.length === 0) return "0.00";
        const totalGP = semesterResults.reduce((sum, res) => sum + parseFloat(res.gp), 0);
        return (totalGP / semesterResults.length).toFixed(2);
    };

    const calculateCGPA = (upToLevel, upToSemester) => {
        let totalGP = 0;
        let count = 0;
        
        Object.keys(groupedResults).forEach(level => {
            if (parseInt(level) <= parseInt(upToLevel)) {
                Object.keys(groupedResults[level]).forEach(sem => {
                    if (parseInt(level) < parseInt(upToLevel) || parseInt(sem) <= parseInt(upToSemester)) {
                        groupedResults[level][sem].forEach(res => {
                            totalGP += parseFloat(res.gp);
                            count++;
                        });
                    }
                });
            }
        });

        return count > 0 ? (totalGP / count).toFixed(2) : "0.00";
    };

    const exportToCSV = () => {
        const headers = "Level,Semester,Subject,Code,Score,Grade,GP\n";
        const rows = results.map(r => `${r.level},${r.semester},${r.subject_name},${r.subject_code},${r.score},${r.grade},${r.gp}`).join("\n");
        const blob = new Blob([headers + rows], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('href', url);
        a.setAttribute('download', `Academic_Transcript_${user.name}.csv`);
        a.click();
    };

    if (loading) return (
        <div className="min-h-screen bg-academic-ivory flex items-center justify-center">
            <Loader2 className="animate-spin text-academic-navy" size={48} />
        </div>
    );

    return (
        <div className="p-8 md:p-16">
            <div className="max-w-6xl mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-16 border-b-2 border-slate-200 pb-10">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <GraduationCap className="text-academic-gold" size={32} />
                            <span className="text-xs font-black uppercase tracking-[0.4em] text-academic-navy">Official Transcript</span>
                        </div>
                        <h1 className="text-5xl font-serif font-black text-academic-navy tracking-tight uppercase">Academic Collation</h1>
                    </div>
                    <div className="bg-academic-navy text-white p-8 shadow-2xl flex flex-col items-center min-w-[220px]">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-academic-gold mb-2">Final CGPA</span>
                        <span className="text-6xl font-serif font-black tracking-tighter">
                            {calculateCGPA(999, 2)}
                        </span>
                    </div>
                </header>

                <div className="space-y-16">
                    {Object.keys(groupedResults).sort().map(level => (
                        <div key={level} className="space-y-8">
                            <h2 className="text-3xl font-serif font-black text-academic-navy flex items-center gap-4">
                                <span className="bg-academic-navy text-white px-4 py-1 text-sm font-sans">{level}L</span>
                                Academic Performance Level
                            </h2>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                {[ '1', '2' ].map(semester => (
                                    groupedResults[level][semester] && (
                                        <div key={semester} className="bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                                            <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                                                <h3 className="text-[10px] font-black text-academic-navy uppercase tracking-widest">
                                                    Semester {semester === '1' ? 'First' : 'Second'}
                                                </h3>
                                                <div className="flex gap-4 text-[10px] font-black uppercase">
                                                    <span className="text-academic-gold">GPA: {calculateGPA(groupedResults[level][semester])}</span>
                                                    <span className="text-academic-navy">CGPA: {calculateCGPA(level, semester)}</span>
                                                </div>
                                            </div>
                                            
                                            <div className="flex-1 overflow-x-auto">
                                                <table className="w-full text-left text-xs">
                                                    <thead>
                                                        <tr className="bg-slate-100/30">
                                                            <th className="p-4 font-black text-academic-slate uppercase tracking-widest">Course</th>
                                                            <th className="p-4 font-black text-academic-slate uppercase tracking-widest text-center">Grade</th>
                                                            <th className="p-4 font-black text-academic-slate uppercase tracking-widest text-right">Points</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-50">
                                                        {groupedResults[level][semester].map((res, i) => (
                                                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                                                                <td className="p-4">
                                                                    <p className="font-bold text-academic-navy">{res.subject_name}</p>
                                                                    <p className="text-[9px] font-black text-academic-gold uppercase">{res.subject_code}</p>
                                                                </td>
                                                                <td className="p-4 text-center">
                                                                    <span className="font-serif font-black">{res.grade}</span>
                                                                </td>
                                                                <td className="p-4 text-right font-bold text-academic-navy">{res.gp}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-20 flex justify-center gap-6">
                    <button onClick={exportToCSV} className="px-12 py-5 bg-white border-2 border-academic-navy text-academic-navy text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3 hover:bg-academic-navy hover:text-white transition-all shadow-xl">
                        <FileSpreadsheet size={16} /> Export Academic CSV
                    </button>
                    <button className="px-12 py-5 bg-academic-gold text-white text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3 hover:bg-academic-navy transition-all shadow-xl">
                        <Award size={16} /> Request Official Transcript
                    </button>
                </div>

                {results.length === 0 && (
                    <div className="p-20 text-center text-academic-slate italic text-sm">
                        No academic records identified for this institutional profile.
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResultCollation;
