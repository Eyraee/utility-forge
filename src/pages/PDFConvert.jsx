// src/pages/PDFConvert.jsx
import { Link } from 'react-router-dom';
import { ImagePlus, FileImage, FileText, FileSpreadsheet, Code2 } from 'lucide-react';

const TOOLS = [
  { name: 'Image to PDF', icon: ImagePlus, desc: 'Compile a gallery of JPGs or PNGs into a document.', path: '/image-to-pdf' },
  { name: 'PDF to Image', icon: FileImage, desc: 'Rip every page into high-resolution JPGs (.zip package).', path: '/pdf-to-image' },
  { name: 'PDF to Word', icon: FileText, desc: 'Extract text vectors into an editable Word format.', path: '/pdf-to-word' },
  { name: 'PDF to Excel', icon: FileSpreadsheet, desc: 'Parse table structures into clean CSV spreadsheets.', path: '/pdf-to-excel' },
  { name: 'HTML to PDF', icon: Code2, desc: 'Compile raw web code into perfectly formatted documents.', path: '/html-to-pdf' },
];

export default function PDFConvert() {
  return (
    <div className="max-w-6xl mx-auto animation-fade-in pb-12">
      <h1 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-4 pb-4 leading-normal tracking-tight">
        PDF Conversion
      </h1>
      
      <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mb-12 leading-relaxed">
        Extract text, parse tables, and translate file formats dynamically utilizing the browser's raw computational power.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {TOOLS.map((tool) => (
          <Link 
            key={tool.name} 
            to={tool.path}
            className="group flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 hover:border-rose-500 dark:hover:border-rose-400 shadow-sm hover:shadow-2xl hover:shadow-rose-500/20 transform hover:-translate-y-2 hover:scale-[1.03] active:scale-95 transition-all duration-300 ease-out"
          >
            <div className="bg-rose-50 dark:bg-rose-900/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 ease-out">
              <tool.icon className="w-7 h-7 text-rose-600 dark:text-rose-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{tool.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{tool.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}