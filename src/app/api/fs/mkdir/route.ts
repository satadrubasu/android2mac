import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "upload_dir");

export async function POST(request: NextRequest) {
  try {
    const { currentPath, name } = await request.json();
    
    // Prevent directory traversal
    const safeCurrent = path.normalize(currentPath || "").replace(/^(\.\.(\/|\\|$))+/, '');
    const safeName = path.normalize(name).replace(/^(\.\.(\/|\\|$))+/, '');
    
    const targetDir = path.join(UPLOAD_DIR, safeCurrent, safeName);

    await fs.mkdir(targetDir, { recursive: true });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Mkdir error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
