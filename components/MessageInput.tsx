import React, { useRef, useEffect } from 'react';

interface MessageInputProps {
  input: string;
  setInput: (value: string) => void;
  isLoading: boolean;
  onSend: (message: string) => void;
}

export const MessageInput: React.FC<MessageInputProps> = ({ input, setInput, isLoading, onSend }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSend = () => {
    // Use a guard clause to explicitly prevent sending if loading or input is empty.
    if (isLoading || !input.trim()) {
      return;
    }
    onSend(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative p-3 bg-black/20 border border-border rounded-lg flex items-end gap-2 transition-all duration-300 focus-within:border-primary focus-within:shadow-[0_0_12px_rgba(127,90,240,0.5)]">
    <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Send a message..."
        className="flex-grow bg-transparent text-text placeholder-text-muted/50 focus:outline-none resize-none max-h-48"
        rows={1}
        disabled={isLoading}
        aria-label="Chat input"
    />
    <button
        onClick={handleSend}
        disabled={isLoading || !input.trim()}
        className="w-8 h-8 flex-shrink-0 flex items-center justify-center bg-primary text-white rounded-lg hover:bg-primary-hover disabled:bg-border disabled:text-text-muted transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-primary"
        aria-label="Send message"
    >
        {isLoading ? (
        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
        </svg>
        )}
    </button>
    </div>
  );
};