/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState } from 'react';
import { AuthForm } from './components/auth/AuthForm';
import { Dashboard } from './components/dashboard/Dashboard';
import { useAuth } from './hooks/useAuth';

function App() {
  const { user, isAuthenticated, isLoading, signUp, signIn, signOut } = useAuth();
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const handleAuthSubmit = async (email: string, password: string, name?: string) => {
    setAuthError(null);
    setAuthLoading(true);

    try {
      const result = authMode === 'signin' 
        ? await signIn(email, password)
        : await signUp(email, password, name || '');

      if (!result.success) {
        setAuthError(result.error || 'Authentication failed');
      }
    } catch (error) {
      setAuthError('An unexpected error occurred');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleModeChange = () => {
    setAuthMode(prev => prev === 'signin' ? 'signup' : 'signin');
    setAuthError(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <AuthForm
        mode={authMode}
        onSubmit={handleAuthSubmit}
        isLoading={authLoading}
        error={authError}
        onModeChange={handleModeChange}
      />
    );
  }

  return <Dashboard user={user} onSignOut={signOut} />;
}

export default App;