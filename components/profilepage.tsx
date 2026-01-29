import React, { useState } from 'react';
import { User } from '../types';
import { ArrowLeft, User as UserIcon, Mail, Briefcase, Award, CheckCircle, XCircle } from 'lucide-react';

interface ProfilePageProps {
  user: User;
  onBackToDashboard: () => void;
  onUpdateUser: (updatedUser: User) => void; // New prop to update user in App.tsx
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, onBackToDashboard, onUpdateUser }) => {
  const [editableName, setEditableName] = useState(user.name);
  const [editableEmail, setEditableEmail] = useState(user.email);
  const [editableSpecialization, setEditableSpecialization] = useState(user.specialization || '');
  const [editableExperience, setEditableExperience] = useState(user.experience?.toString() || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'success' | 'error' | null>(null);

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveStatus(null);

    const updatedUser: User = {
      ...user,
      name: editableName,
      email: editableEmail,
    };

    if (user.role === 'lawyer') {
      updatedUser.specialization = editableSpecialization;
      updatedUser.experience = parseInt(editableExperience) || 0;
    }

    // Simulate API call
    setTimeout(() => {
      try {
        onUpdateUser(updatedUser);
        setSaveStatus('success');
      } catch (error) {
        console.error("Failed to update profile:", error);
        setSaveStatus('error');
      } finally {
        setIsSaving(false);
        setTimeout(() => setSaveStatus(null), 3000); // Clear status after 3 seconds
      }
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-800 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <UserIcon className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-bold">My Profile Settings</h2>
          </div>
          <button
            onClick={onBackToDashboard}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium flex items-center transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* Profile Overview */}
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 rounded-full bg-slate-200 flex items-center justify-center border-4 border-slate-100 shadow-inner">
              <UserIcon className="w-12 h-12 text-slate-500" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-900">{user.name}</h3>
              <p className={`text-sm font-medium uppercase tracking-wide mt-1 ${user.role === 'lawyer' ? 'text-amber-600' : 'text-blue-600'}`}>
                {user.role === 'lawyer' ? 'Legal Professional' : 'Citizen'}
              </p>
            </div>
          </div>

          {/* Edit Profile Form */}
          <form onSubmit={handleSaveChanges} className="space-y-6">
            <div className="bg-slate-50 p-6 rounded-lg border border-slate-100">
              <h4 className="text-lg font-semibold text-slate-800 mb-4">Contact Information</h4>
              <div className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    className="w-full p-3 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-transparent text-slate-800 bg-white"
                    value={editableName}
                    onChange={(e) => setEditableName(e.target.value)}
                    disabled={isSaving}
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    className="w-full p-3 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-transparent text-slate-800 bg-white"
                    value={editableEmail}
                    onChange={(e) => setEditableEmail(e.target.value)}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>

            {/* Role-specific editable information */}
            {user.role === 'lawyer' && (
              <div className="bg-blue-50 p-6 rounded-lg border border-blue-100">
                <h4 className="text-lg font-semibold text-blue-800 mb-4">Lawyer Details</h4>
                <div className="space-y-4 text-blue-700">
                  <div>
                    <label htmlFor="specialization" className="block text-sm font-medium text-blue-700 mb-1">Specialization</label>
                    <input
                      type="text"
                      id="specialization"
                      className="w-full p-3 border border-blue-200 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-transparent text-blue-800 bg-white"
                      value={editableSpecialization}
                      onChange={(e) => setEditableSpecialization(e.target.value)}
                      disabled={isSaving}
                    />
                  </div>
                  <div>
                    <label htmlFor="experience" className="block text-sm font-medium text-blue-700 mb-1">Years of Experience</label>
                    <input
                      type="number"
                      id="experience"
                      className="w-full p-3 border border-blue-200 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-transparent text-blue-800 bg-white"
                      value={editableExperience}
                      onChange={(e) => setEditableExperience(e.target.value)}
                      disabled={isSaving}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center space-x-4">
              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition-colors disabled:bg-blue-300 flex items-center justify-center"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>

              {saveStatus === 'success' && (
                <div className="flex items-center text-green-600 text-sm font-medium">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Profile saved successfully!
                </div>
              )}
              {saveStatus === 'error' && (
                <div className="flex items-center text-red-600 text-sm font-medium">
                  <XCircle className="w-4 h-4 mr-2" />
                  Error saving profile.
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;