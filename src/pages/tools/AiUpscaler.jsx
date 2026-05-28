// src/pages/tools/AiUpscaler.jsx
import { useState, useRef } from 'react';
import { UploadCloud, Download, ArrowLeft, Sparkles, ZoomIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';
import toast from 'react-hot-toast';
import CompareSlider from '../../components/CompareSlider'; // <-- NEW SLIDER

export default function AiUpscaler() {
  const [imageSrc, setImageSrc] = useState(null);
  const [originalFile, setOriginalFile] = useState(null);
  const [scaleMultiplier, setScaleMultiplier] = useState(2);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedBlob, setProcessedBlob] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const imgRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setOriginalFile(file);
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setPreviewUrl(null);
    setProcessedBlob(null);

    const img = new Image();
    img.src = url;
    img.onload = () => {
      imgRef.current = img;
    };
  };

  const applySharpening = (ctx, width, height) => {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const side = Math.round(Math.sqrt(9));
    const halfSide = Math.floor(side / 2);
    
    const kernel = [
       0, -1,  0,
      -1,  5, -1,
       0, -1,  0
    ];

    const src = new Uint8ClampedArray(data);
    const sw = width;
    const sh = height;

    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const dstOff = (y * sw + x) * 4;
        let r = 0, g = 0, b = 0;

        for (let cy = 0; cy < side; cy++) {
          for (let cx = 0; cx < side; cx++) {
            const scy = y + cy - halfSide;
            const scx = x + cx - halfSide;
            if (scy >= 0 && scy < sh && scx >= 0 && scx < sw) {
              const srcOff = (scy * sw + scx) * 4;
              const wt = kernel[cy * side + cx];
              r += src[srcOff] * wt;
              g += src[srcOff + 1] * wt;
              b += src[srcOff + 2] * wt;
            }
          }
        }
        data[dstOff] = r;
        data[dstOff + 1] = g;
        data[dstOff + 2] = b;
      }
    }
    ctx.putImageData(imageData, 0, 0);
  };

  const processUpscale = () => {
    if (!imgRef.current) return;
    setIsProcessing(true);

    // Simulated timeout to show off the new Skeleton Scanner UX
    setTimeout(() => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = imgRef.current;

      const targetWidth = img.width * scaleMultiplier;
      const targetHeight = img.height * scaleMultiplier;

      canvas.width = targetWidth;
      canvas.height = targetHeight;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      applySharpening(ctx, targetWidth, targetHeight);

      canvas.toBlob((blob) => {
        setProcessedBlob(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        setIsProcessing(false);
        toast.success(`Image successfully upscaled by ${scaleMultiplier}x!`);
      }, 'image/png', 1.0);
    }, 1500); 
  };

  const handleDownload = () => {
    if (processedBlob && originalFile) {
      const originalName = originalFile.name.split('.').slice(0, -1).join('.');
      downloadFile(processedBlob, `${originalName}_${scaleMultiplier}x_upscaled.png`);
      toast.success('Download starting...');
    }
  };

  return (
    <>
      <style>{`
        @keyframes scan {
          0% { top: -10%; }
          50% { top: 110%; }
          100% { top: -10%; }
        }
        .animate-scan {
          animation: scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>

      <div className="max-w-5xl mx-auto animation-fade-in">
        <Link to="/advanced-ai" className="flex items-center gap-2 text-purple-500 hover:text-purple-600 mb-6 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Advanced AI
        </Link>
        
        <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
          Smart Image Upscaler <Sparkles className="w-6 h-6 text-purple-500" />
        </h1>

        {!imageSrc ? (
          <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-purple-300 dark:border-purple-700/50 rounded-3xl cursor-pointer bg-purple-50/50 dark:bg-purple-900/10 hover:bg-purple-100/50 dark:hover:bg-purple-900/20 transition-all backdrop-blur-xl">
            <UploadCloud className="w-12 h-12 text-purple-500 mb-4" />
            <span className="text-slate-600 dark:text-slate-400 font-medium">Upload low-res image to enhance</span>
            <span className="text-sm text-slate-500 mt-2">Uses algorithmic edge-reconstruction.</span>
            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
          </label>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Visual Output Area */}
            <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-4 flex flex-col items-center justify-center border border-slate-200 dark:border-slate-800 shadow-inner h-[500px] overflow-hidden relative">
              
              {isProcessing ? (
                // --- NEW SKELETON SCANNER UX ---
                <div className="relative w-full h-full flex items-center justify-center">
                  <img src={imageSrc} alt="Processing" className="max-w-full max-h-full object-contain opacity-40 blur-sm" />
                  <div className="absolute inset-0 bg-purple-900/20 mix-blend-overlay"></div>
                  {/* The Scanning Laser */}
                  <div className="absolute left-0 right-0 h-1 bg-purple-400 shadow-[0_0_20px_rgba(168,85,247,1)] animate-scan z-20"></div>
                  <div className="absolute z-30 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-white font-bold tracking-widest uppercase text-sm border border-purple-500/30">
                    Reconstructing Pixels...
                  </div>
                </div>
              ) : previewUrl ? (
                // --- NEW BEFORE/AFTER SLIDER ---
                <CompareSlider original={imageSrc} modified={previewUrl} />
              ) : (
                <img src={imageSrc} alt="Original Preview" className="max-w-full max-h-full object-contain opacity-50 blur-[1px]" />
              )}
            </div>

            <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center space-y-8">
              
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <ZoomIn className="w-5 h-5 text-purple-500" /> Original Size
                </span>
                <span className="font-mono text-sm text-slate-500">
                  {imgRef.current?.width || 0} x {imgRef.current?.height || 0}
                </span>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">Select Upscale Multiplier</label>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setScaleMultiplier(2)}
                    disabled={isProcessing || previewUrl}
                    className={`flex-1 py-4 rounded-xl font-black text-lg transition-all transform active:scale-95 ${scaleMultiplier === 2 ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50'}`}
                  >
                    2x
                  </button>
                  <button 
                    onClick={() => setScaleMultiplier(4)}
                    disabled={isProcessing || previewUrl}
                    className={`flex-1 py-4 rounded-xl font-black text-lg transition-all transform active:scale-95 ${scaleMultiplier === 4 ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50'}`}
                  >
                    4x
                  </button>
                </div>
              </div>

              {!previewUrl ? (
                <button 
                  onClick={processUpscale} 
                  disabled={isProcessing}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 shadow-lg shadow-purple-500/30 disabled:opacity-50 mt-4"
                >
                  <Sparkles className="w-5 h-5" /> {isProcessing ? 'Enhancing...' : 'Enhance & Upscale'}
                </button>
              ) : (
                <div className="flex gap-4 mt-4">
                  <button onClick={() => { setImageSrc(null); setPreviewUrl(null); }} className="flex-1 py-4 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-all transform active:scale-95">
                    Clear
                  </button>
                  <button onClick={handleDownload} className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 shadow-lg shadow-emerald-500/30">
                    <Download className="w-5 h-5" /> Download HD File
                  </button>
                </div>
              )}

            </div>
          </div>
        )}
      </div>
    </>
  );
}