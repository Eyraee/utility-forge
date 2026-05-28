// src/components/CommandPalette.jsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, X, Crop, RefreshCw, FlipHorizontal, Maximize, LayoutGrid, User, Palette,
  Minimize, ArrowRightLeft, Smartphone, FileCode, AppWindow, Eraser, ScanText, 
  ShieldMinus, Sparkles, Wand2, CopyPlus, Scissors, FileX, RotateCw, ImagePlus, 
  FileImage, FileText, FileSpreadsheet, Code2, Droplet, Minimize2, Lock, Unlock, PenTool 
} from 'lucide-react';

// Master Dictionary of all 30+ Tools
const ALL_TOOLS = [
  // Image Mod
  { name: 'Crop Image', icon: Crop, path: '/crop', category: 'Image Mod' },
  { name: 'Rotate Image', icon: RefreshCw, path: '/rotate', category: 'Image Mod' },
  { name: 'Flip Image', icon: FlipHorizontal, path: '/flip', category: 'Image Mod' },
  { name: 'Image Resizer', icon: Maximize, path: '/resize', category: 'Image Mod' },
  { name: 'Collage Maker', icon: LayoutGrid, path: '/collage', category: 'Image Mod' },
  { name: 'Image Watermark', icon: Droplet, path: '/watermark', category: 'Image Mod' },
  { name: 'Profile Pic Maker', icon: User, path: '/pfp-maker', category: 'Image Mod' },
  { name: 'Color Extractor', icon: Palette, path: '/color-extract', category: 'Image Mod' },
  
  // Image Opt
  { name: 'Image Compressor', icon: Minimize, path: '/compressor', category: 'Image Opt' },
  { name: 'Format Converter', icon: ArrowRightLeft, path: '/format-converter', category: 'Image Opt' },
  { name: 'HEIC to JPG', icon: Smartphone, path: '/heic-to-jpg', category: 'Image Opt' },
  { name: 'SVG Optimizer', icon: FileCode, path: '/svg-optimizer', category: 'Image Opt' },
  { name: 'Favicon Generator', icon: AppWindow, path: '/favicon-generator', category: 'Image Opt' },
  
  // Advanced AI
  { name: 'Background Remover', icon: Eraser, path: '/bg-remover', category: 'Advanced AI' },
  { name: 'OCR Text Extractor', icon: ScanText, path: '/ocr', category: 'Advanced AI' },
  { name: 'EXIF Stripper', icon: ShieldMinus, path: '/exif-stripper', category: 'Advanced AI' },
  { name: 'AI Upscaler', icon: Sparkles, path: '/ai-upscaler', category: 'Advanced AI' },
  { name: 'Cinematic Blur', icon: Wand2, path: '/blur-background', category: 'Advanced AI' },
  
  // PDF Mod
  { name: 'Merge PDFs', icon: CopyPlus, path: '/merge-pdf', category: 'PDF Mod' },
  { name: 'Split PDF', icon: Scissors, path: '/split-pdf', category: 'PDF Mod' },
  { name: 'Delete PDF Pages', icon: FileX, path: '/delete-pdf-pages', category: 'PDF Mod' },
  { name: 'Rotate PDF Pages', icon: RotateCw, path: '/rotate-pdf', category: 'PDF Mod' },
  { name: 'Organize PDF', icon: LayoutGrid, path: '/organize-pdf', category: 'PDF Mod' },
  
  // PDF Convert
  { name: 'Image to PDF', icon: ImagePlus, path: '/image-to-pdf', category: 'PDF Convert' },
  { name: 'PDF to Image', icon: FileImage, path: '/pdf-to-image', category: 'PDF Convert' },
  { name: 'PDF to Word', icon: FileText, path: '/pdf-to-word', category: 'PDF Convert' },
  { name: 'PDF to Excel', icon: FileSpreadsheet, path: '/pdf-to-excel', category: 'PDF Convert' },
  { name: 'HTML to PDF', icon: Code2, path: '/html-to-pdf', category: 'PDF Convert' },
  
  // PDF Security
  { name: 'Watermark PDF', icon: Droplet, path: '/watermark-pdf', category: 'PDF Security' },
  { name: 'Compress PDF', icon: Minimize2, path: '/compress-pdf', category: 'PDF Security' },
  { name: 'Encrypt PDF', icon: Lock, path: '/encrypt-pdf', category: 'PDF Security' },
  { name: 'Unlock PDF', icon: Unlock, path: '/unlock-pdf', category: 'PDF Security' },
  { name: 'E-Sign PDF', icon: PenTool, path: '/esign-pdf', category: 'PDF Security' },
];

// PROPS ADDED: Now Layout.jsx controls if it's open or closed
export default function CommandPalette({ isOpen, setIsOpen }) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Keyboard shortcut listener remains active globally
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filteredTools = query === '' 
    ? [] 
    : ALL_TOOLS.filter((tool) => tool.name.toLowerCase().includes(query.toLowerCase()) || tool.category.toLowerCase().includes(query.toLowerCase()));

  const handleModalKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredTools.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredTools.length) % filteredTools.length);
    }
    if (e.key === 'Enter' && filteredTools.length > 0) {
      e.preventDefault();
      navigate(filteredTools[activeIndex].path);
      setIsOpen(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] sm:pt-[20vh] px-4 animation-fade-in">
      <div 
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      ></div>

      <div className="relative w-full max-w-2xl bg-[#0f172a] border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col transform transition-all">
        <div className="flex items-center px-4 py-4 border-b border-slate-700/50">
          <Search className="w-6 h-6 text-slate-400 mr-3" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent text-white text-lg outline-none placeholder-slate-500"
            placeholder="Search tools... (e.g., 'blur' or 'pdf')"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleModalKeyDown}
          />
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-500 bg-slate-800 px-2 py-1 rounded">ESC</span>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {query === '' ? (
          <div className="py-12 text-center text-slate-500">
            <p>Start typing to find a tool.</p>
          </div>
        ) : filteredTools.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            <p>No tools found for "{query}".</p>
          </div>
        ) : (
          <div className="max-h-[60vh] overflow-y-auto p-2 custom-scrollbar">
            {filteredTools.map((tool, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={tool.path}
                  onClick={() => {
                    navigate(tool.path);
                    setIsOpen(false);
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors text-left ${
                    isActive ? 'bg-blue-600/20 text-blue-400' : 'text-slate-300 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <tool.icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
                    <span className="font-semibold text-white">{tool.name}</span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${isActive ? 'bg-blue-600/30 text-blue-300' : 'bg-slate-800 text-slate-500'}`}>
                    {tool.category}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}