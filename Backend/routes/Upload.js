import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import File from '../models/File.js';
import { uploadToB2, deleteFromB2 } from '../b2Client.js';
import crypto from 'crypto';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// ✅ Calculate SHA1 hash of file
function calculateHash(filePath) {
  const file = fs.readFileSync(filePath);
  return crypto.createHash('sha1').update(file).digest('hex');
}

router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const localPath = path.resolve(req.file.path);
    const hash = calculateHash(localPath);
    const fileName = req.file.originalname;

    // ✅ 1. Check if file already exists in DB by hash (actual duplicate)
    const existingFile = await File.findOne({ hash });

    if (existingFile) {
      console.log("⚠️ Duplicate file found. Deleting from B2...");

      try {
        // Try deleting from Backblaze B2
        await deleteFromB2(existingFile.b2FileId, existingFile.b2FileName);

        // Delete record from DB as well
        await File.deleteOne({ _id: existingFile._id });

        return res.json({
          message: '⚠️ Duplicate file detected and removed from B2 + DB.',
          deletedFileId: existingFile.b2FileId,
          deletedFileName: existingFile.b2FileName
        });

      } catch (err) {
        console.error("❌ Error deleting from B2:", err.response?.data || err.message);
        return res.status(400).json({
          error: 'Duplicate found but deletion failed on B2.',
          details: err.response?.data || err.message
        });
      }
    }

    // ✅ 2. No duplicate: Upload New File
    const uploadResult = await uploadToB2(localPath, fileName);

    // ✅ 3. Save to MongoDB
    await File.create({
      fileName,
      b2FileId: uploadResult.fileId,
      b2FileName: uploadResult.fileName,
      size: uploadResult.contentLength,
      hash,
      uploadedAt: new Date()
    });

    return res.json({
      message: '✅ File uploaded successfully!',
      fileId: uploadResult.fileId,
      fileName: uploadResult.fileName
    });

  } catch (err) {
    console.error("❌ Unexpected server error:", err.message);
    return res.status(500).json({ error: err.message });
  }
});

export default router;
