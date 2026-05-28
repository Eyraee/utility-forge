// src/pages/tools/BgRemover.jsx
import { useState } from 'react';
import { removeBackground } from '@imgly/background-removal'; // <-- FIX: Named import
import { UploadCloud, Download, ArrowLeft, Eraser, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function BgRemover() {
  const [originalImage, setOriginalImage] = useState(null);
  const [processedBlob, setProcessedBlob] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setProcessedBlob(null);
    setOriginalImage(URL.createObjectURL(file));
    setPreviewUrl(URL.createObjectURL(file));
    setIsProcessing(true);
    setProgressMsg('Loading AI Model (this is fast after the first time)...');

    try {
      // FIX: Call the specifically imported named function
      const transparentBlob = await removeBackground(file, {
        progress: (key, current, total) => {
          if (key === 'compute:inference') {
            setProgressMsg('Isolating subject...');
          }
        }
      });

      setProcessedBlob(transparentBlob);
      setPreviewUrl(URL.createObjectURL(transparentBlob));
    } catch (error) {
      console.error('AI Processing Error:', error);
      setProgressMsg('Error processing image. Please try another.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (processedBlob) {
      downloadFile(processedBlob, 'transparent_subject.png');
    }
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in">
      <Link to="/advanced-ai" className="flex items-center gap-2 text-purple-500 hover:text-purple-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Advanced AI
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
        AI Background Remover <Sparkles className="w-6 h-6 text-purple-500" />
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Upload & Processing State */}
        <div className="flex flex-col gap-6">
          <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-purple-300 dark:border-purple-700/50 rounded-3xl cursor-pointer bg-purple-50/50 dark:bg-purple-900/10 hover:bg-purple-100/50 dark:hover:bg-purple-900/20 transition-all backdrop-blur-xl">
            <UploadCloud className="w-10 h-10 text-purple-500 mb-3" />
            <span className="text-slate-600 dark:text-slate-400 font-medium">Upload photo to extract subject</span>
            <span className="text-xs text-slate-500 mt-1">100% Local Browser AI. Total Privacy.</span>
            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
          </label>

          {isProcessing && (
            <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center shadow-sm">
              <Eraser className="w-10 h-10 text-purple-500 animate-bounce mb-4" />
              <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-3">
                <div className="h-full bg-purple-500 animate-pulse w-full"></div>
              </div>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{progressMsg}</p>
            </div>
          )}

          {processedBlob && !isProcessing && (
            <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col gap-4 shadow-sm">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl text-sm font-bold text-center">
                Subject successfully isolated!
              </div>
              <button onClick={handleDownload} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-500/30">
                <Download className="w-5 h-5" /> Download Transparent PNG
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Visual Preview */}
        <div className="bg-slate-200/50 dark:bg-slate-900/50 backdrop-blur-xl rounded-3xl p-4 flex items-center justify-center overflow-hidden h-96 border border-slate-300/50 dark:border-slate-800 relative bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjY2JjYmNiIiBmaWxsLW9wYWNpdHk9IjAuMiIvPjxyZWN0IHg9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4yIi8+PHJlY3QgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2ZmZmZmZiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2NiY2JjYiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48L3N2Zz4=')]">
          {previewUrl ? (
             <img src={previewUrl} alt="AI Processed Preview" className="max-h-full max-w-full object-contain drop-shadow-2xl transition-all duration-500" />
          ) : (
            <p className="text-slate-400 dark:text-slate-600 font-medium text-sm">Preview window</p>
          )}
        </div>

      </div>
    </div>
  );
}