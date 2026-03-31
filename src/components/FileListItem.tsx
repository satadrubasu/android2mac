"use client";

import { Folder, File as FileIcon, FileText, Image as ImageIcon, Film, Music, MoreVertical } from "lucide-react";
import { formatBytes } from "@/lib/utils";
import { cn } from "@/lib/utils";

export interface FileItem {
  name: string;
  isDirectory: boolean;
  size: number;
  lastModified: number;
}

interface FileListItemProps {
  item: FileItem;
  onClick: (item: FileItem) => void;
  onAction: (item: FileItem) => void;
}

const getIcon = (name: string, isDirectory: boolean) => {
  if (isDirectory) return <Folder className="w-6 h-6 text-blue-400 fill-blue-400/20" />;
  
  const ext = name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "jpg":
    case "jpeg":
    case "png":
    case "gif":
    case "webp":
      return <ImageIcon className="w-6 h-6 text-emerald-400" />;
    case "mp4":
    case "mov":
    case "mkv":
    case "webm":
      return <Film className="w-6 h-6 text-purple-400" />;
    case "mp3":
    case "wav":
    case "ogg":
      return <Music className="w-6 h-6 text-yellow-400" />;
    case "txt":
    case "md":
    case "json":
    case "csv":
      return <FileText className="w-6 h-6 text-slate-400" />;
    default:
      return <FileIcon className="w-6 h-6 text-slate-400" />;
  }
};

export function formatDate(timestamp: number) {
  const date = new Date(timestamp);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).format(date);
}

export function FileListItem({ item, onClick, onAction }: FileListItemProps) {
  return (
    <div
      className="group flex items-center justify-between p-3 mb-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer active:scale-[0.98]"
      onClick={() => onClick(item)}
    >
      <div className="flex items-center space-x-4 overflow-hidden">
        <div className="flex-shrink-0">
          {getIcon(item.name, item.isDirectory)}
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="font-medium text-gray-200 truncate">{item.name}</span>
          <div className="flex items-center space-x-3 text-xs text-gray-500 mt-0.5">
            <span>{formatDate(item.lastModified)}</span>
            {!item.isDirectory && <span>• {formatBytes(item.size)}</span>}
          </div>
        </div>
      </div>
      
      <button
        onClick={(e) => {
          e.stopPropagation();
          onAction(item);
        }}
        className="p-2 -mr-2 text-gray-500 hover:text-gray-300 rounded-full hover:bg-white/10 transition-colors focus:outline-none"
      >
        <MoreVertical className="w-5 h-5" />
      </button>
    </div>
  );
}
