"use client";

import { useEffect, useState } from "react";
import { 
  Shield, 
  TrendingUp, 
  Ban, 
  Zap, 
  Activity, 
  Layers, 
  User, 
  Send,
  AlertTriangle,
  CheckCircle2,
  Clock
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from "recharts";
import { useStore } from "@/store/useStore";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Dashboard() {
  const { 
    totalSpend, 
    totalSaved, 
    blockedAttacks, 
    departmentSpend, 
    killSwitch, 
    budgetLimit,
    costControlMode,
    logs, 
    fetchStats, 
    toggleKillSwitch,
    updateBudgetSettings
  } = useStore();

  const [prompt, setPrompt] = useState("");
  const [userId, setUserId] = useState("user_01");
  const [department, setDepartment] = useState("Engineering");
  const [isSending, setIsSending] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Poll for stats and set mounted state
  useEffect(() => {
    setMounted(true);
    fetchStats();
    const interval = setInterval(fetchStats, 3000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  const chartData = Object.entries(departmentSpend).map(([name, value]) => ({
    name,
    spend: parseFloat(value.toFixed(2))
  }));

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) return;
    
    setIsSending(true);
    try {
      await fetch('/api/v1/gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, user_id: userId, department })
      });
      setPrompt("");
      fetchStats();
    } catch (error) {
      console.error("Failed to send request:", error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="min-h-screen p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Budget Limiter Alert */}
      {totalSpend >= budgetLimit && (
        <div className="bg-destructive/15 border border-destructive/30 p-4 rounded-xl flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-4">
            <div className="bg-destructive/20 p-2 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <h3 className="font-bold text-destructive">⚠️ AI GOVERNOR: Daily Budget Exceeded</h3>
              <p className="text-sm text-destructive/80 font-medium">
                {costControlMode === 'block' 
                  ? "System Auto-Locked to Save Costs." 
                  : "Auto-Switched to Mini Engine (80% lower cost)."}
              </p>
            </div>
          </div>
          {costControlMode === 'switch' && (
            <span className="bg-success/20 text-success text-[10px] font-bold px-3 py-1 rounded-full uppercase border border-success/30">
              Mini Engine Active
            </span>
          )}
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 glass p-6 rounded-2xl">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] bg-clip-text text-transparent flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#3b82f6] animate-pulse-slow" />
            ProfitOracle X
          </h1>
          <p className="text-muted-foreground mt-1">Intelligent AI Financial Firewall & Gateway</p>
        </div>
        
        <div className="flex items-center gap-4 bg-background/50 p-2 rounded-xl border border-border">
          <span className={cn(
            "text-sm font-medium px-3 py-1 rounded-lg flex items-center gap-2",
            killSwitch ? "bg-destructive/20 text-destructive" : "bg-success/20 text-success"
          )}>
            <Activity className="w-4 h-4" />
            System: {killSwitch ? "INTERCEPTING ALL" : "PROTECTING"}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Global Kill-Switch</span>
            <button 
              onClick={() => toggleKillSwitch(!killSwitch)}
              className={cn(
                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none",
                killSwitch ? "bg-destructive" : "bg-muted"
              )}
            >
              <span className={cn(
                "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                killSwitch ? "translate-x-6" : "translate-x-1"
              )} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          title="Total API Spend" 
          value={`₹${totalSpend.toFixed(2)}`} 
          icon={<TrendingUp className="text-[#3b82f6]" />} 
          label="Estimated Monthly Cost"
        />
        <MetricCard 
          title="Total ₹ Saved (ROI)" 
          value={`₹${totalSaved.toFixed(2)}`} 
          icon={<Zap className="text-[#10b981]" />} 
          label="Via Semantic Caching"
          highlight
        />
        <MetricCard 
          title="Blocked Bot Attacks" 
          value={blockedAttacks.toString()} 
          icon={<Ban className="text-[#ef4444]" />} 
          label="Intercepted by Firewall"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Charts Section */}
        <section className="glass p-6 rounded-2xl space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#8b5cf6]" />
            Spend by Department
          </h2>
          <div className="h-[300px] w-full min-h-[300px] relative overflow-hidden">
            {mounted && (
              <ResponsiveContainer key="dashboard-chart" width="100%" height="100%" minWidth={0} minHeight={0} debounce={100}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#f9fafb' }}
                    cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                  />
                  <Bar dataKey="spend" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : index === 1 ? '#8b5cf6' : '#10b981'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Cost Control Engine */}
        <section className="glass p-6 rounded-2xl space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#f59e0b]" />
            Auto Cost Control Engine
          </h2>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Daily Budget Limit (₹)</label>
                <div className="flex items-center gap-2 bg-background/50 border border-border p-2 rounded-lg group focus-within:border-[#f59e0b] transition-colors">
                  <span className="text-muted-foreground font-mono">₹</span>
                  <input 
                    type="number"
                    step="0.10"
                    value={budgetLimit} 
                    onChange={e => updateBudgetSettings(parseFloat(e.target.value), costControlMode)}
                    className="bg-transparent border-none focus:ring-0 text-sm w-full outline-none font-mono" 
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Limit Reached Action</label>
                <div className="flex bg-background/50 border border-border p-1 rounded-lg">
                  <button 
                    onClick={() => updateBudgetSettings(budgetLimit, 'block')}
                    className={cn(
                      "flex-1 py-1.5 text-xs font-semibold rounded-md transition-all",
                      costControlMode === 'block' ? "bg-[#ef4444] text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Block Traffic
                  </button>
                  <button 
                    onClick={() => updateBudgetSettings(budgetLimit, 'switch')}
                    className={cn(
                      "flex-1 py-1.5 text-xs font-semibold rounded-md transition-all",
                      costControlMode === 'switch' ? "bg-[#f59e0b] text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Switch to Mini
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Engine Status</span>
                {totalSpend >= budgetLimit ? (
                   <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive uppercase animate-pulse">
                    Limit Active
                   </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-success/10 text-success uppercase">
                    Monitoring
                  </span>
                )}
              </div>
              <div className="w-full bg-muted/30 h-1.5 rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full transition-all duration-500",
                    totalSpend >= budgetLimit ? "bg-destructive" : totalSpend > budgetLimit * 0.8 ? "bg-warning" : "bg-[#3b82f6]"
                  )}
                  style={{ width: `${Math.min(100, (totalSpend/budgetLimit) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                <span>Consumed: ₹{totalSpend.toFixed(2)}</span>
                <span>Limit: ₹{budgetLimit.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Test Panel */}
        <section className="glass p-6 rounded-2xl space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#3b82f6]" />
            Gateway Test Panel
          </h2>
          <form onSubmit={handleSendRequest} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">User ID</label>
                <div className="flex items-center gap-2 bg-background/50 border border-border p-2 rounded-lg">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <input 
                    value={userId} 
                    onChange={e => setUserId(e.target.value)}
                    className="bg-transparent border-none focus:ring-0 text-sm w-full outline-none" 
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Department</label>
                <select 
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="bg-background/50 border border-border p-2 rounded-lg text-sm w-full outline-none appearance-none"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Support">Support</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">AI Prompt</label>
              <textarea 
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Enter AI request prompt..."
                className="bg-background/50 border border-border p-3 rounded-lg text-sm w-full h-24 focus:border-[#3b82f6] transition-colors resize-none outline-none"
              />
            </div>
            <button 
              disabled={isSending || !prompt}
              className="w-full py-3 bg-[#3b82f6] text-white font-semibold rounded-xl hover:bg-[#3b82f6]/80 transition-all flex items-center justify-center gap-2 disabled:opacity-50 glow-border"
            >
              {isSending ? <Clock className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              Dispatch Request
            </button>
          </form>
        </section>
      </div>

      {/* Live Feed */}
      <section className="glass rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#10b981]" />
            Live Intel Feed
          </h2>
          <span className="text-xs text-muted-foreground italic">Updating in real-time...</span>
        </div>
        <div className="max-h-[400px] overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-[#030712] z-10">
              <tr className="text-muted-foreground text-xs uppercase">
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">User & Dept</th>
                <th className="px-6 py-4 font-medium">Engine</th>
                <th className="px-6 py-4 font-medium">Prompt Snippet</th>
                <th className="px-6 py-4 font-medium text-right">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                    No gateway activity detected.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {log.status === 'Success' && <CheckCircle2 className="w-4 h-4 text-[#10b981]" />}
                        {log.status === 'Blocked' && <AlertTriangle className="w-4 h-4 text-[#ef4444]" />}
                        {log.status === 'Cached' && <Zap className="w-4 h-4 text-[#f59e0b]" />}
                        <span className={cn(
                          "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase",
                          log.status === 'Success' && "bg-[#10b981]/10 text-[#10b981]",
                          log.status === 'Blocked' && "bg-[#ef4444]/10 text-[#ef4444]",
                          log.status === 'Cached' && "bg-[#f59e0b]/10 text-[#f59e0b]"
                        )}>
                          {log.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium">{log.user_id}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-tighter">{log.department}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "text-[9px] font-mono px-1.5 py-0.5 rounded border uppercase",
                        log.model === 'Mini' ? "bg-warning/10 text-warning border-warning/20" : "bg-primary/10 text-primary border-primary/20"
                      )}>
                        {log.model}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm truncate max-w-[150px]">
                      {log.prompt}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className={cn(
                        "text-sm font-mono",
                        log.status === 'Cached' ? "text-[#10b981]" : "text-foreground"
                      )}>
                        {log.status === 'Cached' ? "₹0.00" : `₹${log.cost.toFixed(3)}`}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
      
      <footer className="text-center text-muted-foreground text-[10px] py-8 border-t border-border/20 mt-8">
        ProfitOracle X AI Financial Firewall &copy; 2026 
      </footer>
    </main>
  );
}

function MetricCard({ title, value, icon, label, highlight = false }: { 
  title: string; 
  value: string; 
  icon: React.ReactNode; 
  label: string;
  highlight?: boolean;
}) {
  return (
    <div className={cn(
      "glass p-6 rounded-2xl relative overflow-hidden group glass-hover",
      highlight && "border-[#10b981]/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
    )}>
      {highlight && (
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#10b981]/5 blur-3xl group-hover:bg-[#10b981]/10 transition-all rounded-full" />
      )}
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground font-medium">{title}</p>
          <h3 className="text-3xl font-bold tracking-tight text-glow">{value}</h3>
        </div>
        <div className="p-3 bg-card/50 rounded-xl border border-border group-hover:border-primary/50 transition-colors">
          {icon}
        </div>
      </div>
      <p className="mt-4 text-[10px] text-muted-foreground flex items-center gap-1">
        <Activity className="w-3 h-3 text-[#10b981]" />
        {label}
      </p>
    </div>
  );
}
