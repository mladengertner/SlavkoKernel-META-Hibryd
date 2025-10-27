import React, { useMemo } from 'react';
import { GeneratedFile } from '../../types/orchestration';
import { categorizeFile, FileCategory } from '../../utils/fileUtils';

interface PreviewPaneProps {
  file: GeneratedFile;
}

const SimpleMarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  const renderedElements = useMemo(() => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let listItems: { html: string; type: 'ul' | 'ol' }[] = [];

    const flushList = () => {
      if (listItems.length > 0) {
        const ListTag = listItems[0].type === 'ol' ? 'ol' : 'ul';
        elements.push(
          <ListTag key={`list-${elements.length}`} className="list-disc list-inside space-y-1">
            {listItems.map((item, i) => (
              <li key={i} dangerouslySetInnerHTML={{ __html: item.html }} />
            ))}
          </ListTag>
        );
        listItems = [];
      }
    };

    lines.forEach((line, index) => {
      // Basic inline replacements (safer than full HTML parsing)
      let processedLine = line
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/__(.*?)__/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/_(.*?)_/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
      
      if (line.startsWith('### ')) {
        flushList();
        elements.push(<h3 key={index} className="text-xl font-semibold mt-4 mb-2" dangerouslySetInnerHTML={{ __html: processedLine.substring(4) }} />);
      } else if (line.startsWith('## ')) {
        flushList();
        elements.push(<h2 key={index} className="text-2xl font-bold mt-5 mb-3" dangerouslySetInnerHTML={{ __html: processedLine.substring(3) }} />);
      } else if (line.startsWith('# ')) {
        flushList();
        elements.push(<h1 key={index} className="text-3xl font-bold mt-6 mb-4" dangerouslySetInnerHTML={{ __html: processedLine.substring(2) }} />);
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        listItems.push({ html: processedLine.substring(2), type: 'ul' });
      } else if (line.match(/^\d+\. /)) {
        listItems.push({ html: processedLine.substring(line.indexOf('.') + 2), type: 'ol' });
      } else if (line.trim() === '') {
        flushList();
        elements.push(<br key={index} />);
      } else {
        flushList();
        elements.push(<p key={index} className="mb-2" dangerouslySetInnerHTML={{ __html: processedLine }} />);
      }
    });
    flushList(); // Flush any remaining list items at the end
    return elements;
  }, [content]);

  return <div className="prose prose-invert max-w-none p-4">{renderedElements}</div>;
};

const PreviewPane: React.FC<PreviewPaneProps> = ({ file }) => {
  const fileCategory = categorizeFile(file.path);

  const renderContent = () => {
    switch (fileCategory) {
      case FileCategory.IMAGE:
        return <img src={file.content} alt={file.path} className="max-w-full h-auto object-contain mx-auto my-auto" />;
      case FileCategory.MARKDOWN:
        return <SimpleMarkdownRenderer content={file.content} />;
      case FileCategory.TEXT:
      case FileCategory.CODE:
      case FileCategory.OTHER:
      default:
        // For text, code, or other unknown types, display as plain text
        return (
          <div className="p-4 overflow-auto bg-brand-bg text-brand-text-muted text-sm whitespace-pre-wrap font-mono">
            {file.content}
          </div>
        );
    }
  };

  return (
    <div className="flex-1 overflow-auto bg-brand-surface flex items-center justify-center p-4">
      {renderContent()}
    </div>
  );
};

export default PreviewPane;