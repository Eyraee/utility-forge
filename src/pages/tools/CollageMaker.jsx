// src/pages/tools/CollageMaker.jsx
import { useState } from 'react';
import { UploadCloud, Download, ArrowLeft, LayoutGrid, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function CollageMaker() {
  const [images, setImages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files).slice(0, 4 - images.length);
    if (files.length === 0) return;

    const newImages = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      url: URL.createObjectURL(file),
      file: file
    }));

    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (id) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  // Advanced Canvas Math to simulate CSS 'object-fit: cover' natively
  const drawCoverImage = (ctx, img, x, y, w, h) => {
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let renderW, renderH, offsetX, offsetY;

    if (imgRatio < boxRatio) {
      renderW = w;
      renderH = w / imgRatio;
      offsetX = 0;
      offsetY = (h - renderH) / 2;
    } else {
      renderW = h * imgRatio;
      renderH = h;
      offsetX = (w - renderW) / 2;
      offsetY = 0;
    }

    // Clip the specific quadrant before drawing so it doesn't spill over
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(img, x + offsetX, y + offsetY, renderW, renderH);
    ctx.restore();
  };

  const generateCollage = async () => {
    if (images.length === 0) return;
    setIsProcessing(true);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Create a high-res 1080x1080 Instagram-ready canvas
    const size = 1080;
    canvas.width = size;
    canvas.height = size;

    // Fill background with white to act as borders
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    const loadPromises = images.map(item => {
      return new Promise((resolve) => {
        const img = new Image();
        img.src = item.url;
        img.onload = () => resolve(img);
      });
    });

    const loadedImages = await Promise.all(loadPromises);
    const gap = 15; // 15px white border gap between images

    // Dynamic Grid Engine based on quantity of uploaded images
    loadedImages.forEach((img, i) => {
      if (loadedImages.length === 1) {
        // 1 Image: Full Screen
        drawCoverImage(ctx, img, 0, 0, size, size);
      } 
      else if (loadedImages.length === 2) {
        // 2 Images: Vertical Split
        const w = (size / 2) - (gap / 2);
        if (i === 0) drawCoverImage(ctx, img, 0, 0, w, size);
        if (i === 1) drawCoverImage(ctx, img, w + gap, 0, w, size);
      } 
      else if (loadedImages.length === 3) {
        // 3 Images: 1 Top, 2 Bottom
        const h = (size / 2) - (gap / 2);
        const wBottom = (size / 2) - (gap / 2);
        if (i === 0) drawCoverImage(ctx, img, 0, 0, size, h);
        if (i === 1) drawCoverImage(ctx, img, 0, h + gap, wBottom, h);
        if (i === 2) drawCoverImage(ctx, img, wBottom + gap, h + gap, wBottom, h);
      } 
      else if (loadedImages.length === 4) {
        // 4 Images: 2x2 Quadrants
        const w = (size / 2) - (gap / 2);
        const h = w;
        if (i === 0) drawCoverImage(ctx, img, 0, 0, w, h);
        if (i === 1) drawCoverImage(ctx, img, w + gap, 0, w, h);
        if (i === 2) drawCoverImage(ctx, img, 0, h + gap, w, h);
        if (i === 3) drawCoverImage(ctx, img, w + gap, h + gap, w, h);
      }
    });

    canvas.toBlob((blob) => {
      downloadFile(blob, 'collage.jpg');
      setIsProcessing(false);
    }, 'image/jpeg', 0.95);
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/" className="flex items-center gap-2 text-teal-500 hover:text-teal-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Grid Collage Maker</h1>

      {images.length < 4 && (
        <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-teal-300 dark:border-teal-700/50 rounded-3xl cursor-pointer bg-teal-50/50 dark:bg-teal-900/10 hover:bg-teal-100/50 dark:hover:bg-teal-900/20 transition-all backdrop-blur-xl mb-8">
          <UploadCloud className="w-10 h-10 text-teal-500 mb-3" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload up to 4 images ({images.length}/4 selected)</span>
          <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageUpload} disabled={images.length >= 4} />
        </label>
      )}

      {images.length > 0 && (
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-teal-500" /> Current Layout Items
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {images.map((img) => (
              <div key={img.id} className="relative group aspect-square rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm">
                <img src={img.url} alt="Grid Item" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button onClick={() => removeImage(img.id)} className="bg-red-500 hover:bg-red-600 text-white p-3 rounded-full shadow-lg transform hover:scale-110 transition-transform">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
            
            {/* Empty slots placeholders */}
            {[...Array(4 - images.length)].map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center bg-slate-50/50 dark:bg-slate-900/50">
                <span className="text-slate-400 dark:text-slate-600 text-sm font-bold uppercase tracking-wider">Empty Slot</span>
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <button onClick={() => setImages([])} className="flex-1 py-4 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
              Clear Grid
            </button>
            <button onClick={generateCollage} disabled={isProcessing} className="flex-[2] bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-teal-500/30 disabled:opacity-50">
              <Download className="w-5 h-5" /> {isProcessing ? 'Stitching Canvas...' : 'Generate 1080p Collage'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}