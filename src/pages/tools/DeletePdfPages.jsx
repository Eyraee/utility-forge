// src/pages/tools/DeletePdfPages.jsx
import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { UploadCloud, Download, ArrowLeft, FileX, Trash2, FileCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function DeletePdfPages() {
  const [pdfFile, setPdfFile] = useState(null);
  const [totalPages, setTotalPages] = useState(0);
  const [deletedPages, setDeletedPages] = useState(new Set()); // Set of page indices to remove
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setDeletedPages(new Set());
      
      // Quickly parse the document just to get the page count
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      setTotalPages(pdfDoc.getPageCount());
    }
  };

  const togglePageDeletion = (pageIndex) => {
    const newDeleted = new Set(deletedPages);
    if (newDeleted.has(pageIndex)) {
      newDeleted.delete(pageIndex);
    } else {
      // Prevent deleting ALL pages (must keep at least 1)
      if (newDeleted.size < totalPages - 1) {
        newDeleted.add(pageIndex);
      }
    }
    setDeletedPages(newDeleted);
  };

  const processDeletion = async () => {
    if (!pdfFile || deletedPages.size === 0) return;
    setIsProcessing(true);

    try {
      const fileBuffer = await pdfFile.arrayBuffer();
      const sourcePdf = await PDFDocument.load(fileBuffer);
      const newPdf = await PDFDocument.create();

      // Create an array of page indices we actually want to KEEP
      const pagesToKeep = [];
      for (let i = 0; i < totalPages; i++) {
        if (!deletedPages.has(i)) {
          pagesToKeep.push(i);
        }
      }

      // Copy and insert the retained pages natively
      const copiedPages = await newPdf.copyPages(sourcePdf, pagesToKeep);
      copiedPages.forEach(page => newPdf.addPage(page));

      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      downloadFile(blob, `trimmed_${pdfFile.name}`);
    } catch (error) {
      console.error('Error modifying PDF pages:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in">
      <Link to="/pdf-mod" className="flex items-center gap-2 text-red-500 hover:text-red-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Delete PDF Pages</h1>

      {!pdfFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-red-300 dark:border-red-700/50 rounded-3xl cursor-pointer bg-red-50/50 dark:bg-red-900/10 hover:bg-red-100/50 dark:hover:bg-red-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-red-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload PDF to trim pages</span>
          <span className="text-sm text-slate-500 mt-2">Visually select which pages to destroy.</span>
          <input type="file" className="hidden" accept="application/pdf" onChange={handleFileChange} />
        </label>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Visual Grid */}
          <div className="lg:col-span-2 bg-slate-100 dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-inner h-[600px] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-700 dark:text-slate-300">Document Structure</h3>
              <span className="text-sm text-slate-500">{totalPages} Total Pages</span>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 grid grid-cols-3 sm:grid-cols-4 gap-4 content-start">
              {[...Array(totalPages)].map((_, index) => {
                const isDeleted = deletedPages.has(index);
                return (
                  <button
                    key={index}
                    onClick={() => togglePageDeletion(index)}
                    className={`relative aspect-[1/1.4] rounded-xl flex items-center justify-center border-2 transition-all transform hover:scale-105 ${
                      isDeleted 
                        ? 'border-red-500 bg-red-100 dark:bg-red-900/30' 
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <span className={`text-2xl font-black ${isDeleted ? 'text-red-500/30' : 'text-slate-300 dark:text-slate-600'}`}>
                      {index + 1}
                    </span>
                    
                    {isDeleted && (
                      <div className="absolute inset-0 flex items-center justify-center bg-red-500/10 backdrop-blur-[1px] rounded-lg">
                        <FileX className="w-8 h-8 text-red-500 drop-shadow-md" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Panel */}
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-200 dark:border-slate-700">
              <div className="bg-red-100 dark:bg-red-900/20 p-3 rounded-xl">
                <FileCheck className="w-8 h-8 text-red-500" />
              </div>
              <div className="overflow-hidden">
                <h3 className="font-bold text-slate-800 dark:text-white truncate">{pdfFile.name}</h3>
                <p className="text-xs text-slate-500">{(pdfFile.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl flex justify-between items-center border border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Pages to keep</span>
                <span className="text-xl font-black text-emerald-500">{totalPages - deletedPages.size}</span>
              </div>
              <div className="bg-red-50 dark:bg-red-900/10 p-4 rounded-2xl flex justify-between items-center border border-red-100 dark:border-red-900/30">
                <span className="font-semibold text-red-800 dark:text-red-400">Pages to delete</span>
                <span className="text-xl font-black text-red-500">{deletedPages.size}</span>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <button 
                onClick={processDeletion} 
                disabled={deletedPages.size === 0 || isProcessing}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-500/30 disabled:opacity-50"
              >
                <Trash2 className="w-5 h-5" /> {isProcessing ? 'Removing Pages...' : 'Apply Deletion'}
              </button>
              
              <button onClick={() => setPdfFile(null)} className="w-full py-3 rounded-xl font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">
                Cancel & Change File
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}