import React, { useState } from 'react';
import axios from 'axios';

export default function UploadForm() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');
    setError('');

    if (!file) {
      setError('⚠️ Please select a file first.');
      return;
    }

    const fd = new FormData();
    fd.append('file', file);

    setStatus('⏳ Uploading...');

    try {
      const res = await axios.post('/api/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // If backend sends message and file info
      if (res.data.message) {
        setStatus(`✅ ${res.data.message}`);
      } else {
        setStatus('✅ File uploaded successfully!');
      }

    } catch (err) {
      console.error('Upload error:', err);

      if (err.response) {
        // Server responded with a status other than 2xx
        setError(`❌ Server Error (${err.response.status}): ${err.response.data.error || err.response.data.message || 'Unknown error'}`);
      } else if (err.request) {
        // No response from server
        setError('❌ No response from server. Check if backend is running and CORS is configured.');
      } else {
        // Error setting up the request
        setError(`❌ Request error: ${err.message}`);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '10px' }}>
      <input
        type="file"
        onChange={e => setFile(e.target.files[0])}
        style={{ display: 'block', marginBottom: '10px' }}
      />
      <button type="submit">Upload</button>

      {/* Status and error messages */}
      {status && <div style={{ marginTop: '10px', color: 'green' }}>{status}</div>}
      {error && <div style={{ marginTop: '10px', color: 'red' }}>{error}</div>}
    </form>
  );
}
