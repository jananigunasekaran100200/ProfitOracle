// Simple in-memory storage for demo purposes
// In production, this would be Redis or a Database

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

class GatewayServer {
  private static instance: GatewayServer;
  
  public killSwitch: boolean = false;
  public budgetLimit: number = 10.00;
  public costControlMode: 'block' | 'switch' = 'block';
  private rateLimits: Map<string, number[]> = new Map(); // user_id -> timestamps
  private semanticCache: Map<string, string> = new Map(); // prompt -> response
  public logs: RequestLog[] = [];
  public totalSpend: number = 0;
  public totalSaved: number = 0;
  public blockedAttacks: number = 0;
  public departmentSpend: Record<string, number> = {
    'Marketing': 0,
    'Engineering': 0,
    'Support': 0
  };

  private constructor() {}

  public static getInstance(): GatewayServer {
    if (!GatewayServer.instance) {
      GatewayServer.instance = new GatewayServer();
    }
    return GatewayServer.instance;
  }

  public checkRateLimit(userId: string): boolean {
    const now = Date.now();
    const window = 10000; // 10 seconds
    const limit = 5;

    let userRequests = this.rateLimits.get(userId) || [];
    userRequests = userRequests.filter(ts => now - ts < window);
    
    if (userRequests.length >= limit) {
      return false;
    }

    userRequests.push(now);
    this.rateLimits.set(userId, userRequests);
    return true;
  }

  public getCachedResponse(prompt: string): string | null {
    return this.semanticCache.get(prompt.trim().toLowerCase()) || null;
  }

  public cacheResponse(prompt: string, response: string) {
    this.semanticCache.set(prompt.trim().toLowerCase(), response);
  }

  public calculateCost(prompt: string, model: 'Standard' | 'Mini' = 'Standard'): number {
    // Standard: ₹0.05 per 100 characters
    // Mini: ₹0.01 per 100 characters
    const rate = model === 'Standard' ? 0.05 : 0.01;
    return (prompt.length / 100) * rate;
  }

  public logRequest(log: RequestLog) {
    this.logs.unshift(log); // Add to beginning
    if (this.logs.length > 50) this.logs.pop(); // Keep last 50
    
    if (log.status === 'Success') {
      this.totalSpend += log.cost;
      
      // Auto-Budget Limiter Logic (Kill-switch fallback)
      if (this.totalSpend >= this.budgetLimit && this.costControlMode === 'block') {
        this.killSwitch = true;
      }

      if (this.departmentSpend[log.department] !== undefined) {
        this.departmentSpend[log.department] += log.cost;
      }
    } else if (log.status === 'Cached') {
      this.totalSaved += log.cost; // The cost we avoided
    } else if (log.status === 'Blocked') {
      this.blockedAttacks += 1;
    }
  }
}

declare global {
  var gatewayServer: GatewayServer | undefined;
}

export const gatewayServer = global.gatewayServer || GatewayServer.getInstance();

if (process.env.NODE_ENV !== "production") {
  global.gatewayServer = gatewayServer;
}
