// src/pages/tools/BlurBackground.jsx
import { useState, useRef, useEffect } from 'react';
import { removeBackground } from '@imgly/background-removal';
import { UploadCloud, Download, ArrowLeft, Wand2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function BlurBackground() {
  const [originalUrl, setOriginalUrl] = useState(null);
  const [foregroundUrl, setForegroundUrl] = useState(null);
  const [blurAmount, setBlurAmount] = useState(15);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  
  const canvasRef = useRef(null);
  const origImgRef = useRef(null);
  const fgImgRef = useRef(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setOriginalUrl(url);
    setForegroundUrl(null);
    setIsProcessing(true);
    setProgressMsg('AI Analyzing Depth Map...');

    try {
      // 1. Extract the sharp foreground subject
      const fgBlob = await removeBackground(file, {
        progress: (key) => {
          if (key === 'compute:inference') setProgressMsg('Isolating Subject...');
        }
      });
      
      const fgUrl = URL.createObjectURL(fgBlob);
      setForegroundUrl(fgUrl);

      // 2. Load both images into memory for the Canvas Engine
      const origImg = new Image();
      origImg.src = url;
      origImg.onload = () => { origImgRef.current = origImg; attemptRender(); };

      const fgImg = new Image();
      fgImg.src = fgUrl;
      fgImg.onload = () => { fgImgRef.current = fgImg; attemptRender(); };

    } catch (error) {
      console.error('AI Processing Error:', error);
      setProgressMsg('Error computing depth map.');
    } finally {
      setIsProcessing(false);
    }
  };

  const attemptRender = () => {
    if (origImgRef.current && fgImgRef.current) {
      drawCanvas();
    }
  };

  const drawCanvas = () => {
    if (!origImgRef.current || !fgImgRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const origImg = origImgRef.current;
    const fgImg = fgImgRef.current;

    canvas.width = origImg.width;
    canvas.height = origImg.height;

    // Clear previous
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Step 1: Draw the original image with a heavy blur filter
    ctx.filter = `blur(${blurAmount}px)`;
    ctx.drawImage(origImg, 0, 0);

    // Step 2: Remove the blur filter and draw the sharp foreground subject over it
    ctx.filter = 'none';
    ctx.drawImage(fgImg, 0, 0);
  };

  // Re-render the canvas natively whenever the user moves the blur slider
  useEffect(() => {
    drawCanvas();
  }, [blurAmount]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      downloadFile(blob, 'cinematic_blur.png');
    }, 'image/png', 1.0);
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in">
      <Link to="/advanced-ai" className="flex items-center gap-2 text-pink-500 hover:text-pink-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Advanced AI
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
        Cinematic Background Blur <Sparkles className="w-6 h-6 text-pink-500" />
      </h1>

      {!originalUrl ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-pink-300 dark:border-pink-700/50 rounded-3xl cursor-pointer bg-pink-50/50 dark:bg-pink-900/10 hover:bg-pink-100/50 dark:hover:bg-pink-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-pink-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload portrait to blur background</span>
          <span className="text-sm text-slate-500 mt-2">Uses AI depth-mapping natively in your browser.</span>
          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-4 flex items-center justify-center border border-slate-200 dark:border-slate-800 shadow-inner h-[500px] overflow-hidden bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjY2JjYmNiIiBmaWxsLW9wYWNpdHk9IjAuMiIvPjxyZWN0IHg9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PHJlY3QgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2ZmZmZmZiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2NiY2JjYiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48L3N2Zz4=')]">
            {isProcessing ? (
              <div className="flex flex-col items-center">
                <Wand2 className="w-10 h-10 text-pink-500 animate-pulse mb-4" />
                <span className="font-bold text-slate-600 dark:text-slate-300">{progressMsg}</span>
              </div>
            ) : (
              <canvas ref={canvasRef} className="max-w-full max-h-full object-contain drop-shadow-2xl" />
            )}
          </div>

          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center space-y-8">
            
            <div>
              <label className="flex justify-between text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
                <span>DSLR Blur Intensity</span>
                <span className="text-pink-500">{blurAmount}px</span>
              </label>
              <input 
                type="range" min="1" max="50" step="1" value={blurAmount} 
                onChange={(e) => setBlurAmount(parseInt(e.target.value))}
                disabled={isProcessing}
                className="w-full accent-pink-500"
              />
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                The AI has isolated the subject. Adjust this slider to change the depth-of-field effect dynamically.
              </p>
            </div>

            <div className="flex gap-4 pt-6">
              <button onClick={() => setOriginalUrl(null)} className="flex-1 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
                Cancel
              </button>
              <button 
                onClick={handleDownload} 
                disabled={isProcessing}
                className="flex-[2] bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-pink-500/30 disabled:opacity-50"
              >
                <Download className="w-5 h-5" /> Download Image
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}