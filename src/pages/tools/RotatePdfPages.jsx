// src/pages/tools/RotatePdfPages.jsx
import { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { UploadCloud, Download, ArrowLeft, RotateCw, FileCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function RotatePdfPages() {
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rotationAngle, setRotationAngle] = useState(90);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    }
  };

  const applyRotation = async () => {
    if (!pdfFile) return;
    setIsProcessing(true);

    try {
      const fileBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(fileBuffer);
      const pages = pdfDoc.getPages();

      // Iterate through all pages and apply the new angle relative to their current orientation
      pages.forEach(page => {
        const currentRotation = page.getRotation().angle;
        // Adding the angles ensures we don't accidentally reset an already rotated page
        page.setRotation(degrees(currentRotation + rotationAngle));
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      downloadFile(blob, `rotated_${pdfFile.name}`);
    } catch (error) {
      console.error('Error rotating PDF:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/pdf-mod" className="flex items-center gap-2 text-orange-500 hover:text-orange-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Rotate PDF Pages</h1>

      {!pdfFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-300 dark:border-slate-700/50 rounded-3xl cursor-pointer bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-100/50 dark:hover:bg-slate-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-orange-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload PDF to fix orientation</span>
          <span className="text-sm text-slate-500 mt-2">Instantly bulk-rotate all pages securely.</span>
          <input type="file" className="hidden" accept="application/pdf" onChange={handleFileChange} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-8 rounded-3xl flex flex-col justify-center items-center text-center shadow-sm">
            <div className="bg-orange-100 dark:bg-orange-900/20 p-4 rounded-full mb-4">
              <FileCheck className="w-12 h-12 text-orange-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white max-w-xs truncate mb-1">{pdfFile.name}</h3>
            <p className="text-sm text-slate-500">{(pdfFile.size / (1024 * 1024)).toFixed(2)} MB</p>
            <button onClick={() => setPdfFile(null)} className="mt-6 text-sm font-bold text-red-500 hover:text-red-600">Cancel & Remove</button>
          </div>

          <div className="flex flex-col justify-center space-y-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">Select Rotation Direction</label>
              
              <div className="space-y-3">
                <button 
                  onClick={() => setRotationAngle(90)}
                  className={`w-full py-4 rounded-xl font-bold flex items-center gap-3 px-6 transition-all ${rotationAngle === 90 ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                >
                  <RotateCw className="w-5 h-5" /> 90° Right (Clockwise)
                </button>
                
                <button 
                  onClick={() => setRotationAngle(270)}
                  className={`w-full py-4 rounded-xl font-bold flex items-center gap-3 px-6 transition-all ${rotationAngle === 270 ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                >
                  <RotateCw className="w-5 h-5 -scale-x-100" /> 90° Left (Counter-Clockwise)
                </button>
                
                <button 
                  onClick={() => setRotationAngle(180)}
                  className={`w-full py-4 rounded-xl font-bold flex items-center gap-3 px-6 transition-all ${rotationAngle === 180 ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                >
                  <RotateCw className="w-5 h-5 rotate-180" /> 180° Upside Down
                </button>
              </div>
            </div>

            <button 
              onClick={applyRotation} 
              disabled={isProcessing} 
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-500/30 disabled:opacity-50 mt-4"
            >
              <Download className="w-5 h-5" /> {isProcessing ? 'Modifying Structs...' : 'Apply Rotation & Download'}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}