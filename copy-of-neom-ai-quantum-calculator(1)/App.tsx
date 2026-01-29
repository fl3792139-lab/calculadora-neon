
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calculator as CalcIcon, 
  Cpu, 
  History as HistoryIcon, 
  Sparkles, 
  Trash2, 
  ChevronRight, 
  Menu,
  X,
  Zap
} from 'lucide-react';
import { CalcMode, CalculationHistory } from './types';
import { solveWithAi } from './geminiService';

// Helper components defined outside to avoid re-renders
const NeonButton: React.FC<{
  label: string | React.ReactNode;
  onClick: () => void;
  variant?: 'cyan' | 'pink' | 'gray' | 'dark';
  className?: string;
}> = ({ label, onClick, variant = 'gray', className = '' }) => {
  const themes = {
    cyan: 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/20 neon-border-cyan',
    pink: 'bg-pink-500/10 border-pink-500/50 text-pink-400 hover:bg-pink-500/20 neon-border-pink',
    gray: 'bg-slate-700/20 border-slate-600/50 text-slate-300 hover:bg-slate-700/40',
    dark: 'bg-slate-900/40 border-slate-800 text-slate-400 hover:bg-slate-900/60'
  };

  return (
    <button
      onClick={onClick}
      className={`
        h-14 md:h-16 rounded-xl border transition-all duration-200 
        font-semibold flex items-center justify-center text-lg active:scale-95
        ${themes[variant]} ${className}
      `}
    >
      {label}
    </button>
  );
};

const App: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [mode, setMode] = useState<CalcMode>(CalcMode.STANDARD);
  const [history, setHistory] = useState<CalculationHistory[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Standard Calc Logic
  const handleNumber = (num: string) => {
    setDisplay(prev => (prev === '0' || prev === 'Erro') ? num : prev + num);
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const calculate = () => {
    try {
      const fullExpr = equation + display;
      // Note: In a real production app, use a safer math library. 
      // eval is used here for simplicity within the scope of a demo calculator UI.
      const result = eval(fullExpr.replace('×', '*').replace('÷', '/'));
      const resultStr = String(result);
      
      const newEntry: CalculationHistory = {
        id: Math.random().toString(36).substr(2, 9),
        expression: fullExpr,
        result: resultStr,
        timestamp: new Date()
      };
      
      setHistory(prev => [newEntry, ...prev]);
      setDisplay(resultStr);
      setEquation('');
    } catch (e) {
      setDisplay('Erro');
    }
  };

  const clear = () => {
    setDisplay('0');
    setEquation('');
  };

  const handleAiSolve = async () => {
    if (!aiInput.trim()) return;
    setIsAiLoading(true);
    const { result, explanation } = await solveWithAi(aiInput);
    
    const newEntry: CalculationHistory = {
      id: Math.random().toString(36).substr(2, 9),
      expression: aiInput,
      result: result,
      timestamp: new Date(),
      isAi: true
    };
    
    setHistory(prev => [newEntry, ...prev]);
    setDisplay(result);
    setAiInput('');
    setIsAiLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-950 text-slate-100 overflow-hidden">
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-cyan-500 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-pink-500 rounded-full blur-[120px] animate-pulse-cyan"></div>
      </div>

      <div className="relative w-full max-w-4xl grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Calculator Body */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-500/20 rounded-lg">
                <CalcIcon className="text-cyan-400 w-6 h-6" />
              </div>
              <h1 className="font-orbitron text-xl font-bold tracking-widest text-cyan-400 neon-text-cyan">
                NEOM QUANTUM
              </h1>
            </div>
            
            <div className="flex bg-slate-800/50 p-1 rounded-xl">
              <button 
                onClick={() => setMode(CalcMode.STANDARD)}
                className={`px-4 py-1.5 rounded-lg text-sm transition-all ${mode === CalcMode.STANDARD ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400'}`}
              >
                STD
              </button>
              <button 
                onClick={() => setMode(CalcMode.AI)}
                className={`px-4 py-1.5 rounded-lg text-sm flex items-center gap-2 transition-all ${mode === CalcMode.AI ? 'bg-pink-500 text-slate-950 font-bold' : 'text-slate-400'}`}
              >
                <Sparkles className="w-3.5 h-3.5" /> AI
              </button>
            </div>
          </div>

          {/* Display Area */}
          <div className="mb-8 p-6 bg-slate-900/60 rounded-2xl border border-slate-800/50 flex flex-col items-end justify-end min-h-[160px] relative">
            <div className="text-slate-500 text-lg font-mono mb-2 h-8">
              {equation}
            </div>
            <div className="text-5xl md:text-6xl font-orbitron font-bold text-white tracking-tighter truncate w-full text-right">
              {display}
            </div>
            {isAiLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 rounded-2xl">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin"></div>
                    <Cpu className="absolute inset-0 m-auto w-5 h-5 text-cyan-400 animate-pulse" />
                  </div>
                  <span className="text-cyan-400 font-orbitron text-sm animate-pulse">PROCESSING QUANTUM DATA...</span>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          {mode === CalcMode.STANDARD ? (
            <div className="grid grid-cols-4 gap-3">
              <NeonButton label="C" variant="pink" onClick={clear} />
              <NeonButton label="÷" variant="cyan" onClick={() => handleOperator('/')} />
              <NeonButton label="×" variant="cyan" onClick={() => handleOperator('*')} />
              <NeonButton label="⌫" variant="gray" onClick={() => setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0')} />
              
              <NeonButton label="7" onClick={() => handleNumber('7')} />
              <NeonButton label="8" onClick={() => handleNumber('8')} />
              <NeonButton label="9" onClick={() => handleNumber('9')} />
              <NeonButton label="-" variant="cyan" onClick={() => handleOperator('-')} />
              
              <NeonButton label="4" onClick={() => handleNumber('4')} />
              <NeonButton label="5" onClick={() => handleNumber('5')} />
              <NeonButton label="6" onClick={() => handleNumber('6')} />
              <NeonButton label="+" variant="cyan" onClick={() => handleOperator('+')} />
              
              <NeonButton label="1" onClick={() => handleNumber('1')} />
              <NeonButton label="2" onClick={() => handleNumber('2')} />
              <NeonButton label="3" onClick={() => handleNumber('3')} />
              <NeonButton label="=" variant="cyan" className="row-span-2 h-full" onClick={calculate} />
              
              <NeonButton label="0" onClick={() => handleNumber('0')} className="col-span-2" />
              <NeonButton label="." onClick={() => handleNumber('.')} />
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="relative">
                <textarea 
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Pergunte algo como: 'Qual é 15% de 2500?' ou 'Converta 100km para milhas'"
                  className="w-full h-40 bg-slate-900/40 border border-slate-700/50 rounded-2xl p-4 text-lg text-slate-100 placeholder-slate-600 focus:border-pink-500/50 outline-none transition-all resize-none"
                />
                <div className="absolute bottom-3 right-3 flex items-center gap-2 text-xs text-pink-500 font-bold uppercase tracking-widest opacity-50">
                  <Zap className="w-3 h-3" /> Powered by Gemini
                </div>
              </div>
              <button 
                onClick={handleAiSolve}
                disabled={isAiLoading || !aiInput.trim()}
                className="w-full py-5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl font-orbitron font-bold text-xl tracking-widest shadow-lg shadow-pink-900/20 transition-all flex items-center justify-center gap-3"
              >
                <Sparkles className="w-6 h-6" /> ANALYZE QUERY
              </button>
              <div className="grid grid-cols-2 gap-3 mt-2">
                 <button 
                    onClick={() => { setAiInput("Qual a raiz quadrada de 144?"); }}
                    className="text-left p-3 rounded-xl bg-slate-800/30 border border-slate-700/30 text-xs text-slate-400 hover:bg-slate-800/50 transition-all"
                 >
                    "Raiz quadrada de 144?"
                 </button>
                 <button 
                    onClick={() => { setAiInput("Quanto é 1250 euros em reais hoje?"); }}
                    className="text-left p-3 rounded-xl bg-slate-800/30 border border-slate-700/30 text-xs text-slate-400 hover:bg-slate-800/50 transition-all"
                 >
                    "1250 euros em reais?"
                 </button>
              </div>
            </div>
          )}
        </div>

        {/* Side Panel: History */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col h-[500px] lg:h-full">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <HistoryIcon className="text-slate-400 w-5 h-5" />
              <h2 className="font-orbitron text-sm font-bold tracking-widest text-slate-400">HISTORY</h2>
            </div>
            <button 
              onClick={() => setHistory([])}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 italic text-sm">
                <div className="w-12 h-12 rounded-full border border-slate-800 flex items-center justify-center mb-3">
                   <ChevronRight className="w-5 h-5" />
                </div>
                No operations yet
              </div>
            ) : (
              history.map((item) => (
                <div 
                  key={item.id} 
                  className="group relative p-4 bg-slate-900/40 rounded-xl border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
                  onClick={() => setDisplay(item.result)}
                >
                  <div className="text-xs text-slate-500 mb-1 flex items-center justify-between">
                    <span className="truncate max-w-[150px]">{item.expression}</span>
                    {item.isAi && <Sparkles className="w-3 h-3 text-pink-500" />}
                  </div>
                  <div className="text-xl font-mono text-slate-200 font-bold truncate">
                    {item.result}
                  </div>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight className="w-5 h-5 text-cyan-500" />
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div className="mt-4 p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/10">
             <div className="flex items-center gap-2 text-[10px] text-cyan-500 font-bold uppercase tracking-[2px]">
                <Cpu className="w-3 h-3" /> Core Status
             </div>
             <div className="mt-2 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs text-slate-400">Neom System Online</span>
             </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.1);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(148, 163, 184, 0.4);
        }
      `}</style>
    </div>
  );
};

export default App;
