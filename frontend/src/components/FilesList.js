
import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function FilesList() {
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    axios.get('/api/duplicates').then(res => setGroups(res.data.groups));
  }, []);

  return (
    <div>
      <h2>Duplicate Files (from Database)</h2>
      {groups.length === 0 && <p>No duplicates found</p>}
      {groups.map(g => (
        <div key={g._id} style={{ border: '1px solid #ccc', margin: 10, padding: 10 }}>
          <strong>Hash:</strong> {g._id} <br />
          <strong>Count:</strong> {g.count}
          <ul>
            {g.docs.map(d => (
              <li key={d._id}>{d.fileName}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
