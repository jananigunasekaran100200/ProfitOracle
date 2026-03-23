import React, { useState } from 'react';
import Header from './components/Header';
import ChatPortal from './components/ChatPortal';
import SecurityAlertModal from './components/SecurityAlertModal';
import useGateway from './hooks/useGateway';

function App() {
  const [selectedDept, setSelectedDept] = useState('Engineering');
  const { 
    messages, isTyping, budgetUsed, isSecurityAlertOpen, 
    setIsSecurityAlertOpen, sendMessage, simulateDDoS 
  } = useGateway();

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f1f5f9', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      padding: '20px',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      {/* Top Header */}
      <Header 
        selectedDept={selectedDept} 
        setSelectedDept={setSelectedDept} 
        budgetUsed={budgetUsed} 
      />
      
      {/* Main Chatbot UI */}
      <ChatPortal 
        messages={messages} 
        onSendMessage={(text) => sendMessage(text, selectedDept)} 
        isTyping={isTyping} 
        selectedDept={selectedDept}
        onSimulateDDoS={() => simulateDDoS(selectedDept)}
      />

      <SecurityAlertModal 
        isOpen={isSecurityAlertOpen} 
        onClose={() => setIsSecurityAlertOpen(false)} 
      />

      <footer style={{ marginTop: '30px', color: '#94a3b8', fontSize: '10px', fontWeight: 'bold', letterSpacing: '2px', textTransform: 'uppercase' }}>
         Secured by ProfitOracle X Gateway
      </footer>
    </div>
  );
}

export default App;