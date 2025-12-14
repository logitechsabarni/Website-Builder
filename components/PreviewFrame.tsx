import React, { useEffect, useRef, useState } from 'react';
import { FileNode } from '../types';
import { RefreshCw, ExternalLink } from 'lucide-react';

interface PreviewFrameProps {
  files: FileNode[];
  refreshTrigger: number;
}

const PreviewFrame: React.FC<PreviewFrameProps> = ({ files, refreshTrigger }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [key, setKey] = useState(0);

  useEffect(() => {
    // Re-render iframe when trigger changes or files update
    setKey(prev => prev + 1);
  }, [refreshTrigger, files]);

  const getDocContent = () => {
    const htmlFile = files.find(f => f.name === 'index.html');
    if (!htmlFile) return '<div style="color: #666; font-family: sans-serif; display: flex; height: 100vh; align-items: center; justify-content: center;">Waiting for index.html...</div>';

    let content = htmlFile.content;

    // Inject CSS
    const cssFiles = files.filter(f => f.name.endsWith('.css'));
    cssFiles.forEach(css => {
      content = content.replace('</head>', `<style>${css.content}</style></head>`);
    });

    // Inject JS
    const jsFiles = files.filter(f => f.name.endsWith('.js'));
    jsFiles.forEach(js => {
      // Remove external script tags referencing these files to avoid 404s
      const scriptTagRegex = new RegExp(`<script[^>]*src=["']${js.name}["'][^>]*>.*?</script>`, 'gi');
      content = content.replace(scriptTagRegex, '');
      // Inject inline
      content = content.replace('</body>', `<script>${js.content}</script></body>`);
    });

    return content;
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-lg overflow-hidden">
      <div className="bg-gray-100 border-b border-gray-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2 w-full max-w-xl">
          <div className="flex gap-1.5 mr-4">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
          </div>
          <div className="flex-1 bg-white rounded-md border border-gray-300 px-3 py-1 text-xs text-gray-500 font-mono flex items-center justify-between">
            <span>localhost:3000</span>
            <RefreshCw className="w-3 h-3 text-gray-400 cursor-pointer hover:text-gray-600" onClick={() => setKey(prev => prev + 1)} />
          </div>
        </div>
      </div>
      <div className="flex-1 relative bg-white">
        <iframe
          key={key}
          title="preview"
          srcDoc={getDocContent()}
          className="w-full h-full border-none"
          sandbox="allow-scripts allow-modals"
        />
      </div>
    </div>
  );
};

export default PreviewFrame;
