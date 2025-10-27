import { GeneratedFile } from '../types/orchestration';

export enum FileCategory {
    IMAGE = 'image',
    MARKDOWN = 'markdown',
    TEXT = 'text',
    CODE = 'code',
    OTHER = 'other',
}

export interface FileTreeNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileTreeNode[];
  fileData?: GeneratedFile;
}

export const categorizeFile = (filePath: string): FileCategory => {
    const extension = filePath.split('.').pop()?.toLowerCase() || '';
    if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(extension)) {
        return FileCategory.IMAGE;
    }
    if (['md', 'mdx'].includes(extension)) {
        return FileCategory.MARKDOWN;
    }
    if (['js', 'jsx', 'ts', 'tsx', 'py', 'java', 'c', 'cpp', 'cs', 'go', 'rb', 'php', 'html', 'css', 'scss', 'less', 'json', 'xml', 'yaml', 'yml', 'sh', 'bat', 'gitignore'].includes(extension)) {
        return FileCategory.CODE;
    }
    if (['txt', 'log'].includes(extension)) {
        return FileCategory.TEXT;
    }
    return FileCategory.OTHER;
};

export const buildFileTree = (files: GeneratedFile[]): FileTreeNode => {
  const root: FileTreeNode = { name: 'root', path: '', type: 'folder', children: [] };

  files.forEach(file => {
    const pathParts = file.path.split('/');
    let currentNode = root;

    pathParts.forEach((part, index) => {
      const isLastPart = index === pathParts.length - 1;
      let childNode = currentNode.children?.find(child => child.name === part);

      if (!childNode) {
        childNode = {
          name: part,
          path: pathParts.slice(0, index + 1).join('/'),
          type: isLastPart ? 'file' : 'folder',
          ...(isLastPart ? { fileData: file } : { children: [] }),
        };
        currentNode.children?.push(childNode);
      }
      currentNode = childNode;
    });
  });

  return root;
};

export const filterFileTree = (node: FileTreeNode, searchTerm: string): FileTreeNode => {
    if (!searchTerm) return node;

    const term = searchTerm.toLowerCase();

    // If it's a file, check if it matches
    if (node.type === 'file') {
        return node.name.toLowerCase().includes(term) ? node : null!;
    }

    // If it's a folder, filter its children
    if (node.type === 'folder' && node.children) {
        const filteredChildren = node.children
            .map(child => filterFileTree(child, searchTerm))
            .filter(Boolean) as FileTreeNode[]; // Filter out nulls

        // Keep the folder if its name matches or if it has any filtered children
        if (node.name.toLowerCase().includes(term) || filteredChildren.length > 0) {
            return {
                ...node,
                children: node.name.toLowerCase().includes(term) ? node.children : filteredChildren, // If folder name matches, keep all children
            };
        }
    }
    
    return null!; // Return null if no match
};

export const collectFileNodes = (node: FileTreeNode): FileTreeNode[] => {
    if (!node) return [];
    if (node.type === 'file') {
        return [node];
    }
    if (node.children) {
        return node.children.flatMap(collectFileNodes);
    }
    return [];
};