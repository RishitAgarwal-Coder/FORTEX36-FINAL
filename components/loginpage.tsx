
import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, Loader2, ArrowRight, Sun, Moon, Briefcase, User } from 'lucide-react';
import { UserRole } from '../types';

interface LoginPageProps {
  onLogin: (role: UserRole) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, theme, toggleTheme }) => {
  const [step, setStep] = useState<'role' | 'credentials'>('role');
  const [selectedRole, setSelectedRole] = useState<UserRole>('lawyer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const isDark = theme === 'dark';

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep('credentials');
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate authentication delay for premium feel
    setTimeout(() => {
      onLogin(selectedRole);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 transition-colors duration-500 ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-[#F1F5F9] text-slate-900'}`}>
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] opacity-20 ${isDark ? 'bg-blue-600' : 'bg-blue-400'}`}></div>
        <div className={`absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] opacity-20 ${isDark ? 'bg-indigo-600' : 'bg-indigo-400'}`}></div>
      </div>

      <div className="w-full max-w-[480px] relative z-10">
        <div className="flex justify-center mb-10">
          <div className="relative group">
            <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-1000"></div>
            <div className={`relative p-4 rounded-2xl border shadow-2xl transition-colors duration-300 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <ShieldCheck className="w-10 h-10 text-blue-600" />
            </div>
          </div>
        </div>

        <div className={`rounded-[2.5rem] border p-10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] backdrop-blur-xl transition-all duration-500 ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-200'}`}>
          <div className="text-center mb-10">
            <h1 className="text-3xl font-black tracking-tight mb-2">Vakil SETU</h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500">Legal Intelligence Terminal</p>
          </div>

          {step === 'role' ? (
             <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                <p className={`text-center text-xs font-bold uppercase tracking-widest mb-6 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Select Your Profile</p>
                
                <button 
                  onClick={() => handleRoleSelect('client')}
                  className={`w-full p-6 rounded-2xl border flex items-center gap-6 transition-all hover:scale-[1.02] group ${isDark ? 'bg-slate-800/50 border-slate-700 hover:bg-slate-800 hover:border-blue-500/50' : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-blue-500/50'}`}
                >
                  <div className={`p-4 rounded-xl ${isDark ? 'bg-slate-900 text-blue-400' : 'bg-white text-blue-600 shadow-sm'}`}>
                    <User className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <h3 className={`text-sm font-black uppercase tracking-wide ${isDark ? 'text-white' : 'text-slate-900'}`}>Client Login</h3>
                    <p className="text-[11px] text-slate-500 font-medium">Find lawyers, upload cases & get analysis</p>
                  </div>
                  <ArrowRight className="w-5 h-5 ml-auto text-slate-500 group-hover:text-blue-500 transition-colors" />
                </button>

                <button 
                  onClick={() => handleRoleSelect('lawyer')}
                  className={`w-full p-6 rounded-2xl border flex items-center gap-6 transition-all hover:scale-[1.02] group ${isDark ? 'bg-slate-800/50 border-slate-700 hover:bg-slate-800 hover:border-indigo-500/50' : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-indigo-500/50'}`}
                >
                  <div className={`p-4 rounded-xl ${isDark ? 'bg-slate-900 text-indigo-400' : 'bg-white text-indigo-600 shadow-sm'}`}>
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <h3 className={`text-sm font-black uppercase tracking-wide ${isDark ? 'text-white' : 'text-slate-900'}`}>Advocate Login</h3>
                    <p className="text-[11px] text-slate-500 font-medium">Drafting, Case Law, & Registry Management</p>
                  </div>
                  <ArrowRight className="w-5 h-5 ml-auto text-slate-500 group-hover:text-indigo-500 transition-colors" />
                </button>
             </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <button 
                type="button" 
                onClick={() => setStep('role')}
                className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-500 mb-2 flex items-center gap-1"
              >
                ← Change Role
              </button>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">
                  {selectedRole === 'client' ? 'Email Address' : 'Workstation Access'}
                </label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type="email" 
                    required
                    placeholder={selectedRole === 'client' ? "you@example.com" : "advocate@firm.com"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-11 pr-4 py-4 rounded-2xl border text-sm font-medium transition-all outline-none ${isDark ? 'bg-slate-950/50 border-slate-800 focus:border-blue-500/50 focus:bg-slate-950' : 'bg-slate-50 border-slate-100 focus:border-blue-500/50 focus:bg-white'}`}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Secure Key</label>
                  <button type="button" className="text-[9px] font-black text-blue-500 hover:underline uppercase">Reset</button>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full pl-11 pr-4 py-4 rounded-2xl border text-sm font-medium transition-all outline-none ${isDark ? 'bg-slate-950/50 border-slate-800 focus:border-blue-500/50 focus:bg-slate-950' : 'bg-slate-50 border-slate-100 focus:border-blue-500/50 focus:bg-white'}`}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className={`w-full relative group overflow-hidden px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] transition-all active:scale-95 disabled:opacity-70 ${isDark ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-900/20' : 'bg-slate-900 text-white hover:bg-black shadow-slate-900/20 shadow-xl'}`}
              >
                <span className={`flex items-center justify-center gap-3 transition-all ${isLoading ? 'opacity-0 scale-90' : 'opacity-100'}`}>
                  {selectedRole === 'client' ? 'Access Client Portal' : 'Initialize Terminal'} <ArrowRight className="w-3.5 h-3.5" />
                </span>
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                )}
              </button>
            </form>
          )}

          <div className="mt-8 flex items-center justify-center gap-6">
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Secured by Vakil SETU</span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between px-4">
           <button 
             onClick={toggleTheme}
             className={`p-3 rounded-xl border transition-all hover:scale-105 active:scale-95 ${isDark ? 'bg-slate-900 border-slate-800 text-amber-400' : 'bg-white border-slate-200 text-indigo-600 shadow-sm'}`}
           >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Version 3.5.0</span>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
