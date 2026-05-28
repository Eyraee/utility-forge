// src/pages/tools/HtmlToPdf.jsx
import { useState, useRef } from 'react';
import html2pdf from 'html2pdf.js';
import { Download, ArrowLeft, Code, LayoutTemplate } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HtmlToPdf() {
  const [htmlCode, setHtmlCode] = useState(
`<div style="padding: 40px; font-family: system-ui, sans-serif; color: #333;">
  <h1 style="color: #f43f5e; font-size: 32px; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">Invoice #1024</h1>
  <p style="margin-top: 20px;"><strong>Client:</strong> Eyrae Digital</p>
  <p><strong>Date:</strong> 2026-05-28</p>
  
  <table style="width: 100%; margin-top: 30px; border-collapse: collapse;">
    <tr style="background: #f8fafc; text-align: left;">
      <th style="padding: 10px; border-bottom: 1px solid #cbd5e1;">Service Description</th>
      <th style="padding: 10px; border-bottom: 1px solid #cbd5e1;">Amount</th>
    </tr>
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">Full-Stack Utility Platform</td>
      <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">$4,500.00</td>
    </tr>
    <tr>
      <td style="padding: 10px;">Server Setup & WASM Integration</td>
      <td style="padding: 10px;">$1,200.00</td>
    </tr>
  </table>
  
  <h3 style="text-align: right; margin-top: 30px;">Total: $5,700.00</h3>
</div>`
  );
  
  const [isProcessing, setIsProcessing] = useState(false);
  const previewRef = useRef(null);

  const generatePdf = () => {
    if (!previewRef.current) return;
    setIsProcessing(true);

    const element = previewRef.current;
    
    // Engine Configuration
    const opt = {
      margin:       0,
      filename:     'generated_document.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
      setIsProcessing(false);
    });
  };

  return (
    <div className="max-w-6xl mx-auto animation-fade-in flex flex-col h-full">
      <Link to="/pdf-convert" className="flex items-center gap-2 text-rose-500 hover:text-rose-600 mb-6 font-medium w-fit">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Conversion
      </Link>
      
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3">
          HTML to PDF Engine <Code className="w-6 h-6 text-rose-500" />
        </h1>
        <button 
          onClick={generatePdf} 
          disabled={isProcessing}
          className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-500/30 disabled:opacity-50"
        >
          <Download className="w-5 h-5" /> {isProcessing ? 'Compiling PDF...' : 'Render to PDF'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-[600px]">
        
        {/* Editor Side */}
        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-inner flex flex-col">
          <div className="flex items-center justify-between text-slate-400 mb-4 pb-4 border-b border-slate-800">
            <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider"><Code className="w-4 h-4" /> Raw Web Code</span>
          </div>
          <textarea 
            value={htmlCode} 
            onChange={(e) => setHtmlCode(e.target.value)}
            className="flex-1 w-full bg-transparent text-emerald-400 text-sm outline-none resize-none custom-scrollbar leading-relaxed font-mono"
            spellCheck="false"
          />
        </div>

        {/* Live Preview Side */}
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 mb-4 pb-4 border-b border-slate-200 dark:border-slate-700">
            <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider"><LayoutTemplate className="w-4 h-4" /> Live Render Preview</span>
          </div>
          
          <div className="flex-1 overflow-auto custom-scrollbar bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center p-4">
            {/* The Document Wrapper */}
            <div className="bg-white shadow-2xl w-full max-w-[816px] min-h-[1056px] origin-top scale-75 md:scale-90 lg:scale-[0.65] xl:scale-90 transition-transform">
              <div 
                ref={previewRef}
                className="w-full h-full text-black" 
                dangerouslySetInnerHTML={{ __html: htmlCode }} 
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}