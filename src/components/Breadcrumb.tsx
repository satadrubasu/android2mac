"use client";

import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Breadcrumb({ currentPath, onNavigate }: BreadcrumbProps) {
  const parts = currentPath.split("/").filter(Boolean);

  const getPathToPart = (index: number) => {
    return "/" + parts.slice(0, index + 1).join("/");
  };

  return (
    <nav className="flex items-center space-x-1 text-sm font-medium text-muted-foreground overflow-x-auto whitespace-nowrap scrollbar-hide py-2">
      <button
        onClick={() => onNavigate("/")}
        className={cn(
          "flex items-center hover:text-foreground transition-colors",
          parts.length === 0 ? "text-foreground" : "text-gray-500 hover:text-gray-200"
        )}
      >
        <Home className="w-4 h-4 mr-1" />
        Home
      </button>

      {parts.map((part, index) => {
        const isLast = index === parts.length - 1;
        return (
          <div key={getPathToPart(index)} className="flex items-center">
            <ChevronRight className="w-4 h-4 mx-1 text-gray-600" />
            <button
              onClick={() => !isLast && onNavigate(getPathToPart(index))}
              className={cn(
                "hover:text-foreground transition-colors truncate max-w-[120px] sm:max-w-[200px]",
                isLast ? "text-foreground pointer-events-none" : "text-gray-500 hover:text-gray-200"
              )}
            >
              {part}
            </button>
          </div>
        );
      })}
    </nav>
  );
}
