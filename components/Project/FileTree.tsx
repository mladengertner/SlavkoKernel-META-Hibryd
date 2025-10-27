


import React, { useState, useRef, useEffect } from 'react';
import { GeneratedFile } from '../../types/orchestration';
import { FileIcon } from './FileIcon';
import { FileTreeNode as FileTreeNodeType, categorizeFile, FileCategory } from '../../utils/fileUtils';

// Declare global Mark if loaded from CDN
declare global {
  interface Window {
    Mark: any;
  }
}

interface FileTreeNodeProps {
  node: FileTreeNodeType;
  level: number;
  activeFilePath: string | null;
  onSelectFile: (file: GeneratedFile) => void;
  searchTerm: string;
  currentMatchPath: string | null;
}

const FileTreeNode: React.FC<FileTreeNodeProps> = ({ node, level, activeFilePath, onSelectFile, searchTerm, currentMatchPath }) => {
  const [isManuallyOpen, setIsManuallyOpen] = useState(false);
  const nameRef = useRef<HTMLSpanElement>(null);
  const itemRef = useRef<HTMLLIElement>(null);
  const markInstance = useRef<any>(null);

  const isFolder = node.type === 'folder';
  const isActive = !isFolder && activeFilePath === node.path;
  const isCurrentMatch = !isFolder && currentMatchPath === node.path;
  
  // A folder is considered expanded if a search is active, or if the user has manually opened it.
  const isExpanded = isManuallyOpen || !!searchTerm;

  // Scroll the current search match into view.
  useEffect(() => {
    if (isCurrentMatch && itemRef.current) {
      itemRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [isCurrentMatch]);

  // Initialize and run mark.js
  useEffect(() => {
    if (!nameRef.current) return;

    if (!window.Mark) {
        console.warn("Mark.js library not loaded. File tree search highlighting disabled.");
        return;
    }

    if (!markInstance.current) {
        markInstance.current = new window.Mark(nameRef.current);
    }

    const m = markInstance.current;

    // Unmark everything first to clean up previous highlights
    m.unmark({
        done: () => {
            if (!searchTerm.trim()) {
                // If search term is empty, just unmark and exit
                return;
            }

            // Mark the new term
            m.mark(searchTerm, {
                element: "mark",
                className: "search-highlight",
                separateWordSearch: false,
                accuracy: "partially", // Allows partial word matches
                done: (counter: number) => {
                    // After marking, apply current highlight if it's the active match
                    if (isCurrentMatch) {
                        const currentMarks = nameRef.current?.querySelectorAll('mark.search-highlight');
                        if (currentMarks && currentMarks.length > 0) {
                            currentMarks.forEach(markEl => markEl.classList.add('current-search-highlight'));
                        }
                    }
                }
            });
        }
    });

    // Cleanup: unmark when component unmounts or dependencies change significantly
    return () => {
        if (m) {
            m.unmark(); // Unmark all highlights
        }
    };
  }, [node.name, searchTerm, isCurrentMatch]); // Dependencies: react to name changes and search term changes

  const handleToggle = () => {
    if (isFolder) {
      setIsManuallyOpen(prev => !prev);
    } else if (node.fileData) {
      onSelectFile(node.fileData);
    }
  };

  return (
    <li ref={itemRef} role="treeitem" aria-expanded={isFolder ? isExpanded : undefined}>
      <button
        onClick={handleToggle}
        title={node.path}
        aria-selected={isActive}
        className={`w-full flex items-center text-left py-1.5 text-sm rounded-md transition-colors ${
          isActive ? 'bg-brand-primary/20 text-brand-text font-medium' : 'text-brand-text-muted hover:bg-brand-surface hover:text-brand-text'
        } ${isCurrentMatch ? 'ring-2 ring-brand-accent-green' : ''}`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
      >
        {isFolder && (
          <svg
            className={`w-4 h-4 mr-1 flex-shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"
          ><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
        )}
        <FileIcon category={isFolder ? FileCategory.OTHER : categorizeFile(node.path)} />
        <span ref={nameRef} className="truncate flex-grow">
            {node.name}
        </span>
      </button>
      {isFolder && isExpanded && node.children && (
        <ul className="space-y-0.5" role="group">
          {node.children.map(child => (
            <FileTreeNode
              key={child.path}
              node={child}
              level={level + 1}
              activeFilePath={activeFilePath}
              onSelectFile={onSelectFile}
              searchTerm={searchTerm}
              currentMatchPath={currentMatchPath}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

export { FileTreeNodeType as FileTreeNode };

interface FileTreeProps {
  nodes: FileTreeNodeType[];
  activeFilePath: string | null;
  onSelectFile: (file: GeneratedFile) => void;
  searchTerm: string;
  currentMatchPath: string | null;
}

export const FileTree: React.FC<FileTreeProps> = ({ nodes, activeFilePath, onSelectFile, searchTerm, currentMatchPath }) => {
  // Sort so folders appear before files
  const sortedNodes = [...nodes].sort((a, b) => {
    if (a.type === 'folder' && b.type === 'file') return -1;
    if (a.type === 'file' && b.type === 'folder') return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <ul className="space-y-0.5" role="tree">
      {sortedNodes.map(node => (
        <FileTreeNode
          key={node.path}
          node={node}
          level={0}
          activeFilePath={activeFilePath}
          onSelectFile={onSelectFile}
          searchTerm={searchTerm}
          currentMatchPath={currentMatchPath}
        />
      ))}
    </ul>
  );
};