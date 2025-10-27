import React, { useEffect, useRef, useState, useCallback } from "react";
import { GeneratedFile } from "../../types/orchestration";

// Declare global `hljs` and `Mark` if they are loaded via CDN scripts
declare global {
  interface Window {
    hljs: any;
    Mark: any;
  }
}

interface CodeBlockProps {
  file: GeneratedFile;
  onError: (message: string) => void; // New prop for error handling
}

function getLanguageFromPath(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "ts":
    case "tsx":
      return "typescript";
    case "js":
    case "jsx":
      return "javascript";
    case "py":
      return "python";
    case "json":
      return "json";
    case "css":
      return "css";
    case "html":
      return "html";
    case "sh":
      return "bash";
    case "xml":
      return "xml"; // highlight.js uses 'xml' for html and actual xml
    case "md":
      return "markdown";
    default:
      return "plaintext"; // Fallback for highlight.js
  }
}

const CodeBlock: React.FC<CodeBlockProps> = ({ file, onError }) => {
  const codeRef = useRef<HTMLElement>(null);
  const markInstance = useRef<any>(null);

  const [inputSearchValue, setInputSearchValue] = useState(""); // Real-time input value
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(""); // Value used for marking
  const [searchMatches, setSearchMatches] = useState<HTMLElement[]>([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(-1);
  const [copied, setCopied] = useState(false);

  const language = getLanguageFromPath(file.path);

  // Apply highlight.js when content changes
  useEffect(() => {
    if (!codeRef.current) {
        onError("Code block reference not available for highlighting.");
        return;
    }
    const codeEl = codeRef.current;

    // reset content to raw text before re-highlighting
    codeEl.textContent = file.content;

    try {
      if (window.hljs) {
        window.hljs.highlightElement(codeEl);
      } else {
          onError("highlight.js library not loaded.");
      }
    } catch (err: any) { // Catch potential errors from hljs
      console.error("highlight.js failed to highlight element:", err);
      onError(`Failed to highlight code: ${err.message || 'Unknown error'}`);
    }
  }, [file.content, language, onError]); // Add onError to dependencies

  // Debounce effect for search term
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(inputSearchValue);
    }, 300); // 300ms debounce delay

    return () => {
      clearTimeout(handler);
    };
  }, [inputSearchValue]);
  
  const handleNext = useCallback(() => {
    if (searchMatches.length === 0) return;
    setCurrentMatchIndex((i) => (i + 1) % searchMatches.length);
  }, [searchMatches]);

  const handlePrev = useCallback(() => {
    if (searchMatches.length === 0) return;
    setCurrentMatchIndex((i) =>
      i - 1 < 0 ? searchMatches.length - 1 : i - 1
    );
  }, [searchMatches]);

  // Initialize & run mark.js on debounced search term or file content change
  useEffect(() => {
    if (!codeRef.current) {
        return;
    }

    if (!markInstance.current) {
        if (window.Mark) {
            markInstance.current = new (window as any).Mark(codeRef.current);
        } else {
            onError("Mark.js library not loaded. Search highlighting is disabled.");
            return;
        }
    }

    const m = markInstance.current;
    if (!m) return;

    try {
        m.unmark({
            className: 'search-highlight',
            done: () => {
                m.unmark({ className: 'current-search-highlight' });

                if (!debouncedSearchTerm.trim()) {
                    setSearchMatches([]);
                    setCurrentMatchIndex(-1);
                    return;
                }

                m.mark(debouncedSearchTerm, {
                    element: "mark",
                    className: "search-highlight",
                    separateWordSearch: false,
                    done: (counter: number) => {
                        const matches = Array.from(
                            codeRef.current!.querySelectorAll("mark.search-highlight")
                        ) as HTMLElement[];
                        setSearchMatches(matches);
                        setCurrentMatchIndex(matches.length > 0 ? 0 : -1);
                    },
                });
            },
        });
    } catch (err: any) {
        console.error("mark.js failed to mark elements:", err);
        onError(`Failed to perform search highlighting: ${err.message || 'Unknown error'}`);
    }

    return () => {
      if (m) {
        m.unmark({ className: 'search-highlight' });
        m.unmark({ className: 'current-search-highlight' });
      }
    };
  }, [debouncedSearchTerm, file.content, onError]);

  // Scroll to active match and apply/remove current highlight class
  useEffect(() => {
    searchMatches.forEach((el) => el.classList.remove("current-search-highlight"));

    if (currentMatchIndex > -1 && searchMatches[currentMatchIndex]) {
      const currentMatchEl = searchMatches[currentMatchIndex];
      currentMatchEl.classList.add("current-search-highlight");
      currentMatchEl.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [currentMatchIndex, searchMatches]);


  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch (err: any) {
      console.error("copy failed:", err);
      onError(`Failed to copy content: ${err.message || 'Unknown error'}`);
    }
  };

  return (
    <div className="relative border rounded-md bg-brand-surface text-brand-text h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 py-2 bg-brand-bg border-b border-brand-border flex-shrink-0 sticky top-0 z-10">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            placeholder="Search..."
            value={inputSearchValue}
            onChange={(e) => setInputSearchValue(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (e.shiftKey) {
                        handlePrev();
                    } else {
                        handleNext();
                    }
                }
            }}
            className="px-2 py-1 rounded bg-brand-border text-sm text-brand-text placeholder-custom focus:outline-none focus:ring-1 focus:ring-brand-primary"
            aria-label="Search within file"
          />
          <button
            onClick={handlePrev}
            disabled={searchMatches.length === 0}
            className="px-2 py-1 text-xs bg-brand-primary/20 text-brand-primary rounded disabled:opacity-40 disabled:bg-brand-border disabled:text-brand-text-muted hover:bg-brand-primary/30 transition-colors focus:outline-none focus:ring-1 focus:ring-brand-primary"
          >
            Prev
          </button>
          <button
            onClick={handleNext}
            disabled={searchMatches.length === 0}
            className="px-2 py-1 text-xs bg-brand-primary/20 text-brand-primary rounded disabled:opacity-40 disabled:bg-brand-border disabled:text-brand-text-muted hover:bg-brand-primary/30 transition-colors focus:outline-none focus:ring-1 focus:ring-brand-primary"
          >
            Next
          </button>
          <span className="text-xs text-brand-text-muted" aria-live="polite">
            {searchMatches.length > 0
              ? `${currentMatchIndex + 1} / ${searchMatches.length}`
              : "0 / 0"}
          </span>
        </div>

        <button
          onClick={handleCopy}
          className="px-2 py-1 text-xs bg-brand-border text-brand-text-muted rounded hover:bg-brand-surface hover:text-brand-text transition-colors focus:outline-none focus:ring-1 focus:ring-brand-primary"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      {/* Code content */}
      <pre className="overflow-auto p-4 flex-grow">
        <code
          ref={codeRef}
          className={language ? `language-${language}` : ""}
        ></code>
      </pre>
    </div>
  );
};

export default CodeBlock;