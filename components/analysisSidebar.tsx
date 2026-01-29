
import React, { useState } from 'react';
import { AnalysisResult, RiskLevel, IssueType, FlaggedIssue, IdentifiedClause } from '../types';
import { AlertCircle, CheckCircle, Info, ShieldAlert, ArrowRight, FileText, Scale, TrendingUp, BookOpen, Layers, Search, ChevronDown, CalendarDays, Loader2, Sparkles, Binary } from 'lucide-react';
import CourtCalendar from './CourtCalendar';

interface AnalysisSidebarProps {
  result: AnalysisResult | null;
  isLoading: boolean;
  progress?: number;
  onApplyEdit: (oldText: string, newText: string) => void;
  onHighlightClause: (text: string) => void;
  theme: 'light' | 'dark';
}

const AnalysisSidebar: React.FC<AnalysisSidebarProps> = ({ result, isLoading, progress = 0, onApplyEdit, onHighlightClause, theme }) => {
  const [activeTab, setActiveTab] = useState<'risks' | 'clauses' | 'calendar'>('risks');
  const isDark = theme === 'dark';

  if (isLoading) {
    return (
      <div className={`p-8 space-y-8 h-full animate-in fade-in transition-colors duration-300 flex flex-col ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
        <div className="space-y-6">
           <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <Sparkles className="w-4 h-4 text-blue-500 animate-pulse" />
                   <span className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Intelligence Scan</span>
                </div>
                <span className="text-[10px] font-black text-blue-500 uppercase">{progress}% Complete</span>
              </div>
              <div className={`w-full h-2 rounded-full ${isDark ? 'bg-slate-800' : 'bg-slate-100'} overflow-hidden shadow-inner`}>
                <div className="h-full bg-blue-600 transition-all duration-300 relative" style={{ width: `${progress}%` }}>
                   <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_1.5s_infinite]"></div>
                </div>
              </div>
           </div>
           
           <div className="space-y-4">
              <div className="flex items-start gap-3">
                 <Loader2 className="w-4 h-4 text-blue-500 animate-spin shrink-0 mt-0.5" />
                 <div className="flex flex-col gap-1">
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                       {progress < 25 ? 'Deconstructing Document Architecture...' : 
                        progress < 50 ? 'Cross-referencing Clause Dictionary...' :
                        progress < 75 ? 'Mapping Institutional Policy Deviations...' :
                        progress < 95 ? 'Analyzing Liability Thresholds...' :
                        'Finalizing Intelligence Report...'}
                    </span>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">AI processing active at workstation level</p>
                 </div>
              </div>
              <div className={`h-40 rounded-[2rem] border-2 border-dashed flex items-center justify-center p-8 text-center transition-colors duration-500 ${isDark ? 'bg-slate-800/30 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                 <div className="space-y-3">
                    <div className="flex justify-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]"></div>
                       <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.15s]"></div>
                       <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce"></div>
                    </div>
                    <p className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                       {progress < 40 ? 'Detecting PII Masks...' : progress < 80 ? 'Validating Suggested Edits...' : 'Compiling Risk Score...'}
                    </p>
                 </div>
              </div>
           </div>
        </div>
        
        <div className="flex-1 space-y-6 overflow-hidden relative">
          <div className={`h-2 rounded w-1/2 mb-4 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}></div>
          {[1, 2, 3].map(i => (
            <div key={i} className={`h-40 rounded-[2.5rem] border relative overflow-hidden transition-all ${isDark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50/50 border-slate-100'}`}>
               <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-[shimmer_2s_infinite]"></div>
            </div>
          ))}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-900 to-transparent pointer-events-none"></div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (activeTab === 'calendar') {
      return <CourtCalendar theme={theme} />;
    }

    if (!result) {
      return (
        <div className={`p-10 text-center flex flex-col items-center justify-center h-full transition-all duration-300 hover:shadow-inner ${isDark ? 'bg-slate-950/40' : 'bg-slate-50/20'}`}>
          <div className={`mb-8 p-10 rounded-[3rem] border shadow-xl transform transition-transform duration-500 hover:scale-110 ${isDark ? 'bg-slate-800 border-slate-700 shadow-slate-950/50' : 'bg-white border-slate-100 shadow-slate-200/50'}`}>
            <Scale className={`w-16 h-16 ${isDark ? 'text-slate-700' : 'text-slate-200'}`} />
          </div>
          <h3 className={`text-xl font-black mb-3 tracking-tight ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Intelligence Ready</h3>
          <p className={`text-sm max-w-[280px] leading-relaxed font-medium ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            Upload your document to generate the compliance score and risk map.
          </p>
        </div>
      );
    }

    if (activeTab === 'risks') {
      const riskScore = Math.min(100, result.risks.length * 10);
      return (
        <>
          <section className={`p-8 border-b transition-all duration-500 ${isDark ? 'border-slate-800 bg-gradient-to-b from-slate-800/20 to-slate-900' : 'border-slate-50 bg-gradient-to-b from-slate-50/50 to-white'}`}>
            <div className="flex items-end justify-between mb-4">
               <div>
                 <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Risk Exposure</p>
                 <h3 className={`text-4xl font-black transition-all duration-300 ${isDark ? 'text-white group-hover:text-red-400' : 'text-slate-900 group-hover:text-red-600'}`}>{riskScore}%</h3>
               </div>
               <TrendingUp className={`w-8 h-8 ${riskScore > 50 ? 'text-red-500' : riskScore > 20 ? 'text-amber-500' : 'text-emerald-500'} opacity-30 transform transition-transform duration-700 group-hover:-rotate-12`} />
            </div>
            <div className={`w-full h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'} shadow-inner`}>
               <div 
                 className={`h-full transition-all duration-1000 ${riskScore > 60 ? 'bg-red-500' : riskScore > 30 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                 style={{ width: `${riskScore}%` }}
               ></div>
            </div>
          </section>

          <section className="p-8 space-y-6">
            <div className="flex items-center gap-2 mb-2">
               <CheckCircle className={`w-4 h-4 ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`} />
               <h3 className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`}>Executive Summary</h3>
            </div>
            <div className={`rounded-3xl p-6 border relative overflow-hidden group/card transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${isDark ? 'bg-indigo-900/10 border-indigo-900/40' : 'bg-indigo-50/30 border-indigo-100'}`}>
              <p className={`text-sm leading-[1.8] font-semibold italic relative ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                "{result.summary.overview}"
              </p>
            </div>
          </section>

          <section className="p-8 space-y-6">
            <div className="flex items-center gap-2">
               <ShieldAlert className="w-4 h-4 text-red-500" />
               <h3 className="text-[10px] font-black uppercase text-red-500 tracking-[0.2em]">Flagged Risks</h3>
            </div>
            <div className="space-y-4">
              {result.risks.map((risk, idx) => (
                <div 
                  key={idx} 
                  id={`risk-${btoa(risk.clause_text).substring(0, 12)}`}
                  className={`group/risk relative border rounded-[2rem] p-6 transition-all duration-300 hover:shadow-2xl cursor-pointer ${isDark ? 'bg-slate-800 border-slate-700 hover:border-blue-900/50 hover:bg-slate-800/80' : 'bg-white border-slate-100 hover:border-blue-100'}`}
                  onClick={() => onHighlightClause(risk.clause_text)}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                      risk.risk_level === 'High' 
                        ? (isDark ? 'bg-red-500/20 text-red-400' : 'bg-red-50 text-red-600') 
                        : (isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-50 text-amber-600')
                    }`}>
                      {risk.risk_level} Risk
                    </div>
                  </div>
                  <h4 className={`text-[13px] font-black mb-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{risk.issue_type}</h4>
                  <p className={`text-xs leading-relaxed font-medium mb-6 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{risk.explanation}</p>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onApplyEdit(risk.clause_text, risk.suggested_edit); }}
                    className={`w-full flex items-center justify-center gap-3 text-white text-[10px] font-black py-3 rounded-2xl transition-all ${isDark ? 'bg-slate-700 hover:bg-blue-600' : 'bg-slate-900 hover:bg-blue-600'}`}
                  >
                    Remediate <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </>
      );
    }

    return (
      <section className="p-8 space-y-8 animate-in slide-in-from-right-4 duration-300">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
             <Layers className={`w-4 h-4 ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`} />
             <h3 className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`}>Clause Dictionary</h3>
          </div>
          <p className={`text-[11px] font-medium ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Key legal mechanics identified and decoded from your document.</p>
        </div>

        <div className="space-y-6">
          {result.important_clauses.map((clause, idx) => (
            <div 
              key={idx}
              id={`clause-${btoa(clause.clause_text).substring(0, 12)}`}
              className={`group/clause relative border rounded-[2.5rem] p-6 transition-all duration-300 hover:shadow-xl cursor-pointer ${isDark ? 'bg-slate-800/40 border-slate-700 hover:bg-slate-800/80 hover:border-indigo-900/50' : 'bg-slate-50 border-slate-100 hover:bg-white hover:border-indigo-100'}`}
              onClick={() => onHighlightClause(clause.clause_text)}
            >
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${isDark ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-indigo-50 text-indigo-600 border border-indigo-100'}`}>
                  {clause.category}
                </span>
              </div>
              
              <h4 className={`text-[14px] font-black mb-3 flex items-center justify-between ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                {clause.title}
                <ChevronDown className={`w-4 h-4 transition-transform duration-300 group-hover/clause:-rotate-90 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
              </h4>

              <div className="space-y-4">
                <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                   <div className="flex items-center gap-2 mb-1.5">
                      <Search className="w-3 h-3 text-indigo-500" />
                      <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">Plain Meaning</span>
                   </div>
                   <p className={`text-[11px] font-bold leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{clause.meaning}</p>
                </div>

                <div className="pt-2">
                   <p className={`text-[9px] font-black uppercase tracking-widest mb-2 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>Found Text</p>
                   <p className={`text-[11px] leading-relaxed italic line-clamp-2 group-hover/clause:line-clamp-none transition-all ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                     "{clause.clause_text}"
                   </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className={`flex flex-col h-full relative transition-all duration-300 hover:shadow-[-20px_0_40px_rgba(0,0,0,0.03)] group ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      {/* Sidebar Header */}
      <div className={`p-6 border-b flex flex-col gap-4 transition-colors duration-300 ${isDark ? 'bg-slate-900 border-slate-800 group-hover:bg-slate-800/50' : 'bg-white border-slate-100 group-hover:bg-slate-50/30'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg transition-transform duration-300 group-hover:scale-110 ${isDark ? 'bg-blue-600' : 'bg-slate-900'}`}>
               <FileText className="w-4 h-4 text-white" />
            </div>
            <h2 className={`font-black text-xs uppercase tracking-[0.15em] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Intelligence Hub</h2>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-slate-400 uppercase leading-none">Status</span>
            <span className="text-[11px] text-emerald-500 font-bold flex items-center gap-1.5 mt-1">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> Active
            </span>
          </div>
        </div>

        {/* Tab Controls */}
        <div className={`flex p-1 rounded-xl ${isDark ? 'bg-slate-950/50' : 'bg-slate-100'}`}>
          <button 
            onClick={() => setActiveTab('risks')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'risks' ? (isDark ? 'bg-slate-800 text-blue-400 shadow-lg' : 'bg-white text-blue-600 shadow-sm') : 'text-slate-500 hover:text-slate-700'}`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> Risks
          </button>
          <button 
            onClick={() => setActiveTab('clauses')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'clauses' ? (isDark ? 'bg-slate-800 text-indigo-400 shadow-lg' : 'bg-white text-indigo-600 shadow-sm') : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Layers className="w-3.5 h-3.5" /> Clauses
          </button>
          <button 
            onClick={() => setActiveTab('calendar')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'calendar' ? (isDark ? 'bg-slate-800 text-emerald-400 shadow-lg' : 'bg-white text-emerald-600 shadow-sm') : 'text-slate-500 hover:text-slate-700'}`}
          >
            <CalendarDays className="w-3.5 h-3.5" /> Registry
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {renderContent()}
      </div>
      
      {/* Footer Advisory */}
      <div className={`p-6 border-t flex items-start gap-4 transition-colors duration-500 ${isDark ? 'bg-slate-900 border-slate-800 hover:bg-slate-800/50' : 'bg-slate-50 border-slate-100 hover:bg-white'}`}>
        <AlertCircle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
        <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
          <strong className={`${isDark ? 'text-slate-200' : 'text-slate-900'} uppercase`}>Notice:</strong> AI decision support. Not legal advice.
        </p>
      </div>
    </div>
  );
};

export default AnalysisSidebar;
