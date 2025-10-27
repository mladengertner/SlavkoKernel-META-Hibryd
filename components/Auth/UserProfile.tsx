import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export const UserProfile: React.FC = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Close dropdown on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!user) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="flex items-center gap-2 focus:outline-none rounded-full focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-primary"
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label="Open user menu"
      >
        <img 
          src={user.avatarUrl} 
          alt={user.name ? `${user.name}'s avatar` : 'User avatar'} 
          className="w-9 h-9 rounded-full border-2 border-primary hover:opacity-90 transition-opacity" 
        />
      </button>

      {isOpen && (
        <div 
          className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-lg shadow-lg z-50 animate-fade-in-fast"
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="user-menu-button"
        >
          <div className="p-4 border-b border-border">
            <p className="font-semibold text-text truncate">{user.name}</p>
            {user.email && <p className="text-sm text-text-muted truncate">{user.email}</p>}
          </div>
          <div className="p-2">
            <button
              onClick={() => {
                logout();
                setIsOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm text-danger hover:bg-danger/10 rounded-md transition-colors"
              role="menuitem"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};