import React, { useState, useEffect, useRef } from 'react';
import { AnalysisData, User, ChatMessage, UserRole } from '../types';
import {
  ArrowLeft,
  Gavel,
  AlertTriangle,
  BookOpen,
  MapPin,
  Tag,
  Send,
  User as UserIcon,
  Briefcase as BriefcaseIcon,
  MessageSquareMore, // New icon for notification
} from 'lucide-react';

interface ChatInterfaceProps {
  user: User;
  caseSummary: AnalysisData;
  opponentName: string;
  onEndChat: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user, caseSummary, opponentName, onEndChat }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [hasNewMessages, setHasNewMessages] = useState(false); // New state for notifications
  const chatMessagesRef = useRef<HTMLDivElement>(null);

  const { urgency, location_context, domain, anonymized_summary, relevant_sections, suggested_tags } = caseSummary;

  const urgencyColors = {
    RED: 'bg-red-100 text-red-800 border-red-200',
    YELLOW: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    GREEN: 'bg-green-100 text-green-800 border-green-200',
  };
  const urgencyBadge = urgencyColors[urgency.color_code] || urgencyColors.GREEN;

  // Helper function to scroll to the bottom of the chat
  const scrollToBottom = () => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
      setHasNewMessages(false); // Clear notification once scrolled to bottom
    }
  };

  // Effect to scroll to bottom when messages are added, or set notification
  useEffect(() => {
    if (chatMessagesRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatMessagesRef.current;
      // If user is near bottom (within 50px), scroll to ensure new messages are visible
      if (scrollHeight - scrollTop <= clientHeight + 50) { 
        scrollToBottom();
      }
    }
  }, [messages]); // Re-run when messages change

  // Effect to set up and clean up scroll listener
  useEffect(() => {
    const chatElement = chatMessagesRef.current;
    if (chatElement) {
      const handleScroll = () => {
        const { scrollTop, scrollHeight, clientHeight } = chatElement;
        // If user manually scrolls to the very bottom, clear new message notification
        if (scrollHeight - scrollTop <= clientHeight + 1) { // Adding small tolerance for floating point
          setHasNewMessages(false);
        }
      };

      chatElement.addEventListener('scroll', handleScroll);
      return () => chatElement.removeEventListener('scroll', handleScroll);
    }
  }, []); // Only set up listener once

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      // Explicitly type userMessage as ChatMessage to resolve type incompatibility
      const userMessage: ChatMessage = {
        sender: user.role,
        text: newMessage.trim(),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setNewMessage('');
      scrollToBottom(); // Always scroll when current user sends a message

      // Simulate opponent response after a short delay
      setTimeout(() => {
        let replyText = `(Auto-reply from ${opponentName}): Received your message "${userMessage.text}"! Let me review the case summary and I'll get back to you shortly.`;
        
        // Custom auto-reply for LEAD-884
        if (caseSummary.id === 'LEAD-884') {
          replyText = `(Auto-reply from ${opponentName}): I have reviewed the summary. Let me get back to you shortly.`;
        }

        // Explicitly type opponentMessage as ChatMessage to resolve type incompatibility
        const opponentMessage: ChatMessage = {
          sender: user.role === 'client' ? 'lawyer' : 'client',
          text: replyText,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, opponentMessage]);

        // Check scroll position AFTER adding the opponent's message
        if (chatMessagesRef.current) {
          const { scrollTop, scrollHeight, clientHeight } = chatMessagesRef.current;
          // If not at bottom (more than 50px away), set new message flag
          if (scrollHeight - scrollTop > clientHeight + 50) { 
            setHasNewMessages(true);
          } else {
            // If already at bottom, scroll again to reveal new message and keep notification off
            scrollToBottom();
          }
        }
      }, 1500);
    }
  };

  const getSenderIcon = (senderRole: UserRole) => {
    if (senderRole === 'client') {
      return <UserIcon className="w-4 h-4 text-blue-600" />;
    }
    return <BriefcaseIcon className="w-4 h-4 text-orange-600" />;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-[calc(100vh-80px)]">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 flex h-full overflow-hidden">
        {/* Left Panel: Case Summary */}
        <div className="w-1/3 border-r border-slate-200 p-6 overflow-y-auto bg-slate-50">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
            <Gavel className="w-6 h-6 mr-3 text-slate-700" /> Case Summary {caseSummary.id ? `(${caseSummary.id})` : ''}
          </h2>

          <div className="mb-4">
            <div className={`px-3 py-1.5 rounded-full border flex items-center font-bold text-xs ${urgencyBadge} mb-2`}>
              <AlertTriangle className="w-3 h-3 mr-1.5" />
              Urgency: {urgency.level}
            </div>
            <div className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-800 border border-blue-100 text-xs font-medium flex items-center mb-2">
              <BookOpen className="w-3 h-3 mr-1.5" />
              Domain: {domain}
            </div>
            {location_context.detected_city && (
              <div className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium flex items-center">
                <MapPin className="w-3 h-3 mr-1.5" />
                {location_context.detected_court_or_station || location_context.detected_city}
              </div>
            )}
          </div>

          <h3 className="text-sm font-bold text-slate-900 mb-2">Anonymized Brief:</h3>
          <p className="text-slate-700 text-sm leading-relaxed mb-4 p-3 bg-white rounded-lg border border-slate-100">
            "{anonymized_summary}"
          </p>

          <h3 className="text-sm font-bold text-slate-900 mb-2">Relevant Statutes & Tags:</h3>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {relevant_sections.map((section, idx) => (
                <span key={idx} className="px-2 py-1 bg-white border border-slate-200 rounded text-xs font-medium text-slate-700">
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

        {/* Right Panel: Chat */}
        <div className="w-2/3 flex flex-col">
          <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-xl font-bold text-slate-900">Chat with {opponentName}</h2>
            <button
              onClick={onEndChat}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-medium flex items-center transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              End Chat
            </button>
          </div>

          <div ref={chatMessagesRef} className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50 relative">
            {messages.length === 0 && (
              <div className="text-center text-slate-500 text-sm py-10">
                Start your conversation! Your case summary is on the left.
              </div>
            )}
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.sender === user.role ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] p-3 rounded-xl shadow-sm ${
                    msg.sender === user.role
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-slate-200 text-slate-800 rounded-bl-none'
                  }`}
                >
                  <div className="flex items-center mb-1">
                    <span className="font-semibold text-xs opacity-80 mr-2">
                      {msg.sender === user.role ? user.name : opponentName}
                    </span>
                    {getSenderIcon(msg.sender)}
                  </div>
                  <p className="text-sm">{msg.text}</p>
                  <span className={`block text-[10px] mt-1 ${msg.sender === user.role ? 'text-blue-200' : 'text-slate-500'} text-right`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {hasNewMessages && (
              <button
                onClick={scrollToBottom}
                className="absolute bottom-4 right-4 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg animate-bounce flex items-center text-sm font-medium transition-colors z-10"
                aria-live="polite" // Announce changes to screen readers
              >
                <MessageSquareMore className="w-5 h-5 mr-2" />
                New Messages
              </button>
            )}
          </div>

          <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white flex items-center space-x-3">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1 p-3 border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-transparent resize-none text-sm h-12 overflow-hidden bg-white text-slate-800"
              placeholder="Type your message..."
              rows={1}
            />
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className="p-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg transition-colors"
              aria-label="Send message"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;