
import React, { useState, useRef } from 'react';
import { User, Project, MapArea, MasterCatalog } from '../types';

interface MAPModuleProps {
  user: User;
  projects: Project[];
  catalog: MasterCatalog;
  onUpdateProject: (p: Project) => void;
}

const MAPModule: React.FC<MAPModuleProps> = ({ user, projects, catalog, onUpdateProject }) => {
  const [activeSurvey, setActiveSurvey] = useState<Project | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [newArea, setNewArea] = useState<Omit<MapArea, 'id'>>({
    name: '', heightFt: '', widthFt: '', totalSqft: '0', texture: catalog.paintOptions[0], photo: ''
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const mapProjects = projects.filter(p => p.division === 'MAP - Premium Acrylic Paints');

  const startCamera = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => videoRef.current?.play();
      }
    } catch (err) {
      alert("Camera unavailable or permission denied.");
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
      setNewArea(prev => ({ ...prev, photo }));
      const stream = videoRef.current.srcObject as MediaStream;
      stream?.getTracks().forEach(t => t.stop());
      setIsCapturing(false);
    }
  };

  const addArea = () => {
    if (!activeSurvey || !newArea.name) return;
    const sqft = (parseFloat(newArea.heightFt) || 0) * (parseFloat(newArea.widthFt) || 0);
    const area: MapArea = { ...newArea, id: Date.now().toString(), totalSqft: sqft.toFixed(2) };
    const currentSurvey = activeSurvey.mapSurvey || { id: Date.now().toString(), projectId: activeSurvey.id, areas: [] };
    const updatedProject = {
      ...activeSurvey,
      mapSurvey: { ...currentSurvey, areas: [...currentSurvey.areas, area] }
    };
    onUpdateProject(updatedProject);
    setActiveSurvey(updatedProject);
    setNewArea({ name: '', heightFt: '', widthFt: '', totalSqft: '0', texture: catalog.paintOptions[0], photo: '' });
  };

  return (
    <div className="space-y-8 animate-in fade-in pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">MAP Technical</h2>
          <p className="text-slate-500 font-bold text-[9px] uppercase tracking-widest mt-2">Area Survey & Texture Verification</p>
        </div>
        <button onClick={() => { if (mapProjects[0]) setActiveSurvey(mapProjects[0]); }} className="px-8 py-4 bg-teal-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-teal-500 transition-all">+ New Survey Hub</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {mapProjects.map((p) => (
          <div key={p.id} className="p-10 rounded-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl group hover:border-teal-500/40 transition-all overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5 text-4xl grayscale group-hover:grayscale-0 transition-all">🎨</div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 uppercase">{p.client}</h3>
            <p className="text-[10px] font-black text-teal-500 uppercase tracking-widest mb-6">{p.mapSurvey?.areas.length || 0} Areas Recorded</p>
            <button onClick={() => setActiveSurvey(p)} className="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-teal-600 hover:text-white transition-all">Audit Technical Areas</button>
          </div>
        ))}
      </div>

      {activeSurvey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-[40px] p-10 border border-slate-200 dark:border-slate-800 shadow-2xl my-10 space-y-8">
            <div className="flex justify-between items-start">
               <div>
                  <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase">{activeSurvey.client} — Surface Audit</h4>
                  <p className="text-[10px] font-black text-teal-500 uppercase tracking-widest">Multi-Area High-Precision Measurement</p>
               </div>
               <button onClick={() => setActiveSurvey(null)} className="p-2 text-slate-500 hover:text-white transition-colors">✕</button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
               <div className="lg:col-span-4 bg-slate-50 dark:bg-slate-950 p-8 rounded-[32px] border border-slate-100 dark:border-slate-800 space-y-6 shadow-inner">
                  <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Area Recording</h5>
                  <div className="space-y-4">
                     <div className="space-y-2">
                        {isCapturing ? (
                           <div className="space-y-3">
                              <video ref={videoRef} autoPlay className="w-full rounded-2xl bg-black aspect-video object-cover" />
                              <button onClick={takePhoto} className="w-full py-3.5 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl">Capture Scene</button>
                           </div>
                        ) : (
                           <div onClick={startCamera} className="w-full h-40 bg-slate-200 dark:bg-slate-800 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center cursor-pointer overflow-hidden group hover:border-teal-500 transition-all">
                              {newArea.photo ? <img src={newArea.photo} className="w-full h-full object-cover" /> : (
                                <>
                                  <span className="text-2xl mb-2">📸</span>
                                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Site Documentation</span>
                                </>
                              )}
                           </div>
                        )}
                     </div>
                     <canvas ref={canvasRef} className="hidden" />
                     <input type="text" placeholder="Area Name (e.g. Living Feature Wall)" value={newArea.name} onChange={e => setNewArea({...newArea, name: e.target.value})} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-xs dark:text-white outline-none focus:ring-2 ring-teal-500/20" />
                     <div className="grid grid-cols-2 gap-3">
                        <input type="number" placeholder="Ht (Ft)" value={newArea.heightFt} onChange={e => setNewArea({...newArea, heightFt: e.target.value})} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-xs dark:text-white outline-none" />
                        <input type="number" placeholder="Wt (Ft)" value={newArea.widthFt} onChange={e => setNewArea({...newArea, widthFt: e.target.value})} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-xs dark:text-white outline-none" />
                     </div>
                     <select value={newArea.texture} onChange={e => setNewArea({...newArea, texture: e.target.value})} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-xs dark:text-white outline-none">
                        {catalog.paintOptions.map(o => <option key={o} value={o}>{o}</option>)}
                     </select>
                     <button onClick={addArea} className="w-full py-4 bg-teal-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-teal-500 transition-all">Commit Area Data</button>
                  </div>
               </div>

               <div className="lg:col-span-8 space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                  {activeSurvey.mapSurvey?.areas.map(a => (
                    <div key={a.id} className="flex gap-6 p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-slate-800 group relative hover:border-teal-500/30 transition-all">
                       <div className="w-28 h-28 bg-slate-200 dark:bg-slate-900 rounded-2xl flex-shrink-0 overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
                          {a.photo ? <img src={a.photo} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl grayscale opacity-20">🖼️</div>}
                       </div>
                       <div className="flex-1 space-y-3">
                          <h6 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{a.name}</h6>
                          <div className="flex gap-8">
                             <div><p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Dimensions</p><p className="text-xs text-slate-600 dark:text-slate-300 font-mono">{a.heightFt}' x {a.widthFt}'</p></div>
                             <div><p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Gross Coverage</p><p className="text-xs text-teal-500 font-black">{a.totalSqft} SQFT</p></div>
                             <div><p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Selected Texture</p><p className="text-xs text-slate-600 dark:text-slate-300">{a.texture}</p></div>
                          </div>
                       </div>
                    </div>
                  ))}
                  {(!activeSurvey.mapSurvey?.areas.length) && (
                    <div className="py-24 text-center">
                       <span className="text-4xl opacity-10 mb-4 block">📏</span>
                       <p className="opacity-20 text-[10px] font-black uppercase tracking-[0.4em]">Initialize survey to record area metrics.</p>
                    </div>
                  )}
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MAPModule;
