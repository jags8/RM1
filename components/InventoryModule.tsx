
import React, { useState, useMemo } from 'react';
import { InventoryItem, User, Lead, QuotedItem, Division, MasterCatalog, PurchaseOrder, Supplier, AppView } from '../types';

interface InventoryModuleProps {
  user: User;
  inventory: InventoryItem[];
  setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  leads: Lead[];
  catalog: MasterCatalog;
  purchaseOrders: PurchaseOrder[];
  suppliers: Supplier[];
  onViewChange: (view: AppView) => void;
}

const InventoryModule: React.FC<InventoryModuleProps> = ({ user, inventory, setInventory, leads, catalog, purchaseOrders, suppliers, onViewChange }) => {
  const [activeTab, setActiveTab] = useState<'catalog' | 'procurement'>('catalog');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDiv, setFilterDiv] = useState<string>('All');
  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [newAsset, setNewAsset] = useState<Partial<InventoryItem>>({
    code: '', name: '', division: 'Madio Furniture', category: 'General', price: 0, stock: 0, reserved: 0, status: 'In Stock'
  });

  const isManagement = ['Promoter', 'Admin', 'Support Manager'].includes(user.role);

  const filtered = useMemo(() => {
    return inventory.filter(i => {
      const matchSearch = i.name.toLowerCase().includes(searchTerm.toLowerCase()) || i.code.toLowerCase().includes(searchTerm.toLowerCase());
      const matchDiv = filterDiv === 'All' || i.division === filterDiv;
      return matchSearch && matchDiv;
    });
  }, [inventory, searchTerm, filterDiv]);

  const handleAddAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsset.code || !newAsset.name) return;
    const asset: InventoryItem = {
      ...newAsset as InventoryItem,
      id: `INV-${Date.now()}`,
      building: catalog.buildings[0],
      floor: catalog.floors[0],
      rack: catalog.racks[0],
    };
    setInventory(prev => [...prev, asset]);
    setIsAddingAsset(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Asset Hub</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] mt-2">Inventory Ledger & Stock Management</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-[22px] border border-slate-200 dark:border-slate-800">
          <button onClick={() => setActiveTab('catalog')} className={`px-6 py-2.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'catalog' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500'}`}>Full Catalog</button>
          <button onClick={() => setActiveTab('procurement')} className={`px-6 py-2.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'procurement' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500'}`}>Procurement</button>
        </div>
      </div>

      {activeTab === 'catalog' && (
        <>
          <div className="p-8 rounded-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               <input type="text" placeholder="Search product..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs text-white outline-none focus:ring-2 ring-indigo-500/20" />
               <select value={filterDiv} onChange={e => setFilterDiv(e.target.value)} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs text-white outline-none">
                  <option value="All">Divisions (All)</option>
                  <option value="Madio Furniture">Madio Furniture</option>
                  <option value="MAP - Premium Acrylic Paints">MAP Paints</option>
                  <option value="Madio Doors & Windows">Doors & Windows</option>
               </select>
               {isManagement && (
                  <button onClick={() => setIsAddingAsset(true)} className="bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-indigo-500 transition-all">+ New Asset</button>
               )}
            </div>
          </div>

          <div className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-x-auto">
             <table className="w-full text-left border-collapse">
                <thead>
                   <tr className="border-b border-slate-800">
                      <th className="pb-6 text-[10px] font-black text-slate-400 uppercase px-4">Code</th>
                      <th className="pb-6 text-[10px] font-black text-slate-400 uppercase px-4">Product</th>
                      <th className="pb-6 text-[10px] font-black text-slate-400 uppercase px-4">Division</th>
                      <th className="pb-6 text-[10px] font-black text-slate-400 uppercase px-4">Stock</th>
                      <th className="pb-6 text-[10px] font-black text-slate-400 uppercase px-4">Reserved</th>
                      <th className="pb-6 text-[10px] font-black text-slate-400 uppercase px-4">Price</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                   {filtered.map(item => (
                      <tr key={item.id} className="hover:bg-slate-800/20 group transition-all">
                         <td className="py-6 px-4 font-mono text-xs text-indigo-400 uppercase">{item.code}</td>
                         <td className="py-6 px-4 font-bold text-slate-900 dark:text-white group-hover:text-indigo-400 transition-colors">{item.name}</td>
                         <td className="py-6 px-4 text-[9px] font-black uppercase tracking-widest text-slate-500">{item.division}</td>
                         <td className="py-6 px-4">
                            <span className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase ${item.stock > 10 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                               {item.stock} Units
                            </span>
                         </td>
                         <td className="py-6 px-4 font-mono text-xs text-amber-500">{item.reserved}</td>
                         <td className="py-6 px-4 font-black text-slate-900 dark:text-white">₹{item.price.toLocaleString()}</td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
        </>
      )}

      {isAddingAsset && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in zoom-in-95">
           <form onSubmit={handleAddAsset} className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[40px] p-10 border border-slate-200 dark:border-slate-800 space-y-6 shadow-2xl">
              <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Asset Registry</h4>
              <div className="grid grid-cols-2 gap-4">
                 <div className="col-span-1 space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">SKU/Code</label>
                    <input required value={newAsset.code} onChange={e => setNewAsset({...newAsset, code: e.target.value})} placeholder="FUR-99" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 </div>
                 <div className="col-span-1 space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Price (INR)</label>
                    <input required type="number" value={newAsset.price} onChange={e => setNewAsset({...newAsset, price: Number(e.target.value)})} placeholder="0" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 </div>
                 <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Asset Name</label>
                    <input required value={newAsset.name} onChange={e => setNewAsset({...newAsset, name: e.target.value})} placeholder="Premium Product Name" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 </div>
                 <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Initial Stock</label>
                    <input required type="number" value={newAsset.stock} onChange={e => setNewAsset({...newAsset, stock: Number(e.target.value)})} placeholder="0" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 </div>
              </div>
              <div className="flex gap-4">
                 <button type="button" onClick={() => setIsAddingAsset(false)} className="flex-1 py-4 text-slate-500 font-black uppercase text-[10px]">Cancel</button>
                 <button type="submit" className="flex-2 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] shadow-xl">Commit Asset</button>
              </div>
           </form>
        </div>
      )}
    </div>
  );
};

export default InventoryModule;
