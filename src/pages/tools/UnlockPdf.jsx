// src/pages/tools/UnlockPdf.jsx
import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { UploadCloud, Download, ArrowLeft, Unlock, Key, AlertCircle, FileCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function UnlockPdf() {
  const [pdfFile, setPdfFile] = useState(null);
  const [password, setPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setErrorMsg('');
      setPassword('');
    }
  };

  const unlockDocument = async () => {
    if (!pdfFile || !password) return;
    setIsProcessing(true);
    setErrorMsg('');

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      
      // Attempt to load the document using the provided password
      const pdfDoc = await PDFDocument.load(arrayBuffer, { password: password });
      
      // If it loads successfully, saving it automatically strips the encryption
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      
      const originalName = pdfFile.name.replace('.pdf', '');
      downloadFile(blob, `${originalName}_unlocked.pdf`);
      
    } catch (error) {
      console.error('Decryption Error:', error);
      // pdf-lib throws specific errors when a password fails
      if (error.message.includes('Password') || error.message.includes('encrypted')) {
        setErrorMsg('Incorrect password. Please try again.');
      } else {
        setErrorMsg('This document is corrupted or uses an unsupported encryption method.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/pdf-secure" className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Security
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Unlock PDF Document</h1>

      {!pdfFile ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-300 dark:border-slate-700/50 rounded-3xl cursor-pointer bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-100/50 dark:hover:bg-slate-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-slate-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload encrypted PDF to unlock</span>
          <span className="text-sm text-slate-500 mt-2">Removes password protection permanently.</span>
          <input type="file" className="hidden" accept="application/pdf" onChange={handleFileUpload} />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-8 rounded-3xl flex flex-col justify-center items-center text-center shadow-sm">
            <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-4">
              <FileCheck className="w-12 h-12 text-slate-600 dark:text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white max-w-xs truncate mb-1">{pdfFile.name}</h3>
            <p className="text-sm text-slate-500">{(pdfFile.size / (1024 * 1024)).toFixed(2)} MB</p>
            <button onClick={() => setPdfFile(null)} disabled={isProcessing} className="mt-6 text-sm font-bold text-red-500 hover:text-red-600 transition-colors disabled:opacity-50">Cancel & Remove</button>
          </div>

          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center space-y-6">
            
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                <Key className="w-4 h-4 text-slate-500" /> Document Password
              </label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter current password..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-slate-500 outline-none"
              />
              <p className="text-xs text-slate-500 mt-2">You must know the original password to unlock it.</p>
            </div>

            {errorMsg && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 p-3 rounded-xl flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                <span className="text-sm font-bold text-red-600 dark:text-red-400">{errorMsg}</span>
              </div>
            )}

            <button 
              onClick={unlockDocument} 
              disabled={!password || isProcessing} 
              className="w-full bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-slate-900/20 disabled:opacity-50 mt-4"
            >
              <Unlock className="w-5 h-5" /> {isProcessing ? 'Decrypting...' : 'Unlock & Download'}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}