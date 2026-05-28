// src/pages/ImageMod.jsx
import { Link } from 'react-router-dom';
import { Crop, RefreshCw, FlipHorizontal, Maximize, LayoutGrid, Droplet, User, Palette } from 'lucide-react';

const TOOLS = [
  { name: 'Crop Image', icon: Crop, desc: 'Freeform or strict aspect ratios (16:9, 4:3, 1:1).', path: '/crop' },
  { name: 'Rotate', icon: RefreshCw, desc: 'Rotate by 90° or make micro-degree horizon tweaks.', path: '/rotate' },
  { name: 'Flip', icon: FlipHorizontal, desc: 'Mirror images horizontally or vertically instantly.', path: '/flip' },
  { name: 'Resizer', icon: Maximize, desc: 'Scale images by percentage or exact pixel dimensions.', path: '/resize' },
  { name: 'Collage Maker', icon: LayoutGrid, desc: 'Combine multiple images into custom grid layouts.', path: '/collage' },
  { name: 'Watermark', icon: Droplet, desc: 'Add text or logo overlays with custom opacity.', path: '/watermark' },
  { name: 'Profile Pic Maker', icon: User, desc: 'Create perfect circular avatars with custom borders.', path: '/pfp-maker' },
  { name: 'Color Extractor', icon: Palette, desc: 'Pull dominant hex color palettes from any photo.', path: '/color-extract' },
];

export default function ImageMod() {
  return (
    <div className="max-w-6xl mx-auto animation-fade-in pb-12">
      <h1 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-4 pb-4 leading-normal tracking-tight">
        Image Modification
      </h1>
      
      <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mb-12 leading-relaxed">
        The ultimate toolkit to reshape, reframe, and remix your photos entirely in your browser. Zero uploads required.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {TOOLS.map((tool) => (
          <Link 
            key={tool.name} 
            to={tool.path}
            /* NEW HOVER PHYSICS: Lift up, scale out, add deep shadow, and squish on click */
            className="group flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 hover:border-blue-500 dark:hover:border-blue-400 shadow-sm hover:shadow-2xl hover:shadow-blue-500/20 transform hover:-translate-y-2 hover:scale-[1.03] active:scale-95 transition-all duration-300 ease-out"
          >
            {/* NEW ICON PHYSICS: Scale up and tilt right by 6 degrees on hover */}
            <div className="bg-blue-50 dark:bg-blue-900/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 ease-out">
              <tool.icon className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{tool.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{tool.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}