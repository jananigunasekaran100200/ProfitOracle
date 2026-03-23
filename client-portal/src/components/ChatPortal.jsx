import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Zap, PiggyBank, ShieldAlert, Sparkles, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ChatPortal({ messages, onSendMessage, isTyping, selectedDept, onSimulateDDoS }) {
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div style={{ 
      width: '100%', 
      maxWidth: '950px', 
      height: '650px', 
      backgroundColor: '#ffffff', 
      borderRadius: '28px', 
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)', 
      display: 'flex', 
      flexDirection: 'column', 
      overflow: 'hidden',
      border: '1px solid #e2e8f0',
      marginTop: '20px'
    }}>
      
      {/* Message History Area */}
      <div 
        ref={scrollRef} 
        style={{ 
          flex: 1, 
          overflowY: 'auto', 
          padding: '30px', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '20px',
          backgroundColor: '#fff' 
        }}
      >
        {messages.length === 0 && (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1' }}>
            <Bot size={48} style={{ marginBottom: '10px' }} />
            <p style={{ fontSize: '14px', fontWeight: '600' }}>AI Intelligence Gateway Active</p>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }}
              style={{ 
                display: 'flex', 
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' 
              }}
            >
              <div style={{ 
                maxWidth: '80%', 
                display: 'flex', 
                gap: '12px', 
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' 
              }}>
                {/* Avatar */}
                <div style={{ 
                  width: '35px', height: '35px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  backgroundColor: msg.role === 'user' ? '#4f46e5' : '#f1f5f9',
                  color: msg.role === 'user' ? '#fff' : '#475569',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                }}>
                  {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>

                {/* Message Bubble */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{ 
                    padding: '12px 20px', 
                    borderRadius: '20px', 
                    fontSize: '14px', 
                    lineHeight: '1.6',
                    backgroundColor: msg.role === 'user' ? '#4f46e5' : '#f8fafc',
                    color: msg.role === 'user' ? '#ffffff' : '#1e293b',
                    border: msg.role === 'user' ? 'none' : '1px solid #e2e8f0',
                    borderTopRightRadius: msg.role === 'user' ? '4px' : '20px',
                    borderTopLeftRadius: msg.role === 'user' ? '20px' : '4px',
                  }}>
                    {msg.content}
                  </div>

                  {/* Metadata Tags */}
                  {msg.role === 'assistant' && msg.metadata && (
                    <div style={{ display: 'flex', gap: '15px', marginTop: '6px', fontSize: '10px', fontWeight: 'bold', color: '#94a3b8', padding: '0 5px', flexWrap: 'wrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Zap size={12} color="#f59e0b" /> {msg.metadata.latency}ms</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><PiggyBank size={12} color="#10b981" /> Saved ₹{msg.metadata.costSaved || '0.45'}</span>
                      {msg.metadata.piiCount > 0 && (
                        <span style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '4px', 
                          color: '#4f46e5', 
                          backgroundColor: '#eef2ff', 
                          padding: '2px 8px', 
                          borderRadius: '12px',
                          border: '1px solid #e0e7ff'
                        }}>
                          <Shield size={12} color="#4f46e5" /> Security: {msg.metadata.piiCount} PII Redacted
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ width: '35px', height: '35px', borderRadius: '12px', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <Bot size={18} color="#475569" />
            </div>
            <div style={{ padding: '15px 25px', backgroundColor: '#f8fafc', borderRadius: '20px', borderTopLeftRadius: '4px', border: '1px solid #e2e8f0', display: 'flex', gap: '4px' }}>
               <span style={{ width: '6px', height: '6px', backgroundColor: '#cbd5e1', borderRadius: '50%' }}></span>
               <span style={{ width: '6px', height: '6px', backgroundColor: '#cbd5e1', borderRadius: '50%' }}></span>
               <span style={{ width: '6px', height: '6px', backgroundColor: '#cbd5e1', borderRadius: '50%' }}></span>
            </div>
          </div>
        )}
      </div>

      {/* Modern Floating Input Area */}
      <div style={{ padding: '25px 40px', backgroundColor: '#ffffff', borderTop: '1px solid #f1f5f9' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '15px', position: 'relative' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask as ${selectedDept}...`}
            style={{ 
              flex: 1, padding: '18px 25px', borderRadius: '16px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '15px', backgroundColor: '#f8fafc',
              transition: 'all 0.2s', boxShadow: 'inset 0 2px 4px 0 rgba(0,0,0,0.02)'
            }}
          />
          <button type="submit" style={{ 
            backgroundColor: '#4f46e5', color: '#fff', border: 'none', padding: '0 30px', borderRadius: '16px', fontWeight: 'bold', cursor: 'pointer',
            boxShadow: '0 10px 15px -3px rgba(79, 70, 229, 0.3)'
          }}>
            <Send size={20} />
          </button>
        </form>
        
        <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'center' }}>
          <button 
            onClick={onSimulateDDoS}
            style={{ 
              background: 'none', border: 'none', color: '#ef4444', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', letterSpacing: '1px'
            }}
          >
            <ShieldAlert size={14} /> Simulate Bot Attack
          </button>
        </div>
      </div>
    </div>
  );
}

