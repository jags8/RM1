
import React, { useState } from 'react';
import { NetworkPartner } from '../types';

interface NetworkModuleProps {
  partners: NetworkPartner[];
  setPartners: React.Dispatch<React.SetStateAction<NetworkPartner[]>>;
}

const NetworkModule: React.FC<NetworkModuleProps> = ({ partners, setPartners }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newPartner, setNewPartner] = useState<Omit<NetworkPartner, 'id'>>({
    name: '',
    type: 'Architect',
    phone: '',
    firmOrSkill: '',
    commissionOrValue: '',
    status: 'Active'
  });

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    const partner: NetworkPartner = {
      ...newPartner,
      id: Date.now().toString()
    };
    setPartners(prev => [partner, ...prev]);
    setIsAdding(false);
    setNewPartner({ name: '', type: 'Architect', phone: '', firmOrSkill: '', commissionOrValue: '', status: 'Active' });
  };

  const removePartner = (id: string) => {
    if (confirm("Permanently remove this partner from network?")) {
      setPartners(prev => prev.filter(p => p.id !== id));
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Enterprise Ecosystem</h2>
          <p className="text-slate-500 font-medium text-sm">Managing {partners.length} critical external stakeholders.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="px-8 py-4 bg-indigo-600 text-white rounded-[20px] text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-indigo-500 transition-all"
        >
          + Add New Partner
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {partners.map((c) => (
          <div key={c.id} className="p-8 rounded-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group hover:border-indigo-500/40 transition-all relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                c.type === 'Architect' ? 'border-purple-500/30 text-purple-400 bg-purple-500/5' : 
                c.type === 'Applicator' ? 'border-orange-500/30 text-orange-400 bg-orange-500/5' : 'border-blue-500/30 text-blue-400 bg-blue-500/5'
              }`}>
                {c.type}
              </span>
              <button onClick={() => removePartner(c.id)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
            </div>

            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-1">{c.name}</h3>
            <p className="text-xs text-slate-500 mb-8 font-medium">{c.phone}</p>

            <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                <span className="text-slate-400">Reference</span>
                <span className="text-slate-900 dark:text-slate-200">{c.firmOrSkill}</span>
              </div>
              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                <span className="text-slate-400">Valuation</span>
                <span className={`font-black ${c.type === 'Architect' ? 'text-purple-400' : 'text-emerald-400'}`}>{c.commissionOrValue}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in">
           <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[40px] p-10 border border-slate-800 shadow-2xl">
              <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-8">Register Partner</h4>
              <form onSubmit={handleAddPartner} className="grid grid-cols-2 gap-6">
                 <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Name</label>
                    <input type="text" required value={newPartner.name} onChange={e => setNewPartner({...newPartner, name: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</label>
                    <select value={newPartner.type} onChange={e => setNewPartner({...newPartner, type: e.target.value as any})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm text-white outline-none">
                       <option>Architect</option><option>Applicator</option><option>Vendor</option><option>Client</option>
                    </select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phone</label>
                    <input type="tel" required value={newPartner.phone} onChange={e => setNewPartner({...newPartner, phone: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 </div>
                 <div className="col-span-2 flex gap-4 mt-6">
                    <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-4 text-slate-500 font-black uppercase text-[10px]">Cancel</button>
                    <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] shadow-xl">Add Partner</button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default NetworkModule;
