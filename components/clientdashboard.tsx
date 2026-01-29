
import React, { useState, useRef, useEffect } from 'react';
import { 
  FileUp, BrainCircuit, ShieldCheck, User, Search, MessageSquare, 
  ChevronRight, AlertCircle, FileText, CheckCircle2, Clock, MapPin, Star,
  BookOpen, ChevronDown, ChevronUp, Check, Loader2
} from 'lucide-react';
import { AnalysisResult, LawyerProfile, CaseFile } from '../types';
import AnalysisSidebar from './AnalysisSidebar';

interface ClientDashboardProps {
  theme: 'light' | 'dark';
  contractText: string;
  setContractText: (text: string) => void;
  analysisResult: AnalysisResult | null;
  isAnalyzing: boolean;
  analysisProgress: number;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAnalyze: () => void;
  onConnectLawyer: (lawyer: LawyerProfile) => void;
}

const ClientDashboard: React.FC<ClientDashboardProps> = ({
  theme, contractText, setContractText, analysisResult, isAnalyzing, analysisProgress, onUpload, onAnalyze, onConnectLawyer
}) => {
  const isDark = theme === 'dark';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [expandedClause, setExpandedClause] = useState<number | null>(null);

  // Auto-trigger analysis when text is loaded but no result exists
  useEffect(() => {
    if (contractText && !analysisResult && !isAnalyzing) {
      onAnalyze();
    }
  }, [contractText, analysisResult, isAnalyzing, onAnalyze]);
  
  // Mock Data for Recommended Lawyers based on domain
  const getRecommendedLawyers = (analysis: AnalysisResult | null): LawyerProfile[] => {
    // In a real app, logic would filter based on analysis.summary OR analysis.important_clauses[0].category
    // For now, we simulate finding the 'Domain' from the first risk or clause
    const domain = analysis?.important_clauses?.[0]?.category || "General";
    
    const lawyers: LawyerProfile[] = [
      { id: 'l1', name: 'Adv. Priya Sharma', specialty: 'Corporate Law', experience: 12, rating: 4.9, location: 'New Delhi', availability: 'Available' },
      { id: 'l2', name: 'Adv. Rajesh Verma', specialty: 'Criminal Defense', experience: 18, rating: 4.8, location: 'Mumbai', availability: 'Busy' },
      { id: 'l3', name: 'Adv. Sarah John', specialty: 'Intellectual Property', experience: 8, rating: 4.7, location: 'Bangalore', availability: 'Available' },
    ];

    // Simple randomization for demo
    return lawyers.sort(() => 0.5 - Math.random()); 
  };

  const recommendations = getRecommendedLawyers(analysisResult);

  // Calculate timeline progress width
  const getProgressWidth = () => {
    if (!contractText) return '0%';
    if (analysisResult) return '100%';
    // While analyzing, animate from 50% (Node 2) to 100% (Node 3)
    if (isAnalyzing) return `${50 + (analysisProgress / 2)}%`;
    // If uploaded but waiting/ready, fill to Node 2 (50%)
    return '50%';
  };

  return (
    <div className={`flex flex-1 overflow-hidden h-full ${isDark ? 'bg-slate-950' : 'bg-slate-100/50'}`}>
      
      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-10">
          
          {/* Header */}
          <div>
            <h1 className={`text-3xl font-black tracking-tight mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>My Case Files</h1>
            <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Upload documents for instant legal assessment and expert connection.</p>
          </div>

          {/* Interactive Timeline */}
          <div className="relative py-4 px-2">
             {/* Line Container */}
             <div className="absolute top-1/2 left-14 right-14 h-1 -translate-y-1/2 z-0">
                {/* Background Track */}
                <div className={`absolute inset-0 rounded-full ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                {/* Active Progress */}
                <div 
                   className="absolute left-0 top-0 h-full bg-blue-500 rounded-full transition-all duration-1000 ease-out shadow-[0_0_12px_rgba(59,130,246,0.4)]"
                   style={{ width: getProgressWidth() }}
                ></div>
             </div>

             {/* Nodes Container */}
             <div className="relative z-10 flex items-center justify-between">
                {/* Node 1: Upload */}
                <div className="flex flex-col items-center gap-3 bg-transparent">
                   <div className={`w-12 h-12 rounded-full flex items-center justify-center border-[4px] transition-all duration-500 ${
                      contractText 
                      ? 'bg-blue-600 border-blue-600 text-white scale-110 shadow-xl shadow-blue-500/20' 
                      : (isDark ? 'bg-slate-900 border-slate-700 text-slate-500' : 'bg-white border-slate-200 text-slate-400')
                   }`}>
                      {contractText ? <Check className="w-5 h-5" /> : <FileUp className="w-5 h-5" />}
                   </div>
                   <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${contractText ? 'text-blue-500' : 'text-slate-500'}`}>Upload</span>
                </div>

                {/* Node 2: Analysis */}
                <div className="flex flex-col items-center gap-3 bg-transparent">
                   <div className={`w-12 h-12 rounded-full flex items-center justify-center border-[4px] transition-all duration-500 ${
                      analysisResult 
                      ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-500/20' 
                      : isAnalyzing 
                         ? 'bg-white border-blue-500 text-blue-500 scale-110 shadow-xl shadow-blue-500/20' 
                         : (isDark ? 'bg-slate-900 border-slate-700 text-slate-500' : 'bg-white border-slate-200 text-slate-400')
                   }`}>
                      {analysisResult ? <Check className="w-5 h-5" /> : isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <BrainCircuit className="w-5 h-5" />}
                   </div>
                   <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${analysisResult || isAnalyzing ? 'text-blue-500' : 'text-slate-500'}`}>Analysis</span>
                </div>

                {/* Node 3: Review */}
                <div className="flex flex-col items-center gap-3 bg-transparent">
                   <div className={`w-12 h-12 rounded-full flex items-center justify-center border-[4px] transition-all duration-500 ${
                      analysisResult 
                      ? 'bg-white border-blue-600 text-blue-600 scale-110 shadow-xl shadow-blue-500/20' 
                      : (isDark ? 'bg-slate-900 border-slate-700 text-slate-500' : 'bg-white border-slate-200 text-slate-400')
                   }`}>
                      <ShieldCheck className="w-5 h-5" />
                   </div>
                   <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${analysisResult ? 'text-blue-500' : 'text-slate-500'}`}>Review</span>
                </div>
             </div>
          </div>

          {/* Step 1: Upload & Analysis */}
          <section className="space-y-4">
            <div className="flex items-center gap-3 mb-2">
               <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${isDark ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white'}`}>1</div>
               <h3 className={`text-sm font-black uppercase tracking-widest ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>Case Evaluation</h3>
            </div>

            {!contractText ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-[2rem] p-12 text-center cursor-pointer transition-all hover:scale-[1.01] group ${isDark ? 'border-slate-700 bg-slate-900/50 hover:bg-slate-900 hover:border-blue-500/50' : 'border-slate-300 bg-white hover:border-blue-500/50 hover:shadow-lg'}`}
              >
                 <div className="mb-6 inline-flex p-6 rounded-full bg-blue-500/10 text-blue-500 group-hover:scale-110 transition-transform">
                    <FileUp className="w-10 h-10" />
                 </div>
                 <h3 className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>Upload Case Document</h3>
                 <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mb-6">PDF, DOCX supported</p>
                 <button className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${isDark ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-700'}`}>Browse Files</button>
                 <input type="file" ref={fileInputRef} className="hidden" onChange={onUpload} />
              </div>
            ) : (
               <div className={`rounded-[2rem] border p-8 flex items-center justify-between ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center gap-4">
                     <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                        <FileText className="w-6 h-6" />
                     </div>
                     <div>
                        <h4 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Document Loaded</h4>
                        <p className="text-xs text-slate-500">Ready for AI processing</p>
                     </div>
                  </div>
                  {!analysisResult && (
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                         Auto-Analyzing...
                      </span>
                      {isAnalyzing ? (
                         <div className={`px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 ${isDark ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-50 text-blue-600'}`}>
                            Processing {analysisProgress}% <BrainCircuit className="w-4 h-4 animate-pulse" />
                         </div>
                      ) : (
                         <button 
                           onClick={onAnalyze}
                           className={`px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 ${isDark ? 'bg-blue-600 text-white hover:bg-blue-500' : 'bg-slate-900 text-white hover:bg-black'}`}
                         >
                           Analyze Case <BrainCircuit className="w-4 h-4" />
                         </button>
                      )}
                    </div>
                  )}
               </div>
            )}
          </section>

          {/* Step 2: Results & Recommendations */}
          {analysisResult && (
             <section className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
                
                {/* AI Summary Card */}
                <div className={`p-8 rounded-[2rem] border relative overflow-hidden ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                   <div className="absolute top-0 right-0 p-4">
                      <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">Analysis Complete</span>
                   </div>
                   <h3 className={`text-lg font-black mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Case Summary</h3>
                   <p className={`text-sm leading-relaxed mb-6 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      "{analysisResult.summary.overview}"
                   </p>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                         <h4 className="text-[10px] font-black uppercase tracking-widest text-red-500 mb-2 flex items-center gap-2"><AlertCircle className="w-3 h-3" /> Violations Detected</h4>
                         <ul className="space-y-2">
                            {analysisResult.risks.slice(0, 2).map((r, i) => (
                               <li key={i} className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>• {r.issue_type}</li>
                            ))}
                         </ul>
                      </div>
                      <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                         <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-2 flex items-center gap-2"><Search className="w-3 h-3" /> Identified Domain</h4>
                         <p className={`text-lg font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>{analysisResult.important_clauses[0]?.category || "General Legal"}</p>
                      </div>
                   </div>
                </div>

                {/* Clauses and Definitions */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${isDark ? 'bg-indigo-600 text-white' : 'bg-indigo-600 text-white'}`}>i</div>
                     <h3 className={`text-sm font-black uppercase tracking-widest ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>Key Clauses & Definitions</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {analysisResult.important_clauses.map((clause, idx) => (
                        <div key={idx} className={`p-6 rounded-[1.5rem] border transition-all ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                           <div className="flex items-center justify-between mb-3">
                              <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>{clause.category}</span>
                           </div>
                           <h4 className={`text-sm font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>{clause.title}</h4>
                           <div className={`text-xs mb-4 p-3 rounded-xl ${isDark ? 'bg-slate-950 text-slate-300' : 'bg-slate-50 text-slate-600'}`}>
                              <span className="font-bold text-indigo-500">Meaning: </span> {clause.meaning}
                           </div>
                           
                           <button 
                             onClick={() => setExpandedClause(expandedClause === idx ? null : idx)}
                             className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 ${isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}
                           >
                             {expandedClause === idx ? 'Hide Original Text' : 'View Original Text'}
                             {expandedClause === idx ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                           </button>
                           
                           {expandedClause === idx && (
                             <p className={`mt-3 text-[11px] italic leading-relaxed p-3 border-l-2 ${isDark ? 'text-slate-400 border-slate-700' : 'text-slate-500 border-slate-300'}`}>
                               "{clause.clause_text}"
                             </p>
                           )}
                        </div>
                     ))}
                  </div>
                </div>

                {/* Lawyer Recommendations */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${isDark ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white'}`}>2</div>
                     <h3 className={`text-sm font-black uppercase tracking-widest ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>Top Lawyer Recommendations</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4">
                     {recommendations.map((lawyer) => (
                        <div key={lawyer.id} className={`p-6 rounded-[2rem] border flex items-center justify-between transition-all hover:shadow-xl hover:scale-[1.01] ${isDark ? 'bg-slate-900 border-slate-800 hover:border-blue-500/30' : 'bg-white border-slate-200 hover:border-blue-200'}`}>
                           <div className="flex items-center gap-5">
                              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>
                                 {lawyer.name.charAt(0)}
                              </div>
                              <div>
                                 <h4 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-slate-900'}`}>{lawyer.name}</h4>
                                 <div className="flex items-center gap-3 text-xs text-slate-500 font-medium uppercase tracking-wide mt-1">
                                    <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> {lawyer.specialty}</span>
                                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {lawyer.location}</span>
                                 </div>
                              </div>
                           </div>
                           
                           <div className="flex items-center gap-6">
                              <div className="text-right hidden md:block">
                                 <div className="flex items-center gap-1 justify-end text-amber-500 font-black">
                                    <Star className="w-3 h-3 fill-current" /> {lawyer.rating}
                                 </div>
                                 <span className="text-[10px] text-slate-500 font-bold uppercase">{lawyer.experience} Years Exp.</span>
                              </div>
                              <button 
                                onClick={() => onConnectLawyer(lawyer)}
                                className={`px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 transition-all active:scale-95 ${isDark ? 'bg-blue-600 text-white hover:bg-blue-500' : 'bg-slate-900 text-white hover:bg-black'}`}
                              >
                                Start Chat <MessageSquare className="w-4 h-4" />
                              </button>
                           </div>
                        </div>
                     ))}
                  </div>
                </div>

             </section>
          )}

        </div>
      </div>

    </div>
  );
};

export default ClientDashboard;
