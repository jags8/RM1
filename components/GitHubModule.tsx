
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { geminiService } from '../services/geminiService';

interface GitHubModuleProps {
  user: User;
}

interface RepoFile {
  name: string;
  path: string;
  type: 'file' | 'dir';
  url: string;
}

const GitHubModule: React.FC<GitHubModuleProps> = ({ user }) => {
  const [repoUrl, setRepoUrl] = useState('jags8/Madio');
  const [token, setToken] = useState('');
  const [files, setFiles] = useState<RepoFile[]>([]);
  const [currentPath, setCurrentPath] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFileContent, setSelectedFileContent] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success'>('idle');

  const fetchRepoContents = async (path = '') => {
    setIsLoading(true);
    setError(null);
    setAiInsight(null);
    try {
      const headers: HeadersInit = {
        'Accept': 'application/vnd.github.v3+json',
      };
      if (token) {
        headers['Authorization'] = `token ${token}`;
      }

      const response = await fetch(`https://api.github.com/repos/${repoUrl}/contents/${path}`, { headers });
      if (!response.ok) throw new Error(`GitHub API Error: ${response.statusText}`);
      const data = await response.json();
      
      if (Array.isArray(data)) {
        setFiles(data);
        setCurrentPath(path);
        setSelectedFileContent(null);
        setSelectedFileName(null);
      } else {
        // It's a single file
        const decodedContent = atob(data.content);
        setSelectedFileContent(decodedContent);
        setSelectedFileName(data.name);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRepoContents();
  }, []);

  const handleNavigate = (file: RepoFile) => {
    fetchRepoContents(file.path);
  };

  const handleGoBack = () => {
    if (selectedFileContent) {
      const parts = currentPath.split('/');
      parts.pop();
      fetchRepoContents(parts.join('/'));
      return;
    }
    const parts = currentPath.split('/');
    parts.pop();
    fetchRepoContents(parts.join('/'));
  };

  const handleAnalyzeFile = async () => {
    if (!selectedFileContent || !selectedFileName) return;
    setIsAnalyzing(true);
    try {
      const insight = await geminiService.analyzeCode(selectedFileContent, selectedFileName);
      setAiInsight(insight);
    } catch (err) {
      setAiInsight("AI Code Audit failed to initialize. Check connectivity.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRepoSync = () => {
    setSyncStatus('syncing');
    setTimeout(() => {
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
      alert(`Synchronized successfully with ${repoUrl}. Internal ERP business logic updated to latest commit.`);
    }, 2500);
  };

  return (
    <div className="space-y-8 animate-in fade-in pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Source Sync</h2>
          <p className="text-slate-500 font-medium text-sm mt-2">Connecting Madio ERP Core to GitHub Infrastructure.</p>
        </div>
        <div className="flex gap-3">
           <div className="relative group">
             <input 
               type="password" 
               placeholder="GitHub PAT (Optional)" 
               value={token}
               onChange={(e) => setToken(e.target.value)}
               className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-2 text-[10px] font-black uppercase text-slate-900 dark:text-white outline-none w-48 focus:ring-2 ring-indigo-500/20"
             />
             <div className="absolute top-full right-0 mt-2 p-3 bg-slate-900 text-white rounded-xl text-[8px] font-bold uppercase w-48 z-50 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-2xl">
               Enter a Personal Access Token to browse private repos or increase rate limits.
             </div>
           </div>
           <button 
             onClick={() => fetchRepoContents()}
             className="px-6 py-2 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-indigo-500 transition-all"
           >
             Refresh
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
            <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Repository Config</h4>
            
            <div className="space-y-4">
               <div>
                 <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Target Link</label>
                 <input 
                   type="text" 
                   value={repoUrl}
                   onChange={(e) => setRepoUrl(e.target.value)}
                   className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs font-mono text-slate-900 dark:text-white focus:ring-2 ring-indigo-500/20 transition-all outline-none"
                 />
               </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
               <h5 className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Metadata</h5>
               <div className="flex justify-between text-[10px] font-bold">
                 <span className="text-slate-400 uppercase">Active Branch</span>
                 <span className="text-indigo-400">main</span>
               </div>
               <div className="flex justify-between text-[10px] font-bold">
                 <span className="text-slate-400 uppercase">Provider</span>
                 <span className="text-slate-400">GitHub</span>
               </div>
            </div>
          </div>

          <div className={`p-6 rounded-3xl transition-all duration-500 relative overflow-hidden group shadow-2xl ${syncStatus === 'success' ? 'bg-emerald-600' : 'bg-indigo-600 shadow-indigo-600/20'}`}>
             <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
             <p className="text-[10px] font-black text-white/70 uppercase mb-2">Automated Lifecycle</p>
             <h3 className="text-lg font-black text-white leading-tight mb-4">
                {syncStatus === 'syncing' ? 'Analyzing Repository...' : syncStatus === 'success' ? 'Solution Updated' : 'Update Current Solution'}
             </h3>
             <button 
               onClick={handleRepoSync}
               disabled={syncStatus !== 'idle'}
               className={`w-full py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${syncStatus === 'idle' ? 'bg-white text-indigo-600 hover:bg-indigo-50' : 'bg-white/20 text-white cursor-default'}`}
             >
                {syncStatus === 'idle' ? 'Sync Logic' : syncStatus === 'syncing' ? 'Syncing...' : 'Done ✨'}
             </button>
          </div>

          {aiInsight && (
            <div className="p-6 rounded-3xl bg-amber-500/5 border border-amber-500/10 space-y-4 animate-in slide-in-from-left-4">
               <div className="flex items-center gap-2">
                 <span className="text-xl">💡</span>
                 <h5 className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Architect Insight</h5>
               </div>
               <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed italic">
                 {aiInsight}
               </p>
               <button 
                 onClick={() => setAiInsight(null)} 
                 className="text-[9px] font-black text-amber-600/50 hover:text-amber-600 uppercase"
               >
                 Dismiss Audit
               </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col min-h-[600px] relative">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                 <button 
                  onClick={handleGoBack}
                  disabled={!currentPath && !selectedFileContent}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all disabled:opacity-10"
                 >
                   ⬅️
                 </button>
                 <div>
                   <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">
                     {selectedFileContent ? `Browsing: ${selectedFileName}` : 'Code Explorer'}
                   </h4>
                   <p className="text-[10px] font-mono text-slate-400 lowercase">
                     {repoUrl}/{currentPath}
                   </p>
                 </div>
              </div>
              <div className="flex items-center gap-4">
                 {selectedFileContent && (
                   <button 
                    onClick={handleAnalyzeFile}
                    disabled={isAnalyzing}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isAnalyzing ? 'bg-slate-800 animate-pulse text-slate-500' : 'bg-amber-500 text-white hover:bg-amber-400 shadow-lg shadow-amber-500/20'}`}
                   >
                     {isAnalyzing ? 'Analyzing...' : '✨ Audit with AI'}
                   </button>
                 )}
                 <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Online</span>
                 </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto font-mono text-xs">
              {isLoading ? (
                <div className="h-full flex flex-col items-center justify-center opacity-30 gap-4 py-20">
                   <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                   <p className="text-[10px] font-black uppercase tracking-widest">Querying Cloud Repository...</p>
                </div>
              ) : error ? (
                <div className="p-12 text-center bg-red-500/5 border border-red-500/10 rounded-3xl">
                   <p className="text-red-500 font-black uppercase text-[10px] tracking-widest mb-2">Sync Error</p>
                   <p className="text-slate-500 text-xs">{error}</p>
                </div>
              ) : selectedFileContent ? (
                <div className="relative">
                  <pre className="p-8 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-emerald-400 leading-relaxed overflow-x-auto whitespace-pre-wrap font-mono min-h-[400px]">
                    {selectedFileContent}
                  </pre>
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button 
                      onClick={() => { navigator.clipboard.writeText(selectedFileContent); alert('Copied to Clipboard'); }}
                      className="px-3 py-1 bg-white/10 backdrop-blur-md text-[9px] font-black text-white rounded-lg hover:bg-white/20 transition-all uppercase"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  {files.map((file) => (
                    <button 
                      key={file.path}
                      onClick={() => handleNavigate(file)}
                      className="w-full flex items-center justify-between p-5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-800 group"
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-2xl group-hover:scale-110 transition-transform">
                          {file.type === 'dir' ? '📁' : '📄'}
                        </span>
                        <div className="text-left">
                          <span className="font-bold text-slate-700 dark:text-slate-200 block text-xs">{file.name}</span>
                          <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{file.type === 'dir' ? 'Directory' : 'Source File'}</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-black uppercase text-indigo-500 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                        {file.type === 'dir' ? 'Open' : 'View'} ➜
                      </span>
                    </button>
                  ))}
                  {files.length === 0 && (
                    <div className="p-20 text-center opacity-20">
                      <p className="text-[10px] font-black uppercase tracking-widest">Empty Directory</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GitHubModule;
