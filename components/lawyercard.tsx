import React from 'react';
import { Lawyer } from '../types';
import { Star, MapPin, Briefcase, Clock, CheckCircle } from 'lucide-react';

interface LawyerCardProps {
  lawyer: Lawyer;
  onConnect: (lawyer: Lawyer) => void; // Changed to pass lawyer object
}

const LawyerCard: React.FC<LawyerCardProps> = ({ lawyer, onConnect }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-slate-100 overflow-hidden flex flex-col">
      <div className="p-5 flex-1">
        <div className="flex justify-between items-start mb-4">
            <div className="flex items-center space-x-3">
                <img src={lawyer.imageUrl} alt={lawyer.name} className="w-12 h-12 rounded-full object-cover border border-slate-200" />
                <div>
                    <h3 className="font-bold text-slate-900">{lawyer.name}</h3>
                    <p className="text-xs text-slate-500">{lawyer.specialization}</p>
                </div>
            </div>
            <div className="flex items-center bg-yellow-50 px-2 py-1 rounded text-yellow-700 text-xs font-bold">
                <Star className="w-3 h-3 mr-1 fill-current" />
                {lawyer.rating}
            </div>
        </div>

        <div className="space-y-2 text-sm text-slate-600 mb-4">
            <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                {lawyer.location}
            </div>
            <div className="flex items-center">
                <Briefcase className="w-4 h-4 mr-2 text-slate-400" />
                {lawyer.experience} years experience
            </div>
            <div className="flex items-center">
                <Clock className="w-4 h-4 mr-2 text-slate-400" />
                <span className={lawyer.available ? "text-green-600 font-medium" : "text-slate-400"}>
                    {lawyer.available ? "Available Now" : "Busy"}
                </span>
            </div>
        </div>
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100">
        <button 
            onClick={() => onConnect(lawyer)}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center text-sm"
        >
            Connect Instantly
        </button>
      </div>
    </div>
  );
};

export default LawyerCard;