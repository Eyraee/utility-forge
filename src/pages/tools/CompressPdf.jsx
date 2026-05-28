// src/pages/tools/CompressPdf.jsx
import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';
import { UploadCloud, Download, ArrowLeft, Minimize2, AlertTriangle, RefreshCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function CompressPdf() {
  const [pdfFile, setPdfFile] = useState(null);
  const [compressionLevel, setCompressionLevel] = useState(0.6); // 0.1 to 1.0
  const [isProcessing, setIsProcessing] = useState(false);
  const [stats, setStats] = useState({ original: 0, compressed: 0 });
  const [compressedBlob, setCompressedBlob] = useState(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setStats({ original: file.size, compressed: 0 });
      setCompressedBlob(null);
    }
  };

  const processCompression = async () => {
    if (!pdfFile) return;
    setIsProcessing(true);

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;

      // Create a brand new blank PDF
      const newPdf = await PDFDocument.create();

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        // Scale 1.5 maintains good readability while dropping massive amounts of data
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        // Render PDF page to Canvas
        await page.render({ canvasContext: ctx, viewport: viewport }).promise;

        // Convert Canvas to a highly compressed JPEG string
        const jpegDataUrl = canvas.toDataURL('image/jpeg', compressionLevel);
        const jpegBytes = await fetch(jpegDataUrl).then(res => res.arrayBuffer());

        // Embed the compressed JPEG back into the new PDF
        const embeddedImage = await newPdf.embedJpg(jpegBytes);
        const newPage = newPdf.addPage([viewport.width, viewport.height]);
        
        newPage.drawImage(embeddedImage, {
          x: 0,
          y: 0,
          width: viewport.width,
          height: viewport.height,
        });
      }

      // Save and calculate savings
      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      
      setCompressedBlob(blob);
      setStats(prev => ({ ...prev, compressed: blob.size }));

    } catch (error) {
      console.error('Error compressing PDF:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 MB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const calculateSavings = () => {
    if (stats.original === 0 || stats.compressed === 0) return 0;
    return Math.round(((stats.original - stats.compressed) / stats.original) * 100);
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/pdf-secure" className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Security
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Flatten & Compress PDF</h1>

      {!pdfFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-400 dark:border-slate-600 rounded-3xl cursor-pointer bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-slate-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload bulky PDF to shrink</span>
          <span className="text-sm text-slate-500 mt-2">Reduces file size natively for email limits.</span>
          <input type="file" className="hidden" accept="application/pdf" onChange={handleFileUpload} />
        </label>
      ) : (
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          
          {/* Warning Banner */}
          <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 p-4 rounded-2xl flex gap-3 mb-8">
            <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
            <div className="text-sm text-amber-800 dark:text-amber-400 leading-relaxed">
              <strong>Flattening Warning:</strong> This tool significantly reduces file size by flattening all vector text and images into compressed JPEG layers. The document will look identical, but text will no longer be selectable.
            </div>
          </div>

          {!compressedBlob ? (
            <div className="flex flex-col items-center space-y-8">
              <div className="w-full">
                <label className="flex justify-between text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
                  <span>Compression Strength</span>
                  <span>{Math.round((1 - compressionLevel) * 100)}%</span>
                </label>
                <input 
                  type="range" min="0.1" max="0.9" step="0.1" 
                  value={compressionLevel} 
                  onChange={(e) => setCompressionLevel(parseFloat(e.target.value))}
                  disabled={isProcessing}
                  // We reverse the visual logic so dragging right = more compression
                  className="w-full accent-slate-800 dark:accent-slate-400 rotate-180"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-2">
                  <span>Lower Quality (Smallest Size)</span>
                  <span>High Quality (Larger Size)</span>
                </div>
              </div>

              <div className="flex gap-4 w-full">
                <button onClick={() => setPdfFile(null)} disabled={isProcessing} className="flex-1 py-4 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors disabled:opacity-50">
                  Cancel
                </button>
                <button onClick={processCompression} disabled={isProcessing} className="flex-[2] bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-slate-900/20 disabled:opacity-50">
                  {isProcessing ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Minimize2 className="w-5 h-5" />}
                  {isProcessing ? 'Squashing Data...' : 'Compress PDF'}
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-6 rounded-2xl">
                  <span className="text-xs font-bold text-red-500 uppercase tracking-widest mb-2 block">Original Size</span>
                  <span className="text-3xl font-black text-slate-800 dark:text-white">{formatBytes(stats.original)}</span>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 p-6 rounded-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-black px-2 py-1 rounded-bl-lg">
                    -{calculateSavings()}%
                  </div>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-2 block">Compressed</span>
                  <span className="text-3xl font-black text-slate-800 dark:text-white">{formatBytes(stats.compressed)}</span>
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={() => { setCompressedBlob(null); setPdfFile(null); }} className="flex-1 py-4 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
                  Process Another
                </button>
                <button onClick={() => downloadFile(compressedBlob, `compressed_${pdfFile.name}`)} className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/30">
                  <Download className="w-5 h-5" /> Download Minified PDF
                </button>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}