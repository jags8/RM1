
import React from 'react';
import { AppView, User } from '../types';

interface SidebarProps {
  user: User;
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  onLogout: () => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, activeView, onViewChange, onLogout, theme, setTheme }) => {
  const menuItems = [
    { id: AppView.DASHBOARD, icon: '📊', label: 'Overview' },
    { id: AppView.WORKFLOW, icon: '⚡', label: 'My Workday' },
    { id: AppView.COMMUNICATION, icon: '💬', label: 'Team Hub' },
    { id: AppView.CRM, icon: '👥', label: 'CRM & Leads' },
    { id: AppView.QUOTE, icon: '📝', label: 'Quote Studio' },
    { id: AppView.OPERATIONS, icon: '⚙️', label: 'Execution Hub' },
    { id: AppView.DOORS, icon: '🪟', label: 'Doors & Windows' },
    { id: AppView.MAP, icon: '🎨', label: 'MAP Paints' },
    { id: AppView.FINANCE, icon: '💰', label: 'Capital Hub' },
    { id: AppView.INVENTORY, icon: '📦', label: 'Inventory' },
    { id: AppView.NETWORK, icon: '🌐', label: 'Network Partners' },
    { id: AppView.MEDIA, icon: '🖼️', label: 'Media Library' },
    { id: AppView.DESIGN_STUDIO, icon: '🎬', label: 'Design Studio' },
    { id: AppView.QA, icon: '🧪', label: 'QA Hub' },
    { id: AppView.ATTENDANCE, icon: '📍', label: 'Attendance' },
    { id: AppView.MASTER, icon: '🛠️', label: 'Team & Config' }
  ].filter(item => user.access.includes(item.id));

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 backdrop-blur-xl flex flex-col hidden md:flex z-30 transition-colors duration-300">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="font-black text-white italic">M</span>
          </div>
          <div>
            <span className="block font-black text-slate-900 dark:text-white tracking-tighter text-lg leading-none uppercase">Madio</span>
            <span className="text-[7px] font-black text-indigo-500 tracking-[0.5em] uppercase">Enterprise</span>
          </div>
        </div>
        <nav className="space-y-1 overflow-y-auto max-h-[70vh] pr-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all group ${
                activeView === item.id
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/40 hover:text-slate-200'
              }`}
            >
              <span className={`text-xl transition-transform group-hover:scale-110 ${activeView === item.id ? 'opacity-100' : 'opacity-40'}`}>{item.icon}</span>
              <span className="font-black text-[10px] uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="mt-auto p-6 space-y-4">
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="w-full flex items-center justify-center gap-2 py-4 bg-slate-100 dark:bg-slate-900/50 rounded-2xl text-slate-600 dark:text-slate-300 border border-slate-800">
           <span className="text-[9px] font-black uppercase tracking-widest">{theme === 'dark' ? '☀️ Toggle Light' : '🌙 Toggle Dark'}</span>
        </button>
        <button onClick={onLogout} className="w-full flex items-center justify-center gap-3 px-4 py-4 rounded-2xl text-red-500 hover:bg-red-500/10 font-black text-[10px] uppercase tracking-widest transition-all border border-red-500/10">Sign Out Hub</button>
      </div>
    </aside>
  );
};

export default Sidebar;
