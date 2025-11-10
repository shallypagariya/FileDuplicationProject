import React from 'react';
import UploadForm from './components/UploadForm';
import FilesList from './components/FilesList';

function App() {
  return (
    <div style={{ padding: 20 }}>
      <h1>Backblaze B2 File Duplicates Remover</h1>
      <UploadForm />
      <hr />
      <FilesList />
    </div>
  );
}

export default App;
