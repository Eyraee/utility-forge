// src/pages/tools/PdfMerger.jsx
import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { UploadCloud, Download, ArrowLeft, Trash2, ArrowUp, ArrowDown, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function PdfMerger() {
  const [pdfFiles, setPdfFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // 1. Handle File Selection (Append to sequence array)
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter(file => file.type === 'application/pdf');
    
    const newFiles = validFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file: file,
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB'
    }));

    setPdfFiles(prev => [...prev, ...newFiles]);
  };

  // 2. Re-ordering Logic (Shift indices inside state array)
  const moveFile = (index, direction) => {
    const updated = [...pdfFiles];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex < 0 || targetIndex >= updated.length) return;
    
    // Swap positions
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    
    setPdfFiles(updated);
  };

  const removeFile = (id) => {
    setPdfFiles(prev => prev.filter(item => item.id !== id));
  };

  // 3. Binary Merging Engine
  const mergeDocs = async () => {
    if (pdfFiles.length < 2) return;
    setIsProcessing(true);

    try {
      // Create a brand new, empty PDF container
      const mergedPdf = await PDFDocument.create();

      for (const item of pdfFiles) {
        // Read raw file buffer array directly from client storage
        const fileBuffer = await item.file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(fileBuffer);
        
        // Copy all pages from current document
        const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
        
        // Append copied pages sequentially into the new master container
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      // Serialize the PDFDocument object to raw binary array bytes
      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      
      downloadFile(blob, 'merged_document.pdf');
    } catch (error) {
      console.error('Error during client-side PDF merging:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/pdf-mod" className="flex items-center gap-2 text-orange-500 hover:text-orange-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Merge PDF Documents</h1>

      {/* Upload Zone */}
      <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl cursor-pointer bg-white/40 dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all backdrop-blur-xl mb-8">
        <UploadCloud className="w-10 h-10 text-orange-500 mb-3" />
        <span className="text-slate-600 dark:text-slate-400 font-medium">Select multiple PDF files to combine</span>
        <span className="text-xs text-slate-500 mt-1">Files are read instantly into local context.</span>
        <input type="file" className="hidden" accept="application/pdf" multiple onChange={handleFileChange} />
      </label>

      {/* File List Wrapper */}
      {pdfFiles.length > 0 && (
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-orange-500" /> Sequence Queue ({pdfFiles.length} files)
          </h3>
          
          <div className="space-y-3 mb-6">
            {pdfFiles.map((item, index) => (
              <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60">
                <div className="flex items-center gap-3 truncate pr-4">
                  <div className="bg-orange-500/10 p-2 rounded-xl text-orange-600 dark:text-orange-400 font-bold text-sm min-w-8 text-center">
                    {index + 1}
                  </div>
                  <div className="truncate">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 truncate text-sm">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.size}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => moveFile(index, 'up')} disabled={index === 0} className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg disabled:opacity-30">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button onClick={() => moveFile(index, 'down')} disabled={index === pdfFiles.length - 1} className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg disabled:opacity-30">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button onClick={() => removeFile(item.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg ml-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-end">
            <button onClick={() => setPdfFiles([])} className="px-5 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
              Clear Queue
            </button>
            <button onClick={mergeDocs} disabled={pdfFiles.length < 2 || isProcessing} className="bg-orange-600 hover:bg-orange-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-500/20">
              {isProcessing ? 'Processing Fusions...' : 'Merge Documents'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}