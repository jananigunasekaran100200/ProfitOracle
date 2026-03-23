import { create } from "zustand";

export interface RequestLog {
  id: string;
  timestamp: string;
  user_id: string;
  prompt: string;
  department: string;
  cost: number;
  model: 'Standard' | 'Mini';
  status: 'Success' | 'Blocked' | 'Cached';
  piiCount?: number;
}

interface DashboardState {
  totalSpend: number;
  totalSaved: number;
  blockedAttacks: number;
  departmentSpend: Record<string, number>;
  killSwitch: boolean;
  budgetLimit: number;
  costControlMode: 'block' | 'switch';
  logs: RequestLog[];
  isLoading: boolean;
  
  // Actions
  fetchStats: () => Promise<void>;
  toggleKillSwitch: (value: boolean) => Promise<void>;
  updateBudgetSettings: (limit: number, mode: 'block' | 'switch') => Promise<void>;
  addLocalLog: (log: RequestLog) => void;
}

export const useStore = create<DashboardState>((set, get) => ({
  totalSpend: 0,
  totalSaved: 0,
  blockedAttacks: 0,
  departmentSpend: {
    'Marketing': 0,
    'Engineering': 0,
    'Support': 0
  },
  killSwitch: false,
  budgetLimit: 10.00,
  costControlMode: 'block',
  logs: [],
  isLoading: false,

  fetchStats: async () => {
    try {
      const res = await fetch('/api/v1/stats');
      const data = await res.json();
      set({
        totalSpend: data.totalSpend,
        totalSaved: data.totalSaved,
        blockedAttacks: data.blockedAttacks,
        departmentSpend: data.departmentSpend,
        killSwitch: data.killSwitch,
        budgetLimit: data.budgetLimit,
        costControlMode: data.costControlMode,
        logs: data.logs
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  },

  toggleKillSwitch: async (value: boolean) => {
    try {
      set({ killSwitch: value });
      await fetch('/api/v1/stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ killSwitch: value })
      });
    } catch (error) {
      console.error("Failed to toggle kill switch:", error);
    }
  },

  updateBudgetSettings: async (limit: number, mode: 'block' | 'switch') => {
    try {
      set({ budgetLimit: limit, costControlMode: mode });
      await fetch('/api/v1/stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budgetLimit: limit, costControlMode: mode })
      });
    } catch (error) {
      console.error("Failed to update budget settings:", error);
    }
  },

  addLocalLog: (log: RequestLog) => {
    set((state) => ({
      logs: [log, ...state.logs].slice(0, 50),
      // We don't update metrics here, we rely on fetchStats for accuracy
      // But we can update them locally for immediate feedback if needed
    }));
  }
}));
