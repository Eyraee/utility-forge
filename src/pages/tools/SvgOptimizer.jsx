// src/pages/tools/SvgOptimizer.jsx
import { useState } from 'react';
import { UploadCloud, Download, ArrowLeft, Code, FileJson } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function SvgOptimizer() {
  const [svgFile, setSvgFile] = useState(null);
  const [originalCode, setOriginalCode] = useState('');
  const [optimizedCode, setOptimizedCode] = useState('');
  const [stats, setStats] = useState({ original: 0, optimized: 0 });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file || file.type !== 'image/svg+xml') return;

    setSvgFile(file);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      setOriginalCode(text);
      setStats((prev) => ({ ...prev, original: new Blob([text]).size }));
      optimizeSvg(text);
    };
    reader.readAsText(file);
  };

  const optimizeSvg = (code) => {
    let cleanCode = code;

    // Array of Regex patterns to strip out (Bypasses the IDE chaining glitch)
    const removalPatterns = [
      /<\?xml.*?\?>/g,               // Strip XML declarations
      /<!DOCTYPE[\s\S]*?>/g,         // Strip Doctypes
      //g,            // Strip HTML/XML Comments
      /xmlns:sketch=".*?"/g,         // Strip Sketch namespaces
      /xmlns:inkscape=".*?"/g,       // Strip Inkscape namespaces
      /xmlns:sodipodi=".*?"/g,       // Strip Sodipodi namespaces
      /sketch:type=".*?"/g,          // Strip Sketch metadata tags
      /inkscape:version=".*?"/g,     // Strip Inkscape metadata tags
      /<g>\s*<\/g>/g                 // Strip empty group tags
    ];

    // Apply all removal patterns cleanly
    removalPatterns.forEach(pattern => {
      cleanCode = cleanCode.replace(pattern, '');
    });

    // Minify the remaining whitespace
    cleanCode = cleanCode.replace(/>\s+</g, '><').trim();

    setOptimizedCode(cleanCode);
    setStats((prev) => ({ ...prev, optimized: new Blob([cleanCode]).size }));
    setIsProcessing(false);
  };

  const handleDownload = () => {
    if (!optimizedCode) return;
    const blob = new Blob([optimizedCode], { type: 'image/svg+xml' });
    downloadFile(blob, `optimized_${svgFile.name}`);
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const calculateSavings = () => {
    if (stats.original === 0) return 0;
    return Math.round(((stats.original - stats.optimized) / stats.original) * 100);
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in">
      <Link to="/image-opt" className="flex items-center gap-2 text-teal-500 hover:text-teal-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Optimization
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">SVG Code Optimizer</h1>

      {!svgFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-teal-300 dark:border-teal-700/50 rounded-3xl cursor-pointer bg-teal-50/50 dark:bg-teal-900/10 hover:bg-teal-100/50 dark:hover:bg-teal-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-teal-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload .svg file to minify</span>
          <span className="text-sm text-slate-500 mt-2">Removes editor bloat and minifies paths safely.</span>
          <input type="file" className="hidden" accept=".svg, image/svg+xml" onChange={handleFileUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Data Output Visualizer */}
          <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-inner h-[500px] flex flex-col font-mono">
            <div className="flex items-center justify-between text-slate-400 mb-4 pb-4 border-b border-slate-800">
              <span className="flex items-center gap-2"><Code className="w-4 h-4" /> Raw Output</span>
              <span className="text-xs bg-slate-800 px-2 py-1 rounded">Read-Only</span>
            </div>
            <textarea 
              value={optimizedCode} 
              readOnly 
              className="flex-1 w-full bg-transparent text-teal-400 text-sm outline-none resize-none custom-scrollbar leading-relaxed"
            />
          </div>

          {/* Stats & Actions */}
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
            
            <div className="flex items-center gap-4 mb-8">
              <div className="bg-teal-100 dark:bg-teal-900/20 p-4 rounded-2xl">
                <FileJson className="w-8 h-8 text-teal-500" />
              </div>
              <div className="overflow-hidden">
                <h3 className="font-bold text-slate-800 dark:text-white truncate">{svgFile.name}</h3>
                <p className="text-sm font-bold text-teal-600 dark:text-teal-400">Minified Successfully</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-4 rounded-2xl flex flex-col items-center justify-center">
                <span className="text-xs font-bold text-red-500 uppercase tracking-widest mb-1">Original</span>
                <span className="text-2xl font-black text-slate-800 dark:text-white">{formatBytes(stats.original)}</span>
              </div>
              <div className="bg-teal-50 dark:bg-teal-900/10 border border-teal-100 dark:border-teal-900/30 p-4 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-teal-500 text-white text-[10px] font-black px-2 py-1 rounded-bl-lg">
                  -{calculateSavings()}%
                </div>
                <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-widest mb-1">Optimized</span>
                <span className="text-2xl font-black text-slate-800 dark:text-white">{formatBytes(stats.optimized)}</span>
              </div>
            </div>

            <div className="mt-auto space-y-4">
              <button 
                onClick={handleDownload} 
                disabled={isProcessing}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-teal-500/30"
              >
                <Download className="w-5 h-5" /> Download Minified SVG
              </button>
              
              <button onClick={() => setSvgFile(null)} className="w-full py-3 rounded-xl font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">
                Optimize Another
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}