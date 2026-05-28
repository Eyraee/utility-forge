// src/pages/ImageOpt.jsx
import { Link } from 'react-router-dom';
import { Minimize, ArrowRightLeft, Smartphone, FileCode, AppWindow } from 'lucide-react';

const TOOLS = [
  { name: 'Compressor', icon: Minimize, desc: 'Squash image file sizes locally with zero quality loss.', path: '/compressor' },
  { name: 'Format Converter', icon: ArrowRightLeft, desc: 'Universal translation between JPG, PNG, and WEBP.', path: '/format-converter' },
  { name: 'HEIC to JPG', icon: Smartphone, desc: 'Natively decode Apple iPhone formats in the browser.', path: '/heic-to-jpg' },
  { name: 'SVG Optimizer', icon: FileCode, desc: 'Strip vector metadata and minify XML code perfectly.', path: '/svg-optimizer' },
  { name: 'Favicon Generator', icon: AppWindow, desc: 'Create complete .zip packages of standard web icons.', path: '/favicon-generator' },
];

export default function ImageOpt() {
  return (
    <div className="max-w-6xl mx-auto animation-fade-in pb-12">
      <h1 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-4 pb-4 leading-normal tracking-tight">
        Image Optimization
      </h1>
      
      <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mb-12 leading-relaxed">
        Shrink file sizes, convert modern formats, and prepare web assets with lightning-fast local processing.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {TOOLS.map((tool) => (
          <Link 
            key={tool.name} 
            to={tool.path}
            className="group flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 hover:border-emerald-500 dark:hover:border-emerald-400 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/20 transform hover:-translate-y-2 hover:scale-[1.03] active:scale-95 transition-all duration-300 ease-out"
          >
            <div className="bg-emerald-50 dark:bg-emerald-900/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 ease-out">
              <tool.icon className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{tool.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{tool.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}