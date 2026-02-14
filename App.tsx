
import React, { useState, useEffect } from 'react';
import { AppView, User, Project, Lead, InventoryItem, ResourceAllocation, MasterCatalog, Supplier, PurchaseOrder, Holiday, LeaveRecord, AttendanceRecord, QuotedItem, NetworkPartner, TeamMessage, Task, Meeting } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CRMModule from './components/CRMModule';
import InventoryModule from './components/InventoryModule';
import OperationsModule from './components/OperationsModule';
import FinanceModule from './components/FinanceModule';
import MasterDataModule from './components/MasterDataModule';
import AttendanceModule from './components/AttendanceModule';
import Login from './components/Login';
import MediaLibraryModule from './components/MediaLibraryModule';
import DesignStudioModule from './components/DesignStudioModule';
import QADashboard from './components/QADashboard';
import QuoteModule from './components/QuoteModule';
import NetworkModule from './components/NetworkModule';
import DoorsModule from './components/DoorsModule';
import MAPModule from './components/MAPModule';
import TeamCommunicationModule from './components/TeamCommunicationModule';
import WorkdayModule from './components/WorkdayModule';

const INITIAL_USERS: User[] = [
  { id: '1', name: 'Suhail', phone: '9948201599', pin: '1234', role: 'Promoter', divisions: ['All'], access: Object.values(AppView), isActive: true, salary: 500000, basicPay: 500000, joiningDate: 1672531200000 },
  { id: '2', name: 'Admin Manager', phone: '9000000000', pin: '0000', role: 'Admin', divisions: ['All'], access: [AppView.DASHBOARD, AppView.CRM, AppView.OPERATIONS, AppView.FINANCE, AppView.INVENTORY, AppView.MASTER, AppView.ATTENDANCE, AppView.MEDIA, AppView.DESIGN_STUDIO, AppView.QA, AppView.QUOTE, AppView.DOORS, AppView.MAP, AppView.COMMUNICATION, AppView.WORKFLOW], isActive: true, salary: 150000, basicPay: 150000, joiningDate: 1675209600000 }
];

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'INV-001', code: 'FUR-01', name: 'Executive Teak Sofa', division: 'Madio Furniture', category: 'Sofa', price: 125000, building: 'Madio Warehouse A', floor: '1st Floor', rack: 'Section F1', stock: 12, reserved: 0, status: 'In Stock' },
  { id: 'INV-002', code: 'MAP-01', name: 'Cimento Texture (20kg)', division: 'MAP - Premium Acrylic Paints', category: 'Texture', price: 4500, building: 'Main Storage Hub', floor: 'Ground Floor', rack: 'Paint Rack P12', stock: 85, reserved: 0, status: 'In Stock' }
];

const INITIAL_CATALOG: MasterCatalog = {
  furnitureTypes: ['Executive Sofa', 'Dining Table', 'King Bed', 'Office Desk'],
  paintOptions: ['Cimento', 'Stone Finish', 'Metallic', 'Velvet'],
  doorSeries: ['70mm UPVC', 'Thermal Aluminium', 'Slim Line', 'Security Steel'],
  buildings: ['Madio Warehouse A', 'Main Storage Hub', 'Industrial Yard B'],
  floors: ['Ground Floor', '1st Floor', '2nd Floor', 'Level 2'],
  racks: ['Section F1', 'Paint Rack P12', 'Steel Rack S4', 'Section B4']
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<string[]>(['Cash', 'Bank Transfer', 'Account 1', 'Account 2']);
  const [catalog, setCatalog] = useState<MasterCatalog>(INITIAL_CATALOG);
  const [allocations, setAllocations] = useState<ResourceAllocation[]>([]);
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [partners, setPartners] = useState<NetworkPartner[]>([]);
  const [hasApiKey, setHasApiKey] = useState(true);

  // Communication & Workflow State
  const [chatMessages, setChatMessages] = useState<TeamMessage[]>([
    { id: 'msg-1', senderId: '1', senderName: 'Suhail', content: 'Team, please ensure all site surveys for Greenwood are synced to SharePoint by EOD.', timestamp: Date.now() - 3600000 }
  ]);
  const [tasks, setTasks] = useState<Task[]>([
    { id: 't-1', title: 'Verify Warehouse A Stock', dueDate: Date.now() + 86400000, priority: 'High', status: 'Pending', category: 'Inventory' },
    { id: 't-2', title: 'Call Architect Malhotra', dueDate: Date.now(), priority: 'Medium', status: 'Pending', category: 'CRM' }
  ]);
  const [meetings, setMeetings] = useState<Meeting[]>([
    { id: 'm-1', title: 'Weekly Operations Sync', time: '10:00 AM', duration: '45m', attendees: ['Suhail', 'Admin'], type: 'Online' },
    { id: 'm-2', title: 'Site Inspection - Villa X', time: '02:30 PM', duration: '1h', attendees: ['Suhail'], type: 'In-Person', location: 'Banjara Hills' }
  ]);
  
  const [leads, setLeads] = useState<Lead[]>([
    { id: 1, name: 'Aditya Villa', phone: '9888877777', divisions: ['Madio Furniture'], source: 'Direct', status: 'New' },
    { id: 2, name: 'Sagar Enclave', phone: '9777766666', divisions: ['Madio Doors & Windows'], source: 'Referral', status: 'Quoted', quotedItems: [{ id: 'INV-001', qty: 2 }] }
  ]);

  const [projects, setProjects] = useState<Project[]>([
    { id: 101, client: 'Greenwood Heights', division: 'Madio Doors & Windows', total: 1200000, paid: 350000, status: 'Order Confirmed', progress: 15, paymentStatus: 'Partial', transactions: [
      { id: 't1', projectId: 101, date: Date.now(), amount: 200000, method: 'Bank Transfer', account: 'Ac 1', type: 'Incoming', status: 'Paid' },
      { id: 't2', projectId: 101, date: Date.now(), amount: 150000, method: 'Cash', account: 'Petty', type: 'Incoming', status: 'Paid' }
    ], dueDate: Date.now() + 86400000 * 30 }
  ]);

  useEffect(() => {
    const checkKey = async () => {
      if (typeof (window as any).aistudio?.hasSelectedApiKey === 'function') {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      }
    };
    checkKey();
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const handleUpdateProject = (updated: Project) => {
    setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const handleVerifyPO = (poId: string, verifierId: string) => {
    setPurchaseOrders(prev => prev.map(po => 
      po.id === poId ? { ...po, status: 'Verified', arrivalVerifiedBy: verifierId } : po
    ));
  };

  const handleAddLead = (leadData: Omit<Lead, 'id' | 'status'>) => {
    const newLead: Lead = {
      ...leadData,
      id: Date.now(),
      status: 'New'
    };
    setLeads(prev => [newLead, ...prev]);
  };

  const handleQuote = (leadId: number, items: QuotedItem[]) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: 'Quoted', quotedItems: items } : l));
    setInventory(prev => prev.map(inv => {
      const quoted = items.find(qi => qi.id === inv.id);
      if (quoted) {
        return { ...inv, reserved: inv.reserved + quoted.qty };
      }
      return inv;
    }));
  };

  const handleSelectKey = async () => {
    if (typeof (window as any).aistudio?.openSelectKey === 'function') {
      await (window as any).aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  if (!hasApiKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617] p-4 text-white">
        <div className="max-w-md w-full space-y-8 p-12 bg-slate-900 border border-slate-800 rounded-[40px] text-center shadow-2xl">
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto flex items-center justify-center text-3xl font-black mb-8">K</div>
          <h2 className="text-3xl font-black uppercase tracking-tighter">Enterprise Key Required</h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest leading-relaxed">
            Veo Video Generation requires a project-specific API key. Please select a key from a paid GCP project.
          </p>
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="block text-[10px] text-indigo-400 font-black uppercase underline">Billing Documentation</a>
          <button onClick={handleSelectKey} className="w-full py-5 bg-indigo-600 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl hover:bg-indigo-500 transition-all">Connect Project Key</button>
        </div>
      </div>
    );
  }

  if (!currentUser) return <Login users={users} onLogin={setCurrentUser} />;

  const renderView = () => {
    switch (activeView) {
      case AppView.DASHBOARD:
        return <Dashboard user={currentUser} projects={projects} leads={leads} allocations={allocations} />;
      case AppView.CRM:
        return <CRMModule user={currentUser} leads={leads} projects={projects} onAddLead={handleAddLead} setLeads={setLeads} onViewChange={setActiveView} />;
      case AppView.INVENTORY:
        return <InventoryModule 
          user={currentUser} 
          inventory={inventory} 
          setInventory={setInventory} 
          leads={leads} 
          catalog={catalog} 
          purchaseOrders={purchaseOrders} 
          suppliers={suppliers} 
          onViewChange={setActiveView} 
        />;
      case AppView.QUOTE:
        return <QuoteModule user={currentUser} leads={leads} inventory={inventory} onQuote={handleQuote} />;
      case AppView.OPERATIONS:
        return <OperationsModule user={currentUser} projects={projects} users={users} allocations={allocations} setAllocations={setAllocations} setProjects={setProjects} />;
      case AppView.DOORS:
        return <DoorsModule user={currentUser} projects={projects} catalog={catalog} onUpdateProject={handleUpdateProject} />;
      case AppView.MAP:
        return <MAPModule user={currentUser} projects={projects} catalog={catalog} onUpdateProject={handleUpdateProject} />;
      case AppView.FINANCE:
        return <FinanceModule 
          user={currentUser} 
          projects={projects} 
          users={users} 
          holidays={[]} 
          leaves={[]} 
          onUpdateProject={handleUpdateProject} 
          suppliers={suppliers} 
          purchaseOrders={purchaseOrders} 
          setPurchaseOrders={setPurchaseOrders} 
          inventory={inventory} 
          onVerifyPO={handleVerifyPO}
          paymentMethods={paymentMethods} 
          setPaymentMethods={setPaymentMethods} 
        />;
      case AppView.NETWORK:
        return <NetworkModule partners={partners} setPartners={setPartners} />;
      case AppView.MEDIA:
        return <MediaLibraryModule user={currentUser} />;
      case AppView.ATTENDANCE:
        return <AttendanceModule user={currentUser} attendance={attendance} onRecord={r => setAttendance(prev => [r, ...prev])} />;
      case AppView.DESIGN_STUDIO:
        return <DesignStudioModule user={currentUser} />;
      case AppView.QA:
        return <QADashboard user={currentUser} projects={projects} leads={leads} inventory={inventory} />;
      case AppView.COMMUNICATION:
        return <TeamCommunicationModule user={currentUser} messages={chatMessages} setMessages={setChatMessages} />;
      case AppView.WORKFLOW:
        return <WorkdayModule user={currentUser} tasks={tasks} setTasks={setTasks} meetings={meetings} setMeetings={setMeetings} />;
      case AppView.MASTER:
        return <MasterDataModule user={currentUser} users={users} setUsers={setUsers} catalog={catalog} setCatalog={setCatalog} theme={theme} setTheme={setTheme} suppliers={suppliers} setSuppliers={setSuppliers} />;
      default:
        return <Dashboard user={currentUser} projects={projects} leads={leads} allocations={allocations} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 overflow-hidden font-sans">
      <Sidebar user={currentUser} activeView={activeView} onViewChange={setActiveView} onLogout={() => setCurrentUser(null)} theme={theme} setTheme={setTheme} />
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl z-20">
          <h1 className="text-sm font-bold tracking-widest uppercase opacity-80">Madio <span className="text-indigo-500 ml-1 text-[10px] border border-indigo-500/30 px-1.5 py-0.5 rounded font-black tracking-tighter">PLATINUM</span></h1>
          <div className="flex items-center gap-4">
            <div className="text-[10px] font-black uppercase text-slate-500">{currentUser.role} | {currentUser.divisions[0]}</div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8">{renderView()}</div>
      </main>
    </div>
  );
};

export default App;
