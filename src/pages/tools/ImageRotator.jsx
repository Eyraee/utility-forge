// src/pages/tools/ImageRotator.jsx
import { useState, useRef, useEffect } from 'react';
import { UploadCloud, Download, ArrowLeft, RotateCw, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function ImageRotator() {
  const [imageSrc, setImageSrc] = useState(null);
  const [rotation, setRotation] = useState(0); // Degrees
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
      setRotation(0);
      drawRotated();
    };
  };

  const drawRotated = () => {
    if (!imgRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imgRef.current;

    // Convert degrees to radians
    const radians = (rotation * Math.PI) / 180;

    // Calculate the new bounding box dimensions so corners don't get cut off
    const sin = Math.abs(Math.sin(radians));
    const cos = Math.abs(Math.cos(radians));
    const newWidth = img.width * cos + img.height * sin;
    const newHeight = img.width * sin + img.height * cos;

    canvas.width = newWidth;
    canvas.height = newHeight;

    // Clear previous and move origin to center
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(radians);

    // Draw the image offset by half its width and height to center it on the rotation point
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
  };

  useEffect(() => {
    drawRotated();
  }, [rotation]);

  const snapRotate = (direction) => {
    setRotation((prev) => {
      let newRot = prev + (direction === 'cw' ? 90 : -90);
      // Keep it within -180 to 180 visually, though math handles any degree
      if (newRot > 180) newRot -= 360;
      if (newRot < -180) newRot += 360;
      return newRot;
    });
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      downloadFile(blob, 'rotated_image.png');
    }, 'image/png', 1.0);
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in">
      <Link to="/" className="flex items-center gap-2 text-blue-500 hover:text-blue-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Image Rotator</h1>

      {!imageSrc ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-blue-300 dark:border-blue-700/50 rounded-3xl cursor-pointer bg-blue-50/50 dark:bg-blue-900/10 hover:bg-blue-100/50 dark:hover:bg-blue-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-blue-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload photo to rotate</span>
          <span className="text-sm text-slate-500 mt-2">Level horizons and fix orientation instantly.</span>
          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Live Canvas Preview */}
          <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-4 flex items-center justify-center border border-slate-200 dark:border-slate-800 shadow-inner h-[500px] overflow-hidden bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjY2JjYmNiIiBmaWxsLW9wYWNpdHk9IjAuMiIvPjxyZWN0IHg9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PHJlY3QgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2ZmZmZmZiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2NiY2JjYiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48L3N2Zz4=')]">
            <canvas ref={canvasRef} className="max-w-full max-h-full object-contain drop-shadow-2xl transition-transform" />
          </div>

          {/* Control Panel */}
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center space-y-8">
            
            {/* Quick Snaps */}
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">Quick Snap</label>
              <div className="flex gap-4">
                <button onClick={() => snapRotate('ccw')} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex justify-center items-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-bold text-slate-700 dark:text-slate-200">
                  <RotateCcw className="w-5 h-5" /> -90°
                </button>
                <button onClick={() => snapRotate('cw')} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex justify-center items-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-bold text-slate-700 dark:text-slate-200">
                  <RotateCw className="w-5 h-5" /> +90°
                </button>
              </div>
            </div>

            {/* Micro Slider */}
            <div>
              <label className="flex justify-between text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
                <span>Micro Adjustment</span>
                <span className="text-blue-500">{rotation}°</span>
              </label>
              <input 
                type="range" min="-180" max="180" step="1" value={rotation} 
                onChange={(e) => setRotation(parseInt(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-2 font-mono">
                <span>-180°</span>
                <span>0°</span>
                <span>+180°</span>
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <button onClick={() => setImageSrc(null)} className="flex-1 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
                Cancel
              </button>
              <button onClick={handleDownload} className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/30">
                <Download className="w-5 h-5" /> Download Rotated
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}