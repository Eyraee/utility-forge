// src/pages/tools/ImageToPdf.jsx
import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { UploadCloud, Download, ArrowLeft, Trash2, ArrowUp, ArrowDown, ImagePlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function ImageToPdf() {
  const [images, setImages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    // pdf-lib strictly supports JPEG and PNG embedding natively
    const validFiles = selectedFiles.filter(file => file.type === 'image/jpeg' || file.type === 'image/png');
    
    const newFiles = validFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file: file,
      name: file.name,
      preview: URL.createObjectURL(file),
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB'
    }));

    setImages(prev => [...prev, ...newFiles]);
  };

  const moveFile = (index, direction) => {
    const updated = [...images];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= updated.length) return;
    
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setImages(updated);
  };

  const removeFile = (id) => {
    setImages(prev => prev.filter(item => item.id !== id));
  };

  const compileToPdf = async () => {
    if (images.length === 0) return;
    setIsProcessing(true);

    try {
      const pdfDoc = await PDFDocument.create();

      for (const item of images) {
        const imageBytes = await item.file.arrayBuffer();
        let embeddedImage;

        // Route the binary embedding based on mime type
        if (item.file.type === 'image/jpeg') {
          embeddedImage = await pdfDoc.embedJpg(imageBytes);
        } else if (item.file.type === 'image/png') {
          embeddedImage = await pdfDoc.embedPng(imageBytes);
        }

        // Get image dimensions to create a flush, perfectly sized PDF page
        const dims = embeddedImage.scale(1);
        const page = pdfDoc.addPage([dims.width, dims.height]);
        
        page.drawImage(embeddedImage, {
          x: 0,
          y: 0,
          width: dims.width,
          height: dims.height,
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      downloadFile(blob, 'compiled_images.pdf');
    } catch (error) {
      console.error('Error compiling PDF:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <Link to="/pdf-convert" className="flex items-center gap-2 text-rose-500 hover:text-rose-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to PDF Conversion
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Image to PDF Compiler</h1>

      <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-rose-300 dark:border-rose-700/50 rounded-3xl cursor-pointer bg-rose-50/50 dark:bg-rose-900/10 hover:bg-rose-100/50 dark:hover:bg-rose-900/20 transition-all backdrop-blur-xl mb-8">
        <UploadCloud className="w-10 h-10 text-rose-500 mb-3" />
        <span className="text-slate-600 dark:text-slate-400 font-medium">Select JPG or PNG images to compile</span>
        <span className="text-xs text-slate-500 mt-1">Pages will automatically adapt to image dimensions.</span>
        <input type="file" className="hidden" accept="image/jpeg, image/png" multiple onChange={handleFileChange} />
      </label>

      {images.length > 0 && (
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <ImagePlus className="w-5 h-5 text-rose-500" /> Image Sequence ({images.length})
          </h3>
          
          <div className="space-y-3 mb-6">
            {images.map((item, index) => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60">
                <div className="flex items-center gap-4 truncate pr-4">
                  <div className="bg-rose-500/10 p-2 rounded-xl text-rose-600 dark:text-rose-400 font-bold text-sm min-w-[2rem] text-center">
                    {index + 1}
                  </div>
                  <img src={item.preview} alt="preview" className="h-10 w-10 object-cover rounded-lg border border-slate-200 dark:border-slate-700" />
                  <div className="truncate">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 truncate text-sm">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.size}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => moveFile(index, 'up')} disabled={index === 0} className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg disabled:opacity-30 transition-colors">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button onClick={() => moveFile(index, 'down')} disabled={index === images.length - 1} className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg disabled:opacity-30 transition-colors">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button onClick={() => removeFile(item.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg ml-2 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-end">
            <button onClick={() => setImages([])} className="px-5 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
              Clear All
            </button>
            <button onClick={compileToPdf} disabled={isProcessing} className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-500/20 disabled:opacity-50">
              <Download className="w-5 h-5" /> {isProcessing ? 'Compiling PDF...' : 'Compile & Download'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}