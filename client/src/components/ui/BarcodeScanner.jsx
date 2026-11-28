import { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, X } from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/browser';

export default function BarcodeScanner({ onScan, onClose }) {
  const videoRef = useRef(null);
  const codeReaderRef = useRef(null);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');

  // ISS-057: Track cancelled flag so unmounting before device enumeration aborts camera startup
  useEffect(() => {
    let cancelled = false;
    const reader = new BrowserMultiFormatReader();
    codeReaderRef.current = reader;

    BrowserMultiFormatReader.listVideoInputDevices()
      .then(videoInputDevices => {
        if (cancelled) {
          reader.reset();
          return;
        }
        setDevices(videoInputDevices);
        if (videoInputDevices.length > 0) {
          const backCamera = videoInputDevices.find(device =>
            device.label.toLowerCase().includes('back') ||
            device.label.toLowerCase().includes('rear')
          );
          setSelectedDeviceId(backCamera ? backCamera.deviceId : videoInputDevices[0].deviceId);
        } else {
          setError('No camera found on this device');
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.error('Error listing devices:', err);
          setError('Could not access camera devices. Check permissions.');
        }
      });

    return () => {
      cancelled = true;
      if (codeReaderRef.current) {
        codeReaderRef.current.reset();
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (selectedDeviceId && videoRef.current && !cancelled) {
      startScanning(selectedDeviceId);
    }
    return () => {
      cancelled = true;
      stopScanning();
    };
  }, [selectedDeviceId]);

  function startScanning(deviceId) {
    if (!codeReaderRef.current || !videoRef.current) return;

    setScanning(true);
    setError('');

    codeReaderRef.current.decodeFromVideoDevice(
      deviceId,
      videoRef.current,
      (result) => {
        if (result) {
          const text = result.getText();
          if (text) {
            onScanRef.current?.(text);
          }
        }
      }
    ).catch(err => {
      console.error('Failed to start scanner:', err);
      setError('Failed to start camera. Check camera permissions.');
      setScanning(false);
    });
  }

  function stopScanning() {
    if (codeReaderRef.current) {
      codeReaderRef.current.reset();
      setScanning(false);
    }
  }

  function handleClose() {
    stopScanning();
    onClose();
  }

  function switchCamera() {
    if (devices.length < 2) return;
    const currentIndex = devices.findIndex(d => d.deviceId === selectedDeviceId);
    const nextIndex = (currentIndex + 1) % devices.length;
    stopScanning();
    setSelectedDeviceId(devices[nextIndex].deviceId);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scanner-modal-title"
      onKeyDown={e => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          handleClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <Camera size={18} className="text-blue-600" aria-hidden="true" />
            <h3 id="scanner-modal-title" className="text-sm font-semibold text-gray-800">
              Scan Barcode
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close barcode scanner"
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 cursor-pointer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="relative bg-black aspect-video flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            playsInline
            muted
          />

          {scanning && !error && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-28 border-2 border-red-500 rounded-lg relative">
                <div className="absolute inset-x-0 top-1/2 h-0.5 bg-red-500/80 -translate-y-1/2" />
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center p-4 bg-gray-900/90 text-center">
              <p className="text-xs text-red-400 font-medium">{error}</p>
            </div>
          )}
        </div>

        <div className="p-4 space-y-3">
          <p className="text-xs text-gray-500 text-center">
            Point camera at barcode to scan automatically
          </p>

          <div className="flex gap-2">
            {devices.length > 1 && (
              <button
                type="button"
                onClick={switchCamera}
                aria-label="Switch camera"
                className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-gray-200 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer"
              >
                <RefreshCw size={14} aria-hidden="true" /> Switch Camera
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 rounded-xl bg-gray-100 py-2 text-xs font-medium text-gray-700 hover:bg-gray-200 transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
