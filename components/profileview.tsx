
import React, { useState } from 'react';
import { 
  User, Shield, Award, BookOpen, Scale, History, Settings, 
  ChevronRight, CheckCircle2, AlertCircle, FileText, 
  Gavel, Mail, MapPin, Briefcase, Zap, Trash2, Plus, 
  ToggleLeft, ToggleRight, X, Lock, MessageSquare, Clock, Building
} from 'lucide-react';
import { PIISettings, CustomPIIPattern, PIIType, UserRole } from '../types';

interface ProfileViewProps {
  theme: 'light' | 'dark';
  onClose: () => void;
  piiSettings: PIISettings;
  setPiiSettings: (s: PIISettings) => void;
  userRole: UserRole;
}

const ProfileView: React.FC<ProfileViewProps> = ({ theme, onClose, piiSettings, setPiiSettings, userRole }) => {
  const isDark = theme === 'dark';
  const isClient = userRole === 'client';
  const [activeSection, setActiveSection] = useState<'overview' | 'protocols' | 'activity'>('overview');
  const [newPatternLabel, setNewPatternLabel] = useState('');
  const [newPatternValue, setNewPatternValue] = useState('');

  const lawyerStats = [
    { label: 'Contracts Scanned', value: '1,284', icon: FileText, color: 'text-blue-500' },
    { label: 'Risks Redacted', value: '342', icon: Shield, color: 'text-emerald-500' },
    { label: 'Accuracy Rating', value: '99.2%', icon: Zap, color: 'text-amber-500' },
    { label: 'Active Litigations', value: '12', icon: Gavel, color: 'text-indigo-500' },
  ];

  const clientStats = [
    { label: 'Documents Processed', value: '24', icon: FileText, color: 'text-blue-500' },
    { label: 'Active Consultations', value: '3', icon: MessageSquare, color: 'text-emerald-500' },
    { label: 'Data Protected', value: '100%', icon: Shield, color: 'text-indigo-500' },
    { label: 'Saved Hours', value: '45', icon: Clock, color: 'text-amber-500' },
  ];

  const stats = isClient ? clientStats : lawyerStats;

  const toggleBuiltInType = (type: PIIType) => {
    setPiiSettings({
      ...piiSettings,
      enabledTypes: {
        ...piiSettings.enabledTypes,
        [type]: !piiSettings.enabledTypes[type]
      }
    });
  };

  const addCustomPiiPattern = () => {
    if (!newPatternLabel.trim() || !newPatternValue.trim()) return;
    const newPattern: CustomPIIPattern = {
      id: Math.random().toString(36).substr(2, 9),
      label: newPatternLabel,
      pattern: newPatternValue,
      active: true
    };
    setPiiSettings({
      ...piiSettings,
      customPatterns: [...piiSettings.customPatterns, newPattern]
    });
    setNewPatternLabel('');
    setNewPatternValue('');
  };

  return (
    <div className={`flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
      {/* Profile Header */}
      <div className={`p-10 border-b flex items-end justify-between transition-colors duration-300 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100'}`}>
        <div className="flex items-center gap-8">
          <div className="relative group">
            <div className={`absolute -inset-1.5 bg-gradient-to-tr ${isClient ? 'from-emerald-600 to-teal-600' : 'from-blue-600 to-indigo-600'} rounded-[2.5rem] blur opacity-40 group-hover:opacity-70 transition duration-1000`}></div>
            <div className={`relative w-32 h-32 rounded-[2.2rem] flex items-center justify-center text-4xl font-black border-4 ${isDark ? 'bg-slate-800 border-slate-700 text-blue-400' : (isClient ? 'bg-emerald-600 border-white text-white shadow-2xl' : 'bg-blue-600 border-white text-white shadow-2xl')}`}>
              {isClient ? 'R' : 'U'}
            </div>
            <div className="absolute -bottom-2 -right-2 p-2 rounded-2xl bg-emerald-500 text-white shadow-xl border-4 border-white dark:border-slate-900">
               <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-black tracking-tight legal-font">{isClient ? 'Rajesh Kumar' : 'Ujawal'}</h1>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${isDark ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 'bg-indigo-50 text-indigo-700 border-indigo-100'}`}>
                {isClient ? 'Premium Client' : 'Verified Senior Advocate'}
              </span>
            </div>
            <div className="flex items-center gap-6 text-[11px] font-bold uppercase tracking-widest text-slate-500">
              <span className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> {isClient ? 'Bangalore, India' : 'New Delhi, India'}</span>
              <span className="flex items-center gap-2"><Briefcase className="w-3.5 h-3.5" /> {isClient ? 'Client ID: C/9982' : 'Bar ID: D/4922/2012'}</span>
            </div>
          </div>
        </div>
        <button onClick={onClose} className={`p-3 rounded-2xl transition-all hover:scale-105 active:scale-95 ${isDark ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-900'}`}>
           <X className="w-6 h-6" />
        </button>
      </div>

      {/* Profile Content Tabs */}
      <div className="flex-1 overflow-hidden flex">
        {/* Sub-navigation */}
        <div className={`w-72 border-r p-8 flex flex-col gap-2 transition-colors duration-300 ${isDark ? 'bg-slate-900/20 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
          <button 
            onClick={() => setActiveSection('overview')}
            className={`flex items-center justify-between px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${activeSection === 'overview' ? (isDark ? 'bg-blue-600 text-white shadow-xl' : 'bg-slate-900 text-white shadow-xl') : (isDark ? 'text-slate-500 hover:bg-slate-800' : 'text-slate-400 hover:bg-white')}`}
          >
            <div className="flex items-center gap-3"><User className="w-4 h-4" /> {isClient ? 'Account Overview' : 'Professional Hub'}</div>
            <ChevronRight className={`w-3.5 h-3.5 ${activeSection === 'overview' ? 'opacity-100' : 'opacity-0'}`} />
          </button>
          <button 
            onClick={() => setActiveSection('protocols')}
            className={`flex items-center justify-between px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${activeSection === 'protocols' ? (isDark ? 'bg-blue-600 text-white shadow-xl' : 'bg-slate-900 text-white shadow-xl') : (isDark ? 'text-slate-500 hover:bg-slate-800' : 'text-slate-400 hover:bg-white')}`}
          >
            <div className="flex items-center gap-3"><Lock className="w-4 h-4" /> {isClient ? 'Privacy Settings' : 'Security Protocols'}</div>
            <ChevronRight className={`w-3.5 h-3.5 ${activeSection === 'protocols' ? 'opacity-100' : 'opacity-0'}`} />
          </button>
          <button 
            onClick={() => setActiveSection('activity')}
            className={`flex items-center justify-between px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${activeSection === 'activity' ? (isDark ? 'bg-blue-600 text-white shadow-xl' : 'bg-slate-900 text-white shadow-xl') : (isDark ? 'text-slate-500 hover:bg-slate-800' : 'text-slate-400 hover:bg-white')}`}
          >
            <div className="flex items-center gap-3"><History className="w-4 h-4" /> {isClient ? 'Case History' : 'Intelligence Logs'}</div>
            <ChevronRight className={`w-3.5 h-3.5 ${activeSection === 'activity' ? 'opacity-100' : 'opacity-0'}`} />
          </button>
        </div>

        {/* Main Panel */}
        <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
          {activeSection === 'overview' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-right-4">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                  <div key={i} className={`p-6 rounded-[2rem] border transition-all duration-300 hover:shadow-xl ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100'}`}>
                    <stat.icon className={`w-6 h-6 mb-4 ${stat.color}`} />
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1">{stat.label}</p>
                    <h4 className="text-2xl font-black">{stat.value}</h4>
                  </div>
                ))}
              </div>

              {/* Detail Section - Contextual */}
              {isClient ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                   <div className="space-y-6">
                      <h3 className="text-xs font-black uppercase tracking-[0.3em] text-blue-500 flex items-center gap-3">
                         <Building className="w-4 h-4" /> Business Profile
                      </h3>
                      <div className={`p-8 rounded-[2.5rem] border space-y-6 ${isDark ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                         <div>
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Company</p>
                            <p className="text-sm font-bold">TechGlobal Solutions Pvt. Ltd.</p>
                         </div>
                         <div>
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Industry</p>
                            <p className="text-sm font-bold">SaaS / Enterprise Software</p>
                         </div>
                      </div>
                   </div>
                   <div className="space-y-6">
                      <h3 className="text-xs font-black uppercase tracking-[0.3em] text-indigo-500 flex items-center gap-3">
                         <User className="w-4 h-4" /> Account Manager
                      </h3>
                      <div className={`p-6 rounded-2xl border flex items-center gap-4 ${isDark ? 'bg-slate-900/30 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
                         <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                            VK
                         </div>
                         <div>
                            <p className="text-xs font-bold">Varun Kapoor</p>
                            <p className="text-[10px] text-slate-500">Dedicated Legal Concierge</p>
                         </div>
                      </div>
                   </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                   <div className="space-y-6">
                      <h3 className="text-xs font-black uppercase tracking-[0.3em] text-blue-500 flex items-center gap-3">
                         <Award className="w-4 h-4" /> Education & Practice
                      </h3>
                      <div className={`p-8 rounded-[2.5rem] border space-y-6 ${isDark ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                         <div>
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Alma Mater</p>
                            <p className="text-sm font-bold">National Law School of India University (NLSIU), Bangalore</p>
                         </div>
                         <div>
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Primary Practice</p>
                            <p className="text-sm font-bold">Commercial Arbitration, Intellectual Property, Corporate Compliance</p>
                         </div>
                      </div>
                   </div>
                   <div className="space-y-6">
                      <h3 className="text-xs font-black uppercase tracking-[0.3em] text-indigo-500 flex items-center gap-3">
                         <Scale className="w-4 h-4" /> Verified Memberships
                      </h3>
                      <div className="space-y-3">
                         {['Supreme Court Bar Association', 'International Bar Association', 'Delhi High Court Chambers'].map(m => (
                           <div key={m} className={`flex items-center justify-between p-5 rounded-2xl border ${isDark ? 'bg-slate-900/30 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
                              <span className="text-xs font-bold">{m}</span>
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
              )}
            </div>
          )}

          {activeSection === 'protocols' && (
            <div className="max-w-3xl space-y-12 animate-in fade-in slide-in-from-right-4">
              <div className="space-y-2">
                <h2 className="text-2xl font-black tracking-tight">{isClient ? 'Privacy Guard Settings' : 'Privacy Guard Configuration'}</h2>
                <p className="text-sm font-medium text-slate-500">Configure how the Vakil SETU engine handles sensitive data before processing.</p>
              </div>

              <div className="space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500">Built-in Detectors</h3>
                <div className="grid grid-cols-2 gap-4">
                  {Object.keys(piiSettings.enabledTypes).filter(t => t !== 'CUSTOM').map(type => (
                    <button 
                      key={type}
                      onClick={() => toggleBuiltInType(type as PIIType)}
                      className={`flex items-center justify-between px-6 py-5 rounded-[1.5rem] border transition-all ${piiSettings.enabledTypes[type as PIIType] ? (isDark ? 'bg-blue-600/10 border-blue-500/50 text-blue-400' : 'bg-blue-50 border-blue-200 text-blue-600') : (isDark ? 'bg-slate-800/50 border-slate-700 text-slate-500' : 'bg-slate-50/50 border-slate-100 text-slate-400')}`}
                    >
                      <div className="flex items-center gap-3">
                        <Shield className="w-4 h-4" />
                        <span className="text-xs font-black tracking-tight uppercase">{type}</span>
                      </div>
                      {piiSettings.enabledTypes[type as PIIType] ? <ToggleRight className="w-7 h-7" /> : <ToggleLeft className="w-7 h-7" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Custom Intelligence Protocols (Regex)</h3>
                <div className="space-y-4">
                  {piiSettings.customPatterns.map(pattern => (
                    <div key={pattern.id} className={`flex items-center justify-between p-6 rounded-[1.5rem] border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
                      <div className="space-y-1">
                        <p className="text-xs font-black uppercase">{pattern.label}</p>
                        <code className="text-[10px] text-blue-500 font-mono">{pattern.pattern}</code>
                      </div>
                      <div className="flex items-center gap-4">
                        <button onClick={() => setPiiSettings({
                          ...piiSettings,
                          customPatterns: piiSettings.customPatterns.map(p => p.id === pattern.id ? { ...p, active: !p.active } : p)
                        })} className={`w-8 h-4 rounded-full transition-all relative ${pattern.active ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                          <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${pattern.active ? 'translate-x-4.5' : 'translate-x-0.5'}`}></div>
                        </button>
                        <button onClick={() => setPiiSettings({
                          ...piiSettings,
                          customPatterns: piiSettings.customPatterns.filter(p => p.id !== pattern.id)
                        })} className="text-slate-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className={`p-8 rounded-[2rem] border-2 border-dashed ${isDark ? 'bg-slate-900/30 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <input 
                        type="text" 
                        placeholder="Detector Label" 
                        value={newPatternLabel}
                        onChange={(e) => setNewPatternLabel(e.target.value)}
                        className={`px-4 py-3 text-xs font-bold rounded-xl border outline-none focus:ring-2 focus:ring-blue-500/20 ${isDark ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-200'}`}
                      />
                      <input 
                        type="text" 
                        placeholder="Regex Pattern (e.g. \d{4}-\d{4})" 
                        value={newPatternValue}
                        onChange={(e) => setNewPatternValue(e.target.value)}
                        className={`px-4 py-3 text-xs font-mono rounded-xl border outline-none focus:ring-2 focus:ring-blue-500/20 ${isDark ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-200'}`}
                      />
                    </div>
                    <button 
                      onClick={addCustomPiiPattern}
                      className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-900/10 flex items-center justify-center gap-3"
                    >
                      <Plus className="w-4 h-4" /> Deploy Custom Protocol
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'activity' && (
            <div className="max-w-3xl space-y-8 animate-in fade-in slide-in-from-right-4">
               <h2 className="text-2xl font-black tracking-tight">{isClient ? 'Case & Analysis History' : 'Recent Intelligence Activity'}</h2>
               <div className="space-y-4">
                  {(isClient ? [
                    { title: 'Property Dispute #101', time: '2 hours ago', action: 'Scan Completed', status: 'Review Ready' },
                    { title: 'Vendor Contract 2024', time: 'Yesterday', action: 'Lawyer Connected', status: 'In Progress' },
                    { title: 'NDA - Beta Corp', time: '3 days ago', action: 'Draft Uploaded', status: 'Clean' },
                    { title: 'Employment Agreement', time: 'Last week', action: 'Consultation', status: 'Closed' },
                  ] : [
                    { title: 'Master Service Agreement - TechGlobal', time: '2 hours ago', action: 'Scan Completed', status: 'Policy Deviation Found' },
                    { title: 'NDA - Dynamic Solutions LLC', time: '5 hours ago', action: 'Redacted Export', status: 'Clean' },
                    { title: 'Employment Contract - S. Kapoor', time: 'Yesterday', action: 'Protocol Applied', status: 'Risks Mitigated' },
                    { title: 'Lease Agreement - Sector 21', time: '2 days ago', action: 'OCR Processing', status: 'Verified' },
                  ]).map((log, i) => (
                    <div key={i} className={`flex items-center gap-6 p-6 rounded-[1.5rem] border transition-all hover:bg-slate-50 dark:hover:bg-slate-800/40 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
                       <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                          <FileText className="w-6 h-6 text-slate-500" />
                       </div>
                       <div className="flex-1">
                          <h4 className="text-sm font-bold">{log.title}</h4>
                          <div className="flex items-center gap-4 mt-1">
                             <span className="text-[10px] font-black uppercase text-slate-500 tracking-tighter">{log.time}</span>
                             <span className="text-[10px] font-black uppercase text-blue-500 tracking-tighter">{log.action}</span>
                          </div>
                       </div>
                       <span className={`text-[10px] font-black px-3 py-1 rounded-full ${log.status.includes('Risk') || log.status.includes('Deviation') ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                          {log.status}
                       </span>
                    </div>
                  ))}
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
