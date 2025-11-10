import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
  fileName: String,
  b2FileId: String,
  b2FileName: String,
  hash: String,
  size: Number,
  uploadedAt: { type: Date, default: Date.now }
});

export default mongoose.model('File', fileSchema);
