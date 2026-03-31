"use client";

import { Upload, X, File as FileIcon } from "lucide-react";
import { useState, useRef, ChangeEvent } from "react";
import { formatBytes } from "@/lib/utils";

interface UploadFABProps {
  onUpload: (files: File[]) => void;
  isUploading: boolean;
  progress: number;
}

export function UploadFAB({ onUpload, isUploading, progress }: UploadFABProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(Array.from(e.target.files));
    }
    // clear value to allow same file re-upload
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        type="file"
        multiple
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      
      {isUploading ? (
        <div className="fixed bottom-6 right-6 lg:bottom-12 lg:right-12 bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shadow-2xl w-72 flex flex-col z-50 animate-in slide-in-from-bottom">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-white">Uploading...</span>
            <span className="text-sm font-bold text-emerald-400">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-700/50 rounded-full h-2 overflow-hidden relative">
            <div 
              className="bg-emerald-400 h-2 rounded-full shadow-[0_0_10px_rgba(52,211,153,0.5)] transition-all duration-300" 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <button
          onClick={() => fileInputRef.current?.click()}
          className="fixed bottom-6 right-6 lg:bottom-12 lg:right-12 w-14 h-14 bg-blue-500 hover:bg-blue-400 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all z-50 group border border-blue-400/30"
        >
          <div className="absolute inset-0 rounded-full bg-blue-400 opacity-20 blur-xl group-hover:blur-2xl transition-all" />
          <Upload className="w-6 h-6 relative z-10" />
        </button>
      )}
    </>
  );
}
