import React from 'react';
import { FileNode } from '../types';
import { FileCode2, FileJson, FileType, FolderOpen, Loader2 } from 'lucide-react';

interface FileExplorerProps {
  files: FileNode[];
  selectedFile: string | null;
  onSelectFile: (path: string) => void;
}

const FileExplorer: React.FC<FileExplorerProps> = ({ files, selectedFile, onSelectFile }) => {
  const getIcon = (name: string) => {
    if (name.endsWith('.html')) return <FileCode2 className="w-4 h-4 text-orange-500" />;
    if (name.endsWith('.css')) return <FileType className="w-4 h-4 text-blue-500" />;
    if (name.endsWith('.js') || name.endsWith('.ts')) return <FileCode2 className="w-4 h-4 text-yellow-500" />;
    if (name.endsWith('.json')) return <FileJson className="w-4 h-4 text-green-500" />;
    return <FileCode2 className="w-4 h-4 text-gray-500" />;
  };

  return (
    <div className="h-full bg-[#0c0c0e] border border-gray-800 rounded-lg flex flex-col">
      <div className="px-4 py-3 border-b border-gray-800 bg-[#18181b] flex items-center gap-2">
        <FolderOpen className="w-4 h-4 text-gray-400" />
        <span className="text-gray-400 font-medium text-sm">Project Files</span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2">
        {files.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-600 text-sm gap-2">
            <span>No files generated yet</span>
          </div>
        ) : (
          <div className="space-y-1">
            {files.map((file) => (
              <button
                key={file.path}
                onClick={() => onSelectFile(file.path)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors group ${
                  selectedFile === file.path 
                    ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                    : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  {getIcon(file.name)}
                  <span>{file.name}</span>
                </div>
                {file.status === 'generating' && (
                  <Loader2 className="w-3 h-3 animate-spin text-blue-500" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FileExplorer;
