import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Logo } from './GeminiFlashStudio';
import { PlusIcon, QuestionIcon, SettingsIcon, UserSearchIcon } from './Icons';
import { Model } from '../types/models';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from './Auth/UserProfile';

interface HeaderProps {
  onNewChat: () => void;
  models: Model[];
  selectedModelId: string;
  onModelChange: (modelId: string) => void;
  onLoginClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNewChat, models, selectedModelId, onModelChange, onLoginClick }) => {
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState(false);
  const [modelSearchTerm, setModelSearchTerm] = useState('');
  const modelSelectorRef = useRef<HTMLDivElement>(null);

  const { isAuthenticated } = useAuth();

  const selectedModel = models.find(m => m.id === selectedModelId);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modelSelectorRef.current && !modelSelectorRef.current.contains(event.target as Node)) {
        setIsModelSelectorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleModelSelect = (modelId: string) => {
    console.log(`[Audit] Model switched to: ${modelId}`);
    onModelChange(modelId);
    setIsModelSelectorOpen(false);
    setModelSearchTerm(''); // Reset search on select
  };

  const filteredModels = useMemo(() =>
    models.filter(model =>
      model.name.toLowerCase().includes(modelSearchTerm.toLowerCase()) ||
      model.description.toLowerCase().includes(modelSearchTerm.toLowerCase())
    ), [models, modelSearchTerm]);

  return (
    <header className="flex-shrink-0 flex items-center justify-between px-4 lg:px-6 py-3 border-b border-border" aria-label="App Header">
      <div className="flex items-center gap-4">
        <Logo />
        <div>
          <h1 className="text-lg font-bold text-text glow-text tracking-wider">META HYBRID</h1>
          <p className="text-xs text-text-muted uppercase tracking-widest">Operational Mythos v1.0</p>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
        {isAuthenticated ? (
          <>
          <button
            onClick={onNewChat}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface"
            aria-label="Start new chat"
          >
            <PlusIcon /> New Session
          </button>
          <UserProfile />
          </>
        ) : (
          <button
            onClick={onLoginClick}
            className="px-4 py-2 text-sm font-semibold bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface"
          >
            Login
          </button>
        )}
        </div>
      </div>
    </header>
  );
};