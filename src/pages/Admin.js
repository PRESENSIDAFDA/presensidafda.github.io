import React, { useEffect, useState } from 'react';
import { auth, db } from '../firebaseInit';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, getDocs } from 'firebase/firestore';

export default function Admin(){
  const [user, setUser] = useState(null);
  const [attendance, setAttendance] = useState([]);

  useEffect(()=>{
    const unsub = onAuthStateChanged(auth, (u)=>{ setUser(u); if(u) loadAll(); });
    return () => unsub();
  },[]);

  async function loadAll(){
    const snap = await getDocs(collection(db,'attendance'));
    const arr = [];
    snap.forEach(d=> arr.push({ id: d.id, ...d.data() }));
    arr.sort((a,b)=> b.timestamp.localeCompare(a.timestamp));
    setAttendance(arr);
  }

  async function downloadCSV(){
    if(!user) return alert('Login sebagai admin');
    const snap = await getDocs(collection(db,'attendance'));
    const arr = [];
    snap.forEach(d=> arr.push({ id: d.id, ...d.data() }));
    const header = ['userId','name','type','date','timestamp','lat','lng','photoURL'];
    const rows = arr.map(r=> [r.userId, r.name, r.type, r.date, r.timestamp, r.location ? r.location.lat : '', r.location ? r.location.lng : '', r.photoURL || ''].map(s=> '\"'+String(s).replace(/\"/g,'\"\"')+'\"').join(',') );
    const csv = [header.join(','), ...rows].join('\\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'rekap_presensi.csv'; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div>
      <h3>Admin - Rekap Presensi</h3>
      <div style={{marginBottom:8}}>
        <button className='btn' onClick={downloadCSV}>Download Rekap CSV</button>
      </div>
      <table className='table'>
        <thead><tr><th>Nama</th><th>Tipe</th><th>Waktu</th><th>Lokasi</th><th>Foto</th></tr></thead>
        <tbody>
          {attendance.map(a=> (
            <tr key={a.id}>
              <td>{a.name}</td>
              <td>{a.type}</td>
              <td>{new Date(a.timestamp).toLocaleString()}</td>
              <td>{a.location ? `${Number(a.location.lat).toFixed(5)}, ${Number(a.location.lng).toFixed(5)}` : '-'}</td>
              <td>{a.photoURL ? <a href={a.photoURL} target='_blank' rel='noreferrer'>Lihat Foto</a> : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
