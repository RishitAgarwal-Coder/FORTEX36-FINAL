
import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { analyzeContract, maskPII, unmaskText } from './services/geminiService';
import { AnalysisResult, PIIPlaceholder, FlaggedIssue, CustomPIIPattern, PIISettings, PIIType, UserRole, LawyerProfile } from './types';
import AnalysisSidebar from './components/AnalysisSidebar';
import ProfileView from './components/ProfileView';
import LoginPage from './components/LoginPage';
import ClientDashboard from './components/ClientDashboard';
import ChatInterface from './components/ChatInterface';
import { 
  FileText, BookOpen, ShieldCheck, Download, RefreshCcw, Lock, Upload, 
  Loader2, AlertCircle, Sparkles, X, ChevronRight, PenTool, Eye, LayoutGrid, FileUp,
  Sun, Moon, LogOut, User, Calendar, Quote, Coffee, Heart, Link as LinkIcon, Globe, MousePointer2,
  Maximize2, ArrowUpRight, Zap, Target, Settings, Plus, Trash2, Shield, ScanLine, BrainCircuit, Clock
} from 'lucide-react';
import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import { MOCK_CONTRACT, MOCK_POLICY } from './constants';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.10.38/build/pdf.worker.mjs`;

interface TooltipState {
  x: number;
  y: number;
  risk: FlaggedIssue;
}

const WelcomeScreen: React.FC<{ theme: 'light' | 'dark'; onComplete: () => void; userName: string }> = ({ theme, onComplete, userName }) => {
  const isDark = theme === 'dark';
  const [show, setShow] = useState(false);
  
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  useEffect(() => {
    setShow(true);
    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(onComplete, 500);
    }, 4000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-all duration-700 ${isDark ? 'bg-slate-950' : 'bg-[#F1F5F9]'}`}>
      <div className={`transform transition-all duration-1000 flex flex-col items-center max-w-2xl px-8 text-center ${show ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'}`}>
        <div className="relative mb-10">
          <div className="absolute -inset-4 bg-blue-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
          <ShieldCheck className="w-20 h-20 text-blue-600 relative z-10" />
        </div>
        
        <h1 className={`text-5xl font-black tracking-tighter mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Welcome, {userName}
        </h1>
        
        <div className={`flex items-center gap-3 px-6 py-2 mb-10 rounded-full border shadow-sm ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <Calendar className="w-4 h-4 text-blue-500" />
          <span className={`text-xs font-black uppercase tracking-[0.2em] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {today}
          </span>
        </div>
        
        <div className="mt-16 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce"></div>
        </div>
      </div>
    </div>
  );
};

// ... GoodbyeScreen can remain the same ...
const GoodbyeScreen: React.FC<{ theme: 'light' | 'dark'; onComplete: () => void }> = ({ theme, onComplete }) => {
  const isDark = theme === 'dark';
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(true);
    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(onComplete, 500);
    }, 4000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-all duration-1000 ${isDark ? 'bg-slate-900' : 'bg-[#E2E8F0]'}`}>
      <div className={`transform transition-all duration-1000 flex flex-col items-center max-w-2xl px-8 text-center ${show ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'}`}>
        <div className="relative mb-10">
          <div className="absolute -inset-4 bg-emerald-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
          <Coffee className="w-20 h-20 text-emerald-600 relative z-10" />
        </div>
        <h1 className={`text-5xl font-black tracking-tighter mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Session Terminated
        </h1>
        <div className={`flex items-center gap-3 px-6 py-2 rounded-full border shadow-sm ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'}`}>
          <Heart className="w-4 h-4 text-red-500 fill-red-500" />
          <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Securely Closing
          </span>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('vakil-theme') as 'light' | 'dark') || 'light';
  });
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('vakil-auth') === 'true';
  });
  const [userRole, setUserRole] = useState<UserRole>(() => {
     return (localStorage.getItem('vakil-role') as UserRole) || 'lawyer';
  });

  const [showWelcome, setShowWelcome] = useState(false);
  const [showGoodbye, setShowGoodbye] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  
  const [contractText, setContractText] = useState<string>('');
  const [policyText, setPolicyText] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isDraggingContract, setIsDraggingContract] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Chat State
  const [activeChatLawyer, setActiveChatLawyer] = useState<LawyerProfile | null>(null);
  
  // Session Management
  const SESSION_TIMEOUT = 30 * 60 * 1000; 
  const WARNING_THRESHOLD = 5 * 60 * 1000;
  const [showSessionWarning, setShowSessionWarning] = useState(false);
  const lastActivityRef = useRef(Date.now());

  // PII Management
  const [isPIIEnabled, setIsPIIEnabled] = useState(true);
  const [piiSettings, setPiiSettings] = useState<PIISettings>(() => {
    const saved = localStorage.getItem('vakil-pii-settings');
    if (saved) return JSON.parse(saved);
    return {
      enabledTypes: {
        NAME: true,
        DATE: true,
        AMOUNT: true,
        ADDRESS: true,
        EMAIL: true,
        PHONE: true,
        IP: true,
        CUSTOM: true
      },
      customPatterns: []
    };
  });
  
  const [placeholders, setPlaceholders] = useState<PIIPlaceholder[]>([]);
  const [activeTooltip, setActiveTooltip] = useState<TooltipState | null>(null);
  const [hoverTooltip, setHoverTooltip] = useState<TooltipState | null>(null);
  const [isEditMode, setIsEditMode] = useState(true);

  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const policyInputRef = useRef<HTMLInputElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('vakil-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('vakil-pii-settings', JSON.stringify(piiSettings));
  }, [piiSettings]);

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    localStorage.setItem('vakil-role', role);
    setIsLoggedIn(true);
    setShowWelcome(true);
    lastActivityRef.current = Date.now();
    localStorage.setItem('vakil-auth', 'true');
  };

  const handleLogoutInitiate = useCallback(() => {
    setShowGoodbye(true);
  }, []);

  const handleLogoutFinal = () => {
    setIsLoggedIn(false);
    setShowGoodbye(false);
    localStorage.removeItem('vakil-auth');
    localStorage.removeItem('vakil-role');
    setAnalysisResult(null);
    setContractText('');
    setShowProfile(false);
    setShowSessionWarning(false);
    setActiveChatLawyer(null);
  };

  // ... (Session Monitor Logic - Same as before) ...
  useEffect(() => {
    if (!isLoggedIn || showGoodbye) return;

    const updateActivity = () => {
      lastActivityRef.current = Date.now();
      setShowSessionWarning(prev => (prev ? false : prev));
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
    events.forEach(event => window.addEventListener(event, updateActivity));

    const checkInterval = setInterval(() => {
      const now = Date.now();
      const inactiveDuration = now - lastActivityRef.current;
      
      if (inactiveDuration > SESSION_TIMEOUT) {
        handleLogoutInitiate();
        clearInterval(checkInterval);
      } else if (inactiveDuration > (SESSION_TIMEOUT - WARNING_THRESHOLD)) {
        setShowSessionWarning(prev => !prev ? true : prev);
      }
    }, 1000);

    return () => {
      events.forEach(event => window.removeEventListener(event, updateActivity));
      clearInterval(checkInterval);
    };
  }, [isLoggedIn, showGoodbye, handleLogoutInitiate]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  // ... (processBuffer, processFile logic - Same as before) ...
  const processBuffer = async (buffer: ArrayBuffer, fileName: string, target: 'contract' | 'policy') => {
    const name = fileName.toLowerCase();
    let extractedText = '';
    
    if (name.endsWith('.docx')) {
      const result = await mammoth.extractRawText({ arrayBuffer: buffer });
      extractedText = result.value;
    } else if (name.endsWith('.pdf')) {
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        fullText += content.items.map((item: any) => item.str).join(' ') + '\n';
      }
      extractedText = fullText.trim();
    } else {
      const decoder = new TextDecoder('utf-8');
      extractedText = decoder.decode(buffer);
    }

    if (target === 'contract') { 
      // Clear previous analysis result to indicate a new file
      setAnalysisResult(null);
      setContractText(extractedText); 
      setIsEditMode(true); 
    } else {
      setPolicyText(extractedText);
    }
  };

  const processFile = async (file: File, target: 'contract' | 'policy') => {
    setIsExtracting(true);
    setError(null);
    try {
      const buffer = await file.arrayBuffer();
      await processBuffer(buffer, file.name, target);
    } catch (err: any) {
      setError(`Extraction Error: ${err.message}`);
    } finally { 
      setIsExtracting(false); 
    }
  };

  const onDropContract = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDraggingContract(false);
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file, 'contract');
  };

  // ... (handleRunAnalysis logic - Same as before) ...
  const handleRunAnalysis = async () => {
    if (!contractText.trim()) {
      setError("Document is empty. Please upload or paste text.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setError(null);
    setActiveTooltip(null);
    setHoverTooltip(null);

    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 95) return prev;
        return prev + Math.floor(Math.random() * 5) + 1;
      });
    }, 400);

    try {
      let textToProcess = contractText;
      let activePlaceholders: PIIPlaceholder[] = [];

      if (isPIIEnabled) {
        const { maskedText, placeholders: p } = maskPII(contractText, piiSettings);
        textToProcess = maskedText;
        activePlaceholders = p;
        setPlaceholders(p);
      }

      const result = await analyzeContract(textToProcess, policyText);

      if (isPIIEnabled && activePlaceholders.length > 0) {
        result.summary.overview = unmaskText(result.summary.overview, activePlaceholders);
        result.risks = result.risks.map(risk => ({
          ...risk,
          clause_text: unmaskText(risk.clause_text, activePlaceholders),
          explanation: unmaskText(risk.explanation, activePlaceholders),
          suggested_edit: unmaskText(risk.suggested_edit, activePlaceholders),
          policy_reference: risk.policy_reference ? unmaskText(risk.policy_reference, activePlaceholders) : undefined
        }));
        result.important_clauses = result.important_clauses.map(clause => ({
          ...clause,
          clause_text: unmaskText(clause.clause_text, activePlaceholders),
          meaning: unmaskText(clause.meaning, activePlaceholders)
        }));
      }

      clearInterval(progressInterval);
      setAnalysisProgress(100);
      setAnalysisResult(result);
      setIsEditMode(false); 
    } catch (err: any) {
      clearInterval(progressInterval);
      setError("Deep analysis failed. Please check your connection or try a shorter document.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyEdit = useCallback((oldText: string, newText: string) => {
    setContractText(prev => prev.includes(oldText) ? prev.replace(oldText, newText) : prev);
    setActiveTooltip(null);
    setHoverTooltip(null);
  }, []);

  const handleHighlight = useCallback((text: string) => {
    if (isEditMode && editorRef.current) {
      const index = contractText.indexOf(text);
      if (index !== -1) {
        editorRef.current.focus();
        editorRef.current.setSelectionRange(index, index + text.length);
        editorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else if (viewerRef.current) {
      const id = btoa(text).substring(0, 12);
      const element = viewerRef.current.querySelector(`[data-clause="${id}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.animate([
          { boxShadow: '0 0 0 0 rgba(239, 68, 68, 0)' },
          { boxShadow: '0 0 0 10px rgba(239, 68, 68, 0.2)' },
          { boxShadow: '0 0 0 0 rgba(239, 68, 68, 0)' }
        ], { duration: 1500, iterations: 1 });
      }
    }
  }, [contractText, isEditMode]);

  const scrollToSidebarEntry = useCallback((text: string) => {
    try {
      const id = btoa(text).substring(0, 12);
      const element = document.getElementById(`risk-${id}`) || document.getElementById(`clause-${id}`);
      
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.animate([
           { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(59, 130, 246, 0)' },
           { transform: 'scale(1.02)', boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.3)' },
           { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(59, 130, 246, 0)' }
        ], { duration: 1000 });
      }
    } catch (e) {
      // Ignore errors (e.g. btoa failing on unicode)
    }
  }, []);

  const loadSampleData = () => {
    setContractText(MOCK_CONTRACT);
    setPolicyText(MOCK_POLICY);
    setAnalysisResult(null);
    setIsEditMode(true);
    setShowProfile(false);
  };
  
  // ... (handleUrlLoad - Same as before) ...
  const handleUrlLoad = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!urlInput.trim()) return;

    setIsExtracting(true);
    setError(null);
    try {
      const response = await fetch(urlInput);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const buffer = await response.arrayBuffer();
      let fileName = urlInput.split('/').pop() || 'document.txt';
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('application/pdf')) fileName = 'document.pdf';
      else if (contentType?.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document')) fileName = 'document.docx';
      
      await processBuffer(buffer, fileName, 'contract');
      setShowUrlInput(false);
      setUrlInput('');
    } catch (err: any) {
      console.error(err);
      setError(`Remote Load Error: ${err.message}. Note: Browser security (CORS) may block direct fetches from some domains.`);
    } finally {
      setIsExtracting(false);
    }
  };


  const textFragments = useMemo(() => {
    if (!analysisResult || !contractText) return [{ text: contractText, risk: null }];
    let fragments: { text: string; risk: FlaggedIssue | null }[] = [];
    let lastIndex = 0;
    const sortedRisks = [...analysisResult.risks]
      .map(r => ({ ...r, index: contractText.indexOf(r.clause_text) }))
      .filter(r => r.index !== -1)
      .sort((a, b) => a.index - b.index);

    sortedRisks.forEach(risk => {
      const index = contractText.indexOf(risk.clause_text, lastIndex);
      if (index === -1) return;
      if (index > lastIndex) fragments.push({ text: contractText.substring(lastIndex, index), risk: null });
      fragments.push({ text: risk.clause_text, risk });
      lastIndex = index + risk.clause_text.length;
    });
    if (lastIndex < contractText.length) fragments.push({ text: contractText.substring(lastIndex), risk: null });
    return fragments;
  }, [contractText, analysisResult]);

  const isDark = theme === 'dark';

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} theme={theme} toggleTheme={toggleTheme} />;
  }

  if (showWelcome) {
    return <WelcomeScreen theme={theme} onComplete={() => setShowWelcome(false)} userName={userRole === 'client' ? 'Client' : 'Sir, Ujawal'} />;
  }

  if (showGoodbye) {
    return <GoodbyeScreen theme={theme} onComplete={handleLogoutFinal} />;
  }

  return (
    <div className={`flex flex-col h-screen overflow-hidden transition-colors duration-300 ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-[#F1F5F9] text-slate-900'}`} onClick={() => setActiveTooltip(null)}>
      
      {/* Session Warning Toast */}
      {showSessionWarning && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[150] animate-in slide-in-from-top-4 fade-in duration-300">
           {/* ... existing toast ... */}
        </div>
      )}

      {/* Chat Interface */}
      {activeChatLawyer && (
         <ChatInterface 
            theme={theme} 
            recipient={activeChatLawyer} 
            currentUserRole={userRole}
            onClose={() => setActiveChatLawyer(null)}
         />
      )}

      {/* Premium Header */}
      <header className={`px-8 py-4 flex items-center justify-between border-b z-30 transition-colors duration-300 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-6">
          <div className="relative group cursor-pointer" onClick={loadSampleData}>
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className={`relative p-2 rounded-xl border shadow-sm transition-colors duration-300 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <ShieldCheck className="w-7 h-7 text-blue-600" />
            </div>
          </div>
          <div>
            <h1 className={`text-2xl font-black tracking-tight flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Vakil SETU <span className={`text-[10px] px-2 py-1 rounded-full font-bold border ${isDark ? 'bg-indigo-900/30 text-indigo-300 border-indigo-800' : 'bg-indigo-50 text-indigo-700 border-indigo-100'}`}>PLATINUM</span>
            </h1>
            <div className="flex items-center gap-3 mt-0.5">
               <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  {userRole === 'client' ? 'Client Access Portal' : 'Institutional Legal Intelligence'}
               </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            className={`p-2.5 rounded-xl border transition-all hover:scale-105 active:scale-95 ${isDark ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-white border-slate-200 text-indigo-600'}`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {userRole === 'lawyer' && (
            <div className={`hidden lg:flex items-center gap-2 p-1 rounded-xl border transition-colors duration-300 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
               <button 
                 onClick={() => { setIsEditMode(true); setShowProfile(false); }}
                 className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${isEditMode && !showProfile ? (isDark ? 'bg-slate-700 shadow-sm text-blue-400' : 'bg-white shadow-sm text-blue-600 border border-slate-200') : (isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')}`}
               >
                 <PenTool className="w-3.5 h-3.5" /> Drafting
               </button>
               <button 
                 onClick={() => { setIsEditMode(false); setShowProfile(false); }}
                 className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${!isEditMode && !showProfile ? (isDark ? 'bg-slate-700 shadow-sm text-blue-400' : 'bg-white shadow-sm text-blue-600 border border-slate-200') : (isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')}`}
               >
                 <Eye className="w-3.5 h-3.5" /> Intelligence
               </button>
            </div>
          )}

          <div className={`h-8 w-px mx-2 ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div>

          <div 
            onClick={() => { setShowProfile(true); setIsEditMode(false); }}
            className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800 ml-2 cursor-pointer group/user"
          >
            <div className="flex flex-col items-end">
              <span className={`text-[11px] font-black uppercase tracking-tight leading-tight transition-colors ${showProfile ? 'text-blue-500' : (isDark ? 'text-white' : 'text-slate-900')}`}>
                {userRole === 'client' ? 'Client' : 'Ujawal'}
              </span>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter leading-tight group-hover/user:text-blue-400 transition-colors">
                {userRole === 'client' ? 'Case Dashboard' : 'Senior Advocate'}
              </span>
            </div>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shadow-sm transition-all border ${showProfile ? 'scale-110 bg-blue-600 border-blue-400 text-white' : (isDark ? 'bg-blue-600/20 text-blue-400 border-blue-500/30 group-hover/user:border-blue-400' : 'bg-blue-600 text-white border-blue-700 group-hover/user:scale-105')}`}>
              {userRole === 'client' ? 'C' : 'U'}
            </div>
          </div>

          <button 
            onClick={handleLogoutInitiate}
            className={`p-2.5 rounded-xl border transition-all hover:bg-red-50 hover:text-red-600 active:scale-95 ${isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-red-950/30' : 'bg-slate-100 border-slate-200 text-slate-500'}`}
            title="Terminate Session"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Layout - Branch based on User Role */}
      {showProfile ? (
        <div className="flex-1 flex flex-col overflow-hidden p-8">
           <ProfileView 
             theme={theme} 
             onClose={() => setShowProfile(false)} 
             piiSettings={piiSettings}
             setPiiSettings={setPiiSettings}
             userRole={userRole}
           />
        </div>
      ) : userRole === 'client' ? (
        <div className="flex flex-1 overflow-hidden">
           {/* Client Sidebar: Case History */}
           <div className={`w-64 border-r p-6 flex flex-col gap-6 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center gap-2">
                 <Clock className={`w-4 h-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                 <h3 className={`text-xs font-black uppercase tracking-widest ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Case History</h3>
              </div>
              <div className="space-y-4">
                 {[1,2,3].map(i => (
                    <div key={i} className={`p-4 rounded-xl border transition-all cursor-pointer ${isDark ? 'bg-slate-950 border-slate-800 hover:border-slate-600' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}>
                       <h4 className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Property Dispute #{100+i}</h4>
                       <div className="flex justify-between items-center text-[10px] text-slate-500">
                          <span>{new Date().toLocaleDateString()}</span>
                          <span className="text-emerald-500 font-bold">Closed</span>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
           
           <ClientDashboard 
             theme={theme}
             contractText={contractText}
             setContractText={setContractText}
             analysisResult={analysisResult}
             isAnalyzing={isAnalyzing}
             analysisProgress={analysisProgress}
             onUpload={(e) => {
                const file = e.target.files?.[0];
                if(file) processFile(file, 'contract');
             }}
             onAnalyze={handleRunAnalysis}
             onConnectLawyer={setActiveChatLawyer}
           />
        </div>
      ) : (
        /* Original Lawyer Workspace */
        <main className="flex-1 flex overflow-hidden">
          {/* Workspace Area */}
          <div className={`flex-1 flex flex-col p-8 overflow-y-auto transition-colors duration-300 ${isDark ? 'bg-slate-950' : 'bg-slate-100/50'}`}>
            <div className="max-w-5xl w-full mx-auto space-y-8 flex flex-col h-full">
              
               <div className="grid grid-cols-1 gap-6">
                 {/* Policy Playbook Input */}
                 <div className={`rounded-2xl border p-1 flex flex-col shadow-sm transition-all duration-300 hover:shadow-lg ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                   <div className={`flex items-center justify-between px-4 py-3 rounded-t-xl border-b ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50/50 border-slate-100'}`}>
                     <span className={`text-[10px] font-black uppercase flex items-center gap-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                       <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> Reference Playbook
                     </span>
                     <div className="flex gap-4">
                       <button onClick={() => policyInputRef.current?.click()} className={`text-[10px] font-bold uppercase hover:underline ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>Upload</button>
                       <input type="file" ref={policyInputRef} className="hidden" onChange={(e) => {
                         const file = e.target.files?.[0];
                         if (file) processFile(file, 'contract');
                       }} />
                     </div>
                   </div>
                   <textarea 
                     value={policyText}
                     onChange={(e) => setPolicyText(e.target.value)}
                     placeholder="Paste or upload company contracting rules for deviation detection..."
                     className={`w-full h-24 p-4 text-[13px] font-medium focus:outline-none bg-transparent placeholder:text-slate-500 resize-none ${isDark ? 'text-slate-300' : 'text-slate-600'}`}
                   />
                 </div>
               </div>

               {/* Document Workspace */}
               <div className="flex-1 flex flex-col relative group">
                 {/* ... Document Header Controls (URL, PII Toggle) ... */}
                 <div className={`absolute -top-4 left-1/2 -translate-x-1/2 z-20 flex border rounded-full px-6 py-2 shadow-2xl items-center gap-6 group-hover:top-2 transition-all duration-500 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} ${showUrlInput ? '!top-2' : ''}`}>
                     <div className="flex items-center gap-2 relative">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Privacy Guard</span>
                        <button onClick={() => setIsPIIEnabled(!isPIIEnabled)} className={`w-8 h-4 rounded-full transition-all relative ${isPIIEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                          <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isPIIEnabled ? 'translate-x-4.5' : 'translate-x-0.5'}`}></div>
                        </button>
                     </div>
                     <div className={`h-4 w-px ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}></div>
                     
                     {showUrlInput ? (
                       <form onSubmit={handleUrlLoad} className="flex items-center gap-2 animate-in slide-in-from-right-2">
                         <div className="relative">
                           <Globe className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                           <input 
                             autoFocus
                             type="url"
                             placeholder="Paste secure URL..."
                             value={urlInput}
                             onChange={(e) => setUrlInput(e.target.value)}
                             className={`pl-7 pr-2 py-1 rounded-lg border text-[10px] w-48 font-bold focus:outline-none focus:ring-1 focus:ring-blue-500/50 ${isDark ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                           />
                         </div>
                         <button type="submit" className="text-[9px] font-black text-blue-500 uppercase hover:text-blue-700">Go</button>
                         <button type="button" onClick={() => setShowUrlInput(false)} className="text-[9px] font-black text-slate-400 uppercase hover:text-red-500">Cancel</button>
                       </form>
                     ) : (
                       <>
                         <button onClick={() => fileInputRef.current?.click()} className={`text-[9px] font-black uppercase hover:text-blue-600 flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                           <FileText className="w-3 h-3" /> Import File
                         </button>
                         <button onClick={() => setShowUrlInput(true)} className={`text-[9px] font-black uppercase hover:text-blue-600 flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                           <LinkIcon className="w-3 h-3" /> Remote URL
                         </button>
                       </>
                     )}
                     
                     <div className={`h-4 w-px ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}></div>
                     <button onClick={() => { setContractText(''); setAnalysisResult(null); setIsEditMode(true); }} className="text-[9px] font-black text-red-500 uppercase hover:text-red-700">Purge</button>
                     <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => {
                       const file = e.target.files?.[0];
                       if (file) processFile(file, 'contract');
                     }} />
                  </div>

                 {/* The "Paper" - Dark/Light responsive */}
                 <div 
                    onDrop={onDropContract}
                    onDragOver={(e) => e.preventDefault()}
                    className={`flex-1 document-shadow rounded-sm border-2 overflow-hidden flex flex-col relative transition-all duration-500 ${isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'} ${isAnalyzing ? 'analyzing-pulse analyzing-border' : ''}`}
                  >
                    {isAnalyzing && (
                      <>
                        <div className="scanner-container">
                          <div className="scanner-line"></div>
                        </div>
                        {/* NEW: Central Progress Indicator */}
                        <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
                           <div className={`px-8 py-6 rounded-2xl border shadow-2xl flex flex-col items-center gap-4 backdrop-blur-md animate-in fade-in zoom-in-95 duration-300 ${isDark ? 'bg-slate-900/90 border-slate-700' : 'bg-white/90 border-slate-200'}`}>
                              <div className="relative">
                                 <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 animate-pulse"></div>
                                 <BrainCircuit className="w-10 h-10 text-blue-500 animate-pulse relative z-10" />
                              </div>
                              <div className="text-center">
                                 <h3 className={`text-sm font-black uppercase tracking-widest mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>AI Analysis Active</h3>
                                 <p className={`text-[10px] font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Detecting Risks & Clauses... {analysisProgress}%</p>
                              </div>
                              <div className={`w-32 h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                                 <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${analysisProgress}%` }}></div>
                              </div>
                           </div>
                        </div>
                      </>
                    )}
                    
                    {isEditMode && !contractText && !isExtracting && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-12 pointer-events-none transition-opacity duration-300">
                        <div className={`w-full h-full border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-8 ${isDark ? 'border-slate-700 bg-slate-800/30' : 'border-slate-200 bg-slate-50/40'}`}>
                          {/* ... Placeholder content ... */}
                          <div className={`p-8 rounded-[2.5rem] shadow-2xl transform transition-transform duration-500 group-hover:scale-110 ${isDark ? 'bg-slate-800 shadow-slate-950/50' : 'bg-white shadow-slate-200/50'}`}>
                            <FileUp className="w-16 h-16 text-blue-500" />
                          </div>
                          <div className="text-center space-y-3">
                             <h3 className={`text-2xl font-black tracking-tight ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>Drag and Drop your Contract Here</h3>
                             <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.2em]">Institutional PDF, DOCX, or Plain Text</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {isEditMode ? (
                      <textarea 
                        ref={editorRef}
                        value={contractText}
                        onChange={(e) => setContractText(e.target.value)}
                        placeholder="Enter legal text here..."
                        className={`flex-1 w-full p-16 legal-font text-[17px] leading-[1.8] focus:outline-none resize-none transition-all duration-500 ${!contractText ? 'opacity-0' : 'opacity-100'} ${isDark ? 'bg-slate-900 text-slate-200 placeholder:text-slate-600' : 'bg-white text-slate-800 bg-[url("https://www.transparenttextures.com/patterns/natural-paper.png")]'}`}
                      />
                    ) : (
                      <div 
                        ref={viewerRef}
                        className={`flex-1 w-full p-16 legal-font text-[17px] leading-[1.8] overflow-y-auto whitespace-pre-wrap select-text transition-all duration-500 ${isDark ? 'bg-slate-900 text-slate-200' : 'bg-white text-slate-800 bg-[url("https://www.transparenttextures.com/patterns/natural-paper.png")]'}`}
                      >
                        {textFragments.map((frag, i) => (
                          frag.risk ? (
                            <span 
                              key={i}
                              data-clause={btoa(frag.text).substring(0, 12)}
                              onMouseEnter={(e) => {
                                const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                                setHoverTooltip({ x: rect.left, y: rect.top, risk: frag.risk! });
                              }}
                              onMouseLeave={() => setHoverTooltip(null)}
                              onClick={(e) => {
                                e.stopPropagation();
                                const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                                setActiveTooltip({ x: rect.left, y: rect.top, risk: frag.risk! });
                              }}
                              className={`cursor-pointer transition-all underline decoration-red-500 decoration-wavy underline-offset-4 decoration-2 font-semibold ${
                                frag.risk.risk_level === 'High' ? (isDark ? 'bg-red-500/10' : 'bg-red-50/40') :
                                frag.risk.risk_level === 'Medium' ? (isDark ? 'bg-amber-500/10' : 'bg-amber-50/40') :
                                (isDark ? 'bg-blue-500/10' : 'bg-blue-50/40')
                              }`}
                            >
                              {frag.text}
                            </span>
                          ) : <span key={i}>{frag.text}</span>
                        ))}
                      </div>
                    )}

                    {/* ... Loading Overlay ... */}
                    {isExtracting && (
                      <div className={`absolute inset-0 flex flex-col items-center justify-center z-50 backdrop-blur-sm ${isDark ? 'bg-slate-950/80' : 'bg-white/90'}`}>
                         <div className="relative mb-6">
                           <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-2xl animate-pulse"></div>
                           <div className={`w-20 h-20 border-4 rounded-full animate-spin border-t-blue-500 flex items-center justify-center ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                              <BrainCircuit className="w-8 h-8 text-blue-500 animate-pulse" />
                           </div>
                         </div>
                         <p className={`font-black uppercase tracking-[0.2em] text-sm ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>Extracting Legal Context...</p>
                      </div>
                    )}
                 </div>
               </div>
            </div>
          </div>

          {/* Intelligence Sidebar */}
          <aside className={`w-[480px] flex-shrink-0 z-10 border-l transition-colors duration-300 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <AnalysisSidebar 
              result={analysisResult} 
              isLoading={isAnalyzing} 
              progress={analysisProgress}
              onApplyEdit={handleApplyEdit} 
              onHighlightClause={handleHighlight}
              theme={theme}
            />
          </aside>
        </main>
      )}

      {/* Tooltips ... (Same as before) ... */}
      {hoverTooltip && !activeTooltip && (
        <div 
          className="fixed z-[60] animate-in fade-in zoom-in-95 duration-150 pointer-events-none"
          style={{ 
            left: `${Math.min(hoverTooltip.x, window.innerWidth - 220)}px`, 
            top: `${hoverTooltip.y}px`, 
            transform: 'translateY(-120%)' 
          }}
        >
           <div className="bg-slate-900/95 text-white rounded-xl shadow-2xl px-4 py-2.5 flex flex-col gap-1 border border-white/10 backdrop-blur-md">
             <div className="flex items-center gap-2.5">
               <span className={`w-2 h-2 rounded-full ring-4 ${
                 hoverTooltip.risk.risk_level === 'High' ? 'bg-red-500 ring-red-500/20' : 
                 hoverTooltip.risk.risk_level === 'Medium' ? 'bg-amber-500 ring-amber-500/20' : 'bg-blue-500 ring-blue-500/20'
               }`}></span>
               <span className="text-[10px] font-black uppercase tracking-[0.1em]">{hoverTooltip.risk.risk_level} Criticality</span>
             </div>
             <span className="text-[12px] font-bold text-white/90 flex items-center gap-2">
               <ShieldCheck className="w-3.5 h-3.5 text-blue-400" /> {hoverTooltip.risk.issue_type}
             </span>
           </div>
           <div className="w-2.5 h-2.5 bg-slate-900/95 transform rotate-45 absolute left-6 -bottom-1 border-r border-b border-white/10"></div>
        </div>
      )}

      {activeTooltip && (
        <div 
          className="fixed z-50 animate-in fade-in zoom-in-95 duration-200 pointer-events-none"
          style={{ 
            left: `${Math.min(activeTooltip.x, window.innerWidth - 300)}px`, 
            top: `${activeTooltip.y}px`, 
            transform: 'translateY(-110%)' 
          }}
        >
           <div className={`pointer-events-auto text-white rounded-[1.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-5 w-[280px] border flex flex-col gap-4 glass-card ${isDark ? 'bg-slate-800/95 border-slate-700' : 'bg-slate-900 border-white/10'}`}>
             <div className="flex items-center justify-between">
               <div className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                 activeTooltip.risk.risk_level === 'High' ? 'bg-red-500' : 
                 activeTooltip.risk.risk_level === 'Medium' ? 'bg-amber-500 text-slate-900' : 'bg-blue-500'
               }`}>
                 {activeTooltip.risk.risk_level} Critical
               </div>
               <button onClick={(e) => { e.stopPropagation(); setActiveTooltip(null); }} className="text-white/40 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10">
                 <X className="w-3.5 h-3.5" />
               </button>
             </div>
             <div>
               <h4 className="text-[13px] font-black text-white/90 mb-1 flex items-center gap-2 uppercase tracking-tight">
                 <AlertCircle className="w-3.5 h-3.5 text-blue-400" /> {activeTooltip.risk.issue_type}
               </h4>
               <p className="text-[11px] text-white/60 leading-relaxed font-medium line-clamp-2 italic">
                 {activeTooltip.risk.explanation}
               </p>
             </div>
             <div className="flex gap-2">
               <button 
                 onClick={(e) => { 
                   e.stopPropagation(); 
                   handleApplyEdit(activeTooltip.risk.clause_text, activeTooltip.risk.suggested_edit); 
                   setIsEditMode(true); 
                 }}
                 className={`flex-[2] text-[10px] font-black py-2.5 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 ${isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
               >
                 <Zap className="w-3 h-3 text-amber-400" /> Adopt Fix
               </button>
               <button 
                 onClick={(e) => { 
                   e.stopPropagation(); 
                   scrollToSidebarEntry(activeTooltip.risk.clause_text);
                 }}
                 className="flex-1 text-[10px] font-black py-2.5 rounded-xl transition-all border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center gap-2"
               >
                 <Target className="w-3 h-3 text-blue-400" /> Focus
               </button>
             </div>
           </div>
           <div className={`w-3.5 h-3.5 transform rotate-45 absolute left-6 -bottom-1.5 border-r border-b ${isDark ? 'bg-slate-800/95 border-slate-700' : 'bg-slate-900 border-white/10'}`}></div>
        </div>
      )}

      {error && (
        <div className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-50 px-10 py-5 rounded-2xl shadow-2xl flex items-center gap-6 border animate-in slide-in-from-bottom-10 transition-colors duration-300 ${isDark ? 'bg-slate-900 border-red-900 text-white' : 'bg-white border-red-100 text-slate-800'}`}>
          <div className="bg-red-500/10 p-2 rounded-xl text-red-500"><AlertCircle className="w-6 h-6" /></div>
          <span className="text-sm font-bold">{error}</span>
          <button onClick={() => setError(null)} className="text-slate-500 hover:text-slate-300 font-bold ml-4">✕</button>
        </div>
      )}
    </div>
  );
};

export default App;
