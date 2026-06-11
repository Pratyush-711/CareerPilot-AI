import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  Trash, 
  User, 
  Terminal, 
  ChevronRight,
  BookOpen,
  Briefcase
} from 'lucide-react';
import { ChatMessage } from '../types';

interface CareerChatbotProps {
  chatHistory: ChatMessage[];
  onSendMessage: (text: string) => Promise<any>;
  onClearChatHistory: () => void;
}

export default function CareerChatbot({
  chatHistory,
  onSendMessage,
  onClearChatHistory
}: CareerChatbotProps) {
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new chats
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isSending]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isSending) return;
    const query = inputText;
    setInputText('');
    setIsSending(true);
    try {
      await onSendMessage(query);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (isSending) return;
    setIsSending(true);
    try {
      await onSendMessage(prompt);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div id="career-chatbot-root" className="max-w-4xl mx-auto space-y-6">
      
      {/* Header Panel */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <MessageSquare className="w-5.5 h-5.5 text-blue-600" /> CareerPilot Coach
          </h1>
          <p className="text-xs text-slate-500 font-sans">Get resume reviews, interview practices, and tech guides from your personal AI companion</p>
        </div>
        <button
          id="btn-clear-coach-chat"
          onClick={onClearChatHistory}
          className="text-xs text-slate-500 hover:text-rose-600 font-semibold flex items-center gap-1 transition cursor-pointer hover:bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200"
        >
          <Trash className="w-3.5 h-3.5" /> Clear Feed
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Side: Standard Prebuilt Prompts Sidebar */}
        <div className="lg:col-span-1 space-y-3">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block px-1">Counselor Prompts</span>
          <div className="space-y-2">
            {[
              { label: "Java Career Paths", query: "How do I become a Java Developer from scratch?" },
              { label: "MERN Stack Projects", query: "Suggest impressive projects for a MERN Stack developer portfolio." },
              { label: "Understand ATS Scans", query: "What are the key elements software recruiters analyze on an ATS system?" },
              { label: "Elevator Pitch Rules", query: "Draft an impressive 1-minute career elevator pitch for a software web engineer." }
            ].map((p, idx) => (
              <button
                key={idx}
                id={`quick-prompt-${idx}`}
                onClick={() => handleQuickPrompt(p.query)}
                disabled={isSending}
                className="w-full text-left text-xs bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/25 p-3 rounded-xl border border-slate-200 transition font-medium flex justify-between items-center cursor-pointer select-none"
              >
                <span>{p.label}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Chat Dialog Area */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col h-[600px] overflow-hidden">
          
          {/* Chat Bubble Scrollable space */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {chatHistory.map((msg) => (
              <div 
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                <div className={`p-2.5 rounded-xl h-9 w-9 flex items-center justify-center border font-sans select-none flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-50 border-blue-100 text-blue-600' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <MessageSquare className="w-4 h-4 text-indigo-500" />}
                </div>

                <div className={`p-4 rounded-2xl text-xs leading-relaxed space-y-2 whitespace-pre-wrap ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-50 border border-slate-100 text-slate-700 rounded-tl-none'}`}>
                  {msg.text}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex gap-3 max-w-[85%] mr-auto">
                <div className="p-2.5 rounded-xl h-9 w-9 flex items-center justify-center border bg-slate-50 border-slate-100 text-slate-600 select-none flex-shrink-0">
                  <MessageSquare className="w-4 h-4 text-indigo-500 animate-bounce" />
                </div>
                <div className="p-4 rounded-2xl text-xs bg-slate-50 border border-slate-100 text-slate-500 rounded-tl-none flex items-center gap-1.5 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin" /> Pilot AI is analyzing career variables...
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Form message sender */}
          <form onSubmit={handleSend} className="p-4 border-t border-slate-150 bg-slate-50 flex gap-2.5">
            <input
              type="text"
              id="coach-chat-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask career path recommendations, ask questions, optimize portfolios..."
              className="flex-1 bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition shadow-inner"
              disabled={isSending}
            />
            <button
              type="submit"
              id="btn-send-coach-msg"
              disabled={!inputText.trim() || isSending}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white p-2.5 px-4 rounded-xl transition flex items-center justify-center cursor-pointer shadow-md shadow-blue-900/10"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}
