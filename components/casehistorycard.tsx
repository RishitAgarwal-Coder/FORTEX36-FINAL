import React from 'react';
import { PastCase } from '../types';
import { Gavel, Users, Briefcase, Calendar, Info } from 'lucide-react';

interface CaseHistoryCardProps {
  pastCase: PastCase;
}

const outcomeColors = {
  GREEN: 'bg-green-100 text-green-700 border-green-200',
  BLUE: 'bg-blue-100 text-blue-700 border-blue-200',
  RED: 'bg-red-100 text-red-700 border-red-200',
  GRAY: 'bg-slate-100 text-slate-600 border-slate-200',
};

const CaseHistoryCard: React.FC<CaseHistoryCardProps> = ({ pastCase }) => {
  const { id, lawyerName, data, outcome, connectedDate } = pastCase;
  const outcomeBadgeClass = outcomeColors[outcome.color_code] || outcomeColors.GRAY;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center space-x-2">
            <Gavel className="w-5 h-5 text-slate-500" />
            <h3 className="font-semibold text-slate-900 text-lg">{data.domain}</h3>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-bold ${outcomeBadgeClass}`}>
            {outcome.status}
          </span>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-2">
          "{data.anonymized_summary}"
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {data.suggested_tags.map(tag => (
            <span key={tag} className="text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded border border-slate-100"># {tag}</span>
          ))}
        </div>

        <div className="border-t border-slate-100 pt-4 text-sm text-slate-700 space-y-2">
          <div className="flex items-center">
            <Briefcase className="w-4 h-4 mr-2 text-slate-400" />
            <span className="font-medium">Lawyer:</span> {lawyerName}
          </div>
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2 text-slate-400" />
            <span className="font-medium">Connected:</span> {new Date(connectedDate).toLocaleDateString()}
          </div>
          <div className="flex items-center text-xs text-slate-500">
            <Info className="w-3 h-3 mr-1.5 text-slate-400" />
            Case ID: {id}
          </div>
        </div>
      </div>
      {/* Optional: Add a button to view more details about the case history */}
      {/* <div className="p-4 bg-slate-50 border-t border-slate-100">
        <button className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium py-2 rounded-lg text-sm transition-colors">
          View Details
        </button>
      </div> */}
    </div>
  );
};

export default CaseHistoryCard;