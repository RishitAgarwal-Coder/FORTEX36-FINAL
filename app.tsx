import React, { useState } from 'react';
import Navbar from './components/Navbar';
import LoginPage from './components/LoginPage';
import ClientDashboard from './components/ClientDashboard';
import LawyerDashboard from './components/LawyerDashboard';
import ProfilePage from './components/ProfilePage';
import AIChatbot from './components/AIChatbot'; // Import the new AIChatbot
import { User, UserRole } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'profile' | 'ai_chatbot'>('dashboard');

  const handleLogin = (role: UserRole, name: string) => {
    if (role === 'lawyer') {
      setUser({
        name: name,
        role: role,
        email: "adv.malhotra@vakilsetu.com",
        specialization: "Criminal Defense",
        experience: 15
      });
    } else {
      setUser({
        name: name,
        role: role,
        email: "rohan.das@example.com"
      });
    }
    setCurrentPage('dashboard'); // Ensure dashboard is shown after login
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('dashboard'); // Reset to dashboard view on logout
  };

  const handleResetToDashboard = () => {
    setCurrentPage('dashboard');
  };

  const handleShowProfile = () => {
    setCurrentPage('profile');
  };

  const handleShowAIChat = () => {
    setCurrentPage('ai_chatbot');
  };

  const handleUpdateUser = (updatedUserData: User) => {
    setUser(updatedUserData);
  };

  // If not authenticated, show Login Page
  if (!user) {
    return (
       <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
         <LoginPage onLogin={handleLogin} />
       </div>
    );
  }

  // Authenticated Layout
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        onReset={handleResetToDashboard} // Pass the reset handler
        onShowProfile={handleShowProfile} // Pass the handler to show profile
        onShowAIChat={handleShowAIChat} // Pass the handler to show AI Chatbot
      />

      <main>
        {currentPage === 'profile' && user ? (
          <ProfilePage user={user} onBackToDashboard={handleResetToDashboard} onUpdateUser={handleUpdateUser} />
        ) : currentPage === 'ai_chatbot' && user ? (
          <AIChatbot user={user} onBackToDashboard={handleResetToDashboard} />
        ) : user.role === 'client' ? (
          <ClientDashboard user={user} />
        ) : (
          <LawyerDashboard user={user} />
        )}
      </main>
    </div>
  );
}

export default App;