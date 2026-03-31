import type { NextApiRequest, NextApiResponse } from "next";
import busboy from "busboy";
import fs from "fs";
import path from "path";

export const config = {
  api: {
    bodyParser: false, // Disallow body parsing to consume as stream
    externalResolver: true, // Tells Next.js that this route handles resolution manually
  },
};

const UPLOAD_DIR = path.join(process.cwd(), "upload_dir");

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  return new Promise<void>((resolve, reject) => {
    try {
      const bb = busboy({ headers: req.headers });
      let currentPath = "";
      const uploadPromises: Promise<void>[] = [];

      bb.on("field", (name, val) => {
        if (name === "currentPath") {
          currentPath = path.normalize(val || "").replace(/^(\.\.(\/|\\|$))+/, '');
        }
      });

      bb.on("file", (name, file, info) => {
        const { filename } = info;
        const targetDir = path.join(UPLOAD_DIR, currentPath);
        
        const uploadPromise = new Promise<void>((resolveInner, rejectInner) => {
          fs.mkdirSync(targetDir, { recursive: true });
          const savePath = path.join(targetDir, filename);
          const writeStream = fs.createWriteStream(savePath);
          
          file.pipe(writeStream);
          
          writeStream.on("close", () => resolveInner());
          writeStream.on("error", rejectInner);
          file.on("error", rejectInner);
        });
        
        uploadPromises.push(uploadPromise);
      });

      bb.on("close", async () => {
        try {
          await Promise.all(uploadPromises);
          res.status(200).json({ success: true });
          resolve();
        } catch (err: any) {
          res.status(500).json({ error: "File write failed" });
          resolve(); // Resolve promise so Next.js doesn't hang, response is already sent
        }
      });

      bb.on("error", (err: any) => {
        res.status(500).json({ error: err.message });
        resolve();
      });

      req.pipe(bb);
    } catch (error: any) {
      console.error("Upload error:", error);
      res.status(500).json({ error: error.message });
      resolve();
    }
  });
}
