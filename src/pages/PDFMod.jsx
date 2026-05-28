// src/pages/PDFMod.jsx
import { Link } from 'react-router-dom';
import { CopyPlus, Scissors, FileX, RotateCw, LayoutGrid } from 'lucide-react';

const TOOLS = [
  { name: 'Merge PDFs', icon: CopyPlus, desc: 'Fuse multiple documents into a single sequential file.', path: '/merge-pdf' },
  { name: 'Split PDF', icon: Scissors, desc: 'Extract specific page ranges into standalone documents.', path: '/split-pdf' },
  { name: 'Delete Pages', icon: FileX, desc: 'Visually select and destroy unwanted pages from a PDF.', path: '/delete-pdf-pages' },
  { name: 'Rotate Pages', icon: RotateCw, desc: 'Bulk-correct the orientation of upside-down scans.', path: '/rotate-pdf' },
  { name: 'Organize PDF', icon: LayoutGrid, desc: 'Reorder the flow of your document using visual thumbnails.', path: '/organize-pdf' },
];

export default function PDFMod() {
  return (
    <div className="max-w-6xl mx-auto animation-fade-in pb-12">
      <h1 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-4 pb-4 leading-normal tracking-tight">
        PDF Modification
      </h1>
      
      <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mb-12 leading-relaxed">
        Manipulate document structures, merge files, and reorder pages natively. Your confidential files never leave your device.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {TOOLS.map((tool) => (
          <Link 
            key={tool.name} 
            to={tool.path}
            className="group flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 hover:border-orange-500 dark:hover:border-orange-400 shadow-sm hover:shadow-2xl hover:shadow-orange-500/20 transform hover:-translate-y-2 hover:scale-[1.03] active:scale-95 transition-all duration-300 ease-out"
          >
            <div className="bg-orange-50 dark:bg-orange-900/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 ease-out">
              <tool.icon className="w-7 h-7 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{tool.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{tool.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}