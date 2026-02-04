import { useState, useCallback } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const ImageEditor = ({ imageUrl, onSave, onCancel }) => {
  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(1);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);

  const canvasRef = useCallback((canvas) => {
    if (!canvas || !imageUrl) return;

    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      // Set canvas size
      const maxWidth = 800;
      const maxHeight = 600;
      let width = img.width;
      let height = img.height;

      // Scale down if too large
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }

      canvas.width = width;
      canvas.height = height;

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Save context state
      ctx.save();

      // Apply transformations
      ctx.translate(width / 2, height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(scale, scale);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;

      // Draw image
      ctx.drawImage(img, -width / 2, -height / 2, width, height);

      // Restore context
      ctx.restore();
    };

    img.src = imageUrl;
  }, [imageUrl, rotation, scale, brightness, contrast]);

  const handleSave = () => {
    const canvas = document.getElementById('imageEditorCanvas');
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (blob) {
        // Create a File object from the blob
        const file = new File([blob], 'edited-image.jpg', { type: 'image/jpeg' });
        onSave(file);
      }
    }, 'image/jpeg', 0.95);
  };

  const handleReset = () => {
    setRotation(0);
    setScale(1);
    setBrightness(100);
    setContrast(100);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Edit Image</h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Canvas Preview */}
            <div className="lg:col-span-2">
              <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center min-h-[400px]">
                <canvas
                  id="imageEditorCanvas"
                  ref={canvasRef}
                  className="max-w-full h-auto"
                />
              </div>
            </div>

            {/* Controls */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Edit Tools</h3>
                
                {/* Rotation */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rotation: {rotation}°
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                      className="flex-1 px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
                    >
                      ↶ 90°
                    </button>
                    <button
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                      className="flex-1 px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
                    >
                      ↷ 90°
                    </button>
                  </div>
                </div>

                {/* Scale */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Scale: {scale.toFixed(2)}x
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={scale}
                    onChange={(e) => setScale(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Brightness */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Brightness: {brightness}%
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Contrast */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contrast: {contrast}%
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="pt-4 border-t space-y-2">
                  <button
                    onClick={handleReset}
                    className="w-full btn-secondary"
                  >
                    Reset All
                  </button>
                  <button
                    onClick={handleSave}
                    className="w-full btn-primary"
                  >
                    Apply & Upload
                  </button>
                  <button
                    onClick={onCancel}
                    className="w-full px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
