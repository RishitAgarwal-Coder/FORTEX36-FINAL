
import React, { useState, useEffect, useRef } from 'react';
import { Send, Paperclip, X, FileText, Check, Clock } from 'lucide-react';
import { ChatMessage, LawyerProfile, UserRole } from '../types';

interface ChatInterfaceProps {
  theme: 'light' | 'dark';
  recipient: LawyerProfile;
  currentUserRole: UserRole;
  onClose: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ theme, recipient, currentUserRole, onClose }) => {
  const isDark = theme === 'dark';
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      senderId: 'lawyer_1',
      senderName: recipient.name,
      text: `Hello, I've reviewed the automated summary of your case. Can you please upload the previous hearing order?`,
      timestamp: new Date(Date.now() - 1000 * 60 * 60)
    }
  ]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      senderId: 'current_user',
      senderName: 'You',
      text: inputText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');

    // Simulate lawyer response
    if (currentUserRole === 'client') {
       setTimeout(() => {
          setMessages(prev => [...prev, {
             id: (Date.now() + 1).toString(),
             senderId: 'lawyer_1',
             senderName: recipient.name,
             text: "Received. I will examine the clause violations you mentioned.",
             timestamp: new Date()
          }]);
       }, 2000);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`fixed bottom-0 right-8 w-96 h-[500px] shadow-2xl rounded-t-[2rem] border-x border-t flex flex-col z-[100] animate-in slide-in-from-bottom-10 ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
      
      {/* Header */}
      <div className={`p-4 border-b flex items-center justify-between rounded-t-[2rem] ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-200 text-slate-600'}`}>
              {recipient.name.charAt(0)}
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></div>
          </div>
          <div>
             <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{recipient.name}</h4>
             <p className="text-[10px] text-green-500 font-bold uppercase tracking-wider">Online</p>
          </div>
        </div>
        <button onClick={onClose} className={`p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Area */}
      <div className={`flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
        {messages.map((msg) => {
          const isMe = msg.senderId === 'current_user';
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl p-3 ${
                isMe 
                  ? (isDark ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-900 text-white rounded-br-none') 
                  : (isDark ? 'bg-slate-800 text-slate-200 rounded-bl-none' : 'bg-slate-100 text-slate-800 rounded-bl-none')
              }`}>
                {msg.isAttachment ? (
                   <div className="flex items-center gap-3 bg-white/10 p-2 rounded-lg">
                      <FileText className="w-4 h-4" />
                      <span className="text-xs underline">{msg.fileName}</span>
                   </div>
                ) : (
                   <p className="text-sm leading-relaxed">{msg.text}</p>
                )}
                <div className={`text-[9px] mt-1 flex items-center justify-end gap-1 opacity-70 ${isMe ? 'text-blue-100' : 'text-slate-500'}`}>
                   {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                   {isMe && <Check className="w-3 h-3" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className={`p-4 border-t ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
         <div className={`flex items-center gap-2 rounded-2xl border px-2 py-2 ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
            <button className={`p-2 rounded-xl transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-400'}`}>
               <Paperclip className="w-5 h-5" />
            </button>
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type message..."
              className={`flex-1 bg-transparent outline-none text-sm font-medium ${isDark ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-400'}`}
            />
            <button 
              onClick={handleSend}
              className={`p-2 rounded-xl transition-all ${inputText.trim() ? (isDark ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white') : 'text-slate-300'}`}
            >
               <Send className="w-5 h-5" />
            </button>
         </div>
      </div>
    </div>
  );
};

export default ChatInterface;
