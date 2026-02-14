
import React, { useState } from 'react';
import { User, Task, Meeting } from '../types';

interface WorkdayModuleProps {
  user: User;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  meetings: Meeting[];
  setMeetings: React.Dispatch<React.SetStateAction<Meeting[]>>;
}

const WorkdayModule: React.FC<WorkdayModuleProps> = ({ user, tasks, setTasks, meetings, setMeetings }) => {
  const [activeTab, setActiveTab] = useState<'tasks' | 'calendar'>('tasks');
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: t.status === 'Completed' ? 'Pending' : 'Completed' } : t));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const task: Task = {
      id: `t-${Date.now()}`,
      title: newTaskTitle,
      dueDate: Date.now(),
      priority: 'Medium',
      status: 'Pending',
      category: 'General'
    };
    setTasks(prev => [task, ...prev]);
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-10 animate-in fade-in pb-20 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Workday Radar</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">High-Precision Activity & Engagement Tracker</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-[22px] border border-slate-200 dark:border-slate-800">
          <button onClick={() => setActiveTab('tasks')} className={`px-6 py-2.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'tasks' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500'}`}>Task Ledger</button>
          <button onClick={() => setActiveTab('calendar')} className={`px-6 py-2.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'calendar' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500'}`}>Meeting Grid</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Day Summary Card */}
        <div className="lg:col-span-4 space-y-6">
           <div className="p-10 rounded-[45px] bg-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden group">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl group-hover:bg-indigo-600/20 transition-all"></div>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-4">Day Pulse</p>
              <div className="space-y-6">
                 <div>
                    <h3 className="text-5xl font-black text-white tracking-tighter">{tasks.filter(t => t.status === 'Pending').length}</h3>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Open Objectives</p>
                 </div>
                 <div className="pt-6 border-t border-slate-800">
                    <h4 className="text-xl font-black text-white">{meetings.length}</h4>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Scheduled Engagements</p>
                 </div>
              </div>
           </div>

           <div className="p-8 rounded-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Next Engagement</h5>
              {meetings[0] ? (
                <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-slate-800/50">
                   <p className="text-sm font-black text-slate-900 dark:text-white uppercase mb-1">{meetings[0].title}</p>
                   <p className="text-[10px] font-mono text-indigo-500">{meetings[0].time} • {meetings[0].duration}</p>
                   <button className="w-full mt-4 py-3 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg">Enter Virtual Hub</button>
                </div>
              ) : (
                <p className="text-[10px] font-bold text-slate-500 italic uppercase">Clear horizon ahead.</p>
              )}
           </div>
        </div>

        {/* Dynamic Detail Area */}
        <div className="lg:col-span-8 space-y-6">
           {activeTab === 'tasks' ? (
             <div className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl min-h-[500px]">
                <form onSubmit={addTask} className="flex gap-3 mb-10">
                   <input 
                    type="text" 
                    value={newTaskTitle}
                    onChange={e => setNewTaskTitle(e.target.value)}
                    placeholder="Capture new objective..." 
                    className="flex-1 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-6 py-4 text-sm dark:text-white outline-none focus:ring-2 ring-indigo-500/20" 
                   />
                   <button type="submit" className="px-8 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg hover:bg-indigo-500 transition-all">Append</button>
                </form>

                <div className="space-y-4">
                   {tasks.map(task => (
                     <div 
                      key={task.id} 
                      onClick={() => toggleTask(task.id)}
                      className={`flex items-center justify-between p-6 rounded-3xl border transition-all cursor-pointer group ${
                        task.status === 'Completed' 
                          ? 'bg-slate-50 dark:bg-slate-950 border-transparent opacity-50' 
                          : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-indigo-500/50'
                      }`}
                     >
                        <div className="flex items-center gap-6">
                           <div className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all ${
                             task.status === 'Completed' 
                               ? 'bg-emerald-500 border-emerald-500 text-white' 
                               : 'border-slate-200 dark:border-slate-700 group-hover:border-indigo-500'
                           }`}>
                             {task.status === 'Completed' ? '✓' : ''}
                           </div>
                           <div>
                              <p className={`text-sm font-black uppercase tracking-tight ${task.status === 'Completed' ? 'line-through' : 'text-slate-900 dark:text-white'}`}>{task.title}</p>
                              <div className="flex gap-4 mt-1">
                                 <span className="text-[8px] font-black uppercase text-indigo-500 tracking-widest">{task.category}</span>
                                 <span className={`text-[8px] font-black uppercase tracking-widest ${
                                   task.priority === 'High' ? 'text-red-500' : task.priority === 'Medium' ? 'text-amber-500' : 'text-slate-400'
                                 }`}>{task.priority} Priority</span>
                              </div>
                           </div>
                        </div>
                        <span className="text-xs text-slate-400 font-mono opacity-0 group-hover:opacity-100 transition-opacity">📅 {new Date(task.dueDate).toLocaleDateString()}</span>
                     </div>
                   ))}
                </div>
             </div>
           ) : (
             <div className="p-10 rounded-[45px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl min-h-[500px]">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10">Engagement Timeline</h4>
                <div className="space-y-8 relative">
                   <div className="absolute left-8 top-0 bottom-0 w-px bg-slate-100 dark:bg-slate-800"></div>
                   {meetings.map((meeting, idx) => (
                     <div key={meeting.id} className="relative pl-20 animate-in slide-in-from-left-4" style={{ animationDelay: `${idx * 100}ms` }}>
                        <div className="absolute left-[30px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-4 border-indigo-600 z-10"></div>
                        <div className="p-8 rounded-[35px] bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 hover:border-indigo-500/30 transition-all group">
                           <div className="flex justify-between items-start mb-6">
                              <div>
                                 <h5 className="text-xl font-black text-slate-900 dark:text-white uppercase leading-none mb-2">{meeting.title}</h5>
                                 <div className="flex items-center gap-4">
                                    <span className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border ${
                                      meeting.type === 'Online' ? 'border-indigo-500/20 text-indigo-500' : 'border-emerald-500/20 text-emerald-500'
                                    }`}>{meeting.type}</span>
                                    <span className="text-[10px] font-mono text-slate-500">{meeting.time} — {meeting.duration}</span>
                                 </div>
                              </div>
                              <button className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm hover:bg-indigo-600 hover:text-white transition-all opacity-0 group-hover:opacity-100">🔗</button>
                           </div>
                           
                           <div className="flex -space-x-3 items-center">
                              {meeting.attendees.map((at, i) => (
                                <div key={i} className="w-8 h-8 rounded-full bg-indigo-600 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-black text-white shadow-lg">{at[0]}</div>
                              ))}
                              {meeting.location && (
                                <span className="ml-6 text-[9px] font-black text-slate-400 uppercase tracking-widest">📍 {meeting.location}</span>
                              )}
                           </div>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default WorkdayModule;
