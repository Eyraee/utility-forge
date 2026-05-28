// src/pages/tools/ExifStripper.jsx
import { useState } from 'react';
import { UploadCloud, Download, ArrowLeft, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function ExifStripper() {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const stripMetadata = () => {
    if (!previewUrl) return;
    setIsProcessing(true);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.src = previewUrl;
    img.onload = () => {
      // Redrawing image onto canvas completely destroys EXIF metadata headers
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      canvas.toBlob((blob) => {
        downloadFile(blob, `cleared_${imageFile.name}`);
        setIsProcessing(false);
      }, imageFile.type, 1.0);
    };
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/advanced-ai" className="flex items-center gap-2 text-purple-500 hover:text-purple-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Advanced AI
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">EXIF Metadata Stripper</h1>

      {!imageFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-purple-300 dark:border-purple-700/50 rounded-3xl cursor-pointer bg-purple-50/50 dark:bg-purple-900/10 hover:bg-purple-100/50 dark:bg-purple-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-purple-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload photo to scrub hidden data</span>
          <span className="text-sm text-slate-500 mt-2">Removes GPS coordinates, dates, and camera serials natively.</span>
          <input type="file" className="hidden" accept="image/jpeg, image/png, image/heic" onChange={handleImageUpload} />
        </label>
      ) : (
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-8 items-center">
          
          {/* Image Info */}
          <div className="flex-1 w-full">
            <div className="h-64 bg-slate-100 dark:bg-slate-900 rounded-2xl p-2 mb-4 shadow-inner flex items-center justify-center overflow-hidden">
              <img src={previewUrl} alt="To be cleaned" className="max-h-full max-w-full object-contain rounded-xl" />
            </div>
            <p className="text-center font-bold text-slate-800 dark:text-white truncate">{imageFile.name}</p>
          </div>

          {/* Action Panel */}
          <div className="flex-1 w-full space-y-6">
            <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 p-4 rounded-2xl flex gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
              <div className="text-sm text-amber-800 dark:text-amber-400 leading-relaxed">
                <strong>Warning:</strong> This image currently contains hidden EXIF data. This may include the exact GPS location where the photo was taken, device identifiers, and authorship info.
              </div>
            </div>

            <button 
              onClick={stripMetadata} 
              disabled={isProcessing}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-500/30 disabled:opacity-50"
            >
              {isProcessing ? 'Scrubbing Headers...' : <><ShieldCheck className="w-5 h-5" /> Strip Metadata & Download</>}
            </button>
            
            <button onClick={() => setImageFile(null)} className="w-full py-3 font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">
              Cancel
            </button>
          </div>

        </div>
      )}
    </div>
  );
}