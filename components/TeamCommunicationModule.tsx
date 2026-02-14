
import React, { useState, useRef, useEffect } from 'react';
import { User, TeamMessage } from '../types';

interface TeamCommunicationModuleProps {
  user: User;
  messages: TeamMessage[];
  setMessages: React.Dispatch<React.SetStateAction<TeamMessage[]>>;
}

const TeamCommunicationModule: React.FC<TeamCommunicationModuleProps> = ({ user, messages, setMessages }) => {
  const [input, setInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const newMessage: TeamMessage = {
      id: `msg-${Date.now()}`,
      senderId: user.id,
      senderName: user.name,
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, newMessage]);
    setInput('');
  };

  const simulateFileUpload = (type: 'image' | 'video' | 'doc') => {
    setIsUploading(true);
    const provider = Math.random() > 0.5 ? 'SharePoint' : 'Google Drive';
    setUploadStatus(`Syncing to ${provider}...`);

    setTimeout(() => {
      const fileName = type === 'image' ? 'site_photo_v2.jpg' : type === 'video' ? 'installation_clip.mp4' : 'project_specs.pdf';
      const newMessage: TeamMessage = {
        id: `msg-${Date.now()}`,
        senderId: user.id,
        senderName: user.name,
        content: `Shared a new ${type} from ${provider}.`,
        timestamp: Date.now(),
        attachments: [{
          name: fileName,
          type,
          url: '#',
          cloudProvider: provider
        }]
      };
      setMessages(prev => [...prev, newMessage]);
      setIsUploading(false);
      setUploadStatus(null);
    }, 2500);
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in pb-20 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-10 px-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Team Hub</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] mt-2">Unified Enterprise Messaging & Cloud Sync</p>
        </div>
        <div className="flex gap-4">
           <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-full border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[8px] font-black uppercase text-emerald-500 tracking-widest">SharePoint Connected</span>
           </div>
           <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 rounded-full border border-blue-500/20">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              <span className="text-[8px] font-black uppercase text-blue-500 tracking-widest">Drive Authorized</span>
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-white/40 dark:bg-slate-900/40 rounded-[45px] border border-slate-200 dark:border-slate-800 p-8 space-y-6 shadow-2xl backdrop-blur-xl mb-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.senderId === user.id ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2`}>
            <div className={`max-w-[80%] p-6 rounded-[28px] ${
              msg.senderId === user.id 
                ? 'bg-indigo-600 text-white rounded-tr-none shadow-xl shadow-indigo-600/20' 
                : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-tl-none border border-slate-200 dark:border-slate-700 shadow-sm'
            }`}>
              <p className="text-[8px] font-black uppercase tracking-widest mb-2 opacity-50">{msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              <p className="text-sm font-medium leading-relaxed">{msg.content}</p>
              
              {msg.attachments && msg.attachments.map((at, i) => (
                <div key={i} className="mt-4 p-4 rounded-2xl bg-black/10 dark:bg-white/5 border border-white/10 flex items-center justify-between group hover:bg-white/10 transition-all cursor-pointer">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{at.type === 'image' ? '🖼️' : at.type === 'video' ? '🎬' : '📄'}</span>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-tight">{at.name}</p>
                      <p className="text-[7px] font-bold uppercase opacity-50">Stored in {at.cloudProvider}</p>
                    </div>
                  </div>
                  <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">⬇️</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className="relative">
        {isUploading && (
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-widest animate-bounce shadow-xl flex items-center gap-3 border border-white/20">
             <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
             {uploadStatus}
          </div>
        )}
        <div className="bg-white dark:bg-slate-900 rounded-[35px] border border-slate-200 dark:border-slate-800 p-4 shadow-2xl flex items-center gap-4">
          <div className="flex gap-2">
            <button onClick={() => simulateFileUpload('image')} className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center text-xl grayscale hover:grayscale-0" title="Upload Image to Cloud">🖼️</button>
            <button onClick={() => simulateFileUpload('doc')} className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center text-xl grayscale hover:grayscale-0" title="Upload Document to Cloud">📄</button>
          </div>
          <form onSubmit={handleSendMessage} className="flex-1 flex gap-4">
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder="Broadcast to internal team..." 
              className="flex-1 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-6 py-4 text-sm dark:text-white outline-none focus:ring-2 ring-indigo-500/20"
            />
            <button type="submit" className="px-8 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg hover:bg-indigo-500 transition-all active:scale-95">Send Hub</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TeamCommunicationModule;
