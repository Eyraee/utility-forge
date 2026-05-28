// src/pages/AdvancedAI.jsx
import { Link } from 'react-router-dom';
import { Eraser, ScanText, ShieldMinus, Sparkles, Wand2 } from 'lucide-react';

const TOOLS = [
  { name: 'BG Remover', icon: Eraser, desc: 'Isolate subjects automatically using local WebAssembly.', path: '/bg-remover' },
  { name: 'OCR Extractor', icon: ScanText, desc: 'Read and extract copyable text directly from images.', path: '/ocr' },
  { name: 'EXIF Stripper', icon: ShieldMinus, desc: 'Scrub hidden GPS and camera metadata for privacy.', path: '/exif-stripper' },
  { name: 'AI Upscaler', icon: Sparkles, desc: 'Sharpen and upscale low-res images by 2x or 4x.', path: '/ai-upscaler' },
  { name: 'Cinematic Blur', icon: Wand2, desc: 'Depth-map subjects and apply DSLR-style background blur.', path: '/blur-background' },
];

export default function AdvancedAI() {
  return (
    <div className="max-w-6xl mx-auto animation-fade-in pb-12">
      <h1 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-4 pb-4 leading-normal tracking-tight">
        Advanced AI
      </h1>
      
      <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mb-12 leading-relaxed">
        Leverage local machine learning models and neural networks directly in your browser. Zero cloud dependencies.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {TOOLS.map((tool) => (
          <Link 
            key={tool.name} 
            to={tool.path}
            className="group flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 hover:border-purple-500 dark:hover:border-purple-400 shadow-sm hover:shadow-2xl hover:shadow-purple-500/20 transform hover:-translate-y-2 hover:scale-[1.03] active:scale-95 transition-all duration-300 ease-out"
          >
            <div className="bg-purple-50 dark:bg-purple-900/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 ease-out">
              <tool.icon className="w-7 h-7 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{tool.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{tool.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}