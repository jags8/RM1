
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Message } from '../types';

interface ChatModuleProps {
  onClose?: () => void;
}

const ChatModule: React.FC<ChatModuleProps> = ({ onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'system', content: 'Madio AI initialized. Upload blueprints, site photos, or ask technical questions.', timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !attachedImage) || isLoading) return;

    const userMsg: Message = { 
      role: 'user', 
      content: input, 
      timestamp: Date.now(),
      imageData: attachedImage || undefined
    };
    
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    const currentImage = attachedImage;
    
    setInput('');
    setAttachedImage(null);
    setIsLoading(true);

    try {
      // Create a fresh GoogleGenAI instance right before the API call as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      let contents: any;
      if (currentImage) {
        const base64Data = currentImage.split(',')[1];
        contents = {
          parts: [
            { text: currentInput || "Analyze this image in the context of Madio's luxury furniture and windows." },
            { inlineData: { data: base64Data, mimeType: 'image/jpeg' } }
          ]
        };
      } else {
        contents = currentInput;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents,
        config: {
          systemInstruction: "You are the Madio ERP Intelligence system. You assist staff with high-end furniture, texture applications (MAP), and premium door/window engineering. Be professional, concise, and technically accurate."
        }
      });
      
      const modelMsg: Message = { 
        role: 'model', 
        content: response.text || "Analyzed successfully.", 
        timestamp: Date.now() 
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'system', content: `System Error: ${err instanceof Error ? err.message : 'Visual processing failed'}`, timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-900 overflow-hidden font-sans border-l border-slate-800">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="text-xl">✨</span>
          <span className="font-black text-white text-xs tracking-widest uppercase">AI Assistant</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">✕</button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth" ref={scrollRef}>
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] p-4 rounded-2xl ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none shadow-xl' 
                : m.role === 'system'
                ? 'bg-slate-800/30 text-slate-500 text-[10px] italic border border-slate-700/20'
                : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/50'
            }`}>
              {m.imageData && (
                <img src={m.imageData} alt="User upload" className="w-full rounded-lg mb-3 shadow-md border border-white/10" />
              )}
              <div className="text-xs leading-relaxed font-medium">{m.content}</div>
              <div className="text-[9px] opacity-40 mt-2 font-black uppercase tracking-tighter">
                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 p-4 rounded-2xl rounded-tl-none border border-slate-700/50 animate-pulse flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Processing...</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-6 bg-slate-900 border-t border-slate-800 space-y-4">
        {attachedImage && (
          <div className="relative inline-block">
            <img src={attachedImage} className="w-16 h-16 rounded-xl object-cover border-2 border-indigo-500 shadow-lg" />
            <button 
              onClick={() => setAttachedImage(null)}
              className="absolute -top-2 -right-2 bg-red-500 text-white w-5 h-5 rounded-full text-[10px] flex items-center justify-center border-2 border-slate-900"
            >✕</button>
          </div>
        )}
        
        <div className="flex gap-3">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-12 h-12 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-center text-xl hover:bg-slate-700 transition-colors"
          >
            📸
          </button>
          <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask AI or describe photo..."
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || (!input.trim() && !attachedImage)}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-5 py-3 rounded-xl text-[10px] font-black transition-all shadow-lg uppercase tracking-widest"
          >
            SEND
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatModule;
