import React from 'react';

interface WelcomeScreenProps {
  onPromptClick: (prompt: string) => void;
}

const examplePrompts = [
  {
    title: "Write a short story",
    description: "about a lonely robot on Mars.",
  },
  {
    title: "Explain quantum physics",
    description: "to a 5-year-old.",
  },
  {
    title: "Generate a simple React component",
    description: "for a button.",
  },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onPromptClick }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      <h1 className="text-4xl font-bold text-text mb-2">Basic AI Chat</h1>
      <p className="text-text-muted mb-12">How can I help you today?</p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl w-full">
        {examplePrompts.map((prompt, index) => (
          <button
            key={index}
            onClick={() => onPromptClick(`${prompt.title} ${prompt.description}`)}
            className="p-4 bg-surface border border-border rounded-lg text-left hover:bg-border transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <p className="font-semibold text-text">{prompt.title}</p>
            <p className="text-sm text-text-muted">{prompt.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
};