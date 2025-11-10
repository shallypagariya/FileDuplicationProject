import B2 from 'backblaze-b2';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const b2 = new B2({
  applicationKeyId: process.env.B2_KEY_ID,
  applicationKey: process.env.B2_APP_KEY,
});

// ✅ Get Bucket ID
async function getBucketId() {
  try {
    await b2.authorize();
    const res = await b2.listBuckets();
    const bucket = res.data.buckets.find(b => b.bucketName === process.env.B2_BUCKET);
    if (!bucket) throw new Error(`Bucket "${process.env.B2_BUCKET}" not found`);
    return bucket.bucketId;
  } catch (err) {
    console.error("❌ Failed to get bucket ID:", err.message);
    throw err;
  }
}

// ✅ Upload File to B2
export async function uploadToB2(filePath, fileName) {
  try {
    console.log(`⬆️ Uploading file: ${fileName}`);
    await b2.authorize();

    const bucketId = await getBucketId();
    const { uploadUrl, authorizationToken } = (await b2.getUploadUrl({ bucketId })).data;
    const data = fs.readFileSync(filePath);

    const response = await b2.uploadFile({
      uploadUrl,
      uploadAuthToken: authorizationToken,
      fileName,
      data,
    });

    console.log("✅ Upload successful:", response.data.fileId);
    return response.data;
  } catch (err) {
    console.error("❌ Upload failed:", err.response?.data || err.message);
    throw err;
  }
}

// ✅ Safe Delete File from B2 (won't crash if missing)
export async function deleteFromB2(fileId, fileName) {
  try {
    if (!fileId || !fileName) {
      throw new Error("Missing fileId or fileName for deletion");
    }

    console.log(`🗑️ Deleting from B2: ${fileName} (${fileId})`);
    await b2.authorize();

    const response = await b2.deleteFileVersion({ fileId, fileName });
    console.log("✅ Deleted from B2:", response.data);

    return { success: true, data: response.data };

  } catch (err) {
    const errorCode = err.response?.data?.code;

    if (errorCode === 'file_not_present' || errorCode === 'bad_request') {
      console.warn(`⚠️ File not found on B2, skipping delete: ${fileName}`);
      return { success: false, reason: "not_found_on_b2" };
    }

    console.error("❌ Delete failed:", err.response?.data || err.message);
    throw err; // Only throw serious errors
  }
}

export { getBucketId };
