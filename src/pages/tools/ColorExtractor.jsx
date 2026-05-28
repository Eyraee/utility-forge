// src/pages/tools/ColorExtractor.jsx
import { useState } from 'react';
import { UploadCloud, ArrowLeft, Palette, Copy, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ColorExtractor() {
  const [imageSrc, setImageSrc] = useState(null);
  const [colors, setColors] = useState([]);
  const [copiedHex, setCopiedHex] = useState('');

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    extractColors(url);
  };

  // Natively extracts dominant colors using Canvas API
  const extractColors = (url) => {
    const img = new Image();
    img.src = url;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      // Scale down massively for performance. We just need color data, not details.
      canvas.width = 50; 
      canvas.height = 50;
      ctx.drawImage(img, 0, 0, 50, 50);

      const imageData = ctx.getImageData(0, 0, 50, 50).data;
      const colorCounts = {};

      // Step through pixel data (R, G, B, A)
      for (let i = 0; i < imageData.length; i += 4) {
        // Group similar colors by rounding down to nearest 20 to avoid millions of micro-shades
        const r = Math.round(imageData[i] / 20) * 20;
        const g = Math.round(imageData[i+1] / 20) * 20;
        const b = Math.round(imageData[i+2] / 20) * 20;
        
        // Convert to Hex
        const hex = rgbToHex(r, g, b);
        colorCounts[hex] = (colorCounts[hex] || 0) + 1;
      }

      // Sort by frequency and grab the top 6
      const sortedColors = Object.keys(colorCounts).sort((a, b) => colorCounts[b] - colorCounts[a]);
      setColors(sortedColors.slice(0, 6));
    };
  };

  const rgbToHex = (r, g, b) => {
    return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1).toUpperCase();
  };

  const copyToClipboard = (hex) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(''), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/" className="flex items-center gap-2 text-sky-500 hover:text-sky-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Color Palette Extractor</h1>

      {!imageSrc ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-sky-300 dark:border-sky-700/50 rounded-3xl cursor-pointer bg-sky-50/50 dark:bg-sky-900/10 hover:bg-sky-100/50 dark:hover:bg-sky-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-sky-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload photo to extract dominant colors</span>
          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-4 flex items-center justify-center h-[400px] border border-slate-200 dark:border-slate-800">
            <img src={imageSrc} alt="Source" className="max-h-full max-w-full object-contain rounded-xl shadow-lg" />
          </div>

          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Palette className="w-6 h-6 text-sky-500" /> Dominant Palette
            </h3>
            
            <div className="flex-1 space-y-4">
              {colors.map((hex, index) => (
                <button 
                  key={index}
                  onClick={() => copyToClipboard(hex)}
                  className="w-full group flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-sky-400 transition-all hover:shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl shadow-inner border border-slate-200 dark:border-slate-700" style={{ backgroundColor: hex }}></div>
                    <span className="font-bold text-slate-700 dark:text-slate-200 tracking-wider">{hex}</span>
                  </div>
                  <div className="text-slate-400 group-hover:text-sky-500 transition-colors px-4">
                    {copiedHex === hex ? <CheckCircle className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
                  </div>
                </button>
              ))}
            </div>

            <button onClick={() => setImageSrc(null)} className="mt-8 w-full py-4 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
              Extract Another Image
            </button>
          </div>

        </div>
      )}
    </div>
  );
}