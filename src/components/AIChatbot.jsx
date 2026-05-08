import { useState, useRef, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { askAI } from '../utils/api';
import { Send, Trash2, Bot, User } from 'lucide-react';

export function AIChatbot({ issSpeed, newsCategories }) {
  const [messages, setMessages] = useLocalStorage('chat_history', [
    { role: 'assistant', content: 'Hello! I am the ISS & Space News Assistant. I can answer questions about the current ISS speed or today\'s space news categories. What would you like to know?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Keep only last 30 messages
  useEffect(() => {
    if (messages.length > 30) {
      setMessages(messages.slice(messages.length - 30));
    }
  }, [messages, setMessages]);

  const handleClearChat = () => {
    setMessages([
      { role: 'assistant', content: 'Chat cleared. How can I help you with ISS data or space news?' }
    ]);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    
    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // System prompt to restrict answers to dashboard data
      const systemPrompt = `You are a strict dashboard assistant. You ONLY answer based on this current data:
      1. ISS Speed: ${issSpeed ? Math.round(issSpeed) : 'Calculating...'} km/h
      2. News Sources available: ${Object.keys(newsCategories || {}).join(', ') || 'Fetching...'}
      If the user asks a general knowledge question (e.g., "What is the capital of France?"), you MUST refuse and say you only know about the ISS and Space News on this dashboard. Keep answers short and concise.`;

      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...newMessages.map(m => ({ role: m.role, content: m.content }))
      ];

      const responseContent = await askAI(apiMessages);
      
      setMessages([...newMessages, { role: 'assistant', content: responseContent }]);
    } catch (error) {
      setMessages([...newMessages, { role: 'assistant', content: 'Sorry, I encountered an error connecting to my AI backend.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 flex flex-col h-[500px]">
      <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/80 rounded-t-xl">
        <h2 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Bot className="text-blue-500" /> Space Assistant
        </h2>
        <button 
          onClick={handleClearChat}
          className="text-xs flex items-center gap-1 text-slate-500 hover:text-red-500 transition-colors"
          title="Clear Chat (max 30 msgs)"
        >
          <Trash2 size={14} /> Clear
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
              msg.role === 'user' 
                ? 'bg-blue-500 text-white rounded-tr-sm' 
                : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-sm'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300">
              <Bot size={16} />
            </div>
            <div className="bg-slate-100 dark:bg-slate-700 p-3 rounded-2xl rounded-tl-sm flex gap-1 items-center">
              <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 rounded-b-xl flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about ISS speed or news..."
          className="flex-1 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 text-sm"
          disabled={isLoading}
        />
        <button 
          type="submit" 
          disabled={!input.trim() || isLoading}
          className="p-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
