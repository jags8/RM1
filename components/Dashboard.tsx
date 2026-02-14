import React, { useMemo } from 'react';
import { Project, Lead, User, ResourceAllocation } from '../types';

interface DashboardProps {
  user: User;
  projects: Project[];
  leads: Lead[];
  allocations: ResourceAllocation[];
}

const Dashboard: React.FC<DashboardProps> = ({ user, projects, leads, allocations }) => {
  const filteredProjects = projects.filter(p => user.divisions.includes('All') || user.divisions.includes(p.division));

  const stats = useMemo(() => {
    const funnel = {
      New: leads.filter(l => l.status === 'New').length,
      Quoted: leads.filter(l => l.status === 'Quoted').length,
      Converted: leads.filter(l => l.status === 'Converted').length,
      Lost: leads.filter(l => l.status === 'Lost').length
    };

    const payments: { [key: string]: number } = {};
    filteredProjects.forEach(p => {
      p.transactions.forEach(t => {
        payments[t.method] = (payments[t.method] || 0) + Number(t.amount);
      });
    });

    const totalRevenue = filteredProjects.reduce((acc, p) => acc + Number(p.total), 0);
    const totalCollected = Object.values(payments).reduce((a, b) => a + b, 0);
    const ocStatus = filteredProjects.filter(p => p.status === 'Order Confirmed').length;
    const assignedProjectIds = new Set(allocations.map(a => a.projectId));
    const assignedCount = assignedProjectIds.size;

    return { 
      funnel, 
      payments, 
      ocStatus, 
      assignedCount, 
      totalProjects: filteredProjects.length, 
      totalRevenue, 
      totalCollected 
    };
  }, [filteredProjects, leads, allocations]);

  return (
    <div className="space-y-10 animate-in fade-in pb-20">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-8 rounded-[40px] bg-slate-900 border border-slate-800 shadow-2xl">
          <p className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">Pending Site Surveys</p>
          <h3 className="text-3xl font-black text-white">{stats.ocStatus} <span className="text-xs text-indigo-400">WAITING</span></h3>
          <p className="text-[9px] text-slate-600 font-bold uppercase mt-2 tracking-tighter">Order Confirmed Pipeline</p>
        </div>
        <div className="p-8 rounded-[40px] bg-indigo-600 shadow-2xl shadow-indigo-600/20 text-white">
          <p className="text-[10px] font-black text-indigo-100 uppercase mb-1 tracking-widest">Active Workforce</p>
          <h3 className="text-3xl font-black">{stats.assignedCount}/{stats.totalProjects}</h3>
          <p className="text-[9px] font-bold uppercase mt-2 tracking-tighter">Personnel Engagement Ratio</p>
        </div>
        <div className="p-8 rounded-[40px] bg-emerald-600 shadow-2xl shadow-emerald-600/20 text-white col-span-2 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-black text-emerald-100 uppercase mb-1 tracking-widest">Net Capital Receipts</p>
            <h3 className="text-4xl font-black">₹{(stats.totalCollected / 100000).toFixed(2)}L</h3>
          </div>
          <div className="flex gap-4 mt-4 overflow-x-auto pb-2">
             {Object.entries(stats.payments).map(([method, amt]) => (
               <div key={method} className="flex-shrink-0 bg-white/10 px-4 py-2 rounded-xl">
                  <p className="text-[8px] font-black uppercase text-emerald-200">{method}</p>
                  <p className="text-xs font-black">₹{(Number(amt)/1000).toFixed(0)}k</p>
               </div>
             ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden">
           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-10 text-center">Inquiry Conversion Funnel</h4>
           <div className="flex flex-col items-center space-y-3 relative z-10">
              {[
                { label: 'Intake', val: stats.funnel.New, color: 'bg-blue-500', width: 'w-full' },
                { label: 'Proposals', val: stats.funnel.Quoted, color: 'bg-indigo-500', width: 'w-[80%]' },
                { label: 'Projects', val: stats.funnel.Converted, color: 'bg-emerald-500', width: 'w-[60%]' },
                { label: 'Archived', val: stats.funnel.Lost, color: 'bg-red-500', width: 'w-[40%]' }
              ].map((step, i) => (
                <div key={i} className={`${step.width} ${step.color} h-16 rounded-2xl flex items-center justify-between px-8 shadow-xl border border-white/5 group transition-transform hover:scale-105 cursor-default`}>
                   <span className="text-[10px] font-black text-white uppercase tracking-widest">{step.label}</span>
                   <span className="text-xl font-black text-white">{step.val}</span>
                </div>
              ))}
           </div>
           <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/10 pointer-events-none"></div>
        </div>

        <div className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-10 text-center">Liquidity Allocation Mix</h4>
           <div className="h-64 flex items-end justify-around gap-6 px-4">
              {Object.entries(stats.payments).map(([method, val]) => {
                const total = Math.max(stats.totalCollected, 1);
                const height = (Number(val) / total) * 100;
                return (
                  <div key={method} className="flex flex-col items-center gap-4 h-full justify-end group w-full">
                     <div className="w-full bg-indigo-600 rounded-t-3xl shadow-2xl transition-all group-hover:bg-indigo-400 relative" style={{ height: `${Math.max(8, height)}%` }}>
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[9px] px-3 py-1.5 rounded-lg font-black uppercase whitespace-nowrap z-20 shadow-xl border border-slate-700">₹{(Number(val)/1000).toFixed(0)}k</div>
                     </div>
                     <span className="text-[9px] font-black text-slate-500 uppercase tracking-tighter text-center leading-tight">{method.split(' ')[0]}</span>
                  </div>
                );
              })}
              {Object.keys(stats.payments).length === 0 && (
                <div className="flex-1 h-full flex items-center justify-center opacity-10 text-[10px] font-black uppercase tracking-widest">No Transaction Data</div>
              )}
           </div>
        </div>
      </div>

      <div className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-x-auto">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Site Execution Snapshot</h4>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-800 text-[9px] font-black text-slate-500 uppercase tracking-widest">
              <th className="pb-4 px-4">Client</th>
              <th className="pb-4 px-4">Division</th>
              <th className="pb-4 px-4">Velocity</th>
              <th className="pb-4 px-4 text-right">Balance Due</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {filteredProjects.map(p => (
              <tr key={p.id} className="hover:bg-slate-800/20 transition-all group">
                <td className="py-5 px-4 font-bold text-sm text-slate-900 dark:text-white uppercase tracking-tight">{p.client}</td>
                <td className="py-5 px-4 text-[9px] font-black uppercase text-indigo-500 tracking-widest">{p.division}</td>
                <td className="py-5 px-4">
                   <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                      <div className="h-full bg-indigo-500 shadow-[0_0_10px_rgba(79,70,229,0.5)]" style={{ width: `${p.progress}%` }}></div>
                   </div>
                </td>
                <td className="py-5 px-4 text-right font-black text-red-500 font-mono">₹{(p.total - p.paid).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;