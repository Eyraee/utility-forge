// src/pages/PrivacyPolicy.jsx
import { Shield, Lock, EyeOff, ServerOff } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PrivacyPolicy() {
  return (
    <div className="max-w-4xl mx-auto animation-fade-in pb-16">
      <div className="flex items-center gap-4 mb-8">
        <div className="bg-emerald-100 dark:bg-emerald-900/30 p-4 rounded-2xl">
          <Shield className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white leading-normal pb-2">Privacy Policy</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Last Updated: May 2026</p>
        </div>
      </div>

      <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-8 md:p-12 shadow-sm space-y-12">
        
        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <ServerOff className="w-6 h-6 text-emerald-500" /> 1. Zero-Server Processing
          </h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            Utility Forge was engineered with a strict <strong>"Local-First"</strong> architecture. When you upload an image, PDF, or document to this platform, it is never transmitted to an external server. All mathematical processing, AI generation, and file conversions occur natively within your device's browser memory (RAM).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <EyeOff className="w-6 h-6 text-emerald-500" /> 2. Data Collection & Analytics
          </h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
            We do not collect, harvest, or sell your personal data. Because your files never leave your device, it is technically impossible for us to view, store, or analyze your documents. 
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-700 dark:text-slate-300 ml-4">
            <li>No files are saved to cloud databases.</li>
            <li>No user accounts are required.</li>
            <li>Theme preferences are stored strictly in your local browser storage.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Lock className="w-6 h-6 text-emerald-500" /> 3. Security Protocols
          </h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            Tools involving document security (such as PDF Encrypter and PDF Unlocker) utilize client-side WebAssembly and JavaScript mathematics. Passwords entered into these tools are volatile and instantly destroyed the moment the browser tab is closed. We cannot recover lost passwords.
          </p>
        </section>

        <section className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Contact the Developer</h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
            If you have any questions regarding this policy, the underlying architecture, or business inquiries, please reach out directly.
          </p>
          <a href="mailto:contact.tusharshah@gmail.com" className="inline-flex items-center justify-center bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white font-bold py-3 px-6 rounded-xl transition-all">
            contact.tusharshah@gmail.com
          </a>
        </section>

      </div>
    </div>
  );
}