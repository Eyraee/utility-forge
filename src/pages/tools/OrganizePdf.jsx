// src/pages/tools/OrganizePdf.jsx
import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';
import { UploadCloud, Download, ArrowLeft, LayoutGrid, ChevronLeft, ChevronRight, RefreshCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export default function OrganizePdf() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pages, setPages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      await generateThumbnails(file);
    }
  };

  const generateThumbnails = async (file) => {
    setIsProcessing(true);
    setLoadingMsg('Rendering visual thumbnails...');
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;
      const extractedPages = [];

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        // Small scale for lightweight thumbnails
        const viewport = page.getViewport({ scale: 0.5 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: ctx, viewport: viewport }).promise;
        
        extractedPages.push({
          id: `page-${i}-${Math.random()}`,
          originalIndex: i - 1, // 0-indexed for pdf-lib later
          thumbnailUrl: canvas.toDataURL('image/jpeg', 0.8),
          displayNumber: i
        });
      }

      setPages(extractedPages);
    } catch (error) {
      console.error('Error generating thumbnails:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const movePage = (index, direction) => {
    const newPages = [...pages];
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    
    if (targetIndex < 0 || targetIndex >= newPages.length) return;
    
    const temp = newPages[index];
    newPages[index] = newPages[targetIndex];
    newPages[targetIndex] = temp;
    
    setPages(newPages);
  };

  const applyNewOrder = async () => {
    if (!pdfFile || pages.length === 0) return;
    setIsProcessing(true);
    setLoadingMsg('Recompiling binary document...');

    try {
      const fileBuffer = await pdfFile.arrayBuffer();
      const sourcePdf = await PDFDocument.load(fileBuffer);
      const newPdf = await PDFDocument.create();

      // Get the new order of original indices
      const newOrderIndices = pages.map(p => p.originalIndex);
      
      // Copy pages in the exact sequence the user created
      const copiedPages = await newPdf.copyPages(sourcePdf, newOrderIndices);
      copiedPages.forEach(page => newPdf.addPage(page));

      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      downloadFile(blob, `reordered_${pdfFile.name}`);
    } catch (error) {
      console.error('Error organizing PDF:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animation-fade-in">
      <Link to="/pdf-mod" className="flex items-center gap-2 text-amber-500 hover:text-amber-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Modification
      </Link>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3">
          Visual PDF Organizer <LayoutGrid className="w-6 h-6 text-amber-500" />
        </h1>
        
        {pdfFile && (
          <button 
            onClick={applyNewOrder} 
            disabled={isProcessing}
            className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/30 disabled:opacity-50"
          >
            <Download className="w-5 h-5" /> {isProcessing ? 'Processing...' : 'Save New Order'}
          </button>
        )}
      </div>

      {!pdfFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-amber-300 dark:border-amber-700/50 rounded-3xl cursor-pointer bg-amber-50/50 dark:bg-amber-900/10 hover:bg-amber-100/50 dark:hover:bg-amber-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-amber-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload PDF to reorganize</span>
          <span className="text-sm text-slate-500 mt-2">Visually arrange pages directly in your browser.</span>
          <input type="file" className="hidden" accept="application/pdf" onChange={handleFileUpload} />
        </label>
      ) : (
        <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-inner min-h-[500px]">
          
          {isProcessing && pages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center py-20">
              <RefreshCcw className="w-12 h-12 text-amber-500 animate-spin mb-4" />
              <p className="font-bold text-slate-600 dark:text-slate-300">{loadingMsg}</p>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
                <p className="text-slate-500 font-medium">Use the arrows to shift pages left or right.</p>
                <button onClick={() => { setPdfFile(null); setPages([]); }} className="text-sm font-bold text-red-500 hover:text-red-600">
                  Cancel & Remove
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 content-start">
                {pages.map((page, index) => (
                  <div key={page.id} className="flex flex-col group">
                    <div className="relative aspect-[1/1.4] bg-white dark:bg-slate-800 rounded-xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 hover:border-amber-400 transition-colors shadow-sm mb-3">
                      <img src={page.thumbnailUrl} alt={`Page ${page.displayNumber}`} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-sm text-white text-xs font-black px-2 py-1 rounded">
                        {page.displayNumber}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between bg-slate-200 dark:bg-slate-800 rounded-lg p-1 border border-slate-300 dark:border-slate-700">
                      <button 
                        onClick={() => movePage(index, 'left')} 
                        disabled={index === 0}
                        className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 transition-colors text-slate-700 dark:text-slate-300"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-bold text-slate-500">Pos: {index + 1}</span>
                      <button 
                        onClick={() => movePage(index, 'right')} 
                        disabled={index === pages.length - 1}
                        className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 transition-colors text-slate-700 dark:text-slate-300"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

        </div>
      )}
    </div>
  );
}