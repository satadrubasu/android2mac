"use client";

import { useState, useRef, useEffect } from "react";
import { FolderPlus, Pencil, Trash2, X } from "lucide-react";
import { FileItem } from "./FileListItem";

interface ActionModalProps {
  isOpen: boolean;
  title: string;
  icon: React.ReactNode;
  initialValue?: string;
  placeholder?: string;
  submitLabel: string;
  onClose: () => void;
  onSubmit: (val: string) => void;
  isDestructive?: boolean;
}

export function ActionModal({
  isOpen,
  title,
  icon,
  initialValue = "",
  placeholder,
  submitLabel,
  onClose,
  onSubmit,
  isDestructive = false
}: ActionModalProps) {
  const [val, setVal] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setVal(initialValue);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen, initialValue]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div 
        className="bg-[#121212] border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white font-medium">
            {icon}
            <span>{title}</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6">
          <form onSubmit={e => {
            e.preventDefault();
            if (val.trim()) onSubmit(val.trim());
          }}>
            <input
              ref={inputRef}
              type="text"
              value={val}
              onChange={e => setVal(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
            
            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!val.trim()}
                className={`px-5 py-2 text-sm font-medium text-white rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                  isDestructive 
                    ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' 
                    : 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/20'
                }`}
              >
                {submitLabel}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

interface ItemOptionsModalProps {
  item: FileItem | null;
  onClose: () => void;
  onRename: () => void;
  onDelete?: () => void;
}

export function ItemOptionsBottomSheet({ item, onClose, onRename, onDelete }: ItemOptionsModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center p-0 sm:p-4 animate-in fade-in" onClick={onClose}>
      <div 
        className="bg-[#1a1a1a] border border-white/10 w-full rounded-t-2xl sm:rounded-2xl sm:max-w-sm pb-safe overflow-hidden animate-in slide-in-from-bottom"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-12 h-1.5 bg-white/20 rounded-full" />
        </div>
        
        <div className="px-5 py-4 border-b border-white/10 flex justify-between items-center">
          <span className="font-medium text-white truncate pr-4">{item.name}</span>
          <button onClick={onClose} className="text-gray-400 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-2">
          <button
            onClick={() => {
              onClose();
              onRename();
            }}
            className="w-full flex items-center space-x-3 p-3 text-left text-gray-200 rounded-xl hover:bg-white/10 active:bg-white/20 transition-colors"
          >
            <Pencil className="w-5 h-5 text-blue-400" />
            <span>Rename {item.isDirectory ? 'Folder' : 'File'}</span>
          </button>
          
          {/* Future expansion: Delete functionality */}
          {onDelete && (
            <button
              onClick={() => {
                onClose();
                onDelete();
              }}
              className="w-full flex items-center space-x-3 p-3 text-left text-red-400 rounded-xl hover:bg-white/10 active:bg-red-500/20 transition-colors mt-1"
            >
              <Trash2 className="w-5 h-5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
