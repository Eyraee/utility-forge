// src/pages/tools/WatermarkPdf.jsx
import { useState } from 'react';
import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';
import { UploadCloud, Download, ArrowLeft, Droplets, FileCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function WatermarkPdf() {
  const [pdfFile, setPdfFile] = useState(null);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    }
  };

  const applyWatermark = async () => {
    if (!pdfFile || !watermarkText) return;
    setIsProcessing(true);

    try {
      const fileBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(fileBuffer);
      
      // Embed standard Helvetica font to ensure it works globally
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pages = pdfDoc.getPages();

      pages.forEach(page => {
        const { width, height } = page.getSize();
        
        // Measure text to center it dynamically
        const textSize = 60;
        const textWidth = font.widthOfTextAtSize(watermarkText, textSize);
        const textHeight = font.heightAtSize(textSize);

        page.drawText(watermarkText, {
          x: width / 2 - textWidth / 2,
          y: height / 2 - textHeight / 2,
          size: textSize,
          font: font,
          // Red color with 30% opacity
          color: rgb(0.9, 0.2, 0.2),
          opacity: 0.3,
          rotate: degrees(45), // Angle it diagonally
        });
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      downloadFile(blob, `watermarked_${pdfFile.name}`);
    } catch (error) {
      console.error('Watermark Error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/pdf-secure" className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Security
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Add Document Watermark</h1>

      {!pdfFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-300 dark:border-slate-700/50 rounded-3xl cursor-pointer bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-100/50 dark:hover:bg-slate-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-slate-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload PDF to inject watermark</span>
          <span className="text-sm text-slate-500 mt-2">Document never leaves your browser.</span>
          <input type="file" className="hidden" accept="application/pdf" onChange={handleFileChange} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-8 rounded-3xl flex flex-col justify-center items-center text-center shadow-sm">
            <div className="bg-slate-200 dark:bg-slate-800 p-4 rounded-full mb-4">
              <FileCheck className="w-12 h-12 text-slate-600 dark:text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white max-w-xs truncate mb-1">{pdfFile.name}</h3>
            <p className="text-sm text-slate-500">{(pdfFile.size / (1024 * 1024)).toFixed(2)} MB</p>
            <button onClick={() => setPdfFile(null)} className="mt-6 text-sm font-bold text-red-500 hover:text-red-600">Remove File</button>
          </div>

          <div className="flex flex-col justify-center space-y-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Watermark Text</label>
              <input 
                type="text" 
                value={watermarkText} 
                onChange={(e) => setWatermarkText(e.target.value)} 
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-slate-500 outline-none text-sm font-bold" 
                placeholder="e.g. DRAFT, CONFIDENTIAL"
              />
            </div>

            <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl flex items-start gap-3">
              <Droplets className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Text will be stamped diagonally across the exact center of every page in red at 30% opacity to ensure document legibility.
              </p>
            </div>

            <button 
              onClick={applyWatermark} 
              disabled={!watermarkText || isProcessing} 
              className="w-full bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-slate-900/20 disabled:opacity-50"
            >
              <Download className="w-5 h-5" /> {isProcessing ? 'Stamping Pages...' : 'Apply & Download'}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}