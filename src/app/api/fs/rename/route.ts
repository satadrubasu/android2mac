import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "upload_dir");

export async function POST(request: NextRequest) {
  try {
    const { currentPath, oldName, newName } = await request.json();
    
    // Prevent directory traversal
    const safeCurrent = path.normalize(currentPath || "").replace(/^(\.\.(\/|\\|$))+/, '');
    const safeOld = path.normalize(oldName).replace(/^(\.\.(\/|\\|$))+/, '');
    const safeNew = path.normalize(newName).replace(/^(\.\.(\/|\\|$))+/, '');
    
    const oldPath = path.join(UPLOAD_DIR, safeCurrent, safeOld);
    const newPath = path.join(UPLOAD_DIR, safeCurrent, safeNew);

    await fs.rename(oldPath, newPath);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Rename error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
