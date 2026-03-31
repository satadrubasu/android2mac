import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "upload_dir");

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const relativePath = searchParams.get("path") || "";
    
    // Prevent directory traversal
    const safePath = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = path.join(UPLOAD_DIR, safePath);

    // Ensure upload dir exists
    await fs.mkdir(UPLOAD_DIR, { recursive: true });

    const entries = await fs.readdir(fullPath, { withFileTypes: true });
    
    const files = await Promise.all(
      entries.map(async (entry) => {
        const stats = await fs.stat(path.join(fullPath, entry.name));
        return {
          name: entry.name,
          isDirectory: entry.isDirectory(),
          size: stats.size,
          lastModified: stats.mtimeMs,
        };
      })
    );

    // Sort folders first, then alphabetically
    files.sort((a, b) => {
      if (a.isDirectory === b.isDirectory) {
        return a.name.localeCompare(b.name);
      }
      return a.isDirectory ? -1 : 1;
    });

    return NextResponse.json({ files });
  } catch (error: any) {
    console.error("List error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
