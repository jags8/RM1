
import React, { useState, useMemo } from 'react';
import { Project, User, ResourceAllocation, Division } from '../types';

interface OperationsModuleProps {
  user: User;
  projects: Project[];
  users: User[];
  allocations: ResourceAllocation[];
  setAllocations: React.Dispatch<React.SetStateAction<ResourceAllocation[]>>;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
}

const OperationsModule: React.FC<OperationsModuleProps> = ({ user, projects, users, allocations, setAllocations, setProjects }) => {
  const [activeTab, setActiveTab] = useState<'radar' | 'allocations'>('radar');
  const [divisionFilter, setDivisionFilter] = useState<Division | 'All'>('All');
  const [editingDueDate, setEditingDueDate] = useState<Project | null>(null);

  const filteredProjects = useMemo(() => {
    const isGlobal = ['Promoter', 'Admin'].includes(user.role);
    return projects.filter(p => {
      const matchDivision = divisionFilter === 'All' || p.division === divisionFilter;
      const matchAccess = isGlobal || user.divisions.includes(p.division) || user.divisions.includes('All');
      return matchDivision && matchAccess;
    });
  }, [projects, divisionFilter, user]);

  const criticalProjects = useMemo(() => {
    const weekFromNow = Date.now() + 7 * 24 * 60 * 60 * 1000;
    return filteredProjects.filter(p => p.dueDate && p.dueDate < weekFromNow && p.status !== 'Project Complete');
  }, [filteredProjects]);

  const getStatusPill = (status: string, progress: number) => {
    if (status === 'Project Complete') 
      return 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30';
    if (status === 'Installation' || progress > 70) 
      return 'bg-indigo-600/20 text-indigo-400 border-indigo-500/30';
    if (progress > 30) 
      return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    if (status === 'Order Confirmed') 
      return 'bg-slate-700/50 text-slate-300 border-slate-600';
    return 'bg-amber-500/20 text-amber-500 border-amber-500/30';
  };

  const getProgressBarColor = (division: Division) => {
    switch (division) {
      case 'Madio Furniture': return 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]';
      case 'MAP - Premium Acrylic Paints': return 'bg-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.5)]';
      case 'Madio Doors & Windows': return 'bg-sky-500 shadow-[0_0_15px_rgba(14,165,233,0.5)]';
      default: return 'bg-indigo-500';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Execution Radar</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] mt-2">Site Performance & Deployment Tracker</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-[22px] border border-slate-200 dark:border-slate-800">
          <button onClick={() => setActiveTab('radar')} className={`px-6 py-2.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'radar' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500'}`}>Radar</button>
          <button onClick={() => setActiveTab('allocations')} className={`px-6 py-2.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'allocations' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500'}`}>Deployment</button>
        </div>
      </div>

      {criticalProjects.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-[32px] flex items-center justify-between animate-pulse shadow-xl">
           <div className="flex items-center gap-4">
              <span className="text-2xl">⚡</span>
              <div>
                 <h4 className="text-[10px] font-black text-red-500 uppercase tracking-widest">High-Priority Execution</h4>
                 <p className="text-xs font-bold text-slate-800 dark:text-white">{criticalProjects.length} sites approaching deadline.</p>
              </div>
           </div>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
         {['All', 'Madio Furniture', 'MAP - Premium Acrylic Paints', 'Madio Doors & Windows'].map(div => (
           <button 
             key={div} 
             onClick={() => setDivisionFilter(div as any)}
             className={`px-5 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${divisionFilter === div ? 'bg-indigo-600 text-white border-indigo-500 shadow-xl' : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-400'}`}
           >
             {div}
           </button>
         ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
         {filteredProjects.map(p => {
           const projAllocations = allocations.filter(a => a.projectId === p.id);
           const isOverdue = p.dueDate && p.dueDate < Date.now();
           return (
             <div key={p.id} className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl group hover:border-indigo-500/40 transition-all relative overflow-hidden">
                <div className="flex justify-between items-start mb-8 relative z-10">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-tight uppercase">{p.client}</h3>
                    <div className={`inline-flex px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${getStatusPill(p.status, p.progress)}`}>
                      {p.status}
                    </div>
                  </div>
                  <button onClick={() => setEditingDueDate(p)} className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all">📅</button>
                </div>
                
                <div className="mb-6 flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-5 rounded-[28px] border border-slate-100 dark:border-slate-800/50">
                   <div>
                      <p className="text-[8px] font-black text-slate-500 uppercase mb-1 tracking-widest">Handover Date</p>
                      <p className={`text-sm font-black ${isOverdue ? 'text-red-500' : 'text-slate-900 dark:text-white'}`}>
                        {p.dueDate ? new Date(p.dueDate).toLocaleDateString() : 'TBD'}
                      </p>
                   </div>
                   {isOverdue && <span className="px-2 py-0.5 bg-red-500/20 text-red-500 text-[7px] font-black uppercase rounded tracking-tighter">Overdue</span>}
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-end">
                     <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{p.division}</span>
                     <span className="text-sm font-black text-slate-900 dark:text-white">{Math.round(p.progress)}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-[1px]">
                     <div className={`h-full rounded-full transition-all duration-1000 ${getProgressBarColor(p.division)}`} style={{ width: `${p.progress}%` }}></div>
                  </div>
                </div>

                <div className="flex -space-x-3 items-center">
                   {projAllocations.map((a, idx) => (
                     <div key={a.id} className="w-10 h-10 rounded-full bg-indigo-600 border-4 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-black text-white shadow-xl" title={users.find(u => u.id === a.employeeId)?.name}>
                        {users.find(u => u.id === a.employeeId)?.name[0]}
                     </div>
                   ))}
                   {projAllocations.length === 0 ? (
                     <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic ml-3">Pending Personnel Assignment</span>
                   ) : (
                     <span className="ml-5 text-[8px] font-black text-slate-500 uppercase tracking-widest">Team Assigned</span>
                   )}
                </div>
             </div>
           );
         })}
      </div>
    </div>
  );
};

export default OperationsModule;
