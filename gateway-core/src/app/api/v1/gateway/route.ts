import { NextRequest, NextResponse } from "next/server";
import { gatewayServer, RequestLog } from "@/lib/gateway-logic";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-user-id, x-department",
};

const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
const PHONE_REGEX = /\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g;

function redactPII(text: string): { redactedText: string; count: number } {
  let count = 0;
  const redactedEmail = text.replace(EMAIL_REGEX, () => {
    count++;
    return "[EMAIL_REDACTED]";
  });
  const redactedText = redactedEmail.replace(PHONE_REGEX, () => {
    count++;
    return "[PHONE_REDACTED]";
  });
  return { redactedText, count };
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    let { prompt, user_id, department } = await req.json();

    if (!prompt || !user_id || !department) {
      return NextResponse.json(
        { error: "Missing required fields" }, 
        { status: 400, headers: corsHeaders }
      );
    }

    // PII Redaction Layer
    const { redactedText, count: piiCount } = redactPII(prompt);
    const originalPrompt = prompt;
    prompt = redactedText; // Use redacted version for all downstream processing

    // 1. Global Kill-Switch Check
    if (gatewayServer.killSwitch) {
      const log: RequestLog = {
        id: Math.random().toString(36).substring(7),
        timestamp: new Date().toISOString(),
        user_id,
        prompt,
        department,
        cost: 0,
        model: 'Standard',
        status: 'Blocked',
        piiCount
      };
      gatewayServer.logRequest(log);
      return NextResponse.json(
        { error: "Global Kill-Switch Active. All API traffic blocked." }, 
        { status: 503, headers: corsHeaders }
      );
    }

    // 2. Budget Control Check
    let currentModel: 'Standard' | 'Mini' = 'Standard';
    const isOverBudget = gatewayServer.totalSpend >= gatewayServer.budgetLimit;
    
    if (isOverBudget) {
      if (gatewayServer.costControlMode === 'block') {
        const log: RequestLog = {
          id: Math.random().toString(36).substring(7),
          timestamp: new Date().toISOString(),
          user_id,
          prompt,
          department,
          cost: 0,
          model: 'Standard',
          status: 'Blocked',
          piiCount
        };
        gatewayServer.logRequest(log);
        return NextResponse.json(
          { error: "AI GOVERNOR: Daily Budget Exceeded. Requests blocked." }, 
          { status: 403, headers: corsHeaders }
        );
      } else {
        currentModel = 'Mini';
      }
    }

    // 3. Rate-Limiting Check
    if (!gatewayServer.checkRateLimit(user_id)) {
      const log: RequestLog = {
        id: Math.random().toString(36).substring(7),
        timestamp: new Date().toISOString(),
        user_id,
        prompt,
        department,
        cost: 0,
        model: currentModel,
        status: 'Blocked',
        piiCount
      };
      gatewayServer.logRequest(log);
      return NextResponse.json(
        { error: "Too Many Requests. Rate limit exceeded (5 requests/10s)." }, 
        { status: 429, headers: corsHeaders }
      );
    }

    // 4. Semantic Cache Check
    const cachedResponse = gatewayServer.getCachedResponse(prompt);
    if (cachedResponse) {
      const cost = gatewayServer.calculateCost(prompt, currentModel);
      const log: RequestLog = {
        id: Math.random().toString(36).substring(7),
        timestamp: new Date().toISOString(),
        user_id,
        prompt,
        department,
        cost,
        model: currentModel,
        status: 'Cached',
        piiCount
      };
      gatewayServer.logRequest(log);
      return NextResponse.json({ 
        response: cachedResponse, 
        meta: { 
          status: 'Cached', 
          cost: "₹0",
          model: currentModel,
          piiCount
        } 
      }, { headers: corsHeaders });
    }

    // 5. Cost Prediction and Success Response
    const cost = gatewayServer.calculateCost(prompt, currentModel);
    const responsePrefix = currentModel === 'Mini' ? "[MINI-ENGINE] " : "";
    const response = `${responsePrefix}AI Response for: "${prompt.substring(0, 20)}..."`;
    
    gatewayServer.cacheResponse(prompt, response);

    const log: RequestLog = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString(),
      user_id,
      prompt,
      department,
      cost,
      model: currentModel,
      status: 'Success',
      piiCount
    };
    gatewayServer.logRequest(log);

    return NextResponse.json({ 
      response, 
      meta: { 
        status: 'Success', 
        cost: `₹${cost.toFixed(4)}`,
        model: currentModel,
        piiCount
      } 
    }, { headers: corsHeaders });

  } catch (error) {
    console.error("Gateway Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" }, 
      { status: 500, headers: corsHeaders }
    );
  }
}
