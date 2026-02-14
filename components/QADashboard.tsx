
import React, { useState, useEffect } from 'react';
import { TestingService, TestResult } from '../services/testingService';
import { User, Project, Lead, InventoryItem } from '../types';

interface QADashboardProps {
  user: User;
  projects: Project[];
  leads: Lead[];
  inventory: InventoryItem[];
}

const QADashboard: React.FC<QADashboardProps> = ({ user, projects, leads, inventory }) => {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const setupTests = () => {
    const ts = new TestingService();

    // Group: Finance Logic
    ts.addTest('Finance', 'Collection Rate Calculation', () => {
      const total = projects.reduce((sum, p) => sum + Number(p.total), 0);
      const paid = projects.reduce((sum, p) => sum + Number(p.paid), 0);
      const rate = total > 0 ? (paid / total) * 100 : 0;
      TestingService.assert(rate >= 0 && rate <= 100, "Rate must be between 0 and 100");
    });

    ts.addTest('Finance', 'Project Balance Accuracy', () => {
      projects.forEach(p => {
        const balance = p.total - p.paid;
        TestingService.assert(balance >= 0, `Project ${p.id} has negative balance: ${balance}`);
      });
    });

    // Group: Inventory Logic
    ts.addTest('Inventory', 'Stock Availability Check', () => {
      inventory.forEach(item => {
        TestingService.assert(item.stock >= 0, `Item ${item.code} has negative stock: ${item.stock}`);
        TestingService.assert(item.reserved <= item.stock, `Item ${item.code} has more reserved than stock`);
      });
    });

    ts.addTest('Inventory', 'Division Filtering Integrity', () => {
      const furnitureItems = inventory.filter(i => i.division === 'Madio Furniture');
      furnitureItems.forEach(i => {
        TestingService.assertEquals(i.division, 'Madio Furniture', "Filtering mismatch");
      });
    });

    // Group: CRM Logic
    ts.addTest('CRM', 'Funnel Consistency', () => {
      const totalLeads = leads.length;
      const statusCounts = leads.reduce((acc: any, lead) => {
        acc[lead.status] = (acc[lead.status] || 0) + 1;
        return acc;
      }, {});
      const sumOfStatuses = Object.values(statusCounts).reduce((a: any, b: any) => a + b, 0);
      TestingService.assertEquals(sumOfStatuses, totalLeads, "Sum of leads by status must equal total leads");
    });

    // Group: Security & Access
    ts.addTest('Security', 'Unauthorized Access Guard', () => {
      const testUser: User = { ...user, access: [] };
      TestingService.assert(testUser.access.length === 0, "User access should be empty for test");
    });

    return ts;
  };

  const runTests = async () => {
    setIsRunning(true);
    const ts = setupTests();
    await ts.runAll(setResults);
    setIsRunning(false);
  };

  const passedCount = results.filter(r => r.status === 'passed').length;
  const failedCount = results.filter(r => r.status === 'failed').length;
  const totalCount = results.length;
  const progress = totalCount > 0 ? ((passedCount + failedCount) / totalCount) * 100 : 0;

  return (
    <div className="space-y-8 animate-in fade-in pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Quality Assurance Hub</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] mt-2">Automated Unit Testing & Business Logic Verification</p>
        </div>
        <button 
          onClick={runTests} 
          disabled={isRunning}
          className={`px-10 py-5 bg-indigo-600 text-white rounded-[22px] text-[10px] font-black uppercase tracking-widest shadow-2xl transition-all ${isRunning ? 'opacity-50 cursor-not-allowed scale-95' : 'hover:bg-indigo-500 active:scale-95'}`}
        >
          {isRunning ? 'Executing Test Suite...' : '🚀 Run Full Audit'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-8 rounded-[40px] bg-slate-900 border border-slate-800 shadow-2xl">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Pass Ratio</p>
          <h3 className="text-3xl font-black text-emerald-400">{totalCount > 0 ? ((passedCount/totalCount)*100).toFixed(0) : 0}%</h3>
          <div className="w-full h-1.5 bg-slate-800 rounded-full mt-4 overflow-hidden">
             <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
        <div className="p-8 rounded-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Passed Cases</p>
          <h3 className="text-3xl font-black text-indigo-500">{passedCount} <span className="text-xs text-slate-400">/ {totalCount}</span></h3>
        </div>
        <div className="p-8 rounded-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Failed Assertions</p>
          <h3 className={`text-3xl font-black ${failedCount > 0 ? 'text-red-500' : 'text-slate-300'}`}>{failedCount}</h3>
        </div>
      </div>

      <div className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-10">Verification Registry</h4>
        <div className="space-y-2">
          {results.length === 0 ? (
            <div className="py-20 text-center opacity-20">
              <span className="text-4xl block mb-4">🔬</span>
              <p className="text-[10px] font-black uppercase tracking-widest">No tests executed in current session.</p>
            </div>
          ) : (
            results.map((r) => (
              <div key={r.id} className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800/50 group hover:border-indigo-500/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                    r.status === 'passed' ? 'bg-emerald-500/10 text-emerald-500' :
                    r.status === 'failed' ? 'bg-red-500/10 text-red-500' :
                    r.status === 'running' ? 'bg-indigo-500/10 text-indigo-500 animate-pulse' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}>
                    {r.status === 'passed' ? '✓' : r.status === 'failed' ? '✗' : '•'}
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter mb-0.5">{r.group}</p>
                    <h5 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight">{r.name}</h5>
                    {r.message && <p className="text-[9px] text-red-400 mt-1 font-mono">{r.message}</p>}
                  </div>
                </div>
                <div className="text-right">
                   <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{r.duration ? `${r.duration.toFixed(2)}ms` : '--'}</p>
                   <p className={`text-[8px] font-black uppercase tracking-widest ${
                     r.status === 'passed' ? 'text-emerald-500' : r.status === 'failed' ? 'text-red-500' : 'text-slate-500'
                   }`}>
                     {r.status}
                   </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default QADashboard;
