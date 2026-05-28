// src/pages/tools/ImageFlipper.jsx
import { useState, useRef, useEffect } from 'react';
import { UploadCloud, Download, ArrowLeft, FlipHorizontal, FlipVertical } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function ImageFlipper() {
  const [imageSrc, setImageSrc] = useState(null);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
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
      setFlipH(false);
      setFlipV(false);
      drawFlipped();
    };
  };

  const drawFlipped = () => {
    if (!imgRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imgRef.current;

    canvas.width = img.width;
    canvas.height = img.height;

    // Clear previous
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    
    // Scale Context based on flip state
    // scale(-1, 1) flips horizontally. scale(1, -1) flips vertically.
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    
    // Calculate offsets because scaling moves the coordinate system origin
    const posX = flipH ? -img.width : 0;
    const posY = flipV ? -img.height : 0;

    ctx.drawImage(img, posX, posY, img.width, img.height);
    
    ctx.restore();
  };

  useEffect(() => {
    drawFlipped();
  }, [flipH, flipV]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      downloadFile(blob, 'flipped_image.png');
    }, 'image/png', 1.0);
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/" className="flex items-center gap-2 text-sky-500 hover:text-sky-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Image Flipper</h1>

      {!imageSrc ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-sky-300 dark:border-sky-700/50 rounded-3xl cursor-pointer bg-sky-50/50 dark:bg-sky-900/10 hover:bg-sky-100/50 dark:hover:bg-sky-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-sky-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload photo to mirror</span>
          <span className="text-sm text-slate-500 mt-2">Flip horizontally or vertically.</span>
          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
        </label>
      ) : (
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          
          {/* Live Canvas Preview */}
          <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-4 flex items-center justify-center border border-slate-200 dark:border-slate-800 shadow-inner h-[400px] mb-8 overflow-hidden bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjY2JjYmNiIiBmaWxsLW9wYWNpdHk9IjAuMiIvPjxyZWN0IHg9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PHJlY3QgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2ZmZmZmZiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2NiY2JjYiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48L3N2Zz4=')]">
            <canvas ref={canvasRef} className="max-w-full max-h-full object-contain drop-shadow-lg" />
          </div>

          {/* Control Panel */}
          <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
            
            <button 
              onClick={() => setFlipH(!flipH)} 
              className={`flex-1 w-full md:w-auto py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-3 transition-all ${flipH ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
            >
              <FlipHorizontal className="w-5 h-5" /> Horizontal Flip
            </button>
            
            <button 
              onClick={() => setFlipV(!flipV)} 
              className={`flex-1 w-full md:w-auto py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-3 transition-all ${flipV ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
            >
              <FlipVertical className="w-5 h-5" /> Vertical Flip
            </button>

          </div>

          <div className="flex gap-4 pt-8 max-w-lg mx-auto">
            <button onClick={() => setImageSrc(null)} className="flex-1 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
              Cancel
            </button>
            <button onClick={handleDownload} className="flex-[2] bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-sky-500/30">
              <Download className="w-5 h-5" /> Download Mirrored
            </button>
          </div>

        </div>
      )}
    </div>
  );
}