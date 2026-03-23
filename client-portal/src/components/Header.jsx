import React from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';

const PERSONAS = ['Engineering', 'Marketing', 'Support'];

export default function Header({ selectedDept, setSelectedDept, budgetUsed }) {
  return (
    <header className="premium-card p-5 mb-8 flex flex-col md:flex-row justify-between items-center gap-6 animate-slide-up" style={{ width: '100%', maxWidth: '1000px', margin: '0 auto 2rem' }}>
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-indigo-50 rounded-lg border border-indigo-100">
          <ShieldCheck className="text-indigo-600 w-5 h-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 leading-tight">AI Chat Portal</h1>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">2026 Enterprise Gateway</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-6 w-full md:w-auto">
        <div className="relative group w-full md:w-56">
           <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Selected Persona</label>
           <div className="relative">
            <select 
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full appearance-none premium-input pr-10 cursor-pointer font-medium text-sm"
            >
                {PERSONAS.map(p => (
                <option key={p} value={p}>{p}</option>
                ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
           </div>
        </div>

        <div className="w-full md:w-56">
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-[10px] uppercase font-bold text-slate-400">System Capacity</label>
            <span className="text-[10px] font-bold text-indigo-600">Stable</span>
          </div>
          <div className="budget-bar-container">
            <div 
              className="budget-bar-fill" 
              style={{ width: `${budgetUsed || 65}%` }}
            ></div>
          </div>
        </div>
      </div>
    </header>
  );
}
