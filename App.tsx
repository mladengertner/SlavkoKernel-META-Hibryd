
import React, { useState, useEffect, useCallback } from 'react';
import { Message, Role } from './types';
import { useTheme } from './context/ThemeContext';
import { Header } from './components/Header';
import { useAuth } from './context/AuthContext';
import { useOrchestration } from './hooks/useOrchestration';
import { ChatDeployTerminal } from './components/ChatDeployTerminal';
import { GenerationPhase } from './types/orchestration';
import { SessionScoreData } from './hooks/useFileViewerTelemetry';
import { CLISessionReplayModal } from './components/CLISessionReplayModal';
import { SessionScoreModal } from './components/SessionScoreModal';
import { LoginModal } from './components/LoginModal';
import { FileViewer } from './components/Project/FileViewer';
import { MODELS } from './types/models';


const App: React.FC = () => {
  const [input, setInput] = useState('');
  const { currentTheme } = useTheme();
  const { scopes, isAuthenticated } = useAuth();
  
  const [selectedModel, setSelectedModel] = useState<string>(MODELS[0].id);

  const [showCliReplayModal, setShowCliReplayModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [sessionScore, setSessionScore] = useState<SessionScoreData | null>(null);

  const [currentDeployPhase, setCurrentDeployPhase] = useState<GenerationPhase>(GenerationPhase.IDLE);
  const [currentDeployPhaseIndex, setCurrentDeployPhaseIndex] = useState(-1);
  
  const handleSessionComplete = useCallback((score: SessionScoreData) => {
    setSessionScore(score);
  }, []);

  const { messages, isLoading, error, handleSend, startNewChat } = useOrchestration(handleSessionComplete);

  useEffect(() => {
    const root = document.documentElement;
    // FIX: Explicitly type `key` and `value` to resolve potential type inference issues with Object.entries.
    Object.entries(currentTheme.colors).forEach(([key, value]: [string, string]) => {
      root.style.setProperty(`--${key}`, value);
      root.style.setProperty(`--brand-${key}`, value);
    });
  }, [currentTheme]);

  const handleWelcomePrompt = (prompt: string) => {
    setInput(prompt);
    if (isAuthenticated) {
      handleSend(prompt, selectedModel);
    } else {
      setShowLoginModal(true);
    }
  };

  const handleSendMessage = (message: string) => {
    if (message.trim()) {
      if (isAuthenticated) {
        handleSend(message, selectedModel);
        setInput('');
      } else {
        setShowLoginModal(true);
      }
    }
  };
  
  const handleDeployPhaseChange = useCallback((phaseIndex: number, phase: GenerationPhase) => {
    setCurrentDeployPhaseIndex(phaseIndex);
    setCurrentDeployPhase(phase);
  }, []);

  const lastAssistantMessage = messages.length > 0 && messages[messages.length - 1].role === Role.ASSISTANT
    ? messages[messages.length - 1]
    : null;

  return (
    <div className={`bg-bg text-text h-screen w-screen flex flex-col overflow-hidden transition-colors duration-300`}>
      <Header 
        onNewChat={startNewChat}
        models={MODELS}
        selectedModelId={selectedModel}
        onModelChange={setSelectedModel}
        onLoginClick={() => setShowLoginModal(true)}
      />
      
      <main className="flex-grow flex flex-col overflow-hidden p-4 lg:p-6">
        <ChatDeployTerminal
          messages={messages}
          input={input}
          setInput={setInput}
          isLoading={isLoading}
          onSend={handleSendMessage}
          error={error}
          onWelcomePrompt={handleWelcomePrompt}
          startNewChat={startNewChat}
          onDeployPhaseChange={handleDeployPhaseChange}
        />
        {error && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 p-2 bg-danger text-white text-sm rounded-md shadow-lg glow-border">
            {error}
          </div>
        )}
      </main>

      {showCliReplayModal && lastAssistantMessage?.orchestration && (
        <CLISessionReplayModal 
          orchestration={lastAssistantMessage.orchestration}
          onClose={() => setShowCliReplayModal(false)}
        />
      )}
      {sessionScore && (
        <SessionScoreModal 
          scoreData={sessionScore}
          onClose={() => setSessionScore(null)}
        />
      )}
      {showLoginModal && (
        <LoginModal 
          onClose={() => setShowLoginModal(false)}
        />
      )}
    </div>
  );
};

export default App;
