// src/pages/tools/ProfilePicMaker.jsx
import { useState, useRef, useEffect } from 'react';
import { UploadCloud, Download, ArrowLeft, User, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function ProfilePicMaker() {
  const [imageSrc, setImageSrc] = useState(null);
  const [scale, setScale] = useState(1);
  const [borderColor, setBorderColor] = useState('#3B82F6'); // Default Blue
  const [borderWidth, setBorderWidth] = useState(15);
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

  // The engine that redraws the circular mask every time a setting changes
  const drawCanvas = () => {
    if (!imgRef.current || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const size = 600; // Fixed output resolution
    const center = size / 2;
    
    canvas.width = size;
    canvas.height = size;

    // 1. Clear previous drawings
    ctx.clearRect(0, 0, size, size);

    // 2. Create the circular clipping mask
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, center - borderWidth, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // 3. Draw the image with object-fit: cover logic & user scale
    const img = imgRef.current;
    const imgRatio = img.width / img.height;
    let renderW, renderH;

    if (imgRatio < 1) {
      renderW = size * scale;
      renderH = (size / imgRatio) * scale;
    } else {
      renderW = (size * imgRatio) * scale;
      renderH = size * scale;
    }

    // Center the image inside the mask
    const offsetX = center - (renderW / 2);
    const offsetY = center - (renderH / 2);

    ctx.drawImage(img, offsetX, offsetY, renderW, renderH);
    ctx.restore(); // Remove clipping mask

    // 4. Draw the custom border ring over the top
    if (borderWidth > 0) {
      ctx.beginPath();
      ctx.arc(center, center, center - (borderWidth / 2), 0, Math.PI * 2);
      ctx.lineWidth = borderWidth;
      ctx.strokeStyle = borderColor;
      ctx.stroke();
    }
  };

  // Re-render canvas smoothly when user drags sliders
  useEffect(() => {
    drawCanvas();
  }, [scale, borderColor, borderWidth]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      downloadFile(blob, 'profile_pic.png');
    }, 'image/png', 1.0);
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in">
      <Link to="/" className="flex items-center gap-2 text-indigo-500 hover:text-indigo-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Profile Pic Maker</h1>

      {!imageSrc ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-indigo-300 dark:border-indigo-700/50 rounded-3xl cursor-pointer bg-indigo-50/50 dark:bg-indigo-900/10 hover:bg-indigo-100/50 dark:hover:bg-indigo-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-indigo-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload photo to create an avatar</span>
          <span className="text-sm text-slate-500 mt-2">Perfect circles with custom branding rings.</span>
          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Live Canvas Preview */}
          <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-8 flex items-center justify-center border border-slate-200 dark:border-slate-800 shadow-inner bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjY2JjYmNiIiBmaWxsLW9wYWNpdHk9IjAuMiIvPjxyZWN0IHg9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PHJlY3QgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2ZmZmZmZiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2NiY2JjYiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48L3N2Zz4=')]">
            <canvas ref={canvasRef} className="max-w-full h-auto drop-shadow-2xl" />
          </div>

          {/* Control Panel */}
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center space-y-8">
            
            {/* Zoom Slider */}
            <div>
              <label className="flex justify-between text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
                <span>Image Zoom</span>
                <span>{Math.round(scale * 100)}%</span>
              </label>
              <input 
                type="range" min="1" max="3" step="0.05" value={scale} 
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            {/* Border Width Slider */}
            <div>
              <label className="flex justify-between text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
                <span>Border Thickness</span>
                <span>{borderWidth}px</span>
              </label>
              <input 
                type="range" min="0" max="50" value={borderWidth} 
                onChange={(e) => setBorderWidth(parseInt(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            {/* Border Color Picker */}
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
                <Palette className="w-4 h-4 text-indigo-500" /> Ring Color
              </label>
              <div className="flex gap-3 items-center">
                <input 
                  type="color" value={borderColor} 
                  onChange={(e) => setBorderColor(e.target.value)}
                  className="h-12 w-20 rounded-xl cursor-pointer border-0 bg-transparent p-0"
                />
                <div className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-mono text-sm">
                  {borderColor.toUpperCase()}
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button onClick={() => setImageSrc(null)} className="flex-1 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
                Reset
              </button>
              <button onClick={handleDownload} className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/30">
                <User className="w-5 h-5" /> Download Avatar
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}