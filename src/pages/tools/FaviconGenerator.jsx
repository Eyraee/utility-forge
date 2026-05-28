// src/pages/tools/FaviconGenerator.jsx
import { useState, useRef } from 'react';
import JSZip from 'jszip';
import { UploadCloud, Download, ArrowLeft, AppWindow, Package, FileCode } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FaviconGenerator() {
  const [imageSrc, setImageSrc] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const imgRef = useRef(null);

  const htmlSnippet = `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="icon" href="/favicon.ico">`;

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setImageSrc(url);

    const img = new Image();
    img.src = url;
    img.onload = () => {
      imgRef.current = img;
    };
  };

  // Helper function to extract a blob from canvas at specific dimensions
  const generateSizedBlob = (size) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      
      // Draw image scaled to fit exactly
      ctx.drawImage(imgRef.current, 0, 0, size, size);
      
      canvas.toBlob((blob) => {
        resolve(blob);
      }, 'image/png', 1.0);
    });
  };

  const generateZip = async () => {
    if (!imgRef.current) return;
    setIsProcessing(true);

    try {
      const zip = new JSZip();

      // Generate the standard sizes concurrently
      const [icon16, icon32, icon180, icon512] = await Promise.all([
        generateSizedBlob(16),
        generateSizedBlob(32),
        generateSizedBlob(180),
        generateSizedBlob(512),
      ]);

      // Add files to the ZIP
      zip.file("favicon-16x16.png", icon16);
      zip.file("favicon-32x32.png", icon32);
      zip.file("apple-touch-icon.png", icon180);
      zip.file("android-chrome-512x512.png", icon512);
      
      // Web browsers read a 32x32 png perfectly if it's named .ico
      zip.file("favicon.ico", icon32);
      
      // Include the instructions
      zip.file("instructions.html", htmlSnippet);

      // Generate and Download
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'favicon_package.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error("ZIP Generation Failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/image-opt" className="flex items-center gap-2 text-emerald-500 hover:text-emerald-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Optimization
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Favicon Package Generator</h1>

      {!imageSrc ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-emerald-300 dark:border-emerald-700/50 rounded-3xl cursor-pointer bg-emerald-50/50 dark:bg-emerald-900/10 hover:bg-emerald-100/50 dark:hover:bg-emerald-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-emerald-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload your square logo</span>
          <span className="text-sm text-slate-500 mt-2">Outputs a complete .zip package for web dev.</span>
          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center items-center text-center">
            
            <div className="bg-slate-100 dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-inner mb-8">
              <img src={imageSrc} alt="Logo" className="w-32 h-32 object-contain" />
            </div>

            <div className="space-y-4 w-full">
              <div className="flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                <span className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-400"><AppWindow className="w-4 h-4" /> Browser Tab</span>
                <span className="text-sm font-mono text-emerald-600 dark:text-emerald-500">16x16 / 32x32</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300"><AppWindow className="w-4 h-4" /> Apple Touch</span>
                <span className="text-sm font-mono text-slate-500">180x180</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300"><AppWindow className="w-4 h-4" /> Android App</span>
                <span className="text-sm font-mono text-slate-500">512x512</span>
              </div>
            </div>

          </div>

          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
            
            <div className="mb-6">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-3">
                <FileCode className="w-5 h-5 text-emerald-500" /> Auto-Generated HTML
              </h3>
              <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto custom-scrollbar border border-slate-800 shadow-inner">
                <pre className="text-xs text-emerald-400 font-mono leading-relaxed">{htmlSnippet}</pre>
              </div>
              <p className="text-xs text-slate-500 mt-3 leading-normal">This code snippet will be included in the downloaded ZIP file as <code>instructions.html</code>.</p>
            </div>

            <div className="mt-auto space-y-4">
              <button 
                onClick={generateZip} 
                disabled={isProcessing}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/30"
              >
                <Package className="w-5 h-5" /> {isProcessing ? 'Packaging...' : 'Download Full .ZIP Package'}
              </button>
              
              <button onClick={() => setImageSrc(null)} className="w-full py-3 rounded-xl font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">
                Start Over
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}