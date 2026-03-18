import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, Camera } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onScan, onClose }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Initializing the scanner
    const scanner = new Html5QrcodeScanner(
      'reader', 
      { 
        fps: 10, 
        qrbox: { width: 250, height: 150 },
        rememberLastUsedCamera: true,
        supportedScanTypes: [0] // Camera only
      },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        onScan(decodedText);
        // Play success sound if needed: new Audio('/success.mp3').play().catch(() => {});
      },
      () => {
        // Silently ignore camera frame errors to avoid console noise
      }
    );

    scannerRef.current = scanner;

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
      }
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden relative border border-white/20">
        <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
              <Camera size={20} />
            </div>
            <div>
              <h2 className="text-xl font-black">Barcode Scanner</h2>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Scanning Professional v1.0</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all text-white"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-10">
          <div id="reader" className="overflow-hidden rounded-3xl border-2 border-slate-100 bg-slate-50 min-h-[300px]"></div>
          
          <div className="mt-8 flex flex-col items-center text-center space-y-4">
             <div className="flex gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Laser Ready for scanning</span>
             </div>
             <p className="text-slate-500 text-sm max-w-[280px]">
                Center the product barcode within the box to add it directly to your cart.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};
