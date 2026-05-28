// src/pages/tools/ImageResizer.jsx
import { useState, useRef, useEffect } from 'react';
import { Download, ArrowLeft, Maximize, RefreshCcw, UploadCloud } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';
import DragDropZone from '../../components/DragDropZone'; // <--- NEW UI
import toast from 'react-hot-toast'; // <--- NEW UX

export default function ImageResizer() {
  const [imageSrc, setImageSrc] = useState(null);
  const [originalFile, setOriginalFile] = useState(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [targetDimensions, setTargetDimensions] = useState({ width: 0, height: 0 });
  const [maintainRatio, setMaintainRatio] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const imgRef = useRef(null);

  // NEW: Updated to accept a raw file from the DragDropZone
  const handleFileDrop = (file) => {
    if (!file) return;
    setOriginalFile(file);
    const url = URL.createObjectURL(file);
    setImageSrc(url);

    const img = new Image();
    img.src = url;
    img.onload = () => {
      setDimensions({ width: img.width, height: img.height });
      setTargetDimensions({ width: img.width, height: img.height });
      imgRef.current = img;
    };
  };

  const handleWidthChange = (e) => {
    const w = parseInt(e.target.value) || 0;
    if (maintainRatio && dimensions.width) {
      const h = Math.round((w / dimensions.width) * dimensions.height);
      setTargetDimensions({ width: w, height: h });
    } else {
      setTargetDimensions((prev) => ({ ...prev, width: w }));
    }
  };

  const handleHeightChange = (e) => {
    const h = parseInt(e.target.value) || 0;
    if (maintainRatio && dimensions.height) {
      const w = Math.round((h / dimensions.height) * dimensions.width);
      setTargetDimensions({ width: w, height: h });
    } else {
      setTargetDimensions((prev) => ({ ...prev, height: h }));
    }
  };

  const processAndDownload = () => {
    if (!imgRef.current) return;
    setIsProcessing(true);

    // Simulate slight processing delay for UX weight
    setTimeout(() => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      canvas.width = targetDimensions.width;
      canvas.height = targetDimensions.height;
      
      ctx.drawImage(imgRef.current, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        const originalName = originalFile.name.split('.').slice(0, -1).join('.');
        downloadFile(blob, `${originalName}_resized.png`);
        
        // --- THE DOPAMINE HIT ---
        toast.success(`Image resized to ${canvas.width}x${canvas.height}!`);
        setIsProcessing(false);
      }, 'image/png', 1.0);
    }, 500);
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/" className="flex items-center gap-2 text-blue-500 hover:text-blue-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Image Resizer</h1>

      {!imageSrc ? (
        // --- NEW DRAG AND DROP ZONE ---
        <DragDropZone 
          onFileDrop={handleFileDrop}
          accept="image/*"
          title="Upload image to resize"
          subtitle="Drag & drop any JPG, PNG, or WEBP file"
          Icon={UploadCloud}
          color="blue"
        />
      ) : (
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1 bg-slate-100 dark:bg-slate-800/50 rounded-2xl flex items-center justify-center p-4 min-h-[300px] border border-slate-200 dark:border-slate-700">
              <img 
                src={imageSrc} 
                alt="Preview" 
                className="max-w-full max-h-[400px] object-contain drop-shadow-lg" 
              />
            </div>
            
            <div className="w-full md:w-80 flex flex-col space-y-6">
              <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-900/30">
                <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase mb-1">Original Size</p>
                <p className="text-lg font-black text-slate-800 dark:text-white">{dimensions.width} <span className="text-slate-400 font-medium text-sm mx-1">x</span> {dimensions.height}px</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Target Width (px)</label>
                <input 
                  type="number" 
                  value={targetDimensions.width} 
                  onChange={handleWidthChange}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Target Height (px)</label>
                <input 
                  type="number" 
                  value={targetDimensions.height} 
                  onChange={handleHeightChange}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <input 
                  type="checkbox" 
                  checked={maintainRatio} 
                  onChange={(e) => setMaintainRatio(e.target.checked)}
                  className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 bg-transparent"
                />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Constrain Proportions</span>
              </label>

              <div className="flex gap-4 pt-4 mt-auto">
                <button onClick={() => setImageSrc(null)} disabled={isProcessing} className="flex-1 py-4 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors disabled:opacity-50">
                  Cancel
                </button>
                <button onClick={processAndDownload} disabled={isProcessing} className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/30 disabled:opacity-50">
                  {isProcessing ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Maximize className="w-5 h-5" />}
                  {isProcessing ? 'Processing...' : 'Resize Image'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}