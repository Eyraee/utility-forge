// src/pages/tools/ImageWatermark.jsx
import { useState, useRef, useEffect } from 'react';
import { UploadCloud, Download, ArrowLeft, Droplet, Type } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function ImageWatermark() {
  const [imageSrc, setImageSrc] = useState(null);
  const [watermarkText, setWatermarkText] = useState('© Eyrae Creations');
  const [opacity, setOpacity] = useState(0.5);
  const [fontSize, setFontSize] = useState(48);
  const canvasRef = useRef(null);
  const imgRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    
    const img = new Image();
    img.src = url;
    img.onload = () => {
      imgRef.current = img;
      drawCanvas();
    };
  };

  const drawCanvas = () => {
    if (!imgRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imgRef.current;

    canvas.width = img.width;
    canvas.height = img.height;

    // 1. Draw base image
    ctx.globalAlpha = 1.0;
    ctx.drawImage(img, 0, 0);

    // 2. Configure Watermark Style
    ctx.globalAlpha = opacity;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Add a slight drop shadow so white text is visible on light backgrounds
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;

    // 3. Draw Watermark in the center
    const x = canvas.width / 2;
    const y = canvas.height / 2;
    ctx.fillText(watermarkText, x, y);

    // Reset alpha
    ctx.globalAlpha = 1.0;
  };

  // Redraw when settings change
  useEffect(() => {
    drawCanvas();
  }, [watermarkText, opacity, fontSize]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      downloadFile(blob, 'watermarked_image.png');
    }, 'image/png', 1.0);
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in">
      <Link to="/" className="flex items-center gap-2 text-blue-500 hover:text-blue-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Image Watermark</h1>

      {!imageSrc ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-blue-300 dark:border-blue-700/50 rounded-3xl cursor-pointer bg-blue-50/50 dark:bg-blue-900/10 hover:bg-blue-100/50 dark:hover:bg-blue-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-blue-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload photo to stamp</span>
          <span className="text-sm text-slate-500 mt-2">Protect your artwork and photography.</span>
          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Live Preview */}
          <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-4 flex items-center justify-center border border-slate-200 dark:border-slate-800 shadow-inner h-[500px] overflow-hidden bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjY2JjYmNiIiBmaWxsLW9wYWNpdHk9IjAuMiIvPjxyZWN0IHg9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PHJlY3QgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2ZmZmZmZiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2NiY2JjYiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48L3N2Zz4=')]">
            <canvas ref={canvasRef} className="max-w-full max-h-full object-contain drop-shadow-2xl" />
          </div>

          {/* Control Panel */}
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center space-y-8">
            
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                <Type className="w-4 h-4 text-blue-500" /> Watermark Text
              </label>
              <input 
                type="text" 
                value={watermarkText} 
                onChange={(e) => setWatermarkText(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>

            <div>
              <label className="flex justify-between text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
                <span className="flex items-center gap-2"><Droplet className="w-4 h-4 text-blue-500" /> Opacity</span>
                <span>{Math.round(opacity * 100)}%</span>
              </label>
              <input 
                type="range" min="0.1" max="1" step="0.05" value={opacity} 
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            <div>
              <label className="flex justify-between text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
                <span>Text Size</span>
                <span>{fontSize}px</span>
              </label>
              <input 
                type="range" min="12" max="200" step="1" value={fontSize} 
                onChange={(e) => setFontSize(parseInt(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            <div className="flex gap-4 pt-6">
              <button onClick={() => setImageSrc(null)} className="flex-1 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
                Cancel
              </button>
              <button onClick={handleDownload} className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/30">
                <Download className="w-5 h-5" /> Download Stamped
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}