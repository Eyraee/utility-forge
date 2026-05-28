// src/utils/download.js

export function downloadFile(blob, filename) {
  // Create a temporary URL for the processed Blob in memory
  const url = URL.createObjectURL(blob);
  
  // Create an invisible anchor tag
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  
  // Append, click, and clean up
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Free up the browser RAM
  URL.revokeObjectURL(url);
}