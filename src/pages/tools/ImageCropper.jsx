// src/pages/tools/ImageCropper.jsx
import { useState, useRef } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css'; // Required CSS for the cropper UI
import { UploadCloud, Download, ArrowLeft, Crop } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadFile } from '../../utils/download';

export default function ImageCropper() {
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);
  const imgRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageSrc(URL.createObjectURL(file));
  };

  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    // Default to a centered 50% crop on load
    const initialCrop = centerCrop(
      makeAspectCrop({ unit: '%', width: 50 }, 1, width, height),
      width,
      height
    );
    setCrop(initialCrop);
  };

  const generateCrop = () => {
    if (!completedCrop || !imgRef.current) return;

    const canvas = document.createElement('canvas');
    const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
    const scaleY = imgRef.current.naturalHeight / imgRef.current.height;
    
    canvas.width = completedCrop.width * scaleX;
    canvas.height = completedCrop.height * scaleY;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(
      imgRef.current,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY
    );

    canvas.toBlob((blob) => {
      downloadFile(blob, 'cropped_image.png');
    }, 'image/png', 1);
  };

  return (
    <div className="max-w-5xl mx-auto animation-fade-in">
      <Link to="/" className="flex items-center gap-2 text-blue-500 hover:text-blue-600 mb-6 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Image Modification
      </Link>
      
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Image Cropper</h1>

      {!imageSrc ? (
        <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-blue-300 dark:border-blue-700/50 rounded-3xl cursor-pointer bg-blue-50/50 dark:bg-blue-900/10 hover:bg-blue-100/50 dark:hover:bg-blue-900/20 transition-all backdrop-blur-xl">
          <UploadCloud className="w-12 h-12 text-blue-500 mb-4" />
          <span className="text-slate-600 dark:text-slate-400 font-medium">Upload photo to crop</span>
        </label>
      ) : (
        <div className="flex flex-col items-center gap-8">
          <div className="bg-slate-100 dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-inner overflow-auto max-h-[60vh]">
            <ReactCrop 
              crop={crop} 
              onChange={(_, percentCrop) => setCrop(percentCrop)}
              onComplete={(c) => setCompletedCrop(c)}
            >
              <img 
                ref={imgRef}
                src={imageSrc} 
                alt="Crop me" 
                onLoad={onImageLoad}
                className="max-w-full"
              />
            </ReactCrop>
          </div>

          <div className="flex gap-4 w-full max-w-md">
            <button onClick={() => setImageSrc(null)} className="flex-1 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">
              Reset
            </button>
            <button onClick={generateCrop} className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/30">
              <Crop className="w-5 h-5" /> Crop & Download
            </button>
          </div>
        </div>
      )}
    </div>
  );
}