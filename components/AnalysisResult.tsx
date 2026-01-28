import React from 'react';
import { AnalysisData } from '../types';
import { ShieldCheck, MapPin, AlertTriangle, BookOpen, Tag } from 'lucide-react';

interface AnalysisResultProps {
  data: AnalysisData;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ data }) => {
  const { urgency, location_context, domain, anonymized_summary, relevant_sections, suggested_tags } = data;

  const urgencyColors = {
    RED: 'bg-red-100 text-red-800 border-red-200',
    YELLOW: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    GREEN: 'bg-green-100 text-green-800 border-green-200',
  };

  const urgencyBadge = urgencyColors[urgency.color_code] || urgencyColors.GREEN;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden mb-8">
      <div className="bg-slate-800 text-white px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-lg">AI Case Analysis</h3>
        </div>
        <span className="text-xs uppercase tracking-wider text-slate-400 font-medium">ID: #VS-{Math.floor(Math.random() * 10000)}</span>
      </div>

      <div className="p-6">
        {/* Top Meta Data */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className={`px-4 py-2 rounded-full border flex items-center font-bold text-sm ${urgencyBadge}`}>
            <AlertTriangle className="w-4 h-4 mr-2" />
            Urgency: {urgency.level}
          </div>
          <div className="px-4 py-2 rounded-full bg-blue-50 text-blue-800 border border-blue-100 text-sm font-medium flex items-center">
             <BookOpen className="w-4 h-4 mr-2" />
             Domain: {domain}
          </div>
          {location_context.detected_city && (
             <div className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-sm font-medium flex items-center">
                <MapPin className="w-4 h-4 mr-2" />
                {location_context.detected_court_or_station || location_context.detected_city}
             </div>
          )}
        </div>

        {/* Reason for Urgency */}
        <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-100">
           <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Triage Reason</h4>
           <p className="text-slate-700 text-sm">{urgency.reason}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Public Brief */}
            <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center">
                    Anonymized Public Brief
                    <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-[10px] rounded uppercase">Privacy Safe</span>
                </h4>
                <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 text-indigo-900 text-base leading-relaxed">
                    "{anonymized_summary}"
                </div>
            </div>

            {/* Legal Meta */}
            <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">Relevant Statutes & Tags</h4>
                <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {relevant_sections.map((section, idx) => (
                            <span key={idx} className="px-2 py-1 bg-slate-100 border border-slate-200 rounded text-xs font-medium text-slate-700">
                                {section}
                            </span>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                         {suggested_tags.map((tag, idx) => (
                            <span key={idx} className="flex items-center px-2 py-1 bg-white border border-slate-200 rounded-full text-xs text-slate-500">
                                <Tag className="w-3 h-3 mr-1" />
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;