// src/pages/tools/PdfSplitter.jsx
import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { UploadCloud, Download, ArrowLeft, FileCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function PdfSplitter() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pageRange, setPageRange] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setErrorMsg('');
    }
  };

  // Parsing Range Text Input String (e.g., "1-3" or "2, 4, 6")
  const parsePageRange = (rangeStr, maxPages) => {
    const pages = [];
    // Split by commas, then calculate hyphens
    const parts = rangeStr.split(',');
    
    for (let part of parts) {
      part = part.trim();
      if (part.includes('-')) {
        const [startStr, endStr] = part.split('-');
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        
        if (isNaN(start) || isNaN(end) || start < 1 || end > maxPages || start > end) {
          return null; 
        }
        for (let i = start; i <= end; i++) {
          pages.push(i - 1); // 0-indexed adjustment
        }
      } else {
        const pageNum = parseInt(part, 10);
        if (isNaN(pageNum) || pageNum < 1 || pageNum > maxPages) {
          return null;
        }
        pages.push(pageNum - 1);
      }
    }
    // Return sorted unique index values
    return [...new Set(pages)].sort((a, b) => a - b);
  };

  const splitPdf = async () => {
    if (!pdfFile || !pageRange) return;
    setIsProcessing(true);
    setErrorMsg('');

    try {
      const fileBuffer = await pdfFile.arrayBuffer();
      const sourcePdf = await PDFDocument.load(fileBuffer);
      const totalPages = sourcePdf.getPageCount();

      const targetIndices = parsePageRange(pageRange, totalPages);
      
      if (!targetIndices || targetIndices.length === 0) {
        setErrorMsg(`Invalid page sequence setup. Enter values between 1 and ${totalPages}.`);
        setIsProcessing(false);
        return;
      }

      // Create a clean destination document
      const detachedPdf = await PDFDocument.create();
      
      // Copy specifically extracted ranges from parent container
      const isolatedPages = await detachedPdf.copyPages(sourcePdf, targetIndices);
      isolatedPages.forEach(page => detachedPdf.addPage(page));

      const detachedPdfBytes = await detachedPdf.save();
      const blob = new Blob([detachedPdfBytes], { type: 'application/pdf' });
      
      downloadFile(blob, `extracted_${pdfFile.name}`);
    } catch (err) {
      console.error('Execution failure during extraction:', err);
      setErrorMsg('Critical failure slicing document stream array structure.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/pdf-mod" className="flex items-center gap-2 text-orange-500 hover:text-orange-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Split / Extract PDF Pages</h1>

      {!pdfFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl cursor-pointer bg-white/40 dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-orange-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Click or drag source document here</span>
          <span className="text-sm text-slate-500 mt-2">Maximum confidentiality processing.</span>
          <input type="file" className="hidden" accept="application/pdf" onChange={handleFileChange} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* File Verified Box */}
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-8 rounded-3xl flex flex-col justify-center items-center text-center">
            <div className="bg-emerald-500/10 p-4 rounded-full mb-4">
              <FileCheck className="w-12 h-12 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white max-w-xs truncate mb-1">{pdfFile.name}</h3>
            <p className="text-sm text-slate-500">{(pdfFile.size / (1024 * 1024)).toFixed(2)} MB</p>
            <button onClick={() => setPdfFile(null)} className="mt-6 text-sm font-bold text-red-500 hover:text-red-600">Remove Document</button>
          </div>

          {/* Slicing Controls Panel */}
          <div className="flex flex-col justify-center space-y-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Target Pages Range</label>
              <input type="text" placeholder="e.g. 1-3, 5, 7-9" value={pageRange} onChange={(e) => setPageRange(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none placeholder-slate-400 text-sm" />
              <p className="text-xs text-slate-400 mt-2 leading-normal">Use hyphens for blocks (e.g. 1-4) and commas to separate independent specific selections.</p>
            </div>

            {errorMsg && (
              <div className="p-3 text-xs font-bold bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30 rounded-xl">
                {errorMsg}
              </div>
            )}

            <button onClick={splitPdf} disabled={!pageRange || isProcessing} className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-500/20">
              <Download className="w-5 h-5" /> {isProcessing ? 'Slicing Document Array...' : 'Extract & Download'}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}