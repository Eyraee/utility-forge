// src/pages/tools/HeicToJpg.jsx
import { useState } from 'react';
import heic2any from 'heic2any';
import { UploadCloud, Download, ArrowLeft, Smartphone, Image as ImageIcon, ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function HeicToJpg() {
  const [originalFile, setOriginalFile] = useState(null);
  const [convertedBlob, setConvertedBlob] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Optional Check: Ensure it's somewhat related to HEIC, though extensions can vary (.heic, .heif)
    const isHeic = file.name.toLowerCase().endsWith('.heic') || file.type === 'image/heic';
    
    if (!isHeic) {
      setErrorMsg('Please upload a valid .heic file.');
      return;
    }

    setOriginalFile(file);
    setErrorMsg('');
    setIsProcessing(true);

    try {
      // Execute the native WASM unpacking logic
      const resultBlob = await heic2any({
        blob: file,
        toType: "image/jpeg",
        quality: 0.9 // High quality extraction
      });

      // Handle edge case where heic2any returns an array of blobs (for animated/burst heics)
      const finalBlob = Array.isArray(resultBlob) ? resultBlob[0] : resultBlob;

      setConvertedBlob(finalBlob);
      setPreviewUrl(URL.createObjectURL(finalBlob));
    } catch (error) {
      console.error('HEIC Conversion Failed:', error);
      setErrorMsg('Failed to decode this HEIC file. It may be corrupted.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (convertedBlob && originalFile) {
      const originalName = originalFile.name.split('.').slice(0, -1).join('.');
      downloadFile(convertedBlob, `${originalName}_converted.jpg`);
    }
  };

  const resetTool = () => {
    setOriginalFile(null);
    setConvertedBlob(null);
    setPreviewUrl(null);
    setErrorMsg('');
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/image-opt" className="flex items-center gap-2 text-lime-500 hover:text-lime-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Optimization
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">HEIC to JPG Converter</h1>

      {!originalFile ? (
        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-lime-300 dark:border-lime-700/50 rounded-3xl cursor-pointer bg-lime-50/50 dark:bg-lime-900/10 hover:bg-lime-100/50 dark:hover:bg-lime-900/20 transition-all backdrop-blur-xl">
            <Smartphone className="w-12 h-12 text-lime-500 mb-4" />
            <span className="text-slate-600 dark:text-slate-400 font-medium">Upload iPhone HEIC photo</span>
            <span className="text-sm text-slate-500 mt-2">Natively decodes Apple formats directly in your browser.</span>
            <input type="file" className="hidden" accept=".heic, image/heic" onChange={handleFileUpload} />
          </label>
          
          {errorMsg && (
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl font-bold border border-red-100 dark:border-red-900/30">
              {errorMsg}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 text-center shadow-sm">
          
          {isProcessing ? (
            <div className="py-16 flex flex-col items-center justify-center">
              <RefreshCw className="w-12 h-12 text-lime-500 animate-spin mb-6" />
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Unpacking HEIC Container...</h2>
              <p className="text-slate-500">This requires heavy math and may take a few seconds.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-4 md:gap-8 mb-10">
                <div className="flex flex-col items-center">
                  <div className="h-24 w-24 md:h-32 md:w-32 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-3 shadow-inner border border-slate-200 dark:border-slate-700 text-slate-400">
                    <Smartphone className="w-10 h-10 md:w-14 md:h-14" />
                  </div>
                  <span className="text-sm font-bold text-slate-500 uppercase">.HEIC</span>
                </div>

                <ArrowRight className="w-8 h-8 text-lime-400" />

                <div className="flex flex-col items-center">
                  <div className="h-24 w-24 md:h-32 md:w-32 bg-lime-50 dark:bg-lime-900/20 rounded-2xl p-2 mb-3 shadow-inner border border-lime-200 dark:border-lime-800/50 overflow-hidden">
                    <img src={previewUrl} alt="JPG Preview" className="h-full w-full object-cover rounded-xl" />
                  </div>
                  <span className="text-sm font-bold text-lime-600 dark:text-lime-400 uppercase">.JPG</span>
                </div>
              </div>

              <div className="flex gap-4 max-w-md mx-auto">
                <button onClick={resetTool} className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
                  Convert Another
                </button>
                <button onClick={handleDownload} className="flex-[2] bg-lime-600 hover:bg-lime-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-lime-500/30">
                  <Download className="w-5 h-5" /> Download JPG
                </button>
              </div>
            </>
          )}

        </div>
      )}
    </div>
  );
}