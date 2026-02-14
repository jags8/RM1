
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { User } from '../types';

interface DesignStudioModuleProps {
  user: User;
}

const REASSURING_MESSAGES = [
  "Our high-performance Veo engine is initializing...",
  "Architectural details are being synthesized in 1080p...",
  "Synthesizing motion vectors for cinema-quality output...",
  "Applying luxury textures and realistic lighting...",
  "Fine-tuning frames for enterprise-grade visuals...",
  "Almost there! Wrapping up the final render..."
];

const DesignStudioModule: React.FC<DesignStudioModuleProps> = ({ user }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressMessage, setProgressMessage] = useState('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [resolution, setResolution] = useState<'720p' | '1080p'>('1080p');
  const [startingImage, setStartingImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStartingImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateVideo = async () => {
    if (!prompt.trim() && !startingImage) return;
    
    setIsGenerating(true);
    setGeneratedVideoUrl(null);
    let msgIndex = 0;
    setProgressMessage(REASSURING_MESSAGES[0]);

    const progressInterval = setInterval(() => {
      msgIndex = (msgIndex + 1) % REASSURING_MESSAGES.length;
      setProgressMessage(REASSURING_MESSAGES[msgIndex]);
    }, 12000);

    try {
      // Create a fresh GoogleGenAI instance right before making an API call 
      // to ensure it uses the most up-to-date selected API key.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const config: any = {
        numberOfVideos: 1,
        resolution,
        aspectRatio
      };

      const videoParams: any = {
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt || 'A high-end luxury cinematic sequence',
        config
      };

      if (startingImage) {
        const base64Data = startingImage.split(',')[1];
        videoParams.image = {
          imageBytes: base64Data,
          mimeType: 'image/jpeg'
        };
      }

      let operation = await ai.models.generateVideos(videoParams);

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error("Operation failed to return a video link.");

      const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      if (!response.ok) {
         const errText = await response.text();
         if (errText.includes("Requested entity was not found")) {
            // Logic to reset key selection would go here, handled by parent App.tsx check on next mount
            alert("API Key error. Please refresh and re-select your Enterprise key.");
         }
         throw new Error(`Failed to fetch video: ${response.statusText}`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setGeneratedVideoUrl(url);
    } catch (err: any) {
      console.error(err);
      alert(`Generation failed: ${err.message || 'Unknown error'}`);
    } finally {
      clearInterval(progressInterval);
      setIsGenerating(false);
      setProgressMessage('');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Design Studio</h2>
          <p className="text-slate-500 font-medium text-sm mt-2">AI-Powered Cinematic Visualization for Luxury Spaces.</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl border border-slate-200 dark:border-slate-800">
             <button onClick={() => setAspectRatio('16:9')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${aspectRatio === '16:9' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500'}`}>16:9</button>
             <button onClick={() => setAspectRatio('9:16')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${aspectRatio === '9:16' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500'}`}>9:16</button>
          </div>
          <select value={resolution} onChange={(e: any) => setResolution(e.target.value)} className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-2 text-[10px] font-black uppercase text-slate-900 dark:text-white outline-none">
            <option value="720p">720p</option>
            <option value="1080p">1080p</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
            <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Input Parameters</h4>
            
            <div className="space-y-4">
               <div>
                 <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Cinematic Prompt</label>
                 <textarea 
                   value={prompt}
                   onChange={(e) => setPrompt(e.target.value)}
                   placeholder="A slow cinematic pan through a modern living room featuring teak furniture and warm sunset lighting..."
                   className="w-full h-32 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs text-slate-900 dark:text-white focus:ring-2 ring-indigo-500/20 transition-all outline-none resize-none"
                 />
               </div>

               <div>
                 <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Starting Asset (Optional)</label>
                 <div 
                   onClick={() => fileInputRef.current?.click()}
                   className="w-full h-40 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-indigo-500/50 transition-all overflow-hidden relative group"
                 >
                   {startingImage ? (
                     <>
                       <img src={startingImage} className="w-full h-full object-cover" />
                       <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                         <span className="text-white font-black text-[10px] uppercase tracking-widest">Change Image</span>
                       </div>
                     </>
                   ) : (
                     <>
                       <span className="text-2xl">🖼️</span>
                       <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Upload Blueprint / Photo</span>
                     </>
                   )}
                 </div>
                 <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
               </div>
            </div>

            <button 
              onClick={handleGenerateVideo}
              disabled={isGenerating || (!prompt.trim() && !startingImage)}
              className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center gap-3"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Rendering...
                </>
              ) : (
                <>🎬 Generate Sequence</>
              )}
            </button>
          </div>

          <div className="p-6 rounded-3xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-3">
             <span className="text-xl">⚠️</span>
             <div>
               <p className="text-[10px] font-black text-amber-600 dark:text-amber-500 uppercase mb-1">Billing Notice</p>
               <p className="text-[10px] text-slate-500 leading-relaxed">
                 Video generation utilizes <b>Veo 3.1</b> models which incur higher token costs. Ensure your selected API key has active billing.
               </p>
             </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="aspect-video w-full rounded-3xl bg-slate-100 dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-900 flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
             {isGenerating ? (
               <div className="text-center space-y-4 animate-in fade-in max-w-sm px-6">
                 <div className="w-20 h-20 bg-indigo-600/10 rounded-full mx-auto flex items-center justify-center mb-6">
                    <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                 </div>
                 <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Synthesizing Vision</h3>
                 <p className="text-xs text-indigo-500 font-bold uppercase tracking-widest animate-pulse">{progressMessage}</p>
                 <p className="text-[9px] text-slate-400 mt-4 leading-relaxed uppercase font-medium">This typically takes 2-4 minutes depending on architectural complexity.</p>
               </div>
             ) : generatedVideoUrl ? (
               <div className="w-full h-full animate-in zoom-in-95 duration-700">
                 <video 
                   src={generatedVideoUrl} 
                   controls 
                   autoPlay 
                   loop 
                   className="w-full h-full object-contain"
                 />
                 <div className="absolute top-4 right-4 flex gap-2">
                    <a 
                      href={generatedVideoUrl} 
                      download="madio-design-render.mp4" 
                      className="px-4 py-2 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all border border-white/10"
                    >
                      Download MP4
                    </a>
                    <button 
                      onClick={() => setGeneratedVideoUrl(null)} 
                      className="px-4 py-2 bg-slate-900/50 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all border border-white/10"
                    >
                      Reset
                    </button>
                 </div>
               </div>
             ) : (
               <div className="text-center space-y-3 opacity-30">
                 <span className="text-6xl block mb-4">📽️</span>
                 <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-widest">Render Output</h4>
                 <p className="text-[10px] font-bold uppercase">Configure parameters and hit generate to visualize.</p>
               </div>
             )}
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Sample Scenarios</h5>
                <div className="space-y-2">
                  {[
                    "Minimalist bedroom with floating teak bed",
                    "Installation sequence of a 70mm UPVC window",
                    "Close-up of Cimento texture being applied",
                    "Luxury showroom walk-through with warm lights"
                  ].map((s, i) => (
                    <button 
                      key={i} 
                      onClick={() => setPrompt(s)}
                      className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-[10px] text-slate-500 hover:text-indigo-500 transition-colors border border-transparent hover:border-indigo-500/30"
                    >
                      {s}
                    </button>
                  ))}
                </div>
             </div>
             
             <div className="p-6 rounded-3xl bg-indigo-600/5 border border-indigo-600/10 relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>
                <h5 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-4">Asset Intelligence</h5>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed italic">
                  "Veo 3.1 integrates spatial awareness with Madio's luxury catalog, allowing for hyper-realistic renders that bridge the gap between blueprint and reality."
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px]">✨</div>
                  <span className="text-[9px] font-black uppercase text-indigo-400">Madio Design AI</span>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignStudioModule;
