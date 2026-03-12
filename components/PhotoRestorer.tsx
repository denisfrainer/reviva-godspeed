'use client';

import React, { useState } from 'react';

export function PhotoRestorer() {
  const [image, setImage] = useState<string>('/assets/public/after.avif');
  const [restoredImage, setRestoredImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setRestoredImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRestore = async () => {
    try {
      setIsLoading(true);
      setError(null);

      let base64Image = image;
      if (!image.startsWith('data:')) {
        const response = await fetch(image);
        const blob = await response.blob();
        base64Image = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }

      const response = await fetch('/api/restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: base64Image }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to restore image');
      }

      setRestoredImage(data.image);
    } catch (err: any) {
      console.error('Restore error:', err);
      setError(err.message || 'An error occurred during restoration.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 md:p-8 bg-white dark:bg-zinc-900 rounded-3xl shadow-xl mt-12 mb-12 border border-zinc-200 dark:border-zinc-800">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600 mb-2">
          AI Photo Restoration
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400">
          Upload an old photo or use the default to see the magic.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold dark:text-zinc-100">Original</h3>
            <label className="cursor-pointer bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-sm font-medium px-4 py-2 rounded-xl transition-colors">
              Upload Photo
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
                disabled={isLoading}
              />
            </label>
          </div>
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow-inner">
            <img
              src={image}
              alt="Original"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold dark:text-zinc-100">Restored</h3>
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow-inner flex flex-col items-center justify-center">
            {isLoading ? (
              <div className="flex flex-col items-center gap-4 p-8 text-center">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin shrink-0 shadow-sm"></div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">
                  Restoring your photo...<br />
                  <span className="text-xs font-normal opacity-75 mt-1 block">
                    (Gemini AI enhancement can take up to 2 minutes)
                  </span>
                </p>
              </div>
            ) : restoredImage ? (
              <img
                src={restoredImage}
                alt="Restored"
                className="w-full h-full object-cover"
              />
            ) : (
              <p className="text-zinc-400 text-sm">Waiting to restore...</p>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm border border-red-200 dark:border-red-900/50">
          {error}
        </div>
      )}

      <div className="flex justify-center">
        <button
          onClick={handleRestore}
          disabled={isLoading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-400 dark:disabled:bg-zinc-700 disabled:cursor-not-allowed text-white font-semibold py-3.5 px-8 rounded-xl shadow-lg transition-all active:scale-95"
        >
          {isLoading ? 'Processing...' : 'Restore Photo'}
        </button>
      </div>
    </div>
  );
}
