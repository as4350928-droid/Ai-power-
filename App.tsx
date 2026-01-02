
import React, { useState, useRef, useEffect } from 'react';
import { ImageState, MissionLog } from './types';
import { editImageWithGemini } from './services/geminiService';
import { 
    Cpu, 
    Upload, 
    Zap, 
    MessageSquare, 
    Shield, 
    Crosshair, 
    Download, 
    Trash2,
    RefreshCw,
    Terminal
} from 'lucide-react';

const App: React.FC = () => {
    const [imageState, setImageState] = useState<ImageState>({
        originalUrl: null,
        editedUrl: null,
        history: []
    });
    const [prompt, setPrompt] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [logs, setLogs] = useState<MissionLog[]>([
        { id: '1', type: 'system', message: 'WELCOME TO RD OFFICE ROYALE. SYSTEM INITIALIZED.', timestamp: new Date() }
    ]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const addLog = (message: string, type: 'system' | 'user' | 'error' = 'system') => {
        setLogs(prev => [{
            id: Date.now().toString(),
            message,
            type,
            timestamp: new Date()
        }, ...prev]);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                const base64 = reader.result as string;
                setImageState(prev => ({ ...prev, originalUrl: base64, editedUrl: null }));
                addLog(`NEW TARGET ACQUIRED: ${file.name}`, 'system');
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEdit = async () => {
        if (!imageState.originalUrl || !prompt.trim()) return;

        setIsProcessing(true);
        addLog(`EXECUTING MISSION: ${prompt}`, 'user');

        try {
            const base64Clean = imageState.originalUrl.split(',')[1];
            const editedResult = await editImageWithGemini(base64Clean, prompt);
            
            setImageState(prev => ({
                ...prev,
                editedUrl: editedResult,
                history: [prompt, ...prev.history]
            }));
            addLog('MISSION COMPLETE. TARGET MODIFIED SUCCESSFULLY.', 'system');
        } catch (error) {
            addLog(`MISSION FAILURE: ${(error as Error).message}`, 'error');
        } finally {
            setIsProcessing(false);
            setPrompt('');
        }
    };

    const downloadImage = () => {
        if (!imageState.editedUrl) return;
        const link = document.createElement('a');
        link.href = imageState.editedUrl;
        link.download = `RD_OFFICE_MODIFIED_${Date.now()}.png`;
        link.click();
    };

    return (
        <div className="min-h-screen bg-black text-white relative overflow-hidden flex flex-col">
            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
                <div className="absolute top-0 left-0 w-full h-full scan-line"></div>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-500/10 via-transparent to-transparent"></div>
            </div>

            {/* Header / HUD */}
            <header className="relative z-10 border-b border-orange-500/30 bg-black/80 backdrop-blur-md p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-600 rounded-sm flex items-center justify-center transform rotate-45 shadow-[0_0_15px_rgba(234,88,12,0.6)]">
                        <Crosshair className="text-white transform -rotate-45" size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-game font-black tracking-widest text-orange-500 uppercase">
                            RD Office <span className="text-white">Royale</span>
                        </h1>
                        <div className="flex gap-2 items-center text-[10px] uppercase tracking-tighter text-slate-400">
                            <span className="flex items-center gap-1"><Shield size={10} /> Secure Connection</span>
                            <span className="flex items-center gap-1 text-orange-400"><Zap size={10} /> Gemini 2.5 Active</span>
                        </div>
                    </div>
                </div>

                <nav className="hidden md:flex gap-8 font-game text-sm font-bold uppercase tracking-wider">
                    <button className="text-orange-500 border-b-2 border-orange-500 pb-1">Bunker</button>
                    <button className="text-slate-500 hover:text-orange-400 transition-colors">Armory</button>
                    <button className="text-slate-500 hover:text-orange-400 transition-colors">Squads</button>
                    <button className="text-slate-500 hover:text-orange-400 transition-colors">Store</button>
                </nav>

                <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                        <p className="text-xs text-slate-500 font-bold">SOLDIER_0925</p>
                        <p className="text-orange-500 font-game text-sm">LVL 99</p>
                    </div>
                    <div className="w-10 h-10 rounded-full border border-orange-500 overflow-hidden">
                        <img src="https://picsum.photos/seed/soldier/100/100" alt="avatar" />
                    </div>
                </div>
            </header>

            {/* Main Workspace */}
            <main className="flex-1 flex flex-col md:flex-row relative z-10 p-4 gap-4 overflow-hidden">
                
                {/* Left Sidebar: Stats & Inventory */}
                <aside className="w-full md:w-64 flex flex-col gap-4">
                    <div className="glitch-border bg-slate-900/80 p-4 rounded-sm">
                        <h3 className="font-game text-orange-500 text-xs mb-3 flex items-center gap-2 uppercase">
                            <Cpu size={14} /> System Stats
                        </h3>
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs">
                                <span>SYNC RATE</span>
                                <span className="text-orange-400">98.4%</span>
                            </div>
                            <div className="w-full bg-slate-800 h-1">
                                <div className="bg-orange-600 h-full w-[98%] shadow-[0_0_5px_rgba(234,88,12,0.8)]"></div>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span>THREAT LVL</span>
                                <span className="text-red-500">LOW</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 bg-slate-900/50 border border-slate-700/50 p-4 overflow-y-auto rounded-sm scrollbar-thin">
                        <h3 className="font-game text-slate-400 text-[10px] mb-3 uppercase tracking-widest">
                            Mission History
                        </h3>
                        {imageState.history.length === 0 ? (
                            <p className="text-xs text-slate-600 italic">No missions logged.</p>
                        ) : (
                            <div className="space-y-2">
                                {imageState.history.map((h, i) => (
                                    <div key={i} className="text-xs p-2 border-l-2 border-orange-500 bg-orange-500/5 hover:bg-orange-500/10 cursor-pointer transition-colors">
                                        <p className="text-orange-300 font-bold truncate">{h}</p>
                                        <p className="text-[10px] text-slate-500 uppercase">Success</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </aside>

                {/* Center: Image Viewport */}
                <section className="flex-1 flex flex-col gap-4">
                    <div className="flex-1 glitch-border bg-slate-900/40 relative flex items-center justify-center overflow-hidden rounded-sm group">
                        {isProcessing && (
                            <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6">
                                <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                                <h2 className="font-game text-xl text-orange-500 animate-pulse">RECONFIGURING REALITY</h2>
                                <p className="text-sm text-slate-400 uppercase mt-2 tracking-widest">Consulting RD Office Command...</p>
                            </div>
                        )}

                        {!imageState.originalUrl ? (
                            <div className="text-center p-12">
                                <div className="w-24 h-24 border-2 border-dashed border-slate-700 rounded-lg flex items-center justify-center mx-auto mb-6 group-hover:border-orange-500 transition-colors">
                                    <Upload size={48} className="text-slate-700 group-hover:text-orange-500" />
                                </div>
                                <h2 className="text-2xl font-game uppercase mb-2">Deploy Asset</h2>
                                <p className="text-slate-400 text-sm mb-6 uppercase tracking-widest">Upload your base target image for RD Office modification</p>
                                <button 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-8 py-3 bg-orange-600 hover:bg-orange-500 transition-all font-game text-sm uppercase tracking-widest rounded-sm shadow-lg shadow-orange-600/20 active:scale-95"
                                >
                                    Select Target
                                </button>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    onChange={handleFileUpload} 
                                    accept="image/*" 
                                    className="hidden" 
                                />
                            </div>
                        ) : (
                            <div className="relative w-full h-full flex items-center justify-center p-4">
                                <img 
                                    src={imageState.editedUrl || imageState.originalUrl} 
                                    alt="Target Viewport" 
                                    className="max-w-full max-h-full object-contain shadow-2xl"
                                />
                                <div className="absolute top-4 right-4 flex gap-2">
                                    <button 
                                        onClick={() => setImageState(prev => ({ ...prev, originalUrl: null, editedUrl: null }))}
                                        className="p-2 bg-black/50 hover:bg-red-900/80 rounded-sm transition-colors text-white"
                                        title="Delete Target"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                    {imageState.editedUrl && (
                                        <button 
                                            onClick={downloadImage}
                                            className="p-2 bg-black/50 hover:bg-green-900/80 rounded-sm transition-colors text-white"
                                            title="Extract Asset"
                                        >
                                            <Download size={18} />
                                        </button>
                                    )}
                                </div>
                                <div className="absolute bottom-4 left-4 flex gap-2">
                                    <span className="bg-orange-600 px-2 py-1 text-[10px] font-game uppercase">Viewport: {imageState.editedUrl ? 'MODIFIED' : 'ORIGINAL'}</span>
                                    <span className="bg-black/50 px-2 py-1 text-[10px] font-game uppercase">ID: 0xFD91A</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Mission Command Bar */}
                    <div className="bg-slate-900 p-4 border border-slate-700 flex flex-col md:flex-row gap-4 rounded-sm items-center shadow-inner">
                        <div className="flex-1 w-full relative">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500">
                                <Terminal size={18} />
                            </div>
                            <input 
                                type="text"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleEdit()}
                                placeholder="ENTER MISSION PARAMETERS (e.g. 'Add a tactical helmet', 'Set it in a neon office')..."
                                className="w-full bg-black/50 border border-slate-700 p-3 pl-12 rounded-sm text-sm focus:outline-none focus:border-orange-500 transition-all placeholder:text-slate-600"
                                disabled={!imageState.originalUrl || isProcessing}
                            />
                        </div>
                        <button 
                            onClick={handleEdit}
                            disabled={!imageState.originalUrl || !prompt.trim() || isProcessing}
                            className={`px-8 py-3 font-game text-sm uppercase tracking-widest rounded-sm transition-all flex items-center gap-2 ${
                                !imageState.originalUrl || !prompt.trim() || isProcessing
                                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                : 'bg-orange-600 hover:bg-orange-500 active:scale-95 shadow-lg shadow-orange-600/30'
                            }`}
                        >
                            <Zap size={16} /> Execute
                        </button>
                    </div>
                </section>

                {/* Right Sidebar: Logs */}
                <aside className="w-full md:w-80 flex flex-col gap-4">
                    <div className="flex-1 bg-black/80 border border-slate-700 rounded-sm flex flex-col overflow-hidden">
                        <div className="bg-slate-900 p-3 border-b border-slate-700 flex items-center justify-between">
                            <h3 className="font-game text-xs text-orange-500 uppercase flex items-center gap-2">
                                <MessageSquare size={14} /> Mission Logs
                            </h3>
                            <div className="flex gap-1">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                <div className="w-2 h-2 rounded-full bg-green-500/30"></div>
                            </div>
                        </div>
                        <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin font-mono text-[11px]">
                            {logs.map((log) => (
                                <div key={log.id} className="animate-in slide-in-from-right-2 duration-300">
                                    <span className="text-slate-500">[{log.timestamp.toLocaleTimeString()}]</span>{' '}
                                    <span className={
                                        log.type === 'error' ? 'text-red-500 font-bold' : 
                                        log.type === 'user' ? 'text-blue-400' : 'text-green-400'
                                    }>
                                        {log.type === 'system' ? '>>> ' : log.type === 'error' ? 'ERR! ' : 'CMD: '}
                                        {log.message}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="h-40 glitch-border bg-slate-900/50 p-4 rounded-sm">
                        <h3 className="font-game text-slate-400 text-[10px] mb-3 uppercase tracking-widest">
                            RD Office Global Ranking
                        </h3>
                        <div className="space-y-1">
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-orange-500 font-bold">1. MASTER_GEN</span>
                                <span>999,999 XP</span>
                            </div>
                            <div className="flex justify-between items-center text-xs opacity-60">
                                <span>2. CHIEF_AI</span>
                                <span>845,200 XP</span>
                            </div>
                            <div className="flex justify-between items-center text-xs opacity-60">
                                <span>3. NANO_BANANA</span>
                                <span>712,040 XP</span>
                            </div>
                            <div className="mt-4 pt-2 border-t border-slate-700">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-orange-400">YOUR RANK: #420</span>
                                    <span className="flex items-center gap-1"><RefreshCw size={10} /> Syncing</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>
            </main>

            {/* Footer Status Bar */}
            <footer className="relative z-10 bg-orange-600/90 text-white px-4 py-1 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                <div className="flex gap-4">
                    <span>Region: RD_OFFICE_SOUTH</span>
                    <span>Version: 2.5.0-FLASH</span>
                </div>
                <div className="flex gap-4">
                    <span>CPU_TEMP: 42°C</span>
                    <span>FPS: 60.0</span>
                    <span className="flex items-center gap-1"><Shield size={10} /> ENCRYPTED</span>
                </div>
            </footer>

            {/* Visual Glitch Elements */}
            <div className="fixed bottom-10 right-10 w-32 h-32 border-r border-b border-orange-500/20 pointer-events-none"></div>
            <div className="fixed top-20 left-10 w-16 h-16 border-l border-t border-orange-500/20 pointer-events-none"></div>
        </div>
    );
};

export default App;
