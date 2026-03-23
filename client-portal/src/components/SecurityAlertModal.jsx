import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, X } from 'lucide-react';

export default function SecurityAlertModal({ isOpen, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="glass-card w-full max-w-md p-8 relative overflow-hidden"
            style={{ border: '1px solid rgba(239, 68, 68, 0.3)' }}
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-orange-500 to-red-500"></div>
            
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="p-4 bg-red-500/20 rounded-2xl mb-6">
                <ShieldAlert className="text-red-500 w-12 h-12" />
              </div>
              
              <h2 className="text-2xl font-bold mb-2">Security Alert</h2>
              <p className="text-red-400 font-bold uppercase tracking-widest text-[10px] mb-4">Rate Limit Exceeded (HTTP 429)</p>
              
              <p className="text-slate-400 text-sm leading-relaxed mb-8">
                The AI Gateway has detected an unusual volume of requests matching a threat pattern. 
                Your access has been temporarily restricted to protect system integrity.
              </p>

              <button 
                onClick={onClose}
                className="premium-button ddos-button w-full"
              >
                Acknowledge Security Protocol
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
