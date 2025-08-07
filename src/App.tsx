import React from 'react';
import { CollaborationProvider, useCollaboration } from './contexts/CollaborationContext';
import { LoginForm } from './components/LoginForm';
import { Blackboard } from './components/Blackboard';

function AppContent() {
  const { state, dispatch } = useCollaboration();

  const handleLogin = (user: any) => {
    dispatch({ type: 'SET_CURRENT_USER', payload: user });
  };

  if (!state.currentUser) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return <Blackboard />;
}

function App() {
  return (
    <CollaborationProvider>
      <AppContent />
    </CollaborationProvider>
  );
}

export default App;