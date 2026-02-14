
import React, { useState, useRef } from 'react';
import { User, AttendanceRecord } from '../types';

interface AttendanceModuleProps {
  user: User;
  attendance: AttendanceRecord[];
  onRecord: (record: AttendanceRecord) => void;
}

const AttendanceModule: React.FC<AttendanceModuleProps> = ({ user, attendance, onRecord }) => {
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

  const captureAndSubmit = (type: 'IN' | 'OUT') => {
    if (!videoRef.current || !canvasRef.current) return;

    const context = canvasRef.current.getContext('2d');
    if (context) {
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      const photo = canvasRef.current.toDataURL('image/jpeg', 0.8);

      navigator.geolocation.getCurrentPosition((pos) => {
        onRecord({
          id: Date.now().toString(),
          userId: user.id,
          timestamp: Date.now(),
          type,
          location: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          photo
        });
        
        // Stop camera
        const stream = videoRef.current?.srcObject as MediaStream;
        stream?.getTracks().forEach(t => t.stop());
        setIsCapturing(false);
      });
    }
  };

  const myLogs = attendance.filter(a => a.userId === user.id);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Attendance Hub</h2>
        <p className="text-slate-500 text-sm">Geofenced punch-in with vision verification.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="p-10 rounded-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden">
             {isCapturing ? (
               <div className="space-y-6">
                  <video ref={videoRef} autoPlay className="w-full rounded-3xl bg-black border border-slate-800 aspect-video object-cover" />
                  <div className="flex gap-4">
                     <button onClick={() => captureAndSubmit('IN')} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Punch In</button>
                     <button onClick={() => captureAndSubmit('OUT')} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Punch Out</button>
                  </div>
                  <canvas ref={canvasRef} className="hidden" />
               </div>
             ) : (
               <div className="text-center py-10 space-y-6">
                 <div className="w-24 h-24 bg-indigo-600/10 rounded-full mx-auto flex items-center justify-center text-4xl">📸</div>
                 <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Daily Verification</h3>
                 <button onClick={startCamera} className="px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl">Start Capture</button>
               </div>
             )}
          </div>
        </div>

        <div className="p-10 rounded-[40px] bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800">
           <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-6">Recent Records</h4>
           <div className="space-y-4">
              {myLogs.length > 0 ? myLogs.map(log => (
                <div key={log.id} className="flex items-center justify-between p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl">
                   <div className="flex items-center gap-4">
                      <img src={log.photo} className="w-12 h-12 rounded-xl object-cover" />
                      <div>
                         <p className="text-xs font-black text-slate-900 dark:text-white">{log.type === 'IN' ? 'Punch In' : 'Punch Out'}</p>
                         <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{new Date(log.timestamp).toLocaleString()}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-[8px] font-black text-indigo-500 uppercase">Geofenced</p>
                      <p className="text-[8px] text-slate-400 font-mono italic">{log.location.lat.toFixed(4)}, {log.location.lng.toFixed(4)}</p>
                   </div>
                </div>
              )) : (
                <div className="py-20 text-center opacity-30">
                  <p className="text-[10px] font-black uppercase tracking-widest">No logs today</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceModule;
