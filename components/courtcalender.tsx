
import React, { useState, useEffect } from 'react';
import { CalendarEvent } from '../types';
import { ChevronLeft, ChevronRight, Gavel, Palmtree, MapPin, Calendar as CalendarIcon, Info, X, Clock, RefreshCw, Check, Link, Sun } from 'lucide-react';

interface CourtCalendarProps {
  theme: 'light' | 'dark';
}

const CourtCalendar: React.FC<CourtCalendarProps> = ({ theme }) => {
  const isDark = theme === 'dark';
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSynced, setIsSynced] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  // Helper to generate dynamic events based on the current view
  const generateEvents = (date: Date, synced: boolean) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    // Static Holidays for India context (2024-2025)
    const holidaysData: Record<string, { date: string, name: string }[]> = {
      '2024': [
        { date: '2024-01-26', name: 'Republic Day' },
        { date: '2024-03-08', name: 'Maha Shivaratri' },
        { date: '2024-03-25', name: 'Holi' },
        { date: '2024-03-29', name: 'Good Friday' },
        { date: '2024-04-11', name: 'Id-ul-Fitr' },
        { date: '2024-04-17', name: 'Ram Navami' },
        { date: '2024-04-21', name: 'Mahavir Jayanti' },
        { date: '2024-05-23', name: 'Buddha Purnima' },
        { date: '2024-06-17', name: 'Id-ul-Zuha (Bakrid)' },
        { date: '2024-07-17', name: 'Muharram' },
        { date: '2024-08-15', name: 'Independence Day' },
        { date: '2024-08-26', name: 'Janmashtami' },
        { date: '2024-09-16', name: 'Milad-un-Nabi' },
        { date: '2024-10-02', name: 'Gandhi Jayanti' },
        { date: '2024-10-12', name: 'Dussehra' },
        { date: '2024-10-31', name: 'Diwali' },
        { date: '2024-11-15', name: 'Guru Nanak Jayanti' },
        { date: '2024-12-25', name: 'Christmas Day' }
      ],
      '2025': [
        { date: '2025-01-26', name: 'Republic Day' },
        { date: '2025-02-26', name: 'Maha Shivaratri' },
        { date: '2025-03-14', name: 'Holi' },
        { date: '2025-03-31', name: 'Id-ul-Fitr' },
        { date: '2025-04-06', name: 'Ram Navami' },
        { date: '2025-04-10', name: 'Mahavir Jayanti' },
        { date: '2025-04-18', name: 'Good Friday' },
        { date: '2025-05-12', name: 'Buddha Purnima' },
        { date: '2025-06-07', name: 'Id-ul-Zuha (Bakrid)' },
        { date: '2025-07-06', name: 'Muharram' },
        { date: '2025-08-15', name: 'Independence Day' },
        { date: '2025-08-16', name: 'Janmashtami' },
        { date: '2025-09-05', name: 'Milad-un-Nabi' },
        { date: '2025-10-02', name: 'Gandhi Jayanti' },
        { date: '2025-10-02', name: 'Dussehra' },
        { date: '2025-10-20', name: 'Diwali' },
        { date: '2025-11-05', name: 'Guru Nanak Jayanti' },
        { date: '2025-12-25', name: 'Christmas Day' }
      ]
    };

    const yearHolidays = holidaysData[year.toString()] || [];
    
    // Convert to CalendarEvent objects
    let newEvents: CalendarEvent[] = yearHolidays.map(h => ({
      date: new Date(h.date),
      title: h.name,
      type: 'HOLIDAY',
      description: "Gazetted Public Holiday"
    }));

    // If synced, add "Real" Google Calendar Court Hearings (Simulated)
    if (synced) {
      // Generate some random hearings for the current month to simulate active schedule
      const hearingTitles = [
        "Union of India vs. Tata Motors",
        "Reliance Infocomm vs. TRAI",
        "State of Maharashtra vs. A.K. Singh",
        "Final Arguments: Property Dispute",
        "Bail Hearing: Case #4992",
        "Arbitration: TechGlobal vs. Vendor",
        "Adjournment Motion: Writ Petition 202"
      ];
      
      const courts = [
        "Supreme Court, Court No. 5",
        "Delhi High Court, Room 402",
        "NCLT, Bench 3",
        "District Court Saket, Room 12"
      ];

      // Create 3-5 hearings for this month
      const numHearings = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < numHearings; i++) {
        // Random day in current month, avoiding today if possible to spread them out
        const day = 1 + Math.floor(Math.random() * 28);
        const eventDate = new Date(year, month, day);
        
        // Check if conflict with holiday
        if (!newEvents.some(e => e.date.toDateString() === eventDate.toDateString())) {
           newEvents.push({
             date: eventDate,
             title: hearingTitles[i % hearingTitles.length],
             type: 'HEARING',
             location: courts[i % courts.length],
             description: "Synced from Google Calendar (primary)"
           });
        }
      }
    }

    return newEvents.filter(e => e.date.getMonth() === month && e.date.getFullYear() === year);
  };

  // Initial Load
  useEffect(() => {
    setEvents(generateEvents(currentDate, isSynced));
  }, [currentDate, isSynced]);

  const handleSync = () => {
    setIsSyncing(true);
    // Simulate API delay
    setTimeout(() => {
      setIsSynced(true);
      setIsSyncing(false);
    }, 1500);
  };

  const changeMonth = (delta: number) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1);
    setCurrentDate(newDate);
    setSelectedDay(null);
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);

  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(currentDate);

  const hearings = events.filter(e => e.type === 'HEARING');
  const holidays = events.filter(e => e.type === 'HOLIDAY');

  const getEventsForDay = (d: number) => {
    const dateStr = new Date(currentYear, currentMonth, d).toDateString();
    return events.filter(e => e.date.toDateString() === dateStr);
  };

  const activeDayEvents = selectedDay ? getEventsForDay(selectedDay) : [];

  return (
    <div className={`p-6 space-y-8 animate-in slide-in-from-right-4 duration-500 relative min-h-full flex flex-col ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-blue-500" />
            {monthName} {currentYear}
          </h3>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Judicial Registry Schedule</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => changeMonth(-1)}
            className={`p-1.5 rounded-lg border transition-colors ${isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'}`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={() => changeMonth(1)}
            className={`p-1.5 rounded-lg border transition-colors ${isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'}`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sync Status Bar */}
      <div className={`flex items-center justify-between px-4 py-3 rounded-xl border ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
         <div className="flex items-center gap-3">
            <div className={`p-1.5 rounded-full ${isSynced ? 'bg-green-500/10 text-green-500' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>
               {isSynced ? <Check className="w-3 h-3" /> : <Link className="w-3 h-3" />}
            </div>
            <div className="flex flex-col">
               <span className="text-[10px] font-black uppercase tracking-widest">Google Calendar</span>
               <span className={`text-[9px] font-bold ${isSynced ? 'text-green-500' : 'text-slate-500'}`}>
                  {isSynced ? 'Synced: account@firm.com' : 'Not Connected'}
               </span>
            </div>
         </div>
         <button 
           onClick={handleSync}
           disabled={isSyncing || isSynced}
           className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${
             isSynced 
               ? (isDark ? 'bg-green-500/10 text-green-500 cursor-default' : 'bg-green-50 text-green-600 cursor-default')
               : (isDark ? 'bg-blue-600 text-white hover:bg-blue-500' : 'bg-slate-900 text-white hover:bg-black')
           }`}
         >
           {isSyncing ? <RefreshCw className="w-3 h-3 animate-spin" /> : (isSynced ? 'Active' : 'Sync Now')}
         </button>
      </div>

      {/* Grid with specialized cell types */}
      <div className="relative">
        <div className="grid grid-cols-7 gap-1 mb-2 text-center">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
            <div key={day} className="text-[10px] font-black text-slate-400 uppercase py-2">{day}</div>
          ))}
          {blanks.map(b => <div key={`b-${b}`} className="p-2" />)}
          {days.map(d => {
            const dayEvents = getEventsForDay(d);
            const hasHearing = dayEvents.some(e => e.type === 'HEARING');
            const hasHoliday = dayEvents.some(e => e.type === 'HOLIDAY');
            const todayDate = new Date();
            const isToday = d === todayDate.getDate() && currentMonth === todayDate.getMonth() && currentYear === todayDate.getFullYear();
            const isSelected = d === selectedDay;
            
            return (
              <div 
                key={d} 
                onClick={() => setSelectedDay(d)}
                className={`relative p-1 h-16 border rounded-xl flex flex-col items-center justify-between transition-all group cursor-pointer overflow-hidden ${
                  isToday ? (isDark ? 'bg-blue-600 border-blue-500 text-white z-10 scale-105 shadow-xl' : 'bg-slate-900 border-slate-800 text-white z-10 scale-105 shadow-2xl') : 
                  isSelected ? (isDark ? 'bg-indigo-500/20 border-indigo-500' : 'bg-indigo-50 border-indigo-400 shadow-inner') :
                  hasHearing ? (isDark ? 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20' : 'bg-red-50 border-red-200 shadow-sm hover:bg-red-100/50') :
                  hasHoliday ? (isDark ? 'bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20' : 'bg-amber-50 border-amber-200 shadow-sm hover:bg-amber-100/50') :
                  (isDark ? 'bg-slate-800/30 border-slate-700/50 hover:bg-slate-800' : 'bg-slate-50/50 border-slate-100 hover:bg-slate-100/50')
                }`}
              >
                <span className={`text-xs font-black mt-1 ${isToday || isSelected ? 'text-white' : (isDark ? 'text-slate-400' : 'text-slate-600')}`}>
                  {d}
                </span>
                
                {/* Visual Indicators: Icons instead of dots */}
                <div className="flex gap-1 mb-1">
                  {hasHearing && (
                    <div title="Hearing" className="p-0.5 rounded bg-red-500 text-white shadow-sm">
                      <Gavel className="w-3 h-3" />
                    </div>
                  )}
                  {hasHoliday && (
                    <div title="Holiday" className="p-0.5 rounded bg-amber-500 text-white shadow-sm">
                      <Palmtree className="w-3 h-3" />
                    </div>
                  )}
                </div>

                {/* Accent lines for clear separation */}
                {hasHearing && <div className="absolute top-0 left-0 w-full h-0.5 bg-red-500" />}
                {hasHoliday && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-amber-500" />}
              </div>
            );
          })}
        </div>
        
        {/* Day Detail Modal/Overlay */}
        {selectedDay && (
          <div className={`absolute inset-0 z-20 flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-200`}>
            <div className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm rounded-xl`} onClick={() => setSelectedDay(null)}></div>
            <div className={`relative w-full max-w-xs p-6 rounded-[2rem] border shadow-2xl transition-all duration-300 flex flex-col ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
              <button 
                onClick={() => setSelectedDay(null)}
                className={`absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${isDark ? 'text-slate-500' : 'text-slate-400'}`}
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="mb-6">
                <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{monthName} {selectedDay}</span>
                <h4 className={`text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Detailed Agenda</h4>
              </div>

              <div className="space-y-4 max-h-[240px] overflow-y-auto pr-2 custom-scrollbar flex-1">
                {activeDayEvents.length > 0 ? activeDayEvents.map((event, idx) => (
                  <div key={idx} className={`p-4 rounded-2xl border ${
                    event.type === 'HEARING' ? (isDark ? 'bg-red-500/10 border-red-500/20' : 'bg-red-50 border-red-100') :
                    (isDark ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-100')
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      {event.type === 'HEARING' ? <Gavel className="w-4 h-4 text-red-500" /> : <Palmtree className="w-4 h-4 text-amber-500" />}
                      <span className={`text-[9px] font-black uppercase ${event.type === 'HEARING' ? 'text-red-500' : 'text-amber-600'}`}>{event.type}</span>
                    </div>
                    <h5 className="text-[13px] font-black mb-1 leading-tight">{event.title}</h5>
                    {event.location && (
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-bold mt-1">
                        <MapPin className="w-3 h-3" /> {event.location}
                      </div>
                    )}
                    {event.description && (
                      <p className={`text-[11px] mt-2 font-medium leading-relaxed italic ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        "{event.description}"
                      </p>
                    )}
                  </div>
                )) : (
                  <div className={`text-center py-8 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                    <p className="text-xs font-bold uppercase tracking-widest">No Events Scheduled</p>
                  </div>
                )}
              </div>

              <button 
                onClick={() => setSelectedDay(null)}
                className={`w-full mt-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${isDark ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-slate-900 text-white hover:bg-black'}`}
              >
                Close View
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Separated Event Lists */}
      <div className="space-y-8 flex-1">
        {/* Section 1: Hearings */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-[10px] font-black uppercase text-red-500 tracking-[0.2em] flex items-center gap-2">
              <Gavel className="w-3.5 h-3.5" /> Judicial Hearings
            </h4>
            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${isDark ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-600'}`}>
              {hearings.length} Active
            </span>
          </div>
          
          <div className="space-y-3">
            {hearings.length > 0 ? hearings.map((event, idx) => (
              <div 
                key={idx} 
                className={`p-4 rounded-2xl border-l-4 transition-all duration-300 hover:scale-[1.02] border-red-500 cursor-pointer ${
                  isDark ? 'bg-slate-800/40 border-y-slate-700 border-r-slate-700 hover:bg-slate-800' : 'bg-white border-y-slate-100 border-r-slate-100 hover:shadow-lg'
                }`}
                onClick={() => setSelectedDay(event.date.getDate())}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] font-bold text-red-500">
                        {event.date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', weekday: 'short' })}
                      </span>
                    </div>
                    <h5 className="text-[13px] font-black mb-1 leading-tight">{event.title}</h5>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium mt-2">
                      <MapPin className="w-3 h-3 text-red-400" /> {event.location}
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className={`p-4 rounded-2xl border border-dashed text-center ${isDark ? 'border-slate-800 text-slate-600' : 'border-slate-200 text-slate-400'}`}>
                <p className="text-[10px] font-bold uppercase">No hearings this month</p>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Holidays */}
        <div className="space-y-4 opacity-80 hover:opacity-100 transition-opacity">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-[10px] font-black uppercase text-amber-500 tracking-[0.2em] flex items-center gap-2">
              <Palmtree className="w-3.5 h-3.5" /> Gazetted Holidays
            </h4>
            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600'}`}>
              {holidays.length} Closed
            </span>
          </div>
          
          <div className="grid grid-cols-1 gap-3">
            {holidays.length > 0 ? holidays.map((event, idx) => (
              <div 
                key={idx} 
                className={`p-3 rounded-2xl border transition-all duration-300 flex items-center gap-4 cursor-pointer ${
                  isDark ? 'bg-slate-800/20 border-slate-700/50 hover:bg-slate-800' : 'bg-amber-50/30 border-amber-100/50 hover:bg-white'
                }`}
                onClick={() => setSelectedDay(event.date.getDate())}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDark ? 'bg-amber-500/10' : 'bg-amber-100/50'}`}>
                  <Palmtree className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h5 className="text-[12px] font-black">{event.title}</h5>
                  <p className="text-[10px] font-bold text-slate-500">{event.date.toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}</p>
                </div>
              </div>
            )) : (
              <div className={`p-4 rounded-2xl border border-dashed text-center ${isDark ? 'border-slate-800 text-slate-600' : 'border-slate-200 text-slate-400'}`}>
                <p className="text-[10px] font-bold uppercase">No holidays this month</p>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Helpful hint */}
      <div className={`mt-auto p-4 rounded-2xl border flex items-start gap-3 ${isDark ? 'bg-blue-500/5 border-blue-500/20' : 'bg-blue-50 border-blue-100'}`}>
        <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
        <p className="text-[10px] text-blue-600 font-bold leading-relaxed">
          The registry is automatically synced with Court cause-lists for Delhi & Supreme Court.
        </p>
      </div>
    </div>
  );
};

export default CourtCalendar;
