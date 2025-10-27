
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { GeneratedFile } from '../../types/orchestration';
import { FileTree, FileTreeNode } from './FileTree';
import CodeBlock from './CodeBlock';
import PreviewPane from './PreviewPane';
import { buildFileTree, filterFileTree, categorizeFile, FileCategory, collectFileNodes } from '../../utils/fileUtils';
import { GitIcon } from '../icons/GitIcon';
import { analytics } from '../../services/analyticsService';

// Declare JSZip if loaded from CDN
declare global {
  interface Window {
    JSZip: any;
  }
}

interface FileViewerProps {
  files: GeneratedFile[];
}

type ViewMode = 'code' | 'preview';

export const FileViewer: React.FC<FileViewerProps> = ({ files }) => {
  const [activeFile, setActiveFile] = useState<GeneratedFile | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('code');
  const [inputSearchValue, setInputSearchValue] = useState(''); // User's immediate input
  const [searchTerm, setSearchTerm] = useState(''); // Debounced value for filtering
  const [error, setError] = useState<string | null>(null);

  // Search state
  const [searchMatches, setSearchMatches] = useState<FileTreeNode[]>([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(-1);
  
  // ZIP state
  const [isZipping, setIsZipping] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);

  const fileTree = useMemo(() => buildFileTree(files), [files]);

  // Debounce search term
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchTerm(inputSearchValue);
    }, 250); // 250ms debounce delay

    return () => {
      clearTimeout(handler);
    };
  }, [inputSearchValue]);

  const filteredTree = useMemo(() => filterFileTree(fileTree, searchTerm), [fileTree, searchTerm]);

  // Set the first file as active by default
  useEffect(() => {
    if (files.length > 0 && !activeFile) {
      const firstFile = files[0];
      setActiveFile(firstFile);
      analytics.track('FileOpened', { filePath: firstFile.path });
    } else if (files.length > 0 && activeFile) {
        if (!files.find(f => f.path === activeFile.path)) {
            const firstFile = files[0];
            setActiveFile(firstFile);
            analytics.track('FileOpened', { filePath: firstFile.path });
        }
    } else if (files.length === 0) {
      setActiveFile(null);
    }
  }, [files, activeFile]);

  // Update search matches when filtered tree changes
  useEffect(() => {
    if (filteredTree) {
      const matches = collectFileNodes(filteredTree);
      setSearchMatches(matches);
      setCurrentMatchIndex(matches.length > 0 ? 0 : -1);
    } else {
      setSearchMatches([]);
      setCurrentMatchIndex(-1);
    }
  }, [filteredTree]);

  // When match index changes, set the active file
  useEffect(() => {
    if (currentMatchIndex !== -1 && searchMatches[currentMatchIndex] && searchMatches[currentMatchIndex].fileData) {
        const newFile = searchMatches[currentMatchIndex].fileData!;
        if (activeFile?.path !== newFile.path) {
            setActiveFile(newFile);
             analytics.track('FileOpened', { filePath: newFile.path });
        }
    }
  }, [currentMatchIndex, searchMatches, activeFile]);


  const handleSelectFile = (file: GeneratedFile) => {
    if (activeFile?.path !== file.path) {
      setActiveFile(file);
      setError(null);
      analytics.track('FileOpened', { filePath: file.path });
    }
  };
  
  const handleCodeError = useCallback((message: string) => {
    const errorMessage = `Error in Code Viewer: ${message}`;
    setError(errorMessage);
    analytics.track('FileViewerErrorOccurred', { error: message });
  }, []);

  const handleNextMatch = () => {
    if (searchMatches.length === 0) return;
    setCurrentMatchIndex(prev => (prev + 1) % searchMatches.length);
  };

  const handlePrevMatch = () => {
    if (searchMatches.length === 0) return;
    setCurrentMatchIndex(prev => (prev - 1 < 0 ? searchMatches.length - 1 : prev - 1));
  };

  const handleGenerateZip = async () => {
    if (isZipping || files.length === 0) return;

    analytics.track('ZipTriggered', {});
    setIsZipping(true);
    setZipProgress(0);
    setError(null);

    try {
      const JSZip = window.JSZip;
      if (!JSZip) {
        throw new Error("JSZip library not loaded.");
      }
      const zip = new JSZip();

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        zip.file(file.path, file.content);
        await new Promise(resolve => setTimeout(() => {
          setZipProgress(((i + 1) / files.length) * 100);
          resolve(null);
        }, 10));
      }

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'slavko-kernel-project.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (err: any) {
      const errorMessage = `Failed to generate ZIP: ${err.message}`;
      setError(errorMessage);
      analytics.track('FileViewerErrorOccurred', { error: errorMessage });
    } finally {
      setIsZipping(false);
    }
  };


  const canPreview = useMemo(() => {
    if (!activeFile) return false;
    const category = categorizeFile(activeFile.path);
    return category === FileCategory.IMAGE || category === FileCategory.MARKDOWN;
  }, [activeFile]);

  useEffect(() => {
    if (viewMode === 'preview' && !canPreview) {
      setViewMode('code');
    }
  }, [viewMode, canPreview, activeFile]);

  if (!files || files.length === 0) {
    return null;
  }

  const zipButtonText = isZipping ? `Zipping... ${zipProgress.toFixed(0)}%` : 'Generate ZIP';

  return (
    <div className="mt-4 border border-brand-border rounded-lg bg-brand-bg overflow-hidden flex flex-col min-h-[500px] max-h-[80vh]">
      <header className="flex items-center justify-between p-2 border-b border-brand-border bg-brand-surface flex-shrink-0">
        <div className="flex items-center gap-2">
            <GitIcon className="text-brand-text-muted" />
            <span className="text-sm font-medium text-brand-text">{files.length} file(s) generated</span>
        </div>
        {activeFile && (
            <div className="flex items-center gap-2">
                <button 
                    onClick={() => setViewMode('code')}
                    className={`px-3 py-1 text-xs rounded-md ${viewMode === 'code' ? 'bg-brand-primary text-white' : 'bg-brand-border text-brand-text-muted hover:bg-brand-surface'}`}
                >
                    Code
                </button>
                <button 
                    onClick={() => setViewMode('preview')}
                    disabled={!canPreview}
                    className={`px-3 py-1 text-xs rounded-md ${viewMode === 'preview' ? 'bg-brand-primary text-white' : 'bg-brand-border text-brand-text-muted hover:bg-brand-surface'} disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    Preview
                </button>
            </div>
        )}
      </header>
      <div className="flex-grow flex overflow-hidden">
        <aside className="w-64 md:w-72 border-r border-brand-border flex flex-col overflow-y-auto p-2 bg-brand-surface">
            {/* Search Bar */}
            <div className="flex items-center gap-1 p-1 mb-2 border border-brand-border rounded-md bg-brand-bg">
                <input
                    type="text"
                    placeholder="Filter files..."
                    value={inputSearchValue}
                    onChange={(e) => setInputSearchValue(e.target.value)}
                    className="w-full bg-transparent text-sm text-brand-text placeholder-custom focus:outline-none px-2 py-1"
                    aria-label="Filter files in project"
                />
                 <button onClick={handlePrevMatch} disabled={searchMatches.length < 2} className="p-1 disabled:opacity-50 text-brand-text-muted hover:text-brand-text">↑</button>
                 <button onClick={handleNextMatch} disabled={searchMatches.length < 2} className="p-1 disabled:opacity-50 text-brand-text-muted hover:text-brand-text">↓</button>
            </div>
            {filteredTree && filteredTree.children ? (
                <FileTree 
                    nodes={filteredTree.children} 
                    activeFilePath={activeFile?.path || null} 
                    onSelectFile={handleSelectFile}
                    searchTerm={searchTerm}
                    currentMatchPath={currentMatchIndex > -1 ? searchMatches[currentMatchIndex]?.path : null}
                />
            ) : (
                <div className="text-center text-sm text-brand-text-muted p-4">No matching files found.</div>
            )}
        </aside>
        <main className="flex-1 overflow-auto bg-brand-surface">
            {activeFile ? (
                viewMode === 'code' ? (
                    <CodeBlock file={activeFile} onError={handleCodeError} />
                ) : (
                    <PreviewPane file={activeFile} />
                )
            ) : (
                <div className="h-full flex items-center justify-center text-brand-text-muted">
                    <p>Select a file to view its content</p>
                </div>
            )}
        </main>
      </div>
       <footer className="flex items-center justify-between p-2 border-t border-brand-border bg-brand-surface flex-shrink-0">
        <div className="text-xs text-brand-danger flex-grow min-w-0">
            {error && <p className="truncate animate-fade-in-fast">{error}</p>}
        </div>
        <button
          onClick={handleGenerateZip}
          disabled={isZipping || files.length === 0}
          className="relative px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-md hover:bg-brand-primary-hover disabled:bg-brand-border disabled:text-brand-text-muted disabled:cursor-not-allowed transition-all duration-300 overflow-hidden"
        >
          <span
            className="absolute top-0 left-0 h-full bg-brand-accent-green transition-all duration-200"
            style={{ width: `${isZipping ? zipProgress : 0}%` }}
          />
          <span className="relative z-10">{zipButtonText}</span>
        </button>
      </footer>
    </div>
  );
};
