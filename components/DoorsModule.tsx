
import React, { useState, useRef } from 'react';
import { User, Project, DoorOpening, MasterCatalog } from '../types';

interface DoorsModuleProps {
  user: User;
  projects: Project[];
  catalog: MasterCatalog;
  onUpdateProject: (p: Project) => void;
}

const DoorsModule: React.FC<DoorsModuleProps> = ({ user, projects, catalog, onUpdateProject }) => {
  const [activeSurvey, setActiveSurvey] = useState<Project | null>(null);
  const [viewingFiles, setViewingFiles] = useState<{ type: 'blueprints' | 'photos', project: Project } | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [newOpening, setNewOpening] = useState<Omit<DoorOpening, 'id'>>({
    heightMm: '', widthMm: '', floor: '', room: '', side: '', glass: '', series: catalog.doorSeries[0], photo: ''
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const doorsProjects = projects.filter(p => p.division === 'Madio Doors & Windows');

  const startCamera = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      alert("Camera access denied.");
      setIsCapturing(false);
    }
  };

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const context = canvasRef.current.getContext('2d');
    if (context) {
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      const photo = canvasRef.current.toDataURL('image/jpeg', 0.8);
      setNewOpening(prev => ({ ...prev, photo }));
      
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
      setIsCapturing(false);
    }
  };

  const addOpening = () => {
    if (!activeSurvey) return;
    const opening: DoorOpening = { ...newOpening, id: Date.now().toString() };
    const updatedSurvey = activeSurvey.survey || { id: Date.now().toString(), projectId: activeSurvey.id, openings: [], profileSystem: '', glassSpec: '', notes: '' };
    
    const updatedProject = {
      ...activeSurvey,
      survey: { ...updatedSurvey, openings: [...updatedSurvey.openings, opening] }
    };
    onUpdateProject(updatedProject);
    setActiveSurvey(updatedProject);
    setNewOpening({ heightMm: '', widthMm: '', floor: '', room: '', side: '', glass: '', series: catalog.doorSeries[0], photo: '' });
  };

  const removeOpening = (id: string) => {
    if (!activeSurvey || !activeSurvey.survey) return;
    const updatedProject = {
      ...activeSurvey,
      survey: { ...activeSurvey.survey, openings: activeSurvey.survey.openings.filter(o => o.id !== id) }
    };
    onUpdateProject(updatedProject);
    setActiveSurvey(updatedProject);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Doors & Windows</h2>
          <p className="text-slate-500 font-medium text-sm tracking-tight opacity-70">MM-precision site survey and installation logging.</p>
        </div>
        <button 
          onClick={() => { if (doorsProjects[0]) setActiveSurvey(doorsProjects[0]); }}
          className="px-8 py-4 bg-indigo-600 rounded-[20px] text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_10px_30px_rgba(79,70,229,0.3)] hover:bg-indigo-500 transition-all text-white"
        >
          + Technical Survey
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {doorsProjects.map((p) => (
          <div key={p.id} className="p-10 rounded-[40px] bg-white dark:bg-[#0c1220] border border-slate-200 dark:border-slate-800/80 shadow-2xl shadow-indigo-500/5 group hover:border-indigo-500/30 transition-all relative overflow-hidden">
            <div className="flex justify-between items-start mb-10">
               <div>
                 <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-2 leading-none">{p.client}</h3>
                 <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em]">{p.status.toUpperCase()} PHASE</span>
               </div>
               <button onClick={() => setActiveSurvey(p)} className="w-14 h-14 rounded-2xl bg-indigo-500/5 flex items-center justify-center border border-indigo-500/10">
                 <span className="text-2xl grayscale group-hover:grayscale-0 transition-all">📏</span>
               </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/60 p-6 rounded-[32px] border border-slate-100 dark:border-slate-800/50 mb-10">
               <div className="flex justify-around text-center">
                  <div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{p.survey?.openings.length || 0}</p>
                    <p className="text-[8px] font-black text-slate-500 uppercase">Openings</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900 dark:text-white truncate max-w-[120px]">{p.survey?.openings[0]?.series || 'TBD'}</p>
                    <p className="text-[8px] font-black text-slate-500 uppercase">Primary Series</p>
                  </div>
               </div>
            </div>

            <div className="flex gap-4">
              <button onClick={() => setViewingFiles({ type: 'blueprints', project: p })} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all">Blueprints</button>
              <button onClick={() => setViewingFiles({ type: 'photos', project: p })} className="flex-1 py-4 bg-indigo-500/5 border border-indigo-500/20 text-indigo-500 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all">Site Photos</button>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/5 rounded-full blur-3xl transition-all"></div>
          </div>
        ))}
      </div>

      {activeSurvey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-[40px] p-10 border border-slate-200 dark:border-slate-800 shadow-2xl my-10">
            <div className="flex justify-between items-center mb-10">
               <div>
                 <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Site Survey: {activeSurvey.client}</h4>
                 <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Aluminium Doors & Windows Technical Hub</p>
               </div>
               <button onClick={() => setActiveSurvey(null)} className="p-3 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500">✕</button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4 space-y-6">
                 <div className="bg-slate-50 dark:bg-slate-950/40 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-6">
                    <h5 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Add New Opening</h5>
                    
                    <div className="space-y-4">
                      {isCapturing ? (
                        <div className="space-y-2">
                           <video ref={videoRef} autoPlay className="w-full h-40 object-cover rounded-2xl bg-black" />
                           <button onClick={takePhoto} className="w-full py-3 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase">Capture Frame</button>
                        </div>
                      ) : (
                        <div onClick={startCamera} className="w-full h-40 bg-slate-200 dark:bg-slate-800 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500/50 transition-all overflow-hidden">
                           {newOpening.photo ? (
                             <img src={newOpening.photo} className="w-full h-full object-cover" />
                           ) : (
                             <>
                               <span className="text-2xl">📸</span>
                               <span className="text-[8px] font-black text-slate-500 uppercase">Add Area Picture</span>
                             </>
                           )}
                        </div>
                      )}
                      
                      <canvas ref={canvasRef} className="hidden" />

                      <div className="grid grid-cols-2 gap-3">
                        <input type="text" placeholder="Height (MM)" value={newOpening.heightMm} onChange={e => setNewOpening({...newOpening, heightMm: e.target.value})} className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 text-xs outline-none" />
                        <input type="text" placeholder="Width (MM)" value={newOpening.widthMm} onChange={e => setNewOpening({...newOpening, widthMm: e.target.value})} className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3 text-xs outline-none" />
                      </div>
                      <select value={newOpening.series} onChange={e => setNewOpening({...newOpening, series: e.target.value})} className="w-full bg-slate-100 dark:bg-slate-800 rounded-xl p-3 text-xs outline-none">
                        {catalog.doorSeries.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <input type="text" placeholder="Floor / Room (e.g. 2F Master Bed)" value={`${newOpening.floor} ${newOpening.room}`} onChange={e => {
                        const parts = e.target.value.split(' ');
                        setNewOpening({...newOpening, floor: parts[0] || '', room: parts.slice(1).join(' ') || ''});
                      }} className="w-full bg-slate-100 dark:bg-slate-800 rounded-xl p-3 text-xs outline-none" />
                    </div>
                    
                    <button onClick={addOpening} className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">Commit Item</button>
                 </div>
              </div>

              <div className="lg:col-span-8 overflow-y-auto max-h-[600px] space-y-4">
                 {activeSurvey.survey?.openings.map(o => (
                   <div key={o.id} className="flex gap-6 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-700/50 group">
                      <div className="w-24 h-24 rounded-2xl bg-slate-200 dark:bg-slate-900 overflow-hidden shadow-inner flex-shrink-0">
                         {o.photo ? <img src={o.photo} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl grayscale">📸</div>}
                      </div>
                      <div className="flex-1 flex justify-between">
                         <div>
                            <p className="text-xs font-black text-slate-900 dark:text-white uppercase">{o.room}</p>
                            <p className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest">{o.series} • {o.floor}F</p>
                            <div className="mt-4 flex gap-6">
                               <div>
                                  <p className="text-[8px] font-black text-slate-400 uppercase">Height</p>
                                  <p className="text-sm font-mono text-slate-700 dark:text-slate-300">{o.heightMm} mm</p>
                               </div>
                               <div>
                                  <p className="text-[8px] font-black text-slate-400 uppercase">Width</p>
                                  <p className="text-sm font-mono text-slate-700 dark:text-slate-300">{o.widthMm} mm</p>
                               </div>
                            </div>
                         </div>
                         <button onClick={() => removeOpening(o.id)} className="text-red-500 text-xs opacity-0 group-hover:opacity-100 transition-opacity">Remove</button>
                      </div>
                   </div>
                 ))}
                 {(!activeSurvey.survey?.openings.length) && (
                   <div className="py-20 text-center opacity-30 text-[10px] font-black uppercase tracking-[0.3em]">No openings logged for this site.</div>
                 )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoorsModule;
