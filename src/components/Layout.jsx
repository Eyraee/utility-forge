// src/components/Layout.jsx
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import CommandPalette from './CommandPalette';
import WelcomeModal from './WelcomeModal';
import { 
  Image, ImageMinus, Sparkles, FileText, FileDown, ShieldCheck, Zap,
  Droplets, Flame, Trees, Moon, Cloud, Star, Wind, Palette, Menu, X, Mail, Shield, 
  MessageSquare, ChevronDown, ChevronUp, CheckCircle2, Search, Coffee, User
} from 'lucide-react';

// --- NATIVE BRAND ICONS (Since Lucide removed them) ---
const GithubIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);
// -----------------------------------------------------

const THEMES = [
  { 
    id: 'ocean', name: 'Deep Abyssal', icon: Droplets, isDark: true,
    bg: 'bg-slate-950', sidebar: 'bg-slate-950/80 border-slate-800', text: 'text-white', subtext: 'text-slate-400',
    orb1: 'bg-cyan-900/40', orb2: 'bg-blue-900/40', orb3: 'bg-teal-900/40',
    activeLink: 'bg-slate-900 shadow-lg shadow-black/20 border border-cyan-900/50 text-cyan-400',
    hoverLink: 'hover:bg-slate-900/50 text-slate-400 hover:text-white',
    iconActive: 'text-cyan-400', border: 'border-slate-800', indicator: 'bg-cyan-400'
  },
  { 
    id: 'amethyst', name: 'Amethyst Void', icon: Moon, isDark: true,
    bg: 'bg-[#0a0514]', sidebar: 'bg-[#0a0514]/80 border-purple-900/30', text: 'text-white', subtext: 'text-purple-300/60',
    orb1: 'bg-purple-900/40', orb2: 'bg-fuchsia-900/30', orb3: 'bg-violet-900/40',
    activeLink: 'bg-[#1a0b2e] shadow-lg shadow-black/20 border border-purple-800/50 text-purple-300',
    hoverLink: 'hover:bg-[#1a0b2e]/50 text-purple-300/60 hover:text-purple-100',
    iconActive: 'text-purple-400', border: 'border-purple-900/30', indicator: 'bg-purple-400'
  },
  { 
    id: 'sunset', name: 'Crimson Horizon', icon: Flame, isDark: true,
    bg: 'bg-[#140505]', sidebar: 'bg-[#140505]/80 border-rose-900/30', text: 'text-white', subtext: 'text-rose-300/60',
    orb1: 'bg-orange-900/30', orb2: 'bg-rose-900/40', orb3: 'bg-pink-900/30',
    activeLink: 'bg-[#2a0a0a] shadow-lg shadow-black/20 border border-rose-800/50 text-rose-300',
    hoverLink: 'hover:bg-[#2a0a0a]/50 text-rose-300/60 hover:text-rose-100',
    iconActive: 'text-rose-400', border: 'border-rose-900/30', indicator: 'bg-rose-400'
  },
  { 
    id: 'forest', name: 'Emerald Canopy', icon: Trees, isDark: true,
    bg: 'bg-[#05140a]', sidebar: 'bg-[#05140a]/80 border-emerald-900/30', text: 'text-white', subtext: 'text-emerald-300/60',
    orb1: 'bg-emerald-900/30', orb2: 'bg-green-900/30', orb3: 'bg-teal-900/40',
    activeLink: 'bg-[#0a2a15] shadow-lg shadow-black/20 border border-emerald-800/50 text-emerald-300',
    hoverLink: 'hover:bg-[#0a2a15]/50 text-emerald-300/60 hover:text-emerald-100',
    iconActive: 'text-emerald-400', border: 'border-emerald-900/30', indicator: 'bg-emerald-400'
  },
  { 
    id: 'aurora', name: 'Aurora Borealis', icon: Sparkles, isDark: true,
    bg: 'bg-[#020617]', sidebar: 'bg-[#020617]/80 border-slate-800', text: 'text-white', subtext: 'text-slate-400',
    orb1: 'bg-emerald-600/20', orb2: 'bg-purple-600/20', orb3: 'bg-blue-600/20',
    activeLink: 'bg-slate-900 shadow-lg shadow-black/20 border border-slate-700 text-white',
    hoverLink: 'hover:bg-slate-900/50 text-slate-400 hover:text-white',
    iconActive: 'text-emerald-400', border: 'border-slate-800', indicator: 'bg-emerald-400'
  },
  { 
    id: 'pastel', name: 'Pastel Dream', icon: Cloud, isDark: true,
    bg: 'bg-[#0b0c10]', sidebar: 'bg-[#0b0c10]/80 border-indigo-900/30', text: 'text-white', subtext: 'text-indigo-300/60',
    orb1: 'bg-pink-400/20', orb2: 'bg-purple-400/20', orb3: 'bg-sky-400/20',
    activeLink: 'bg-indigo-950/40 shadow-lg shadow-black/20 border border-indigo-700/50 text-indigo-300',
    hoverLink: 'hover:bg-indigo-900/20 text-indigo-300/60 hover:text-indigo-100',
    iconActive: 'text-indigo-400', border: 'border-indigo-900/30', indicator: 'bg-indigo-400'
  },
  { 
    id: 'sakura', name: 'Sakura Night', icon: Star, isDark: true,
    bg: 'bg-[#120a10]', sidebar: 'bg-[#120a10]/80 border-pink-900/30', text: 'text-white', subtext: 'text-pink-300/60',
    orb1: 'bg-pink-400/20', orb2: 'bg-rose-400/20', orb3: 'bg-fuchsia-400/20',
    activeLink: 'bg-pink-950/40 shadow-lg shadow-black/20 border border-pink-800/50 text-pink-300',
    hoverLink: 'hover:bg-pink-900/20 text-pink-300/60 hover:text-pink-100',
    iconActive: 'text-pink-400', border: 'border-pink-900/30', indicator: 'bg-pink-400'
  },
  { 
    id: 'midnight', name: 'Midnight Mint', icon: Wind, isDark: true,
    bg: 'bg-[#061114]', sidebar: 'bg-[#061114]/80 border-teal-900/30', text: 'text-white', subtext: 'text-teal-300/60',
    orb1: 'bg-teal-400/20', orb2: 'bg-emerald-400/20', orb3: 'bg-cyan-400/20',
    activeLink: 'bg-teal-950/40 shadow-lg shadow-black/20 border border-teal-800/50 text-teal-300',
    hoverLink: 'hover:bg-teal-900/20 text-teal-300/60 hover:text-teal-100',
    iconActive: 'text-teal-400', border: 'border-teal-900/30', indicator: 'bg-teal-400'
  }
];

const NAVIGATION = [
  { name: 'Image Modification', href: '/', icon: Image, description: 'Crop, Resize, Watermark' },
  { name: 'Image Optimization', href: '/image-opt', icon: ImageMinus, description: 'Compress, Convert, SVG' },
  { name: 'Advanced / AI', href: '/advanced-ai', icon: Sparkles, description: 'BG Remove, Upscale, OCR' },
  { name: 'PDF Modification', href: '/pdf-mod', icon: FileText, description: 'Merge, Split, Organize' },
  { name: 'PDF Conversion', href: '/pdf-convert', icon: FileDown, description: 'PDF to Image, Word, Excel' },
  { name: 'PDF Security', href: '/pdf-secure', icon: ShieldCheck, description: 'Encrypt, Sign, Compress' },
];

export default function Layout() {
  const location = useLocation();
  const [themeId, setThemeId] = useState(() => localStorage.getItem('forge-theme') || 'pastel');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  let activeTheme = THEMES.find(t => t.id === themeId);
  if (!activeTheme) {
    activeTheme = THEMES.find(t => t.id === 'pastel');
  }

  useEffect(() => {
    localStorage.setItem('forge-theme', activeTheme.id);
    document.documentElement.classList.add('dark'); 
  }, [activeTheme.id]);

  useEffect(() => {
    if (isMobileMenuOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'auto';
  }, [isMobileMenuOpen]);

  const Logo = () => (
    <Link to="/" className="flex items-center gap-3 md:gap-4 group cursor-pointer">
      <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 md:p-2.5 rounded-xl md:rounded-2xl shadow-lg shadow-blue-500/20 transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shrink-0">
        <Zap className="w-5 h-5 md:w-7 md:h-7 text-white" />
      </div>
      <div className="flex flex-col justify-center">
        <h1 
          className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 via-fuchsia-400 to-emerald-400 text-transparent bg-clip-text animate-gradient-x pb-1 whitespace-nowrap"
          style={{ fontFamily: "'Dancing Script', 'Pacifico', 'Brush Script MT', cursive", lineHeight: '1.2' }}
        >
          Utility Forge
        </h1>
        <p className={`text-[9px] md:text-[10px] font-black tracking-widest uppercase transition-colors duration-500 -mt-1 md:-mt-2 ${activeTheme.subtext}`}>By Eyrae</p>
      </div>
    </Link>
  );

  const ThemeSelector = () => (
    <div className="relative">
      <button 
        onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
        className={`p-2.5 md:p-3 rounded-2xl border backdrop-blur-md transition-all duration-300 transform active:scale-95 group shadow-sm hover:shadow-md ${activeTheme.border} bg-black/20 hover:bg-black/40`}
        title="Change Atmosphere"
      >
        <Palette className={`w-4 h-4 md:w-5 md:h-5 transition-transform duration-300 group-hover:rotate-12 ${activeTheme.iconActive}`} />
      </button>

      {isThemeMenuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsThemeMenuOpen(false)}></div>
          <div className={`absolute top-full right-0 mt-4 w-[320px] p-4 rounded-3xl border backdrop-blur-2xl shadow-2xl transition-all duration-300 z-50 ${activeTheme.border} bg-slate-950/95`}>
            <div className="grid grid-cols-2 gap-3 max-h-[350px] overflow-y-auto overflow-x-hidden pr-2 custom-scrollbar">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => { setThemeId(theme.id); setIsThemeMenuOpen(false); }}
                  className={`relative flex flex-col items-center justify-center p-4 rounded-2xl transition-all duration-200 transform hover:scale-[1.03] active:scale-95 ${activeTheme.id === theme.id ? 'bg-white/10 ring-1 ring-white/20 shadow-inner' : 'bg-black/20 hover:bg-white/10 border border-transparent hover:border-white/5'}`}
                >
                  <theme.icon className={`w-6 h-6 mb-2 ${activeTheme.id === theme.id ? activeTheme.iconActive : 'text-slate-400'}`} />
                  <span className={`text-xs font-bold text-center leading-tight ${activeTheme.id === theme.id ? 'text-white' : 'text-slate-500'}`}>
                    {theme.name}
                  </span>
                  {activeTheme.id === theme.id && <CheckCircle2 className={`w-4 h-4 absolute top-3 right-3 ${activeTheme.iconActive}`} />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <>
      <style>{`
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 4s ease infinite;
        }
      `}</style>

      <div className={`flex flex-col md:flex-row h-screen relative overflow-hidden transition-colors duration-700 font-sans antialiased ${activeTheme.bg}`}>
        
        {/* Background Orbs */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className={`absolute top-0 -left-10 w-[500px] h-[500px] rounded-full mix-blend-multiply filter blur-[100px] opacity-60 animate-blob transition-colors duration-1000 ${activeTheme.orb1}`}></div>
          <div className={`absolute top-0 -right-10 w-[500px] h-[500px] rounded-full mix-blend-multiply filter blur-[100px] opacity-60 animate-blob animation-delay-2000 transition-colors duration-1000 ${activeTheme.orb2}`}></div>
          <div className={`absolute -bottom-32 left-20 w-[500px] h-[500px] rounded-full mix-blend-multiply filter blur-[100px] opacity-60 animate-blob animation-delay-4000 transition-colors duration-1000 ${activeTheme.orb3}`}></div>
        </div>

        {/* --- MOBILE TOP HEADER --- */}
        <header className={`md:hidden flex items-center justify-between p-4 z-40 border-b backdrop-blur-xl ${activeTheme.sidebar}`}>
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={() => setIsSearchOpen(true)} className="p-2.5 rounded-2xl bg-black/20 hover:bg-black/40 text-white transform active:scale-90 transition-all shadow-sm">
              <Search className={`w-4 h-4 ${activeTheme.iconActive}`} />
            </button>
            <ThemeSelector />
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2.5 rounded-2xl bg-black/20 hover:bg-black/40 text-white transform active:scale-90 transition-all shadow-sm">
              <Menu className={`w-4 h-4 ${activeTheme.iconActive}`} />
            </button>
          </div>
        </header>

        {/* --- MOBILE DRAWER OVERLAY --- */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
            <div className={`relative w-4/5 max-w-sm h-full shadow-2xl flex flex-col ${activeTheme.bg} ${activeTheme.sidebar} border-r`}>
              <div className={`p-5 border-b flex justify-between items-center ${activeTheme.border}`}>
                <Logo />
                <button onClick={() => setIsMobileMenuOpen(false)} className={`p-2 rounded-lg transform active:scale-90 transition-transform ${activeTheme.subtext}`}>
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <nav className="flex-1 overflow-y-auto p-4 space-y-2">
                <div className={`text-xs font-bold uppercase tracking-wider mb-4 ml-2 ${activeTheme.subtext}`}>Menu</div>
                {NAVIGATION.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`relative flex items-center gap-4 px-4 py-4 rounded-xl transition-all duration-300 transform active:scale-95 ${isActive ? activeTheme.activeLink : activeTheme.hoverLink}`}
                    >
                      {isActive && (
                        <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 rounded-r-full shadow-lg ${activeTheme.indicator}`} />
                      )}
                      <item.icon className={`w-5 h-5 ${isActive ? activeTheme.iconActive : 'opacity-70'}`} />
                      <span className="font-bold text-sm">{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* --- DESKTOP SIDEBAR --- */}
        <aside className={`w-[340px] flex-col z-20 hidden md:flex backdrop-blur-2xl transition-all duration-700 border-r ${activeTheme.sidebar}`}>
          <div className={`p-6 flex flex-col gap-5 border-b ${activeTheme.border}`}>
            <div className="flex items-center justify-between">
              <Logo />
              <ThemeSelector />
            </div>

            <button 
              onClick={() => setIsSearchOpen(true)} 
              className={`flex items-center justify-between w-full px-4 py-3 rounded-2xl border transition-all duration-300 transform active:scale-95 shadow-sm hover:shadow-md ${activeTheme.border} bg-black/10 hover:bg-black/20 text-left`}
            >
              <div className="flex items-center gap-3">
                <Search className={`w-4 h-4 ${activeTheme.iconActive}`} />
                <span className={`text-sm font-medium ${activeTheme.subtext}`}>Search tools...</span>
              </div>
              <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-black/30 shadow-inner ${activeTheme.subtext}`}>⌘K</span>
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto py-6 px-6 space-y-3 custom-scrollbar">
            <div className={`text-xs font-bold uppercase tracking-wider mb-4 ml-3 ${activeTheme.subtext}`}>
              The 6 Pillars
            </div>
            {NAVIGATION.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`relative flex items-start gap-4 px-4 py-4 rounded-2xl transition-all duration-300 ease-out transform hover:translate-x-2 hover:-translate-y-0.5 active:scale-95 overflow-hidden ${isActive ? activeTheme.activeLink : activeTheme.hoverLink}`}
                >
                  {isActive && (
                    <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 rounded-r-full shadow-lg transition-colors duration-500 ${activeTheme.indicator}`} />
                  )}
                  <item.icon className={`w-6 h-6 mt-0.5 transition-colors ${isActive ? activeTheme.iconActive : 'opacity-60'}`} />
                  <div>
                    <div className="font-semibold text-sm">{item.name}</div>
                    <div className={`text-xs mt-1 transition-colors ${isActive ? activeTheme.iconActive : 'opacity-60'}`}>
                      {item.description}
                    </div>
                  </div>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* --- MAIN CONTENT AREA --- */}
        <main className="flex-1 flex flex-col overflow-hidden z-10 relative text-white antialiased">
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
            <div className="p-4 md:p-8 flex-1">
              <Outlet />
            </div>

            {/* --- NEW EXPANDED FOOTER --- */}
            <footer className={`mt-auto border-t py-10 px-4 md:px-8 backdrop-blur-md ${activeTheme.border} bg-black/10`}>
              <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center md:items-start gap-8">
                
                {/* Brand & Creator Blurb */}
                <div className="flex flex-col items-center md:items-start max-w-sm text-center md:text-left">
                  <div className="flex items-center gap-2 mb-3 group cursor-pointer">
                    <Zap className={`w-5 h-5 ${activeTheme.iconActive}`} />
                    <span className={`font-bold text-lg ${activeTheme.text}`}>Utility Forge</span>
                  </div>
                  <p className={`text-sm leading-relaxed mb-4 ${activeTheme.subtext}`}>
                    Engineered from scratch by Eyrae. A 100% local, serverless toolkit designed for speed, privacy, and beautiful UX.
                  </p>
                  <p className={`text-xs font-semibold tracking-wider uppercase ${activeTheme.subtext}`}>
                    © 2026 Eyrae Labs
                  </p>
                </div>

                {/* Socials & Links */}
                <div className="flex flex-col items-center md:items-end gap-5">
                  <div className="flex flex-wrap justify-center gap-4 md:gap-6">
                    <a href="https://eyrae-portfolio.netlify.app" target="_blank" rel="noreferrer" className={`flex items-center gap-2 text-sm font-semibold transition-all duration-300 hover:-translate-y-1 ${activeTheme.subtext} hover:text-white`}>
                      <User className="w-4 h-4" /> About Creator
                    </a>
                    <a href="https://github.com/Eyraee" target="_blank" rel="noreferrer" className={`flex items-center gap-2 text-sm font-semibold transition-all duration-300 hover:-translate-y-1 ${activeTheme.subtext} hover:text-white`}>
                      <GithubIcon className="w-4 h-4" /> GitHub
                    </a>
                    <a href="https://linkedin.com/in/eyrae" target="_blank" rel="noreferrer" className={`flex items-center gap-2 text-sm font-semibold transition-all duration-300 hover:-translate-y-1 ${activeTheme.subtext} hover:text-white`}>
                      <LinkedinIcon className="w-4 h-4" /> LinkedIn
                    </a>
                    <a href="https://ko-fi.com/eyrae" target="_blank" rel="noreferrer" className={`flex items-center gap-2 text-sm font-semibold transition-all duration-300 hover:-translate-y-1 text-rose-400 hover:text-rose-300 drop-shadow-md`}>
                      <Coffee className="w-4 h-4" /> Buy me a Coffee
                    </a>
                  </div>
                  
                  <div className="flex gap-6 mt-1">
                    <a href="mailto:contact.tusharshah@gmail.com" className={`flex items-center gap-2 text-xs font-semibold transition-colors duration-300 ${activeTheme.subtext} hover:text-white`}>
                      <Mail className="w-3.5 h-3.5" /> Support / Feedback
                    </a>
                    <Link to="/privacy" className={`flex items-center gap-2 text-xs font-semibold transition-colors duration-300 ${activeTheme.subtext} hover:text-white`}>
                      <Shield className="w-3.5 h-3.5" /> Privacy Policy
                    </Link>
                  </div>
                </div>

              </div>
            </footer>
            {/* --------------------------- */}

          </div>
        </main>
        
        <CommandPalette isOpen={isSearchOpen} setIsOpen={setIsSearchOpen} />
        <WelcomeModal />

      </div>
    </>
  );
}