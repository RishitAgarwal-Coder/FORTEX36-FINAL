import React, { useState } from 'react';
import IntakeForm from './IntakeForm';
import AnalysisResult from './AnalysisResult';
import LawyerCard from './LawyerCard';
import ChatInterface from './ChatInterface'; // Import the new ChatInterface
import CaseHistoryCard from './CaseHistoryCard'; // Import the new CaseHistoryCard
import { analyzeLegalCase } from '../services/geminiService';
import { AnalysisData, Lawyer, User, PastCase } from '../types'; // Import User and PastCase type
import { Gavel, Users, ArrowRight, Shield } from 'lucide-react';

// Mock Data for Lawyers
const MOCK_LAWYERS: Lawyer[] = [
  {
    id: '1',
    name: "Adv. Rajesh Kumar",
    specialization: "Criminal Defense",
    experience: 15,
    location: "Delhi High Court",
    rating: 4.8,
    imageUrl: "https://picsum.photos/100/100?random=1",
    available: true
  },
  {
    id: '2',
    name: "Adv. Priya Sharma",
    specialization: "Family Law",
    experience: 8,
    location: "Mumbai Family Court",
    rating: 4.9,
    imageUrl: "https://picsum.photos/100/100?random=2",
    available: true
  },
  {
    id: '3',
    name: "Adv. Anil Mehta",
    specialization: "Property & Real Estate",
    experience: 20,
    location: "Bangalore",
    rating: 4.6,
    imageUrl: "https://picsum.photos/100/100?random=3",
    available: false
  },
  {
    id: '4',
    name: "Adv. Suresh Reddy",
    specialization: "Criminal Defense",
    experience: 12,
    location: "Hyderabad",
    rating: 4.7,
    imageUrl: "https://picsum.photos/100/100?random=4",
    available: true
  }
];

// Mock Data for Past Cases (Client History)
const MOCK_PAST_CLIENT_CASES: PastCase[] = [
  {
    id: "CASE-001",
    lawyerName: "Adv. Rajesh Kumar",
    data: {
      is_legal_issue: true,
      domain: "Criminal Defense",
      urgency: { level: 'HIGH', color_code: 'RED', reason: "Initial arrest and bail hearing." },
      location_context: { detected_city: "Delhi", detected_court_or_station: "Patiala House Court", state: "Delhi" },
      anonymized_summary: "Client was falsely accused in a minor assault case and sought bail.",
      relevant_sections: ["IPC 323", "CrPC 437"],
      suggested_tags: ["Assault", "Bail", "Criminal"]
    },
    outcome: {
      status: "Resolved",
      details: "Client acquitted, charges dropped.",
      color_code: "GREEN"
    },
    connectedDate: "2023-08-15"
  },
  {
    id: "CASE-002",
    lawyerName: "Adv. Priya Sharma",
    data: {
      is_legal_issue: true,
      domain: "Family Law",
      urgency: { level: 'MEDIUM', color_code: 'YELLOW', reason: "Ongoing divorce proceedings." },
      location_context: { detected_city: "Mumbai", detected_court_or_station: "Family Court, Bandra", state: "Maharashtra" },
      anonymized_summary: "Client filed for divorce and is negotiating child custody and alimony.",
      relevant_sections: ["Hindu Marriage Act Sec 13", "Hindu Adoptions and Maintenance Act"],
      suggested_tags: ["Divorce", "Custody", "Alimony"]
    },
    outcome: {
      status: "Ongoing",
      details: "Mediation in progress, next hearing in 2 months.",
      color_code: "BLUE"
    },
    connectedDate: "2024-01-20"
  },
    {
    id: "CASE-003",
    lawyerName: "Adv. Anil Mehta",
    data: {
      is_legal_issue: true,
      domain: "Property/Real Estate",
      urgency: { level: 'LOW', color_code: 'GREEN', reason: "Advice on property dispute." },
      location_context: { detected_city: "Bangalore", detected_court_or_station: "Civil Court", state: "Karnataka" },
      anonymized_summary: "Client sought advice regarding a boundary dispute with a neighbor.",
      relevant_sections: ["Transfer of Property Act", "Indian Easements Act"],
      suggested_tags: ["Property Dispute", "Boundary", "Advisory"]
    },
    outcome: {
      status: "Closed",
      details: "Advice provided, client decided not to pursue legal action.",
      color_code: "GRAY"
    },
    connectedDate: "2023-04-10"
  }
];


interface ClientDashboardProps {
  user: User; // Expect user prop from App.tsx
}

const ClientDashboard: React.FC<ClientDashboardProps> = ({ user }) => {
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isChatActive, setIsChatActive] = useState(false);
  const [chatLawyerName, setChatLawyerName] = useState('');
  const [chatCaseSummary, setChatCaseSummary] = useState<AnalysisData | null>(null);


  const handleAnalysis = async (text: string, file?: File) => {
    setLoading(true);
    setError(null);
    try {
      let imageBase64 = undefined;
      let mimeType = undefined;

      if (file) {
        const reader = new FileReader();
        const promise = new Promise<string>((resolve, reject) => {
            reader.onload = (e) => {
                if(e.target?.result) resolve(e.target.result as string);
                else reject(new Error("Failed to read file"));
            }
            reader.onerror = reject;
        });
        reader.readAsDataURL(file);
        const base64Url = await promise;
        const parts = base64Url.split(',');
        mimeType = parts[0].match(/:(.*?);/)?.[1];
        imageBase64 = parts[1];
      }

      const response = await analyzeLegalCase(text, imageBase64, mimeType);
      
      if (response.status === 'success') {
        setAnalysis(response.data);
      } else {
        setError('Could not analyze the case. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while connecting to the AI Engine. Please check your API Key.');
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = (lawyer: Lawyer) => {
    // Start chat with selected lawyer
    if (analysis) {
      setChatLawyerName(lawyer.name);
      setChatCaseSummary(analysis);
      setIsChatActive(true);
    }
  };

  const handleEndChat = () => {
    setIsChatActive(false);
    setChatLawyerName('');
    setChatCaseSummary(null);
    // Optionally, clear analysis or prompt for a new case
    setAnalysis(null); 
  };

  const matchedLawyers = analysis 
    ? MOCK_LAWYERS.filter(l => 
        l.specialization.toLowerCase().includes(analysis.domain.split(' ')[0].toLowerCase()) || 
        analysis.domain.includes(l.specialization.split(' ')[0]) ||
        true
      ).slice(0, 3)
    : [];

  // If chat is active, render ChatInterface
  if (isChatActive && chatCaseSummary) {
    return (
      <ChatInterface
        user={user}
        caseSummary={chatCaseSummary}
        opponentName={chatLawyerName}
        onEndChat={handleEndChat}
      />
    );
  }

  return (
    <div className="pb-20">
      {/* Hero Section */}
      {!analysis && (
        <div className="relative bg-slate-900 text-white pt-10 pb-20 overflow-hidden mb-10 -mt-8 rounded-b-3xl shadow-xl">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
                <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">
                    How can we help you today?
                </h1>
                <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-8">
                   Describe your situation below. Our AI will identify the legal issue and connect you with specialized experts immediately.
                </p>
            </div>
        </div>
      )}

      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 ${!analysis ? '-mt-16' : ''}`}>
        {!analysis ? (
          <IntakeForm onSubmit={handleAnalysis} isLoading={loading} error={error} />
        ) : (
          <div className="animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Your Case Analysis</h2>
                <button 
                    onClick={() => setAnalysis(null)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:underline bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200"
                >
                    &larr; Analyze Another Case
                </button>
            </div>
            
            <AnalysisResult data={analysis} />

            <div className="mt-12">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center">
                        <Users className="w-6 h-6 mr-2 text-slate-600" />
                        Recommended Lawyers for You
                    </h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {matchedLawyers.map(lawyer => (
                        <LawyerCard key={lawyer.id} lawyer={lawyer} onConnect={() => handleConnect(lawyer)} />
                    ))}
                </div>
            </div>

            {/* Past Cases Section */}
            <div className="mt-16">
              <h3 className="text-xl font-bold text-slate-800 flex items-center mb-6">
                <Shield className="w-6 h-6 mr-2 text-slate-600" />
                Your Past Cases
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {MOCK_PAST_CLIENT_CASES.length > 0 ? (
                  MOCK_PAST_CLIENT_CASES.map((pastCase) => (
                    <CaseHistoryCard key={pastCase.id} pastCase={pastCase} />
                  ))
                ) : (
                  <p className="text-slate-500 text-center col-span-full py-8">
                    No past cases found. Start a new case to connect with a lawyer!
                  </p>
                )}
              </div>
            </div> {/* End Past Cases Section */}

          </div>
        )}
      </div>
    </div>
  );
};

export default ClientDashboard;