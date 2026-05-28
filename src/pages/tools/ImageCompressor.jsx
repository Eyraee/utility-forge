// src/pages/tools/ImageCompressor.jsx
import { useState } from 'react';
import JSZip from 'jszip';
import { UploadCloud, Download, ArrowLeft, Minimize, RefreshCcw, FileImage, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';
import toast from 'react-hot-toast';

export default function ImageCompressor() {
  const [files, setFiles] = useState([]);
  const [compressionLevel, setCompressionLevel] = useState(0.6); // 0.1 to 1.0 (where 0.6 is 40% quality)
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [zipBlob, setZipBlob] = useState(null);
  const [stats, setStats] = useState({ originalSize: 0, compressedSize: 0 });

  const handleFileUpload = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;
    
    // Calculate total original size
    const totalSize = selectedFiles.reduce((acc, file) => acc + file.size, 0);
    
    setFiles(selectedFiles);
    setStats({ originalSize: totalSize, compressedSize: 0 });
    setZipBlob(null);
    setProgress({ current: 0, total: selectedFiles.length });
  };

  const processCompression = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    const zip = new JSZip();
    let totalCompressedSize = 0;

    try {
      // Loop through every file in the batch
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Convert file to Image Object
        const img = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const image = new Image();
            image.src = e.target.result;
            image.onload = () => resolve(image);
            image.onerror = reject;
          };
          reader.readAsDataURL(file);
        });

        // Draw to Canvas
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        // Compress to JPEG using native browser engine
        const compressedBlob = await new Promise((resolve) => {
          canvas.toBlob((b) => resolve(b), 'image/jpeg', compressionLevel);
        });

        totalCompressedSize += compressedBlob.size;
        
        // Determine filename (replace original extension with .jpg)
        const originalName = file.name.split('.').slice(0, -1).join('.');
        zip.file(`${originalName}_minified.jpg`, compressedBlob);

        setProgress({ current: i + 1, total: files.length });
      }

      // Generate the final ZIP package
      const generatedZip = await zip.generateAsync({ type: "blob" });
      setZipBlob(generatedZip);
      setStats(prev => ({ ...prev, compressedSize: totalCompressedSize }));
      toast.success(`Successfully compressed ${files.length} files!`);

    } catch (error) {
      console.error('Batch Compression Error:', error);
      toast.error('An error occurred during compression.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!zipBlob) return;
    downloadFile(zipBlob, `compressed_batch_${Date.now()}.zip`);
    toast.success('ZIP download started!');
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const calculateSavings = () => {
    if (stats.originalSize === 0 || stats.compressedSize === 0) return 0;
    return Math.round(((stats.originalSize - stats.compressedSize) / stats.originalSize) * 100);
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in pb-12">
      <Link to="/image-opt" className="flex items-center gap-2 text-emerald-500 hover:text-emerald-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Optimization
      </Link>
      
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3">
          Batch Image Compressor <Layers className="w-6 h-6 text-emerald-500" />
        </h1>
        {files.length > 0 && (
          <span className="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-bold rounded-xl text-sm border border-emerald-200 dark:border-emerald-800">
            {files.length} File{files.length !== 1 ? 's' : ''} Queued
          </span>
        )}
      </div>

      {files.length === 0 ? (
        <label className="flex flex-col items-center justify-center w-full h-72 border-2 border-dashed border-emerald-300 dark:border-emerald-700/50 rounded-3xl cursor-pointer bg-emerald-50/50 dark:bg-emerald-900/10 hover:bg-emerald-100/50 dark:hover:bg-emerald-900/20 transition-all backdrop-blur-xl group">
          <UploadCloud className="w-14 h-14 text-emerald-500 mb-4 transform group-hover:scale-110 transition-transform duration-300" />
          <span className="text-slate-700 dark:text-slate-300 font-bold text-lg">Upload images to compress</span>
          <span className="text-sm text-slate-500 mt-2 font-medium">Select multiple JPG, PNG, or WEBP files</span>
          {/* THE MAGIC: 'multiple' attribute allows batch selecting */}
          <input type="file" multiple className="hidden" accept="image/*" onChange={handleFileUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* File Queue Viewer */}
          <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-inner h-[500px] flex flex-col">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <span className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider"><FileImage className="w-4 h-4" /> Processing Queue</span>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate max-w-[200px]">{file.name}</span>
                  <span className="text-xs text-slate-500 font-mono">{formatBytes(file.size)}</span>
                </div>
              ))}
            </div>
            
            {/* Real-time Progress Bar */}
            {isProcessing && (
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2">
                  <span>Compressing...</span>
                  <span>{progress.current} / {progress.total}</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-300 shadow-[0_0_10px_rgba(16,185,129,0.8)]" 
                    style={{ width: `${(progress.current / progress.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {/* Engine Controls */}
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center">
            
            {!zipBlob ? (
              <div className="space-y-10">
                <div>
                  <label className="flex justify-between text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
                    <span>Compression Strength</span>
                    <span className="text-emerald-500 font-mono">{Math.round((1 - compressionLevel) * 100)}%</span>
                  </label>
                  <input 
                    type="range" min="0.1" max="0.9" step="0.1" 
                    value={compressionLevel} 
                    onChange={(e) => setCompressionLevel(parseFloat(e.target.value))}
                    disabled={isProcessing}
                    className="w-full accent-emerald-500 rotate-180 cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-2 font-medium">
                    <span>Smallest File Size</span>
                    <span>Highest Quality</span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setFiles([])} disabled={isProcessing} className="flex-1 py-4 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors transform active:scale-95 disabled:opacity-50">
                    Clear Queue
                  </button>
                  <button onClick={processCompression} disabled={isProcessing} className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 shadow-lg shadow-emerald-500/30 disabled:opacity-50">
                    {isProcessing ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Minimize className="w-5 h-5" />}
                    {isProcessing ? 'Crushing Files...' : 'Batch Compress'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-8 animation-fade-in">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-6 rounded-2xl">
                    <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-2 block">Total Original</span>
                    <span className="text-2xl lg:text-3xl font-black text-slate-800 dark:text-white">{formatBytes(stats.originalSize)}</span>
                  </div>
                  <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 p-6 rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-black px-2 py-1 rounded-bl-lg">
                      -{calculateSavings()}%
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-2 block">Total Compressed</span>
                    <span className="text-2xl lg:text-3xl font-black text-slate-800 dark:text-white">{formatBytes(stats.compressedSize)}</span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => { setZipBlob(null); setFiles([]); }} className="flex-1 py-4 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors transform active:scale-95">
                    Start Over
                  </button>
                  <button onClick={handleDownload} className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 shadow-lg shadow-emerald-500/30">
                    <Download className="w-5 h-5" /> Download .ZIP
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}