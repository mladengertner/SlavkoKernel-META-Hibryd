

import React from 'react';
import { FileCategory } from '../../utils/fileUtils';

// FileIcon component to display type-specific icons
export const FileIcon: React.FC<{ category: FileCategory }> = ({ category }) => {
  let iconSvg: React.ReactElement;
  let colorClass: string = 'text-brand-text-muted'; // Default color

  switch (category) {
    case 'image':
      iconSvg = (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
      );
      colorClass = 'text-brand-accent-green'; // Green for images
      break;
    case 'markdown':
      iconSvg = (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 16.5 3 12l3-4.5"/><path d="M18 16.5 21 12l-3-4.5"/><path d="M14.5 4l-5 16"/></svg>
      );
      colorClass = 'text-brand-primary'; // Blue for markdown
      break;
    case 'text':
      iconSvg = (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
      );
      colorClass = 'text-brand-text-muted'; // Muted for plain text
      break;
    case 'code':
      iconSvg = (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>
      );
      colorClass = 'text-brand-accent-orange'; // Orange for code files
      break;
    default:
      iconSvg = (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8.5L4 6.5Z"/><path d="M14.5 2v6H22"/><path d="M10 12H6"/><path d="M18 12H6"/><path d="M18 16H6"/></svg>
      );
      colorClass = 'text-brand-text-muted'; // Default for other types
      break;
  }
  return <span className={`mr-2 flex-shrink-0 ${colorClass}`}>{iconSvg}</span>;
};