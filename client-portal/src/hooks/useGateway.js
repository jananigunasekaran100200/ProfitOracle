import { useState, useCallback } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api/v1/gateway';

export default function useGateway() {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isSecurityAlertOpen, setIsSecurityAlertOpen] = useState(false);
  const [budgetUsed, setBudgetUsed] = useState(65);

  const sendMessage = useCallback(async (prompt, department) => {
    const userMessage = { 
      id: Date.now(), 
      role: 'user', 
      content: prompt 
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    const startTime = Date.now();

    try {
      const response = await axios.post(API_URL, {
        prompt,
        user_id: 'user_2026_demo',
        department: department
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const latency = Date.now() - startTime;
      
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.data.response || response.data.message || 'The request was authorized and processed successfully.',
        metadata: {
          latency,
          costSaved: response.data.cost_saved || (Math.random() * 0.8 + 0.2).toFixed(2),
          status: 'Authorized',
          piiCount: response.data.meta?.piiCount || 0
        }
      };

      setMessages(prev => [...prev, assistantMessage]);
      setBudgetUsed(prev => Math.min(100, prev + 0.2));
    } catch (error) {
      console.error('Gateway Error:', error);
      
      if (error.response && error.response.status === 429) {
        setIsSecurityAlertOpen(true);
      } else {
        const errorMessage = {
            id: Date.now() + 1,
            role: 'assistant',
            content: 'Gateway Connectivity Error: The security firewall rejected the connection or the service is offline.',
            metadata: {
                latency: 0,
                costSaved: '0.00',
                status: 'Denied'
            }
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } finally {
      setIsTyping(false);
    }
  }, []);

  const simulateDDoS = useCallback(async (department) => {
    // Rapid-fire 10 requests
    const prompts = Array.from({ length: 10 }).map((_, i) => `Automated Stress Test #${i + 1}`);
    
    const requests = prompts.map(prompt => 
      axios.post(API_URL, {
        prompt,
        user_id: 'stress_bot_2026',
        department: department
      }).catch(err => err)
    );

    try {
        const results = await Promise.all(requests);
        const has429 = results.some(res => res.response && res.response.status === 429);
        if (has429) {
            setIsSecurityAlertOpen(true);
        }
    } catch (e) {
        // Handled per request
    }
  }, []);

  return {
    messages,
    isTyping,
    budgetUsed,
    isSecurityAlertOpen,
    setIsSecurityAlertOpen,
    sendMessage,
    simulateDDoS
  };
}
