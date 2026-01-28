import React, { useState } from 'react';
import { UserRole } from '../types';
import { Scale, ArrowRight, ShieldCheck, User, Lock, Briefcase, Mail } from 'lucide-react';

interface LoginPageProps {
  onLogin: (role: UserRole, name: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState<UserRole>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate network delay
    setTimeout(() => {
      const name = activeTab === 'client' ? "Rohan Das" : "Adv. Vikram Malhotra";
      onLogin(activeTab, name);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[700px]">
        
        {/* Left Panel - Brand */}
        <div className="md:w-[45%] bg-[#1A3C34] relative p-12 flex flex-col justify-between text-white overflow-hidden">
           <div className="absolute inset-0 bg-[url('https://source.unsplash.com/random/800x1200/?law,court')] bg-cover bg-center opacity-10 mix-blend-luminosity"></div>
           <div className="relative z-10">
              <div className="flex items-center mb-12">
                 <Scale className="h-9 w-9 text-amber-400 mr-3" />
                 <span className="font-bold text-2xl tracking-tight font-montserrat">Vakil Setu</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6 font-montserrat">
                Justice,<br/> <span className="text-amber-400">Simplified.</span>
              </h1>
              <p className="text-lg text-slate-200 max-w-md leading-relaxed">
                Connect with top legal experts instantly using our AI-driven triage system. Secure, private, and efficient.
              </p>
           </div>
           
           <div className="relative z-10 space-y-4">
              <div className="flex items-center space-x-3 text-slate-200">
                 <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm">
                    <ShieldCheck className="w-5 h-5 text-amber-400" />
                 </div>
                 <span className="text-sm font-medium">Verified Professionals</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-200">
                 <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm">
                    <User className="w-5 h-5 text-amber-400" />
                 </div>
                 <span className="text-sm font-medium">10,000+ Citizens Helped</span>
              </div>
           </div>
        </div>

        {/* Right Panel - Form */}
        <div className="md:w-[55%] p-12 flex flex-col justify-center bg-white">
           <div className="bg-slate-100 p-1 rounded-xl inline-flex w-full mb-10">
              <button 
                onClick={() => setActiveTab('client')}
                className={`flex-1 py-3.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center ${activeTab === 'client' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:bg-slate-200/50'}`}
              >
                <User className="w-4 h-4 mr-2" />
                Citizen Login
              </button>
              <button 
                onClick={() => setActiveTab('lawyer')}
                className={`flex-1 py-3.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center ${activeTab === 'lawyer' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:bg-slate-200/50'}`}
              >
                <Briefcase className="w-4 h-4 mr-2" />
                Lawyer Login
              </button>
           </div>

           <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900 mb-2 font-montserrat">
                {activeTab === 'client' ? 'Welcome Back' : 'Lawyer Portal'}
              </h2>
              <p className="text-slate-500">
                 {activeTab === 'client' 
                    ? 'Enter your details to access your case dashboard.' 
                    : 'Log in to view new leads and manage your cases.'}
              </p>
           </div>

           <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                 <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                 <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <Mail className="h-5 w-5 text-slate-400" />
                    </div>
                    <input 
                        type="email" 
                        required
                        className="block w-full pl-12 pr-3 py-3.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 text-sm"
                        placeholder="you@example.com" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                 </div>
              </div>
              
              <div>
                 <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                 <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <Lock className="h-5 w-5 text-slate-400" />
                    </div>
                    <input 
                        type="password" 
                        required
                        className="block w-full pl-12 pr-3 py-3.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 text-sm"
                        placeholder="••••••••" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                 </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                 <label className="flex items-center text-slate-600">
                    <input type="checkbox" className="h-4 w-4 mr-2 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                    Remember me
                 </label>
                 <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">Forgot Password?</a>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-[#0D1B2A] hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center disabled:bg-slate-400"
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
                {!isLoading && <ArrowRight className="ml-2 w-5 h-5" />}
              </button>
           </form>

           <p className="mt-8 text-center text-sm text-slate-500">
              Don't have an account? <a href="#" className="text-blue-600 font-semibold hover:underline">Sign up for free</a>
           </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;