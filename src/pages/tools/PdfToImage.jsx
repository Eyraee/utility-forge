// src/pages/tools/PdfToImage.jsx
import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import { UploadCloud, Download, ArrowLeft, FileImage, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

// Setup the PDF.js worker so it processes heavily in the background
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export default function PdfToImage() {
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setProgress({ current: 0, total: 0 });
    }
  };

  const extractImages = async () => {
    if (!pdfFile) return;
    setIsProcessing(true);

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;
      setProgress({ current: 0, total: totalPages });

      const zip = new JSZip();

      // Iterate through every page in the PDF
      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        
        // Scale up by 2 for higher resolution output
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
          canvasContext: ctx,
          viewport: viewport,
        };

        await page.render(renderContext).promise;

        // Convert canvas to JPG Blob
        const blob = await new Promise((resolve) => {
          canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.95);
        });

        // Add to ZIP package
        zip.file(`page_${i}.jpg`, blob);
        setProgress({ current: i, total: totalPages });
      }

      // Generate the final ZIP
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      
      const originalName = pdfFile.name.split('.').slice(0, -1).join('.');
      link.download = `${originalName}_images.zip`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Error extracting images:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/pdf-convert" className="flex items-center gap-2 text-rose-500 hover:text-rose-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Conversion
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">PDF to Image Extractor</h1>

      {!pdfFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-rose-300 dark:border-rose-700/50 rounded-3xl cursor-pointer bg-rose-50/50 dark:bg-rose-900/10 hover:bg-rose-100/50 dark:hover:bg-rose-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-rose-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload PDF to explode into images</span>
          <span className="text-sm text-slate-500 mt-2">Outputs a high-res .zip package of JPGs.</span>
          <input type="file" className="hidden" accept="application/pdf" onChange={handleFileUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-8 rounded-3xl flex flex-col justify-center items-center text-center shadow-sm">
            <div className="bg-rose-100 dark:bg-rose-900/20 p-4 rounded-full mb-4">
              <FileImage className="w-12 h-12 text-rose-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white max-w-xs truncate mb-1">{pdfFile.name}</h3>
            <p className="text-sm text-slate-500">{(pdfFile.size / (1024 * 1024)).toFixed(2)} MB</p>
            <button onClick={() => setPdfFile(null)} className="mt-6 text-sm font-bold text-red-500 hover:text-red-600 transition-colors">Cancel & Remove</button>
          </div>

          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center space-y-6">
            
            <div className="bg-slate-50 dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
              <h4 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-2">
                <Layers className="w-5 h-5 text-rose-500" /> Extraction Engine
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                This process will parse the binary document tree and render every individual page natively onto a high-fidelity 2x-scaled canvas before converting them into JPEG layers.
              </p>
            </div>

            {isProcessing && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-rose-600 dark:text-rose-400">
                  <span>Rendering Canvases...</span>
                  <span>{progress.current} / {progress.total} Pages</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-rose-500 transition-all duration-300" 
                    style={{ width: `${(progress.current / progress.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}

            <button 
              onClick={extractImages} 
              disabled={isProcessing} 
              className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-500/30 disabled:opacity-50 mt-4"
            >
              <Download className="w-5 h-5" /> {isProcessing ? 'Packaging ZIP...' : 'Extract All to ZIP'}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}