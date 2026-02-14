
import React, { useState } from 'react';
import { Lead, InventoryItem, User, QuotedItem } from '../types';

interface QuoteModuleProps {
  user: User;
  leads: Lead[];
  inventory: InventoryItem[];
  onQuote: (leadId: number, items: QuotedItem[]) => void;
}

const QuoteModule: React.FC<QuoteModuleProps> = ({ user, leads, inventory, onQuote }) => {
  const [selectedLeadId, setSelectedLeadId] = useState<number | ''>('');
  const [selectedItems, setSelectedItems] = useState<QuotedItem[]>([{ id: '', qty: 1 }]);
  const [error, setError] = useState<string | null>(null);

  const isGlobal = user.role === 'Promoter' || user.role === 'Admin';
  const filteredLeads = leads.filter(l => isGlobal || l.divisions.some(d => user.divisions.includes(d as any)));
  const filteredInventory = inventory.filter(i => isGlobal || user.divisions.includes(i.division));

  const handleFinalize = () => {
    setError(null);
    if (!selectedLeadId) {
      setError("Please select a target lead.");
      return;
    }
    
    const validItems = selectedItems.filter(i => i.id !== '');
    if (validItems.length === 0) {
      setError("Please add at least one item to the quote.");
      return;
    }

    // Check availability
    for (const qi of validItems) {
      const inv = inventory.find(i => i.id === qi.id);
      if (inv && inv.stock < qi.qty) {
        setError(`Insufficient stock for ${inv.name}. Available: ${inv.stock}`);
        return;
      }
    }

    onQuote(Number(selectedLeadId), validItems);
    alert('Smart Quote generated successfully. Stock has been moved to Reserved.');
    setSelectedLeadId('');
    setSelectedItems([{ id: '', qty: 1 }]);
  };

  const calculateTotal = () => {
    return selectedItems.reduce((acc, si) => {
      const item = inventory.find(i => i.id === si.id);
      return acc + (item ? item.price * si.qty : 0);
    }, 0);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
      <div>
        <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Smart Quote Studio</h2>
        <p className="text-slate-500 text-sm">Automated stock reservation for {user.divisions.join(', ')}</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
           <span>⚠️</span> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Target Lead</label>
            <select value={selectedLeadId} onChange={e => setSelectedLeadId(Number(e.target.value))} className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-white font-bold outline-none ring-indigo-500/20 focus:ring-4 transition-all">
              <option value="">Select a lead...</option>
              {filteredLeads.filter(l => l.status === 'New').map(l => <option key={l.id} value={l.id}>{l.name} - New Inquiry</option>)}
            </select>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Inventory Selection</label>
            {selectedItems.map((item, idx) => (
              <div key={idx} className="flex gap-3">
                <select value={item.id} onChange={e => { const n = [...selectedItems]; n[idx].id = e.target.value; setSelectedItems(n); }} className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl p-3 text-xs text-white">
                  <option value="">Choose item...</option>
                  {filteredInventory.map(inv => <option key={inv.id} value={inv.id}>{inv.name} (Stock: {inv.stock})</option>)}
                </select>
                <input type="number" min="1" value={item.qty} onChange={e => { const n = [...selectedItems]; n[idx].qty = Number(e.target.value); setSelectedItems(n); }} className="w-20 bg-slate-800/50 border border-slate-700 rounded-xl p-3 text-xs text-white text-center" />
                {selectedItems.length > 1 && (
                  <button onClick={() => setSelectedItems(selectedItems.filter((_, i) => i !== idx))} className="text-slate-500 hover:text-red-400">✕</button>
                )}
              </div>
            ))}
            <button onClick={() => setSelectedItems([...selectedItems, { id: '', qty: 1 }])} className="w-full py-3 bg-slate-800 rounded-xl text-[10px] font-black uppercase text-slate-400 border border-slate-700 hover:border-slate-600 transition-all">+ Add Line Item</button>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-indigo-600 flex flex-col justify-between shadow-2xl shadow-indigo-600/20">
          <div>
            <p className="text-[10px] font-black text-indigo-100 uppercase mb-1">Quote Valuation</p>
            <h3 className="text-3xl font-black text-white">₹{calculateTotal().toLocaleString()}</h3>
            <div className="mt-4 p-3 bg-white/10 rounded-xl border border-white/10">
               <p className="text-[9px] font-bold text-white uppercase leading-tight">Stock for {selectedItems.filter(i => i.id).length} items will be moved to RESERVED on confirmation.</p>
            </div>
          </div>
          <button onClick={handleFinalize} className="w-full mt-8 py-4 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest shadow-xl hover:bg-slate-100 transition-all">Reserve & Issue</button>
        </div>
      </div>
    </div>
  );
};

export default QuoteModule;
