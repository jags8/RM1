
import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
  users: User[];
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ users, onLogin }) => {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.phone === phone && u.pin === pin && u.isActive);
    if (user) {
      onLogin(user);
    } else {
      setError('Invalid Phone Number or PIN. Access Denied.');
    }
  };

  const quickLogin = (u: User) => {
    setPhone(u.phone);
    setPin(u.pin);
    onLogin(u);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020617] p-4 font-sans">
      <div className="max-w-md w-full space-y-8 animate-in bg-slate-900 border border-slate-800 p-10 rounded-[40px] shadow-2xl">
        <div className="text-center">
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-2xl shadow-indigo-500/20">
            <span className="text-3xl font-black text-white">M</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">Access Madio</h1>
          <p className="mt-2 text-slate-500 font-bold uppercase tracking-widest text-[9px]">Authorized Personnel Identity</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2">Registered Phone</label>
              <input 
                type="tel" 
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white text-sm outline-none focus:ring-2 ring-indigo-500/50 transition-all"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2">Security PIN</label>
              <input 
                type="password" 
                maxLength={4}
                required
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="****"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white text-center text-2xl font-black tracking-[1em] outline-none focus:ring-2 ring-indigo-500/50 transition-all"
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-[10px] font-black uppercase text-center">{error}</p>}

          <button type="submit" className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl transition-all">
            Unlock ERP Hub
          </button>
        </form>

        <div className="pt-6 border-t border-slate-800">
           <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest text-center mb-4">Quick Testing Access</p>
           <div className="grid grid-cols-1 gap-2">
              {users.slice(0, 3).map(u => (
                <button 
                  key={u.id}
                  onClick={() => quickLogin(u)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-950 hover:bg-indigo-600/10 border border-slate-800 hover:border-indigo-500/30 transition-all group"
                >
                  <div className="text-left">
                    <p className="text-[10px] font-black text-white group-hover:text-indigo-400">{u.name}</p>
                    <p className="text-[8px] font-bold text-slate-500 uppercase">{u.role}</p>
                  </div>
                  <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity">⚡</span>
                </button>
              ))}
           </div>
        </div>
        
        <div className="text-center pt-4">
          <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">Authorized Access Only • Madio Platinum</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
