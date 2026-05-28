// src/pages/tools/OcrExtractor.jsx
import { useState } from 'react';
import Tesseract from 'tesseract.js';
import { UploadCloud, ArrowLeft, ScanText, Copy, CheckCircle, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function OcrExtractor() {
  const [image, setImage] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImage(URL.createObjectURL(file));
    setExtractedText('');
    setProgress(0);
    processOCR(file);
  };

  const processOCR = (file) => {
    setIsProcessing(true);
    
    Tesseract.recognize(
      file,
      'eng',
      { 
        logger: m => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        } 
      }
    ).then(({ data: { text } }) => {
      setExtractedText(text);
      setIsProcessing(false);
    }).catch(err => {
      console.error(err);
      setExtractedText("Error reading text. Please ensure the image is clear.");
      setIsProcessing(false);
    });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTextFile = () => {
    const blob = new Blob([extractedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'extracted_text.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in">
      <Link to="/advanced-ai" className="flex items-center gap-2 text-violet-500 hover:text-violet-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Advanced AI
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
        OCR Text Extractor <ScanText className="w-6 h-6 text-violet-500" />
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Upload & Progress */}
        <div className="flex flex-col gap-6">
          <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-violet-300 dark:border-violet-700/50 rounded-3xl cursor-pointer bg-violet-50/50 dark:bg-violet-900/10 hover:bg-violet-100/50 dark:hover:bg-violet-900/20 transition-all backdrop-blur-xl">
            <UploadCloud className="w-10 h-10 text-violet-500 mb-3" />
            <span className="text-slate-600 dark:text-slate-400 font-medium">Upload image, screenshot, or scan</span>
            <span className="text-xs text-slate-500 mt-1">Reads text securely in your browser.</span>
            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
          </label>

          {image && (
            <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-2 flex items-center justify-center overflow-hidden h-48 border border-slate-200 dark:border-slate-800 shadow-inner">
              <img src={image} alt="Source" className="max-h-full max-w-full object-contain rounded-2xl opacity-80" />
            </div>
          )}

          {isProcessing && (
            <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-center shadow-sm">
              <div className="flex justify-between text-sm font-bold text-violet-600 dark:text-violet-400 mb-2">
                <span>Scanning pixels...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-3 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-violet-500 transition-all duration-300 ease-out" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Output Data */}
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col h-[500px]">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-violet-500" /> Extracted Data
          </h3>
          
          <textarea 
            value={extractedText} 
            readOnly 
            placeholder="Text will appear here..."
            className="flex-1 w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-4 text-slate-700 dark:text-slate-300 outline-none resize-none mb-4 custom-scrollbar text-sm leading-relaxed"
          />

          <div className="flex gap-4">
            <button 
              onClick={copyToClipboard} 
              disabled={!extractedText || isProcessing}
              className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              {copied ? <CheckCircle className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Text'}
            </button>
            <button 
              onClick={downloadTextFile} 
              disabled={!extractedText || isProcessing}
              className="flex-1 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-500/20"
            >
              Download .txt
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}