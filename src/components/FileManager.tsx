"use client";

import { useEffect, useState, useCallback } from "react";
import { FolderPlus, Loader2, AlertCircle } from "lucide-react";
import { Breadcrumb } from "./Breadcrumb";
import { FileItem, FileListItem } from "./FileListItem";
import { UploadFAB } from "./UploadFAB";
import { ActionModal, ItemOptionsBottomSheet } from "./ActionModals";

export function FileManager() {
  const [currentPath, setCurrentPath] = useState("");
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals state
  const [isNewFolderOpen, setIsNewFolderOpen] = useState(false);
  const [renameItem, setRenameItem] = useState<FileItem | null>(null);
  const [actionItem, setActionItem] = useState<FileItem | null>(null);

  // Uploading state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fetchFiles = useCallback(async (path: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/fs/list?path=${encodeURIComponent(path)}`);
      if (!res.ok) throw new Error("Failed to load folder");
      const data = await res.json();
      setFiles(data.files);
      setCurrentPath(path);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles("");
  }, [fetchFiles]);

  const handleNavigate = (path: string) => {
    fetchFiles(path);
  };

  const handleCreateFolder = async (name: string) => {
    setIsNewFolderOpen(false);
    try {
      const res = await fetch("/api/fs/mkdir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPath, name }),
      });
      if (res.ok) fetchFiles(currentPath);
      else alert("Failed to create folder");
    } catch {
      alert("Error creating folder");
    }
  };

  const handleRename = async (newName: string) => {
    if (!renameItem) return;
    const oldName = renameItem.name;
    setRenameItem(null);
    try {
      const res = await fetch("/api/fs/rename", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPath, oldName, newName }),
      });
      if (res.ok) fetchFiles(currentPath);
      else alert("Failed to rename");
    } catch {
      alert("Error renaming");
    }
  };

  const handleUpload = async (uploadFiles: File[]) => {
    if (!uploadFiles.length) return;
    setIsUploading(true);
    setUploadProgress(0);

    // Simple chunk-less upload first, relying on Next.js edge/api config for size logic
    // We'll simulate progress via a fake interval since fetch doesn't give native upload progress yet, 
    // real progress requires XMLHttpRequest or a custom fetch wrapper
    const formData = new FormData();
    formData.append("currentPath", currentPath);
    uploadFiles.forEach(f => formData.append("files", f));

    // Fake progress
    const progressInterval = setInterval(() => {
      setUploadProgress(p => (p >= 90 ? 90 : p + 10));
    }, 500);

    try {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/fs/upload");
      
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = (event.loaded / event.total) * 100;
          setUploadProgress(percentComplete);
        }
      };

      xhr.onload = () => {
        clearInterval(progressInterval);
        if (xhr.status === 200) {
          setUploadProgress(100);
          fetchFiles(currentPath);
        } else {
          alert("Upload failed");
        }
        setTimeout(() => setIsUploading(false), 500);
      };

      xhr.onerror = () => {
        clearInterval(progressInterval);
        alert("Upload error");
        setIsUploading(false);
      };

      xhr.send(formData);
    } catch {
      clearInterval(progressInterval);
      alert("Error uploading");
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto pb-24">
      {/* Header & Breadcrumb */}
      <div className="sticky top-0 z-40 bg-[#121212]/80 backdrop-blur-xl border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <Breadcrumb currentPath={currentPath} onNavigate={handleNavigate} />
        <button
          onClick={() => setIsNewFolderOpen(true)}
          className="p-2 ml-4 bg-white/5 hover:bg-white/10 rounded-xl transition-colors shrink-0 outline-none focus:ring-2 focus:ring-blue-500/50"
        >
          <FolderPlus className="w-5 h-5 text-blue-400" />
        </button>
      </div>

      {/* Main Content List */}
      <div className="p-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 animate-pulse">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p>Loading files...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-red-400">
            <AlertCircle className="w-12 h-12 mb-4 opacity-50" />
            <p>{error}</p>
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <FolderPlus className="w-16 h-16 mb-4 opacity-20" />
            <p>This folder is empty</p>
          </div>
        ) : (
          <div className="grid gap-2">
            {files.map(item => (
              <FileListItem
                key={item.name}
                item={item}
                onClick={item => {
                  if (item.isDirectory) {
                    handleNavigate(currentPath ? `${currentPath}/${item.name}` : item.name);
                  } else {
                    // Could implement download or preview here
                  }
                }}
                onAction={setActionItem}
              />
            ))}
          </div>
        )}
      </div>

      <UploadFAB onUpload={handleUpload} isUploading={isUploading} progress={uploadProgress} />

      {/* Modals */}
      <ActionModal
        isOpen={isNewFolderOpen}
        title="New Folder"
        icon={<FolderPlus className="w-5 h-5 text-blue-400" />}
        placeholder="Folder name"
        submitLabel="Create"
        onClose={() => setIsNewFolderOpen(false)}
        onSubmit={handleCreateFolder}
      />

      <ActionModal
        isOpen={!!renameItem}
        title="Rename"
        icon={<FolderPlus className="w-5 h-5 text-blue-400" />}
        initialValue={renameItem?.name}
        submitLabel="Rename"
        onClose={() => setRenameItem(null)}
        onSubmit={handleRename}
      />

      <ItemOptionsBottomSheet
        item={actionItem}
        onClose={() => setActionItem(null)}
        onRename={() => {
          setRenameItem(actionItem);
          setActionItem(null);
        }}
      />
    </div>
  );
}
