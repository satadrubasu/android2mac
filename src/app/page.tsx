import { FileManager } from "@/components/FileManager";
import { HardDrive } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-foreground font-sans pt-safe selection:bg-blue-500/30">
      <div className="max-w-4xl mx-auto pt-8 px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            <HardDrive className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white bg-clip-text">
              Local Drive
            </h1>
            <p className="text-sm text-gray-400">Manage device files securely</p>
          </div>
        </div>
      </div>
      
      <FileManager />
    </main>
  );
}
