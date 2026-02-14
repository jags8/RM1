
import React, { useState } from 'react';
import { User, AppView, MasterCatalog, UserRole, Division, Supplier } from '../types';

interface MasterDataModuleProps {
  user: User;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  catalog: MasterCatalog;
  setCatalog: React.Dispatch<React.SetStateAction<MasterCatalog>>;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
}

const ROLES: UserRole[] = ['Promoter', 'Admin', 'Furniture', 'MAP', 'Doors & Windows', 'Finance', 'Support Staff', 'Support Manager'];
const DIVISIONS: Division[] = ['Madio Furniture', 'MAP - Premium Acrylic Paints', 'Madio Doors & Windows', 'All'];

const MasterDataModule: React.FC<MasterDataModuleProps> = ({ user, users, setUsers, catalog, setCatalog, theme, setTheme, suppliers, setSuppliers }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'suppliers' | 'catalog' | 'locations'>('users');
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
  const [editingSupplier, setEditingSupplier] = useState<Partial<Supplier> | null>(null);

  const isAdmin = ['Promoter', 'Admin'].includes(user.role);

  if (!isAdmin) return <div className="h-full flex items-center justify-center opacity-30 font-black uppercase text-center p-20">Admin Access Restricted. Consult System Promoter.</div>;

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (editingUser.id) {
      setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...editingUser } as User : u));
    } else {
      const newUser: User = { ...editingUser, id: Date.now().toString(), isActive: true, access: [AppView.DASHBOARD, AppView.ATTENDANCE] } as User;
      setUsers(prev => [...prev, newUser]);
    }
    setEditingUser(null);
  };

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSupplier) return;
    if (editingSupplier.id) {
      setSuppliers(prev => prev.map(s => s.id === editingSupplier.id ? { ...s, ...editingSupplier } as Supplier : s));
    } else {
      const newSup: Supplier = { ...editingSupplier, id: `SUP-${Date.now()}` } as Supplier;
      setSuppliers(prev => [...prev, newSup]);
    }
    setEditingSupplier(null);
  };

  const CatalogSection = ({ title, catKey }: { title: string, catKey: keyof MasterCatalog }) => (
    <div className="p-8 rounded-[32px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{title}</h4>
        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 rounded-full">{catalog[catKey]?.length || 0}</span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto max-h-48 mb-6">
        {catalog[catKey]?.map(item => (
          <div key={item} className="flex justify-between items-center bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
            <span className="text-[10px] font-bold text-white uppercase">{item}</span>
            <button onClick={() => setCatalog(prev => ({ ...prev, [catKey]: prev[catKey].filter(i => i !== item) }))} className="text-slate-500 hover:text-red-500">✕</button>
          </div>
        ))}
      </div>
      <input 
        type="text" 
        placeholder="Add new..." 
        className="bg-slate-50 dark:bg-slate-800 border border-slate-700 rounded-xl p-3 text-[10px] text-white"
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            const val = (e.target as HTMLInputElement).value;
            if (val) setCatalog(prev => ({ ...prev, [catKey]: [...prev[catKey], val] }));
            (e.target as HTMLInputElement).value = '';
          }
        }}
      />
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Master Hub</h2>
          <p className="text-slate-500 font-medium text-sm">Managing the backbone of Madio ERP infrastructure.</p>
        </div>
        <div className="flex flex-wrap bg-slate-100 dark:bg-slate-900/50 p-1 rounded-2xl border border-slate-200 dark:border-slate-800">
          <button onClick={() => setActiveTab('users')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'users' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>Staff</button>
          <button onClick={() => setActiveTab('suppliers')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'suppliers' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>Vendors</button>
          <button onClick={() => setActiveTab('catalog')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'catalog' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>Catalog</button>
          <button onClick={() => setActiveTab('locations')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'locations' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>Locator</button>
        </div>
      </div>

      {activeTab === 'users' && (
        <div className="space-y-6">
           <div className="flex justify-end">
              <button onClick={() => setEditingUser({ name: '', phone: '', pin: '', role: 'Support Staff', divisions: [], salary: 0 })} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">Register Staff</button>
           </div>
           <div className="p-8 rounded-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-x-auto text-white">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="pb-6 text-[10px] font-black text-slate-400 uppercase px-4">Name</th>
                    <th className="pb-6 text-[10px] font-black text-slate-400 uppercase px-4">Role</th>
                    <th className="pb-6 text-[10px] font-black text-slate-400 uppercase px-4">Contact</th>
                    <th className="pb-6 text-[10px] font-black text-slate-400 uppercase px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-800/20">
                      <td className="py-6 px-4 font-bold">{u.name}</td>
                      <td className="py-6 px-4">
                        <span className="px-2 py-0.5 rounded border border-indigo-500/30 text-indigo-400 text-[8px] font-black uppercase">{u.role}</span>
                      </td>
                      <td className="py-6 px-4 text-slate-400 font-mono text-xs">{u.phone}</td>
                      <td className="py-6 px-4 text-right">
                        <button onClick={() => setEditingUser(u)} className="text-[8px] font-black uppercase text-indigo-500 underline">Modify</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
           </div>
        </div>
      )}

      {activeTab === 'suppliers' && (
        <div className="space-y-6">
           <div className="flex justify-end">
              <button onClick={() => setEditingSupplier({ name: '', contact: '', email: '', category: '', divisions: ['All'] })} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">Add Supplier</button>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {suppliers.map(s => (
                <div key={s.id} className="p-8 rounded-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl group text-white">
                   <h4 className="text-xl font-black mb-1">{s.name}</h4>
                   <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">{s.category}</p>
                   <div className="space-y-1 mb-6 text-xs text-slate-500">
                      <p>{s.email}</p>
                      <p>{s.contact}</p>
                   </div>
                   <button onClick={() => setEditingSupplier(s)} className="w-full py-3 bg-slate-800 rounded-xl text-[10px] font-black uppercase">Edit Profile</button>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'catalog' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <CatalogSection title="Furniture Types" catKey="furnitureTypes" />
           <CatalogSection title="Paint Options" catKey="paintOptions" />
           <CatalogSection title="Door Series" catKey="doorSeries" />
        </div>
      )}

      {activeTab === 'locations' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <CatalogSection title="Buildings" catKey="buildings" />
           <CatalogSection title="Floors" catKey="floors" />
           <CatalogSection title="Racks" catKey="racks" />
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in zoom-in-95">
           <form onSubmit={handleSaveUser} className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[40px] p-10 border border-slate-200 dark:border-slate-800 space-y-6 shadow-2xl">
              <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Staff Profile Registry</h4>
              <div className="space-y-4">
                 <input required value={editingUser.name || ''} onChange={e => setEditingUser({...editingUser, name: e.target.value})} placeholder="Full Name" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 <input required value={editingUser.phone || ''} onChange={e => setEditingUser({...editingUser, phone: e.target.value})} placeholder="Phone" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 <input required value={editingUser.pin || ''} maxLength={4} onChange={e => setEditingUser({...editingUser, pin: e.target.value})} placeholder="4-Digit PIN" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white text-center tracking-[1em]" />
                 <select value={editingUser.role} onChange={e => setEditingUser({...editingUser, role: e.target.value as any})} className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white">
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                 </select>
              </div>
              <div className="flex gap-4">
                 <button type="button" onClick={() => setEditingUser(null)} className="flex-1 py-4 text-slate-500 font-black uppercase text-[10px]">Discard</button>
                 <button type="submit" className="flex-2 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] shadow-xl">Commit Identity</button>
              </div>
           </form>
        </div>
      )}

      {editingSupplier && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in zoom-in-95">
           <form onSubmit={handleSaveSupplier} className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[40px] p-10 border border-slate-200 dark:border-slate-800 space-y-8 shadow-2xl">
              <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Vendor Identity</h4>
              <div className="space-y-4">
                 <input required value={editingSupplier.name || ''} onChange={e => setEditingSupplier({...editingSupplier, name: e.target.value})} placeholder="Company Name" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 <input required value={editingSupplier.contact || ''} onChange={e => setEditingSupplier({...editingSupplier, contact: e.target.value})} placeholder="Phone" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 <input required value={editingSupplier.email || ''} onChange={e => setEditingSupplier({...editingSupplier, email: e.target.value})} placeholder="Email" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white" />
                 <input required value={editingSupplier.category || ''} onChange={e => setEditingSupplier({...editingSupplier, category: e.target.value})} placeholder="Category" className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-sm text-white" />
              </div>
              <div className="flex gap-4">
                 <button type="button" onClick={() => setEditingSupplier(null)} className="flex-1 py-4 text-slate-500 font-black uppercase text-[10px]">Cancel</button>
                 <button type="submit" className="flex-2 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] shadow-xl">Persist Supplier</button>
              </div>
           </form>
        </div>
      )}
    </div>
  );
};

export default MasterDataModule;
