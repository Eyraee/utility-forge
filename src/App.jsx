// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// --- LAYOUT & DASHBOARDS ---
import Layout from './components/Layout';
import ImageMod from './pages/ImageMod';
import ImageOpt from './pages/ImageOpt';
import AdvancedAI from './pages/AdvancedAI';
import PDFMod from './pages/PDFMod';
import PDFConvert from './pages/PDFConvert';
import PDFSecure from './pages/PDFSecure';
import PrivacyPolicy from './pages/PrivacyPolicy';

// --- PILLAR 1: IMAGE MODIFICATION TOOLS ---
import ImageResizer from './pages/tools/ImageResizer';
import ImageCropper from './pages/tools/ImageCropper';
import ImageRotator from './pages/tools/ImageRotator';
import ImageFlipper from './pages/tools/ImageFlipper';
import CollageMaker from './pages/tools/CollageMaker';
import ImageWatermark from './pages/tools/ImageWatermark';
import ProfilePicMaker from './pages/tools/ProfilePicMaker';
import ColorExtractor from './pages/tools/ColorExtractor';

// --- PILLAR 2: IMAGE OPTIMIZATION TOOLS ---
import ImageCompressor from './pages/tools/ImageCompressor';
import FormatConverter from './pages/tools/FormatConverter';
import HeicToJpg from './pages/tools/HeicToJpg';
import SvgOptimizer from './pages/tools/SvgOptimizer';
import FaviconGenerator from './pages/tools/FaviconGenerator';

// --- PILLAR 3: ADVANCED AI TOOLS ---
import BgRemover from './pages/tools/BgRemover';
import OcrExtractor from './pages/tools/OcrExtractor';
import ExifStripper from './pages/tools/ExifStripper';
import AiUpscaler from './pages/tools/AiUpscaler';
import BlurBackground from './pages/tools/BlurBackground';

// --- PILLAR 4: PDF MODIFICATION TOOLS ---
import PdfMerger from './pages/tools/PdfMerger';
import PdfSplitter from './pages/tools/PdfSplitter';
import DeletePdfPages from './pages/tools/DeletePdfPages';
import RotatePdfPages from './pages/tools/RotatePdfPages';
import OrganizePdf from './pages/tools/OrganizePdf';

// --- PILLAR 5: PDF CONVERSION TOOLS ---
import ImageToPdf from './pages/tools/ImageToPdf';
import PdfToImage from './pages/tools/PdfToImage';
import PdfToWord from './pages/tools/PdfToWord';
import PdfToExcel from './pages/tools/PdfToExcel';
import HtmlToPdf from './pages/tools/HtmlToPdf';

// --- PILLAR 6: PDF SECURITY TOOLS ---
import WatermarkPdf from './pages/tools/WatermarkPdf';
import CompressPdf from './pages/tools/CompressPdf';
import EncryptPdf from './pages/tools/EncryptPdf';
import UnlockPdf from './pages/tools/UnlockPdf';
import ESignPdf from './pages/tools/ESignPdf';

function App() {
  return (
    <BrowserRouter>
      {/* Global Toast Notification Engine */}
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'rgba(15, 23, 42, 0.9)',
            color: '#fff',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            fontSize: '14px',
            fontWeight: '600',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          },
        }} 
      />
      
      <Routes>
        <Route path="/" element={<Layout />}>
          
          {/* Dashboards & Info */}
          <Route index element={<ImageMod />} />
          <Route path="image-opt" element={<ImageOpt />} />
          <Route path="advanced-ai" element={<AdvancedAI />} />
          <Route path="pdf-mod" element={<PDFMod />} />
          <Route path="pdf-convert" element={<PDFConvert />} />
          <Route path="pdf-secure" element={<PDFSecure />} />
          <Route path="privacy" element={<PrivacyPolicy />} />

          {/* Pillar 1 */}
          <Route path="resize" element={<ImageResizer />} />
          <Route path="crop" element={<ImageCropper />} />
          <Route path="rotate" element={<ImageRotator />} />
          <Route path="flip" element={<ImageFlipper />} />
          <Route path="collage" element={<CollageMaker />} />
          <Route path="watermark" element={<ImageWatermark />} />
          <Route path="pfp-maker" element={<ProfilePicMaker />} />
          <Route path="color-extract" element={<ColorExtractor />} />

          {/* Pillar 2 */}
          <Route path="compressor" element={<ImageCompressor />} />
          <Route path="format-converter" element={<FormatConverter />} />
          <Route path="heic-to-jpg" element={<HeicToJpg />} />
          <Route path="svg-optimizer" element={<SvgOptimizer />} />
          <Route path="favicon-generator" element={<FaviconGenerator />} />

          {/* Pillar 3 */}
          <Route path="bg-remover" element={<BgRemover />} />
          <Route path="ocr" element={<OcrExtractor />} />
          <Route path="exif-stripper" element={<ExifStripper />} />
          <Route path="ai-upscaler" element={<AiUpscaler />} />
          <Route path="blur-background" element={<BlurBackground />} />

          {/* Pillar 4 */}
          <Route path="merge-pdf" element={<PdfMerger />} />
          <Route path="split-pdf" element={<PdfSplitter />} />
          <Route path="delete-pdf-pages" element={<DeletePdfPages />} />
          <Route path="rotate-pdf" element={<RotatePdfPages />} />
          <Route path="organize-pdf" element={<OrganizePdf />} />

          {/* Pillar 5 */}
          <Route path="image-to-pdf" element={<ImageToPdf />} />
          <Route path="pdf-to-image" element={<PdfToImage />} />
          <Route path="pdf-to-word" element={<PdfToWord />} />
          <Route path="pdf-to-excel" element={<PdfToExcel />} />
          <Route path="html-to-pdf" element={<HtmlToPdf />} />

          {/* Pillar 6 */}
          <Route path="watermark-pdf" element={<WatermarkPdf />} />
          <Route path="compress-pdf" element={<CompressPdf />} />
          <Route path="encrypt-pdf" element={<EncryptPdf />} />
          <Route path="unlock-pdf" element={<UnlockPdf />} />
          <Route path="esign-pdf" element={<ESignPdf />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;