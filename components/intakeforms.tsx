import React, { useState, useRef } from 'react';
import { FileText, Upload, Mic, Loader2, AlertCircle } from 'lucide-react';

interface IntakeFormProps {
  onSubmit: (text: string, file?: File) => Promise<void>;
  isLoading: boolean;
  error?: string | null;
}

const IntakeForm: React.FC<IntakeFormProps> = ({ onSubmit, isLoading, error }) => {
  const [description, setDescription] = useState('');
  // Fix: Initialize useState with null directly, not the variable itself.
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() && !selectedFile) return;
    await onSubmit(description, selectedFile || undefined);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center">
         <div className="p-2 bg-blue-100 rounded-lg mr-3">
            <FileText className="w-6 h-6 text-blue-600" />
         </div>
         <div>
             <h2 className="text-xl font-bold text-slate-800">Describe Your Legal Situation</h2>
             <p className="text-sm text-slate-500">Our AI will analyze your case and match you with a lawyer instantly.</p>
         </div>
      </div>
      
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            What happened? (Try to include dates, locations, and key events)
          </label>
          <textarea
            className="w-full h-40 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-slate-700 placeholder-slate-400 bg-slate-50 transition-all"
            placeholder="E.g., My tenant hasn't paid rent for 3 months and is refusing to vacate my property in Pune..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isLoading}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
           <div className="flex items-center gap-2 w-full sm:w-auto">
             <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                disabled={isLoading}
             />
             <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`flex-1 sm:flex-none flex items-center justify-center px-4 py-2 border ${selectedFile ? 'border-green-500 text-green-700 bg-green-50' : 'border-slate-300 text-slate-600 hover:bg-slate-50'} rounded-lg transition-colors text-sm font-medium`}
                disabled={isLoading}
             >
                <Upload className="w-4 h-4 mr-2" />
                {selectedFile ? selectedFile.name : "Upload FIR / Document"}
             </button>
             {/* Mic button placeholder - functional in a real app */}
             <button type="button" className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Voice Input (Coming Soon)" disabled>
                <Mic className="w-5 h-5" />
             </button>
           </div>
           
           <button
            type="submit"
            disabled={isLoading || (!description && !selectedFile)}
            className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              "Find Lawyers"
            )}
          </button>
        </div>

        {error && (
            <div className="flex items-center p-4 bg-red-50 text-red-700 rounded-lg text-sm">
                <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                {error}
            </div>
        )}
      </form>
      
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
        <span>🔒 Secure & Encrypted</span>
        <span>AI-Powered Analysis</span>
      </div>
    </div>
  );
};

export default IntakeForm;