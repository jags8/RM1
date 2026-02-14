
import React, { useState } from 'react';
import { User, MediaItem } from '../types';

const INITIAL_MEDIA: MediaItem[] = [
  { id: '1', name: 'Madio Furniture 2025 Catalog', type: 'catalog', category: 'Brochures', url: '#', uploadedAt: Date.now() },
  { id: '2', name: 'Site Survey - Greenwood Heights', type: 'image', category: 'Operations', url: 'https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=300', uploadedAt: Date.now() },
];

const MediaLibraryModule: React.FC<{ user: User }> = ({ user }) => {
  const [media, setMedia] = useState<MediaItem[]>(INITIAL_MEDIA);
  const [activeType, setActiveType] = useState<MediaItem['type'] | 'all'>('all');

  const filtered = media.filter(m => activeType === 'all' || m.type === activeType);

  const handleUpload = () => {
    alert("Enterprise Cloud Storage is ready. Select local files to append to Madio Master Asset Library.");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Media Library</h2>
          <p className="text-slate-500 text-sm font-medium">Enterprise assets, catalogues, and site footage.</p>
        </div>
        <button onClick={handleUpload} className="px-8 py-4 bg-indigo-600 text-white rounded-[20px] text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-500/20">+ Upload Asset</button>
      </div>

      <div className="flex gap-2 overflow-x-auto">
         {['all', 'image', 'video', 'catalog'].map(type => (
           <button 
             key={type} 
             onClick={() => setActiveType(type as any)}
             className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeType === type ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-900 text-slate-500'}`}
           >
             {type === 'all' ? 'All Files' : type === 'catalog' ? 'Catalogues' : type.charAt(0).toUpperCase() + type.slice(1) + 's'}
           </button>
         ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filtered.map(item => (
          <div key={item.id} className="p-6 rounded-[32px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col group overflow-hidden">
             <div className="h-40 bg-slate-50 dark:bg-slate-950 rounded-2xl mb-4 overflow-hidden relative border border-slate-100 dark:border-slate-800 flex items-center justify-center">
                {item.type === 'image' ? (
                  <img src={item.url} className="w-full h-full object-cover group-hover:scale-110 transition-all" />
                ) : (
                  <span className="text-4xl">{item.type === 'video' ? '🎬' : '📄'}</span>
                )}
             </div>
             <div className="space-y-1">
                <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">{item.name}</h4>
                <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">{item.category}</p>
                <p className="text-[8px] font-bold text-slate-500 uppercase">{new Date(item.uploadedAt).toLocaleDateString()}</p>
             </div>
             <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between gap-2">
                <button className="flex-1 py-2 bg-slate-50 dark:bg-slate-800 text-[8px] font-black uppercase tracking-widest text-slate-500 rounded-lg hover:bg-indigo-500 hover:text-white transition-all">View</button>
                <button className="flex-1 py-2 bg-slate-50 dark:bg-slate-800 text-[8px] font-black uppercase tracking-widest text-slate-500 rounded-lg hover:bg-red-500 hover:text-white transition-all">Remove</button>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MediaLibraryModule;
