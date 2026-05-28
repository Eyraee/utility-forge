// src/pages/PDFSecure.jsx
import { Link } from 'react-router-dom';
import { Droplet, Minimize2, Lock, Unlock, PenTool } from 'lucide-react';

const TOOLS = [
  { name: 'Watermark PDF', icon: Droplet, desc: 'Stamp CONFIDENTIAL or DRAFT across all pages natively.', path: '/watermark-pdf' },
  { name: 'Compress PDF', icon: Minimize2, desc: 'Flatten and shrink massive documents to bypass email limits.', path: '/compress-pdf' },
  { name: 'Encrypt PDF', icon: Lock, desc: 'Lock documents with strict passwords before sharing.', path: '/encrypt-pdf' },
  { name: 'Unlock PDF', icon: Unlock, desc: 'Remove password restrictions permanently from a file.', path: '/unlock-pdf' },
  { name: 'E-Sign Document', icon: PenTool, desc: 'Draw and securely stamp your signature onto legal files.', path: '/esign-pdf' },
];

export default function PDFSecure() {
  return (
    <div className="max-w-6xl mx-auto animation-fade-in pb-12">
      <h1 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-4 pb-4 leading-normal tracking-tight">
        PDF Security
      </h1>
      
      <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mb-12 leading-relaxed">
        Encrypt payloads, strip passwords, and apply digital signatures locally. True client-side data sovereignty.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {TOOLS.map((tool) => (
          <Link 
            key={tool.name} 
            to={tool.path}
            className="group flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 hover:border-slate-600 dark:hover:border-slate-400 shadow-sm hover:shadow-2xl hover:shadow-slate-500/10 transform hover:-translate-y-2 hover:scale-[1.03] active:scale-95 transition-all duration-300 ease-out"
          >
            <div className="bg-slate-100 dark:bg-slate-700/40 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 ease-out">
              <tool.icon className="w-7 h-7 text-slate-700 dark:text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{tool.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{tool.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}