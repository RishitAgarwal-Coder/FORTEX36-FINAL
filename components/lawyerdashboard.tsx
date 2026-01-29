import React, { useState } from 'react';
import { Briefcase, TrendingUp, Users, Clock, FileText, ChevronLeft, ChevronRight, Gavel, Sun, CalendarOff, Link, Loader2, CheckCircle, XCircle } from 'lucide-react'; // Added Loader2, CheckCircle, XCircle
import { AnalysisData, User } from '../types'; // Import User type
import ChatInterface from './ChatInterface'; // Import the new ChatInterface

// Mock Leads Data (simulating AI output)
const MOCK_LEADS: { id: string, time: string, data: AnalysisData }[] = [
  {
    id: "LEAD-902",
    time: "10 mins ago",
    data: {
      is_legal_issue: true,
      domain: "Property/Real Estate",
      urgency: { level: 'HIGH', color_code: 'RED', reason: "Immediate threat of illegal eviction by landlord" },
      location_context: { detected_city: "Delhi", detected_court_or_station: "Saket Court", state: "Delhi" },
      anonymized_summary: "The tenant reports receiving threats of forceful eviction without due legal notice despite having a valid rental agreement till Dec 2025.",
      relevant_sections: ["Section 5 Rent Control Act", "IPC 506"],
      suggested_tags: ["Tenancy", "Eviction", "Harassment"]
    }
  },
  {
    id: "LEAD-884",
    time: "2 hours ago",
    data: {
      is_legal_issue: true,
      domain: "Family Law",
      urgency: { level: 'MEDIUM', color_code: 'YELLOW', reason: "Consultation regarding divorce petition" },
      location_context: { detected_city: "Delhi", detected_court_or_station: "Family Court", state: "Delhi" },
      anonymized_summary: "Client seeks advice on contesting a divorce petition filed on grounds of cruelty. Seeking child custody rights as well.",
      relevant_sections: ["Hindu Marriage Act Sec 13B"],
      suggested_tags: ["Divorce", "Custody", "Consultation"]
    }
  },
   {
    id: "LEAD-751",
    time: "4 hours ago",
    data: {
      is_legal_issue: true,
      domain: "Criminal Defense",
      urgency: { level: 'HIGH', color_code: 'RED', reason: "FIR filed against family member" },
      location_context: { detected_city: "Noida", detected_court_or_station: "Sector 20 PS", state: "UP" },
      anonymized_summary: "Client requests urgent assistance for anticipatory bail regarding an FIR filed under section 498A.",
      relevant_sections: ["IPC 498A", "CrPC 438"],
      suggested_tags: ["Bail", "Dowry", "Criminal"]
    }
  }
];

// --- Calendar Component and Data ---

const today = new Date();
const currentYear = today.getFullYear();
const currentMonth = today.getMonth();

const formatDate = (date: Date) => {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [year, month, day].join('-');
};

const MOCK_CALENDAR_EVENTS = [
    { date: formatDate(new Date(currentYear, currentMonth, 3)), type: 'court-off', title: 'Court Holiday', details: 'District Courts Closed' },
    { date: formatDate(new Date(currentYear, currentMonth, 11)), type: 'hearing', title: 'Hearing: Singh vs State', details: 'Saket Court, 11:00 AM' },
    { date: formatDate(new Date(currentYear, currentMonth, 11)), type: 'meeting', title: 'Client Call: Sharma', details: '2:30 PM, Telephonic' },
    { date: formatDate(new Date(currentYear, currentMonth, 18)), type: 'meeting', title: 'Client Meeting (Video)', details: 'New Case Discussion' },
    { date: formatDate(new Date(currentYear, currentMonth, 25)), type: 'hearing', title: 'Hearing: Verma Properties', details: 'High Court, Chamber 4, 10:00 AM' },
    { date: formatDate(new Date(currentYear, currentMonth, 26)), type: 'holiday', title: 'Republic Day', details: 'Public Holiday' },
];

const eventColors: { [key: string]: string } = {
    hearing: 'bg-red-500',
    meeting: 'bg-blue-500',
    'court-off': 'bg-yellow-500',
    holiday: 'bg-green-500'
};

const eventTheme: { [key: string]: { icon: React.ReactNode, color: string, textColor: string } } = {
    hearing: { icon: <Gavel className="w-4 h-4" />, color: 'bg-red-100', textColor: 'text-red-600' },
    meeting: { icon: <Users className="w-4 h-4" />, color: 'bg-blue-100', textColor: 'text-blue-600' },
    'court-off': { icon: <CalendarOff className="w-4 h-4" />, color: 'bg-yellow-100', textColor: 'text-yellow-600' },
    holiday: { icon: <Sun className="w-4 h-4" />, color: 'bg-green-100', textColor: 'text-green-600' }
};


const Calendar: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
    const [calendarSyncStatus, setCalendarSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');

    const changeMonth = (delta: number) => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
    };

    const handleSyncCalendar = async () => {
        setIsSyncingCalendar(true);
        setCalendarSyncStatus('idle');
        
        // This is a placeholder for actual Google Calendar API integration.
        // A real integration would involve:
        // 1. Google OAuth2.0 for user authentication and authorization.
        // 2. Using the Google Calendar API to fetch/push events.
        // The following alert informs the user about this.
        alert('To sync with external calendars like Google Calendar, you would typically authorize Vakil Setu through Google OAuth to access your calendar. This would require specific Google Cloud API keys enabled for the Calendar API.');
        
        // Removed `window.aistudio.hasSelectedApiKey()` and `window.aistudio.openSelectKey()`
        // as they are specific to the AI Studio platform's API key management
        // and are causing the "aistudio.google.com refused to connect" error in standalone environments.

        setTimeout(() => {
            const success = Math.random() > 0.3; // Simulate 70% chance of success
            if (success) {
                setCalendarSyncStatus('success');
                // Removed alert("Calendar synced successfully! Please check your Google Calendar.");
            } else {
                setCalendarSyncStatus('error');
                // Removed alert("Calendar sync failed. Please try again later or ensure permissions are granted.");
            }
            setIsSyncingCalendar(false);
            setTimeout(() => setCalendarSyncStatus('idle'), 3000); // Clear status after 3 seconds
        }, 2000); // Simulate 2 seconds loading
    };

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthName = currentDate.toLocaleString('default', { month: 'long' });
    const todayFormatted = formatDate(new Date());
    
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const monthEvents = MOCK_CALENDAR_EVENTS
      .filter(event => {
          const eventDate = new Date(event.date);
          return eventDate.getFullYear() === year && eventDate.getMonth() === month;
      })
      .sort((a, b) => new Date(a.date).getDate() - new Date(b.date).getDate());

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-800">{monthName} {year}</h3>
                <div className="flex items-center space-x-2">
                    <button 
                        onClick={handleSyncCalendar} 
                        className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 transition-colors flex items-center justify-center" 
                        title="Sync with external calendar (e.g., Google Calendar)"
                        disabled={isSyncingCalendar}
                    >
                        {isSyncingCalendar ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link className="w-4 h-4" />}
                    </button>
                    <div className="h-4 w-px bg-slate-200"></div>
                    <button onClick={() => changeMonth(-1)} className="p-1 rounded-full hover:bg-slate-100 text-slate-500"><ChevronLeft className="w-5 h-5" /></button>
                    <button onClick={() => changeMonth(1)} className="p-1 rounded-full hover:bg-slate-100 text-slate-500"><ChevronRight className="w-5 h-5" /></button>
                </div>
            </div>

            {calendarSyncStatus !== 'idle' && (
                <div className={`flex items-center justify-center px-3 py-1.5 rounded-full text-xs font-medium mb-4 ${
                    calendarSyncStatus === 'success' ? 'bg-green-100/75 text-green-700' : 'bg-red-100/75 text-red-700'
                }`}>
                    {calendarSyncStatus === 'success' ? (
                        <><CheckCircle className="w-3 h-3 mr-2" /> Sync successful!</>
                    ) : (
                        <><XCircle className="w-3 h-3 mr-2" /> Sync failed!</>
                    )}
                </div>
            )}

            <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 font-semibold">
                {daysOfWeek.map(day => <div key={day} className="py-2">{day}</div>)}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`} className="border border-transparent"></div>)}
                {Array.from({ length: daysInMonth }).map((_, day) => {
                    const date = new Date(year, month, day + 1);
                    const formattedDate = formatDate(date);
                    const events = MOCK_CALENDAR_EVENTS.filter(e => e.date === formattedDate);
                    const isToday = formattedDate === todayFormatted;
                    const hasHearing = events.some(event => event.type === 'hearing');

                    return (
                        <div key={day} className="relative h-16 border border-slate-100 rounded-lg p-1.5 flex flex-col group hover:bg-slate-50">
                            <time className={`text-xs font-semibold flex items-center justify-center w-6 h-6 rounded-full ${isToday ? 'bg-blue-600 text-white' : 'text-slate-700'}`}>
                                {day + 1}
                            </time>
                            {events.length > 0 && (
                                <div className="mt-1 flex flex-col space-y-1">
                                    {events.map(event => (
                                        <div key={event.title} className="relative">
                                            <div className={`w-full h-1.5 rounded-full ${eventColors[event.type] || 'bg-gray-400'}`}></div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {hasHearing && (
                                <div className="absolute bottom-1 right-1 p-0.5 rounded-full bg-red-100/70 text-red-600/80" title="Client Hearing">
                                    <Gavel className="w-3 h-3" />
                                </div>
                            )}
                            {events.length > 0 && (
                                <div className="absolute z-10 top-full mt-1 w-48 bg-white p-2 rounded-lg shadow-lg border border-slate-200 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-opacity text-left">
                                    <p className="font-bold text-xs mb-1">{date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric' })}</p>
                                    {events.map(event => (
                                      <div key={event.title} className="flex items-start space-x-2 text-xs py-1">
                                        <div className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${eventColors[event.type]}`}></div>
                                        <div>
                                            <p className="font-semibold text-slate-700 leading-tight">{event.title}</p>
                                            {event.details && <p className="text-slate-500 leading-tight">{event.details}</p>}
                                        </div>
                                      </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Event List */}
            <div className="mt-6 pt-4 border-t border-slate-100">
                <h4 className="font-semibold text-sm text-slate-600 mb-3">Schedule for {monthName}</h4>
                {monthEvents.length > 0 ? (
                    <div className="space-y-3">
                        {monthEvents.map((event, index) => {
                            const theme = eventTheme[event.type] || { icon: <Briefcase className="w-4 h-4" />, color: 'bg-slate-100', textColor: 'text-slate-600' };
                            const eventDate = new Date(event.date + 'T00:00:00');
                            const dayString = eventDate.toLocaleDateString('en-US', { day: 'numeric', weekday: 'short' });
                            return (
                                <div key={index} className="flex items-start space-x-4 p-2 rounded-lg hover:bg-slate-50/75">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${theme.color} ${theme.textColor}`}>
                                        {theme.icon}
                                    </div>
                                    <div className="flex-grow pt-1">
                                        <p className="font-bold text-sm text-slate-800 leading-snug">{event.title}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">{dayString} &bull; {event.details}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-sm text-slate-500 text-center py-4">No scheduled events for this month.</p>
                )}
            </div>

        </div>
    );
};

interface LawyerDashboardProps {
  user: User; // Expect user prop from App.tsx
}

// --- Main Lawyer Dashboard Component ---

const LawyerDashboard: React.FC<LawyerDashboardProps> = ({ user }) => {
  const [privateNotes, setPrivateNotes] = useState<Record<string, string>>({});
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);
  const [isChatActive, setIsChatActive] = useState(false);
  const [chatClientName, setChatClientName] = useState('');
  const [chatCaseSummary, setChatCaseSummary] = useState<AnalysisData | null>(null);


  const toggleNote = (leadId: string) => {
    setExpandedNoteId(prevId => (prevId === leadId ? null : leadId));
  };

  const handleAcceptCase = (lead: { id: string, data: AnalysisData }) => {
    // For simplicity, we'll use a generic client name. In a real app, this would come from the lead data.
    setChatClientName(`Client for ${lead.id}`); 
    setChatCaseSummary(lead.data);
    setIsChatActive(true);
  };

  const handleEndChat = () => {
    setIsChatActive(false);
    setChatClientName('');
    setChatCaseSummary(null);
  };

  // If chat is active, render ChatInterface
  if (isChatActive && chatCaseSummary) {
    return (
      <ChatInterface
        user={user}
        caseSummary={chatCaseSummary}
        opponentName={chatClientName}
        onEndChat={handleEndChat}
      />
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Welcome & Stats */}
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Dashboard Overview</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Briefcase className="w-6 h-6" /></div>
                    <span className="text-green-600 text-xs font-bold flex items-center">+12% <TrendingUp className="w-3 h-3 ml-1" /></span>
                </div>
                <h3 className="text-3xl font-bold text-slate-800">24</h3>
                <p className="text-slate-500 text-sm">Active Cases</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-orange-50 text-orange-600 rounded-lg"><Briefcase className="w-6 h-6" /></div>
                    <span className="text-slate-400 text-xs font-medium">Today</span>
                </div>
                <h3 className="text-3xl font-bold text-slate-800">5</h3>
                <p className="text-slate-500 text-sm">New Leads</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><Users className="w-6 h-6" /></div>
                </div>
                <h3 className="text-3xl font-bold text-slate-800">4.9</h3>
                <p className="text-slate-500 text-sm">Client Rating</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-white/10 rounded-lg"><Clock className="w-6 h-6 text-emerald-400" /></div>
                </div>
                <h3 className="text-xl font-bold mb-1">Status: Online</h3>
                <p className="text-slate-400 text-xs">Accepting instant calls</p>
            </div>
        </div>
      </div>

      {/* Main Content: New Leads & Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800">New AI-Matched Leads</h2>
                <span className="text-sm text-slate-500">Sorted by Urgency</span>
            </div>

            {MOCK_LEADS.map((lead) => (
                <div key={lead.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
                    <div className="p-6">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center space-x-3">
                                <span className={`px-2 py-1 rounded text-xs font-bold ${lead.data.urgency.color_code === 'RED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {lead.data.urgency.level} Priority
                                </span>
                                <span className="text-xs text-slate-400 font-medium">{lead.id} • {lead.time}</span>
                            </div>
                            <span className="text-sm font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-full">{lead.data.domain}</span>
                        </div>
                        
                        <h3 className="text-sm font-medium text-slate-900 mb-2">Anonymized Brief:</h3>
                        <p className="text-slate-600 text-sm leading-relaxed mb-4">"{lead.data.anonymized_summary}"</p>
                        
                        <div className="flex flex-wrap gap-2 mb-6">
                             {lead.data.location_context.detected_city && (
                                <span className="text-xs flex items-center text-slate-500 bg-slate-50 px-2 py-1 rounded border border-slate-100">
                                    📍 {lead.data.location_context.detected_city}
                                </span>
                             )}
                             {lead.data.suggested_tags.map(tag => (
                                <span key={tag} className="text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded border border-slate-100"># {tag}</span>
                             ))}
                        </div>

                        <div className="flex items-center space-x-3 pt-4 border-t border-slate-100">
                            <button 
                                onClick={() => handleAcceptCase(lead)}
                                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                Accept Case
                            </button>
                            <button className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 text-sm font-medium">
                                Pass
                            </button>
                            <button 
                                onClick={() => toggleNote(lead.id)}
                                className={`px-4 py-2 border rounded-lg text-sm font-medium flex items-center transition-colors ${
                                    expandedNoteId === lead.id ? 'bg-blue-50 text-blue-700 border-blue-200' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                <FileText className="w-4 h-4 mr-2" />
                                Notes
                            </button>
                        </div>
                    </div>
                    {/* Collapsible Notes Section */}
                    {expandedNoteId === lead.id && (
                        <div className="bg-slate-50/75 p-4 border-t border-slate-200 animate-fade-in-up">
                            <label className="text-xs font-bold text-slate-600 block mb-2">Private Case Notes</label>
                            <textarea
                                value={privateNotes[lead.id] || ''}
                                onChange={(e) => setPrivateNotes(prev => ({...prev, [lead.id]: e.target.value}))}
                                className="w-full h-24 p-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-transparent text-sm text-slate-700 placeholder-slate-400 bg-white"
                                placeholder="Track progress, next steps, client communication..."
                            />
                        </div>
                    )}
                </div>
            ))}
         </div>

         {/* Sidebar: Calendar & Pro-Bono */}
         <div className="space-y-6">
            <Calendar />
            <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
                <h3 className="font-bold text-blue-900 mb-2">Pro-Bono Badge</h3>
                <p className="text-xs text-blue-700 mb-4">You are in the top 5% of contributors this month. Keep it up!</p>
                <div className="h-2 bg-blue-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 w-3/4"></div>
                </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default LawyerDashboard;