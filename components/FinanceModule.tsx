
import React, { useState, useMemo } from 'react';
import { Project, User, Supplier, PurchaseOrder, InventoryItem, Holiday, LeaveRecord, PaymentTransaction } from '../types';

interface FinanceModuleProps {
  user: User;
  projects: Project[];
  users: User[];
  holidays: Holiday[];
  leaves: LeaveRecord[];
  onUpdateProject: (p: Project) => void;
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  setPurchaseOrders: React.Dispatch<React.SetStateAction<PurchaseOrder[]>>;
  inventory: InventoryItem[];
  onVerifyPO: (poId: string, verifierId: string) => void;
  paymentMethods: string[];
  setPaymentMethods: React.Dispatch<React.SetStateAction<string[]>>;
}

const FinanceModule: React.FC<FinanceModuleProps> = ({ 
  user, 
  projects, 
  users, 
  holidays, 
  leaves, 
  onUpdateProject, 
  suppliers, 
  purchaseOrders, 
  setPurchaseOrders, 
  inventory, 
  onVerifyPO, 
  paymentMethods, 
  setPaymentMethods 
}) => {
  const [activeTab, setActiveTab] = useState<'reports' | 'invoices' | 'payroll' | 'leave' | 'holidays' | 'settings'>('reports');
  const [reportPeriod, setReportPeriod] = useState<'weekly' | 'monthly' | 'annual'>('monthly');
  const [newMethodName, setNewMethodName] = useState('');

  const isAdmin = ['Promoter', 'Admin'].includes(user.role);

  const salesStats = useMemo(() => {
    const now = Date.now();
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    const oneMonth = 30 * 24 * 60 * 60 * 1000;
    const oneYear = 365 * 24 * 60 * 60 * 1000;

    const filterByTime = (ms: number) => projects.filter(p => (p.dueDate || now) > (now - ms));

    const stats = {
      weekly: filterByTime(oneWeek).reduce((sum, p) => sum + Number(p.total), 0),
      monthly: filterByTime(oneMonth).reduce((sum, p) => sum + Number(p.total), 0),
      annual: filterByTime(oneYear).reduce((sum, p) => sum + Number(p.total), 0),
      totalTarget: projects.reduce((sum, p) => sum + Number(p.total), 0),
      totalCollected: projects.reduce((sum, p) => sum + Number(p.paid), 0),
      collectionRate: 0
    };

    stats.collectionRate = stats.totalTarget > 0 ? (stats.totalCollected / stats.totalTarget) * 100 : 0;
    return stats;
  }, [projects]);

  const handleStatusChange = (project: Project, status: Project['paymentStatus']) => {
    onUpdateProject({ ...project, paymentStatus: status });
  };

  const handleAddTransaction = (project: Project, amountStr: string | null, method: string) => {
    const amount = Number(amountStr);
    if (!amountStr || isNaN(amount) || amount <= 0) return;

    const newTransaction: PaymentTransaction = {
      id: `TRX-${Date.now()}`,
      projectId: project.id,
      date: Date.now(),
      amount: amount,
      method: method,
      account: method,
      type: 'Incoming',
      status: 'Paid'
    };
    
    const newPaidAmount = Number(project.paid) + amount;
    const newStatus = newPaidAmount >= Number(project.total) ? 'Paid' : 'Partial';
    
    onUpdateProject({
      ...project,
      paid: newPaidAmount,
      transactions: [...(project.transactions || []), newTransaction],
      paymentStatus: newStatus
    });
  };

  const handleAddMethod = () => {
    if (newMethodName && !paymentMethods.includes(newMethodName)) {
      setPaymentMethods([...paymentMethods, newMethodName]);
      setNewMethodName('');
    }
  };

  const currentPeriodValue = salesStats[reportPeriod as keyof typeof salesStats] || 0;

  return (
    <div className="space-y-8 animate-in fade-in pb-24 text-slate-900 dark:text-slate-100">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Capital Hub</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] mt-2">Financial Control & Sales Reporting</p>
        </div>
        <div className="flex flex-wrap bg-slate-100 dark:bg-slate-900 p-2 rounded-[28px] border border-slate-200 dark:border-slate-800">
          {[
            { id: 'reports', label: 'Performance' },
            { id: 'invoices', label: 'Invoices' },
            { id: 'payroll', label: 'Payroll' },
            { id: 'settings', label: 'Gateways' }
          ].map(tab => (
            <button 
              key={tab.id} 
              onClick={() => setActiveTab(tab.id as any)} 
              className={`px-5 py-2.5 rounded-[22px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'reports' && (
        <div className="space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="p-8 rounded-[40px] bg-slate-900 border border-slate-800 shadow-2xl">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Liquidity Score</p>
                 <h3 className="text-3xl font-black text-emerald-400">{salesStats.collectionRate.toFixed(1)}%</h3>
                 <div className="w-full h-1.5 bg-slate-800 rounded-full mt-4 overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${salesStats.collectionRate}%` }}></div>
                 </div>
              </div>
              <div className="p-8 rounded-[40px] bg-indigo-600 text-white shadow-2xl">
                 <p className="text-[10px] font-black text-indigo-100 uppercase tracking-widest mb-2">Total Billed</p>
                 <h3 className="text-3xl font-black">₹{(salesStats.totalTarget / 100000).toFixed(2)}L</h3>
              </div>
              <div className="p-8 rounded-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl col-span-2">
                 <div className="flex justify-between items-center mb-6">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sales Trend</p>
                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                       {['weekly', 'monthly', 'annual'].map(p => (
                         <button key={p} onClick={() => setReportPeriod(p as any)} className={`px-4 py-1.5 rounded-lg text-[8px] font-black uppercase transition-all ${reportPeriod === p ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500'}`}>{p}</button>
                       ))}
                    </div>
                 </div>
                 <h3 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
                   ₹{(currentPeriodValue / 1000).toFixed(1)}k <span className="text-xs text-slate-400 font-bold">REVENUE</span>
                 </h3>
                 <p className="text-[9px] text-slate-500 font-bold uppercase mt-2 tracking-widest">Cumulative value for selected business period</p>
              </div>
           </div>

           <div className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-10 text-center">Revenue contribution by vertical</h4>
              <div className="flex justify-around items-end h-64 gap-8">
                {['Furniture', 'MAP Paints', 'Doors/Windows'].map((div, idx) => {
                  const heights = [70, 40, 90];
                  return (
                    <div key={div} className="flex flex-col items-center gap-4 w-full group">
                       <div className="w-16 bg-indigo-600 rounded-t-3xl shadow-xl transition-all group-hover:bg-indigo-400" style={{ height: `${heights[idx]}%` }}></div>
                       <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{div}</span>
                    </div>
                  );
                })}
              </div>
           </div>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="pb-6 px-4">Entity</th>
                <th className="pb-6 px-4">Balance Due</th>
                <th className="pb-6 px-4">Status</th>
                <th className="pb-6 px-4 text-right">Collect Payments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {projects.map(p => (
                <tr key={p.id} className="hover:bg-slate-800/20 transition-colors group">
                  <td className="py-6 px-4">
                    <p className="font-bold text-slate-900 dark:text-white uppercase text-xs">{p.client}</p>
                    <p className="text-[9px] text-slate-500 font-black tracking-widest uppercase">{p.division}</p>
                  </td>
                  <td className="py-6 px-4">
                    <p className="text-sm font-black text-slate-900 dark:text-white">₹{(Number(p.total) - Number(p.paid)).toLocaleString()}</p>
                    <p className="text-[8px] text-slate-500 font-bold uppercase">Total: ₹{Number(p.total).toLocaleString()}</p>
                  </td>
                  <td className="py-6 px-4">
                    <select 
                      value={p.paymentStatus} 
                      onChange={(e) => handleStatusChange(p, e.target.value as any)}
                      className={`text-[9px] font-black uppercase px-4 py-2 rounded-xl outline-none border transition-all ${
                        p.paymentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                        p.paymentStatus === 'Partial' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                        'bg-red-500/10 text-red-500 border-red-500/20'
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Partial">Partial</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </td>
                  <td className="py-6 px-4 text-right">
                    <div className="flex justify-end gap-2">
                      {paymentMethods.slice(0, 3).map(method => (
                        <button 
                          key={method}
                          onClick={() => handleAddTransaction(p, prompt(`Receive ${method} payment for ${p.client}:`), method)}
                          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg text-[8px] font-black uppercase hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
              <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Financial Endpoints</h4>
              <div className="flex flex-wrap gap-3">
                 {paymentMethods.map(method => (
                   <div key={method} className="px-5 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center gap-3">
                      <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest">{method}</span>
                      {isAdmin && (
                        <button 
                          onClick={() => setPaymentMethods(paymentMethods.filter(m => m !== method))}
                          className="text-slate-500 hover:text-red-500 text-xs font-black"
                        >✕</button>
                      )}
                   </div>
                 ))}
              </div>
           </div>

           <div className="p-10 rounded-[45px] bg-slate-900 border border-slate-800 shadow-2xl flex flex-col justify-center items-center text-center space-y-6">
              <span className="text-3xl">🏛️</span>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Admin Control</p>
                <p className="text-xs text-slate-500 uppercase font-bold tracking-tight">Register new bank account or wallet</p>
              </div>
              <div className="flex w-full gap-2">
                <input 
                  type="text" 
                  value={newMethodName}
                  onChange={(e) => setNewMethodName(e.target.value)}
                  placeholder="e.g. ICICI Escrow"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-xs text-white outline-none focus:ring-2 ring-indigo-500/30"
                />
                <button 
                  onClick={handleAddMethod}
                  className="px-6 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg hover:bg-indigo-500 transition-all"
                >
                  Save
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default FinanceModule;
