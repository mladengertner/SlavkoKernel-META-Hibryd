import React from 'react';
import { useAuth } from '../context/AuthContext';
import { GoogleIcon, GithubIcon, GuestIcon } from './icons/AuthIcons';
import { Provider } from '../types';

interface LoginModalProps {
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onClose }) => {
  const { login } = useAuth();

  const handleLogin = (provider: Provider) => {
    login(provider);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-brand-bg/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-fast"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
    >
      <div 
        className="bg-brand-surface border border-brand-border rounded-xl shadow-2xl w-full max-w-sm m-4 p-8 text-center transform transition-all animate-fade-in-slow"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="login-title" className="text-2xl font-bold text-text mb-2">Access Kernel</h2>
        <p className="text-text-muted mb-8">Choose an authentication method to continue.</p>
        
        <div className="space-y-4">
          <button
            onClick={() => handleLogin('google')}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold bg-surface border border-border rounded-lg hover:bg-border transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-primary"
          >
            <GoogleIcon />
            Continue with Google
          </button>
          <button
            onClick={() => handleLogin('github')}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold bg-surface border border-border rounded-lg hover:bg-border transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-primary"
          >
            <GithubIcon />
            Continue with GitHub
          </button>
          <button
            onClick={() => handleLogin('guest')}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold bg-surface border border-border rounded-lg hover:bg-border transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-primary"
          >
            <GuestIcon />
            Continue as Guest
          </button>
        </div>
        
        <p className="text-xs text-text-muted mt-8">
          By continuing, you agree to our Terms of Service. This is a simulated OAuth2 flow via OAuth2-Proxy.
        </p>
      </div>
    </div>
  );
};