// src/pages/tools/PdfToExcel.jsx
import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import Papa from 'papaparse';
import { UploadCloud, Download, ArrowLeft, FileSpreadsheet, FileCheck, RefreshCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export default function PdfToExcel() {
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setProgress(0);
    }
  };

  const convertToCsv = async () => {
    if (!pdfFile) return;
    setIsProcessing(true);

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;
      
      let allRows = [];
      
      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        let currentRow = [];
        let lastY = null;
        
        // Analyze text items and group them into rows based on vertical positioning
        textContent.items.forEach(item => {
          const currentY = item.transform[5];
          
          // If the vertical difference is greater than 5 pixels, it's a new row
          if (lastY !== null && Math.abs(currentY - lastY) > 5) {
            allRows.push(currentRow);
            currentRow = [];
          }
          
          currentRow.push(item.str);
          lastY = currentY;
        });
        
        // Push the final row of the page
        if (currentRow.length > 0) {
          allRows.push(currentRow);
        }
        
        setProgress(Math.round((i / totalPages) * 100));
      }

      // Convert array matrix to CSV string
      const csvData = Papa.unparse(allRows);
      
      // Package into Blob
      const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
      const originalName = pdfFile.name.split('.').slice(0, -1).join('.');
      
      downloadFile(blob, `${originalName}_extracted.csv`);
    } catch (err) {
      console.error('Error extracting text to Excel/CSV:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/pdf-convert" className="flex items-center gap-2 text-rose-500 hover:text-rose-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Conversion
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">PDF to Excel (CSV)</h1>

      {!pdfFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-rose-300 dark:border-rose-700/50 rounded-3xl cursor-pointer bg-rose-50/50 dark:bg-rose-900/10 hover:bg-rose-100/50 dark:bg-rose-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-rose-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload PDF Table to extract</span>
          <span className="text-sm text-slate-500 mt-2">Analyzes document layout and translates it to spreadsheet format.</span>
          <input type="file" className="hidden" accept="application/pdf" onChange={handleFileUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-8 rounded-3xl flex flex-col justify-center items-center text-center shadow-sm">
            <div className="bg-rose-100 dark:bg-rose-900/20 p-4 rounded-full mb-4">
              <FileCheck className="w-12 h-12 text-rose-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white max-w-xs truncate mb-1">{pdfFile.name}</h3>
            <p className="text-sm text-slate-500">{(pdfFile.size / (1024 * 1024)).toFixed(2)} MB</p>
            <button onClick={() => setPdfFile(null)} disabled={isProcessing} className="mt-6 text-sm font-bold text-red-500 hover:text-red-600 transition-colors disabled:opacity-50">Cancel & Remove</button>
          </div>

          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center space-y-6">
            
            <div className="bg-slate-50 dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
              <h4 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-2">
                <FileSpreadsheet className="w-5 h-5 text-rose-500" /> Table Analysis Matrix
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                The engine will map the Y-axis coordinates of all text vectors. Text aligned on the same horizontal plane will be compiled into spreadsheet rows and exported as a clean CSV file.
              </p>
            </div>

            {isProcessing && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-rose-600 dark:text-rose-400">
                  <span>Calculating Coordinate Geometries...</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                </div>
              </div>
            )}

            <button 
              onClick={convertToCsv} 
              disabled={isProcessing} 
              className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-500/30 disabled:opacity-50 mt-4"
            >
              {isProcessing ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
              {isProcessing ? 'Generating CSV...' : 'Extract to Spreadsheet'}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}