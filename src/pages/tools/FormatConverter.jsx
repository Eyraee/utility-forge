// src/pages/tools/FormatConverter.jsx
import { useState } from 'react';
import { UploadCloud, Download, ArrowLeft, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function FormatConverter() {
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [targetFormat, setTargetFormat] = useState('image/webp');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const convertImage = () => {
    if (!preview) return;
    setIsProcessing(true);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.src = preview;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // Determine extension name
      const ext = targetFormat === 'image/jpeg' ? 'jpg' : 
                  targetFormat === 'image/png' ? 'png' : 'webp';

      // Remove old extension from original filename
      const originalName = imageFile.name.split('.').slice(0, -1).join('.');

      canvas.toBlob((blob) => {
        downloadFile(blob, `${originalName}_converted.${ext}`);
        setIsProcessing(false);
      }, targetFormat, 0.95);
    };
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/image-opt" className="flex items-center gap-2 text-emerald-500 hover:text-emerald-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Optimization
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Universal Format Converter</h1>

      {!imageFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-emerald-300 dark:border-emerald-700/50 rounded-3xl cursor-pointer bg-emerald-50/50 dark:bg-emerald-900/10 hover:bg-emerald-100/50 dark:bg-emerald-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-emerald-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Click or drag image to convert</span>
          <span className="text-sm text-slate-500 mt-2">Supports conversion to JPG, PNG, and WebP</span>
          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
        </label>
      ) : (
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 text-center shadow-sm">
          
          <div className="flex items-center justify-center gap-8 mb-8">
            <div className="flex flex-col items-center">
              <div className="h-32 w-32 bg-slate-100 dark:bg-slate-800 rounded-2xl p-2 mb-3 shadow-inner">
                <img src={preview} alt="Source" className="h-full w-full object-contain" />
              </div>
              <span className="text-xs font-bold text-slate-500 uppercase">{imageFile.type.split('/')[1]}</span>
            </div>

            <ArrowRight className="w-8 h-8 text-slate-400" />

            <div className="flex flex-col items-center">
              <div className="h-32 w-32 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center border border-emerald-200 dark:border-emerald-800/50 mb-3 text-emerald-500">
                <ImageIcon className="w-10 h-10" />
              </div>
              <select 
                value={targetFormat} 
                onChange={(e) => setTargetFormat(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1 text-sm font-bold text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
              >
                <option value="image/webp">WEBP (Best for Web)</option>
                <option value="image/jpeg">JPG (Universal)</option>
                <option value="image/png">PNG (Lossless/Transparency)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4 max-w-md mx-auto">
            <button onClick={() => setImageFile(null)} className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
              Reset
            </button>
            <button 
              onClick={convertImage} 
              disabled={isProcessing}
              className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/30 disabled:opacity-50"
            >
              <Download className="w-5 h-5" /> {isProcessing ? 'Converting...' : 'Convert & Download'}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}