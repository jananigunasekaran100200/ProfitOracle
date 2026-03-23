import { NextRequest, NextResponse } from "next/server";
import { gatewayServer } from "@/lib/gateway-logic";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-user-id, x-department",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function GET() {
  return NextResponse.json({
    totalSpend: gatewayServer.totalSpend,
    totalSaved: gatewayServer.totalSaved,
    blockedAttacks: gatewayServer.blockedAttacks,
    departmentSpend: gatewayServer.departmentSpend,
    killSwitch: gatewayServer.killSwitch,
    budgetLimit: gatewayServer.budgetLimit,
    costControlMode: gatewayServer.costControlMode,
    logs: gatewayServer.logs
  }, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    
    if (typeof data.killSwitch === 'boolean') {
      gatewayServer.killSwitch = data.killSwitch;
    }
    
    if (typeof data.budgetLimit === 'number') {
      gatewayServer.budgetLimit = data.budgetLimit;
    }
    
    if (data.costControlMode === 'block' || data.costControlMode === 'switch') {
      gatewayServer.costControlMode = data.costControlMode;
    }

    return NextResponse.json({ 
      success: true, 
      killSwitch: gatewayServer.killSwitch,
      budgetLimit: gatewayServer.budgetLimit,
      costControlMode: gatewayServer.costControlMode
    }, { headers: corsHeaders });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" }, 
      { status: 500, headers: corsHeaders }
    );
  }
}
