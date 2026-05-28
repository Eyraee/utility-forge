// src/components/DragDropZone.jsx
import { useState, useRef } from 'react';

export default function DragDropZone({ 
  onFileDrop, 
  accept = "*", 
  title = "Upload file", 
  subtitle = "Drag and drop or click to browse",
  Icon,
  color = "blue"
}) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Safe Color Mapping for Tailwind JIT Compiler
  const colorMaps = {
    blue: {
      base: 'border-blue-300 dark:border-blue-700/50 bg-blue-50/50 dark:bg-blue-900/10 hover:bg-blue-100/50 dark:hover:bg-blue-900/20 text-blue-500',
      active: 'border-blue-500 dark:border-blue-400 bg-blue-100 dark:bg-blue-900/30 ring-4 ring-blue-500/20 scale-[1.02]'
    },
    emerald: {
      base: 'border-emerald-300 dark:border-emerald-700/50 bg-emerald-50/50 dark:bg-emerald-900/10 hover:bg-emerald-100/50 dark:hover:bg-emerald-900/20 text-emerald-500',
      active: 'border-emerald-500 dark:border-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 ring-4 ring-emerald-500/20 scale-[1.02]'
    },
    purple: {
      base: 'border-purple-300 dark:border-purple-700/50 bg-purple-50/50 dark:bg-purple-900/10 hover:bg-purple-100/50 dark:hover:bg-purple-900/20 text-purple-500',
      active: 'border-purple-500 dark:border-purple-400 bg-purple-100 dark:bg-purple-900/30 ring-4 ring-purple-500/20 scale-[1.02]'
    },
    orange: {
      base: 'border-orange-300 dark:border-orange-700/50 bg-orange-50/50 dark:bg-orange-900/10 hover:bg-orange-100/50 dark:hover:bg-orange-900/20 text-orange-500',
      active: 'border-orange-500 dark:border-orange-400 bg-orange-100 dark:bg-orange-900/30 ring-4 ring-orange-500/20 scale-[1.02]'
    },
    rose: {
      base: 'border-rose-300 dark:border-rose-700/50 bg-rose-50/50 dark:bg-rose-900/10 hover:bg-rose-100/50 dark:hover:bg-rose-900/20 text-rose-500',
      active: 'border-rose-500 dark:border-rose-400 bg-rose-100 dark:bg-rose-900/30 ring-4 ring-rose-500/20 scale-[1.02]'
    },
    slate: {
      base: 'border-slate-300 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-100/50 dark:hover:bg-slate-900/20 text-slate-500',
      active: 'border-slate-500 dark:border-slate-400 bg-slate-100 dark:bg-slate-900/30 ring-4 ring-slate-500/20 scale-[1.02]'
    }
  };

  const styles = colorMaps[color] || colorMaps.blue;
  const currentStyle = isDragging ? styles.active : styles.base;

  // Drag Physics Handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileDrop(e.dataTransfer.files[0]); // Pass the exact file back to the tool
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileDrop(e.target.files[0]);
    }
  };

  return (
    <div 
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300 ease-out backdrop-blur-xl ${currentStyle}`}
    >
      <Icon className={`w-12 h-12 mb-4 transition-transform duration-300 ${isDragging ? 'animate-bounce scale-125' : ''}`} />
      <span className="text-slate-700 dark:text-slate-300 font-bold text-lg">
        {isDragging ? 'Drop it to process!' : title}
      </span>
      <span className="text-sm text-slate-500 mt-2 font-medium">{subtitle}</span>
      <input 
        type="file" 
        ref={fileInputRef}
        className="hidden" 
        accept={accept} 
        onChange={handleChange} 
      />
    </div>
  );
}