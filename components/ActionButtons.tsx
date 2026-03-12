'use client';

import React, { useRef } from 'react';

interface ActionButtonsProps {
    onFileSelected: (file: File) => void;
}

export function ActionButtons({ onFileSelected }: ActionButtonsProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleCameraClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.setAttribute('capture', 'environment');
            fileInputRef.current.click();
        }
    };

    const handleGalleryClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.removeAttribute('capture');
            fileInputRef.current.click();
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onFileSelected(file);
        }
        e.target.value = ''; // Reset input
    };

    return (
        <div className="w-full flex flex-col relative w-full mb-4">
            <p className="text-center text-[18px] sm:text-lg font-normal text-white mb-5 w-[280px] sm:w-[340px] mx-auto leading-snug">
                Toque em um dos botões abaixo para restaurar uma foto antiga:
            </p>

            <div className="flex flex-col gap-4 relative w-full">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                />

                <button
                    onClick={handleCameraClick}
                    className="w-full bg-[#1c5dfd] hover:bg-blue-600 active:scale-[0.98] text-white text-[18px] font-bold py-[18px] rounded-[14px] transition-all shadow-[0_4px_14px_rgba(28,93,253,0.2)]"
                >
                    Tirar foto com o celular
                </button>

                <button
                    onClick={handleGalleryClick}
                    className="w-full bg-black border border-green-500 hover:bg-[#0a1a0f] hover:shadow-[0_0_15px_rgba(34,197,94,0.3)] active:scale-[0.98] text-green-500 text-[18px] font-bold py-[18px] rounded-[14px] transition-all"
                >
                    Escolher da galeria
                </button>
            </div>
        </div>
    );
}
