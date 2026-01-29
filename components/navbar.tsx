import React, { useState, useRef, useEffect } from 'react';
import { Scale, Phone, LogOut, User as UserIcon, LayoutDashboard, Calendar, FolderOpen, Clock, Settings, Bot } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onReset?: () => void;
  onShowProfile: () => void; // New prop to show profile page
  onShowAIChat: () => void; // New prop to show AI Chatbot
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onReset, onShowProfile, onShowAIChat }) => {
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownRef]);

  const handleProfileClick = () => {
    setShowProfileDropdown(prev => !prev);
  };

  const handleEditProfile = () => {
    onShowProfile();
    setShowProfileDropdown(false);
  };

  const handleAIChatClick = () => {
    onShowAIChat();
    setShowProfileDropdown(false); // Close dropdown if open
  };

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
                  {/* New AI Chatbot link */}
                  <button 
                    onClick={handleAIChatClick}
                    className="flex items-center px-3 py-2 rounded-md hover:bg-slate-800 hover:text-white transition-colors group"
                  >
                      <Bot className="w-4 h-4 mr-2 group-hover:text-purple-400" />
                      AI Chat
                  </button>
               </div>

               <div className="h-6 w-px bg-slate-700 mx-2 hidden md:block"></div>

               {/* User Profile Section with Dropdown */}
               <div className="relative" ref={profileDropdownRef}>
                  <button 
                    onClick={handleProfileClick}
                    className="flex items-center space-x-3 bg-slate-800 rounded-full pl-1 pr-4 py-1.5 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900"
                    aria-expanded={showProfileDropdown}
                    aria-haspopup="true"
                  >
                     <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600">
                        <UserIcon className="w-4 h-4 text-slate-300" />
                     </div>
                     <div className="flex flex-col text-left">
                        <span className="text-sm font-semibold leading-none text-slate-200">{user.name}</span>
                        <span className={`text-[10px] uppercase tracking-wider font-bold mt-0.5 ${user.role === 'lawyer' ? 'text-amber-400' : 'text-blue-400'}`}>
                            {user.role === 'lawyer' ? 'Legal Professional' : 'Citizen'}
                        </span>
                     </div>
                  </button>

                  {showProfileDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-slate-800 rounded-lg shadow-xl py-2 z-50 border border-slate-700 animate-fade-in-down">
                        <button
                            onClick={handleEditProfile}
                            className="flex items-center w-full px-4 py-2 text-sm text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                        >
                            <Settings className="w-4 h-4 mr-2 text-slate-400" />
                            Edit Profile
                        </button>
                        <div className="border-t border-slate-700 my-1"></div>
                        <button
                            onClick={onLogout}
                            className="flex items-center w-full px-4 py-2 text-sm text-red-400 hover:bg-slate-700 hover:text-red-300 transition-colors"
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </button>
                    </div>
                  )}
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