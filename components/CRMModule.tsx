
import React, { useState } from 'react';
import { Lead, User, AppView, Division, Project, LeadStatus } from '../types';

interface CRMModuleProps {
  user: User;
  leads: Lead[];
  projects: Project[];
  onAddLead: (lead: Omit<Lead, 'id' | 'status'>) => void;
  setLeads: (leads: Lead[]) => void;
  onViewChange: (view: AppView) => void;
}

const CRMModule: React.FC<CRMModuleProps> = ({ user, leads, projects, onAddLead, setLeads, onViewChange }) => {
  const [isAddingLead, setIsAddingLead] = useState(false);
  const [newLead, setNewLead] = useState<Omit<Lead, 'id' | 'status'>>({
    name: '',
    phone: '',
    divisions: ['Madio Furniture'],
    source: 'Direct'
  });
  
  const funnel = {
    New: leads.filter(l => l.status === 'New').length,
    Quoted: leads.filter(l => l.status === 'Quoted').length,
    Converted: leads.filter(l => l.status === 'Converted').length,
    Lost: leads.filter(l => l.status === 'Lost').length
  };

  const columns: { status: LeadStatus; title: string; icon: string; color: string }[] = [
    { status: 'New', title: 'Intake', icon: '📥', color: 'bg-blue-500' },
    { status: 'Quoted', title: 'Proposal', icon: '📋', color: 'bg-indigo-500' },
    { status: 'Converted', title: 'Execution', icon: '⚡', color: 'bg-emerald-500' },
    { status: 'Lost', title: 'Archive', icon: '📂', color: 'bg-red-500' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.name || !newLead.phone) {
      alert("Please fill in all required fields.");
      return;
    }
    onAddLead({ ...newLead });
    setIsAddingLead(false);
    setNewLead({ name: '', phone: '', divisions: ['Madio Furniture'], source: 'Direct' });
  };

  return (
    <div className="space-y-10 animate-in fade-in pb-20">
      <div className="flex flex-col md:flex-row justify-between items-center gap-8 bg-white dark:bg-slate-900/40 p-10 rounded-[45px] border border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="flex-1 space-y-4">
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Lead Funnel</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Conversion Velocity & Intake Tracking</p>
          <div className="flex gap-3">
            <button 
              onClick={() => setIsAddingLead(true)} 
              className="px-10 py-5 bg-indigo-600 rounded-[22px] text-[10px] font-black uppercase tracking-widest text-white shadow-2xl hover:bg-indigo-500 transition-all active:scale-95"
            >
              + Register New Inquiry
            </button>
            <button 
              onClick={() => onViewChange(AppView.QUOTE)} 
              className="px-10 py-5 bg-slate-200 dark:bg-slate-800 rounded-[22px] text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white shadow-2xl hover:bg-slate-300 dark:hover:bg-slate-700 transition-all active:scale-95"
            >
              Issue Quote
            </button>
          </div>
        </div>
        
        <div className="flex items-end gap-3 h-32 px-10">
           {columns.map(col => {
             const maxVal = Math.max(...Object.values(funnel), 1);
             const height = (funnel[col.status] / maxVal) * 100;
             return (
               <div key={col.status} className="flex flex-col items-center gap-3 h-full justify-end group">
                  <div className={`w-14 ${col.color} rounded-t-2xl shadow-xl transition-all group-hover:scale-110`} style={{ height: `${Math.max(10, height)}%` }}></div>
                  <div className="text-center">
                    <p className="text-slate-900 dark:text-white font-black text-xs">{funnel[col.status]}</p>
                    <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest">{col.status}</p>
                  </div>
               </div>
             )
           })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {columns.map(col => (
          <div key={col.status} className="flex flex-col space-y-4 bg-slate-100 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800 p-6 rounded-[32px] min-h-[500px]">
            <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] flex justify-between items-center px-2">
              <span className="flex items-center gap-2"><span>{col.icon}</span> {col.title}</span>
              <span className="text-slate-900 dark:text-white bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-black">{funnel[col.status]}</span>
            </h3>
            
            <div className="space-y-4">
              {leads.filter(l => l.status === col.status).map(l => (
                <div key={l.id} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500/40 transition-all group animate-in slide-in-from-bottom-2">
                   <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{l.name}</h4>
                   <p className="text-[10px] text-slate-500 font-mono mt-1">{l.phone}</p>
                   <div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800/50">
                      <span className="text-[8px] font-black text-indigo-500 uppercase tracking-widest">{l.divisions[0]}</span>
                      <button className="text-[8px] font-black uppercase text-indigo-400 opacity-0 group-hover:opacity-100 transition-all">Details ➜</button>
                   </div>
                </div>
              ))}
              {leads.filter(l => l.status === col.status).length === 0 && (
                <div className="py-20 text-center opacity-20">
                   <span className="text-3xl block mb-2">🧊</span>
                   <p className="text-[9px] font-black uppercase tracking-widest">Pipeline Empty</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {isAddingLead && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in zoom-in-95">
           <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[40px] p-10 border border-slate-200 dark:border-slate-800 space-y-8 shadow-2xl relative">
              <button 
                onClick={() => setIsAddingLead(false)}
                className="absolute top-8 right-8 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                ✕
              </button>
              <div>
                <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">New Inquiry Discovery</h4>
                <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mt-1">Registering external prospect interest</p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                 <div className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Prospect Entity</label>
                       <input 
                         required 
                         autoFocus
                         value={newLead.name} 
                         onChange={e => setNewLead({...newLead, name: e.target.value})} 
                         placeholder="e.g. Aditya Villa Project" 
                         className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 ring-indigo-500/30" 
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Registered Contact</label>
                       <input 
                         required 
                         type="tel"
                         value={newLead.phone} 
                         onChange={e => setNewLead({...newLead, phone: e.target.value})} 
                         placeholder="+91" 
                         className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 ring-indigo-500/30" 
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Target Vertical</label>
                       <select 
                         value={newLead.divisions[0]} 
                         onChange={e => setNewLead({...newLead, divisions: [e.target.value as Division]})} 
                         className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 ring-indigo-500/30"
                       >
                           <option value="Madio Furniture">Madio Furniture</option>
                           <option value="MAP - Premium Acrylic Paints">MAP Paints</option>
                           <option value="Madio Doors & Windows">Doors & Windows</option>
                       </select>
                    </div>
                 </div>
                 <div className="flex gap-4 pt-4">
                    <button 
                      type="button" 
                      onClick={() => setIsAddingLead(false)} 
                      className="flex-1 py-4 text-slate-500 font-black uppercase text-[10px] hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] shadow-xl hover:bg-indigo-500 transition-all active:scale-95"
                    >
                      Register Lead
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default CRMModule;
