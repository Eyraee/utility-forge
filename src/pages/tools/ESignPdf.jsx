// src/pages/tools/ESignPdf.jsx
import { useState, useRef, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';
import { UploadCloud, Download, ArrowLeft, PenTool, Eraser, FileCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function ESignPdf() {
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    }
  };

  // Initialize the drawing canvas
  useEffect(() => {
    if (pdfFile && canvasRef.current) {
      const canvas = canvasRef.current;
      // Double the internal resolution for smooth signatures
      canvas.width = canvas.offsetWidth * 2;
      canvas.height = canvas.offsetHeight * 2;
      
      const ctx = canvas.getContext('2d');
      ctx.scale(2, 2);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0f172a'; // Deep dark blue/black ink
      ctx.lineWidth = 3;
      ctxRef.current = ctx;
    }
  }, [pdfFile]);

  // Drawing Handlers
  const startDrawing = (e) => {
    const { offsetX, offsetY } = getCoordinates(e);
    ctxRef.current.beginPath();
    ctxRef.current.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault(); // Prevent scrolling on touch devices
    const { offsetX, offsetY } = getCoordinates(e);
    ctxRef.current.lineTo(offsetX, offsetY);
    ctxRef.current.stroke();
  };

  const stopDrawing = () => {
    ctxRef.current.closePath();
    setIsDrawing(false);
  };

  const getCoordinates = (e) => {
    if (e.touches && e.touches.length > 0) {
      const rect = canvasRef.current.getBoundingClientRect();
      return {
        offsetX: e.touches[0].clientX - rect.left,
        offsetY: e.touches[0].clientY - rect.top
      };
    }
    return { offsetX: e.nativeEvent.offsetX, offsetY: e.nativeEvent.offsetY };
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    ctxRef.current.clearRect(0, 0, canvas.width, canvas.height);
  };

  const stampAndDownload = async () => {
    if (!pdfFile || !canvasRef.current) return;
    setIsProcessing(true);

    try {
      // 1. Get Signature as PNG Blob
      const signatureDataUrl = canvasRef.current.toDataURL('image/png');
      const signatureBytes = await fetch(signatureDataUrl).then(res => res.arrayBuffer());

      // 2. Load the PDF
      const pdfBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(pdfBuffer);
      
      // 3. Embed the Signature PNG
      const pngImage = await pdfDoc.embedPng(signatureBytes);
      const pngDims = pngImage.scale(0.25); // Scale down the massive canvas resolution

      // 4. Get the last page and stamp it in the bottom right corner
      const pages = pdfDoc.getPages();
      const lastPage = pages[pages.length - 1];
      const { width, height } = lastPage.getSize();

      lastPage.drawImage(pngImage, {
        x: width - pngDims.width - 50, // 50px padding from right
        y: 50,                         // 50px padding from bottom
        width: pngDims.width,
        height: pngDims.height,
      });

      // 5. Serialize and Download
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      downloadFile(blob, `signed_${pdfFile.name}`);

    } catch (error) {
      console.error('Error signing PDF:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in">
      <Link to="/pdf-secure" className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Security
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">E-Sign PDF Document</h1>

      {!pdfFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-300 dark:border-slate-700/50 rounded-3xl cursor-pointer bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-100/50 dark:hover:bg-slate-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-slate-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload PDF to sign</span>
          <span className="text-sm text-slate-500 mt-2">100% secure. Signatures are mapped locally.</span>
          <input type="file" className="hidden" accept="application/pdf" onChange={handleFileChange} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-8 rounded-3xl flex flex-col justify-center items-center text-center shadow-sm">
            <div className="bg-emerald-100 dark:bg-emerald-900/20 p-4 rounded-full mb-4">
              <FileCheck className="w-12 h-12 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white max-w-xs truncate mb-1">{pdfFile.name}</h3>
            <p className="text-sm text-slate-500 mb-6">{(pdfFile.size / (1024 * 1024)).toFixed(2)} MB</p>
            
            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 w-full text-left">
              <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1">Stamping Logic</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Your signature will be embedded cleanly into the bottom-right corner of the final page of this document.</p>
            </div>
          </div>

          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
            
            <div className="flex items-center justify-between mb-4">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <PenTool className="w-4 h-4" /> Digital Signature Pad
              </label>
              <button onClick={clearSignature} className="text-xs font-bold text-red-500 hover:text-red-600 flex items-center gap-1">
                <Eraser className="w-3 h-3" /> Clear Ink
              </button>
            </div>

            <div className="bg-white rounded-2xl border-2 border-slate-200 overflow-hidden shadow-inner cursor-crosshair h-48 w-full touch-none">
              <canvas
                ref={canvasRef}
                className="w-full h-full"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
            </div>

            <div className="flex gap-4 pt-8 mt-auto">
              <button onClick={() => setPdfFile(null)} className="flex-1 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
                Cancel
              </button>
              <button 
                onClick={stampAndDownload} 
                disabled={isProcessing}
                className="flex-[2] bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-slate-900/20 disabled:opacity-50"
              >
                <Download className="w-5 h-5" /> {isProcessing ? 'Stamping...' : 'Sign & Download'}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}