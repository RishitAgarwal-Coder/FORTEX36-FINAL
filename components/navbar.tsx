import React from 'react';
import { Scale, Phone, LogOut, User as UserIcon, LayoutDashboard, Calendar, FolderOpen, Clock } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onReset?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onReset }) => {
  return (
    <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="flex items-center cursor-pointer" onClick={onReset}>
            <Scale className="h-8 w-8 text-orange-500 mr-2" />
            <span className="font-bold text-2xl tracking-tight">Vakil Setu</span>
          </div>
          
          {user ? (
            <div className="flex items-center space-x-6">
               {/* Role Specific Navigation Links */}
               <div className="hidden md:flex items-center space-x-1 text-sm font-medium text-slate-300">
                  {user.role === 'client' ? (
                     <>
                        <a href="#" className="flex items-center px-3 py-2 rounded-md hover:bg-slate-800 hover:text-white transition-colors group">
                            <FolderOpen className="w-4 h-4 mr-2 group-hover:text-blue-400" />
                            My Cases
                        </a>
                        <a href="#" className="flex items-center px-3 py-2 rounded-md hover:bg-slate-800 hover:text-white transition-colors group">
                            <Clock className="w-4 h-4 mr-2 group-hover:text-blue-400" />
                            History
                        </a>
                     </>
                  ) : (
                     <>
                        <a href="#" className="flex items-center px-3 py-2 rounded-md bg-slate-800 text-white transition-colors group border border-slate-700">
                            <LayoutDashboard className="w-4 h-4 mr-2 text-orange-400" />
                            Lead Dashboard
                        </a>
                        <a href="#" className="flex items-center px-3 py-2 rounded-md hover:bg-slate-800 hover:text-white transition-colors group">
                            <Calendar className="w-4 h-4 mr-2 group-hover:text-orange-400" />
                            My Calendar
                        </a>
                     </>
                  )}
               </div>

               <div className="h-6 w-px bg-slate-700 mx-2 hidden md:block"></div>

               {/* User Profile Section */}
               <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-3 bg-slate-800 rounded-full pl-1 pr-4 py-1.5 border border-slate-700">
                     <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600">
                        <UserIcon className="w-4 h-4 text-slate-300" />
                     </div>
                     <div className="flex flex-col">
                        <span className="text-sm font-semibold leading-none text-slate-200">{user.name}</span>
                        <span className={`text-[10px] uppercase tracking-wider font-bold mt-0.5 ${user.role === 'lawyer' ? 'text-amber-400' : 'text-blue-400'}`}>
                            {user.role === 'lawyer' ? 'Legal Professional' : 'Citizen'}
                        </span>
                     </div>
                  </div>
                  <button 
                    onClick={onLogout}
                    className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-red-400 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
               </div>
            </div>
          ) : (
            <div className="flex items-center">
               <button className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-full flex items-center text-sm font-medium transition-colors shadow-sm">
                  <Phone className="w-4 h-4 mr-2" />
                  Emergency Help
               </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;