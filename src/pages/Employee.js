import React, { useEffect, useState, useRef } from 'react';
import { auth, db, storage } from '../firebaseInit';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import MapView from '../components/MapView';

export default function Employee(){
  const [user, setUser] = useState(null);
  const [todayIn, setTodayIn] = useState(false);
  const [todayOut, setTodayOut] = useState(false);
  const fileRef = useRef();

  useEffect(()=>{
    const unsub = onAuthStateChanged(auth, (u)=>{ setUser(u); checkToday(u); });
    return () => unsub();
  },[]);

  async function checkToday(u){
    if(!u) return;
    const today = new Date().toISOString().slice(0,10);
    const q = query(collection(db,'attendance'), where('userId','==',u.uid), where('date','==',today));
    const snap = await getDocs(q);
    let hasIn=false, hasOut=false;
    snap.forEach(d=>{ if(d.data().type==='in') hasIn=true; if(d.data().type==='out') hasOut=true; });
    setTodayIn(hasIn); setTodayOut(hasOut);
  }

  async function handlePresensi(type){
    if(!user) { alert('Silahkan login'); return; }
    const today = new Date().toISOString().slice(0,10);
    // check once more server-side? here we rely on client check
    // get location
    let loc = null;
    try{ loc = await new Promise((res,rej)=> navigator.geolocation.getCurrentPosition(p=>res({lat:p.coords.latitude,lng:p.coords.longitude}), ()=>res(null), {timeout:7000})); }catch(e){ loc=null; }
    // ask user to pick/take photo
    fileRef.current.click();
    fileRef.current.onchange = async (ev)=>{
      const f = ev.target.files[0];
      if(!f) return;
      const reader = new FileReader();
      reader.onload = async ()=>{
        const dataUrl = reader.result;
        // upload photo to Firebase Storage
        let photoURL = null;
        try{
          const storageRef = ref(storage, `attendance_photos/${user.uid}_${Date.now()}.jpg`);
          await uploadString(storageRef, dataUrl, 'data_url');
          photoURL = await getDownloadURL(storageRef);
        }catch(err){
          console.error('Upload foto gagal', err); photoURL = null;
        }
        // save attendance to Firestore
        try{
          await addDoc(collection(db,'attendance'), {
            userId: user.uid,
            name: user.displayName || user.email,
            type, date: today, timestamp: new Date().toISOString(),
            location: loc, photoURL
          });
          alert('Presensi berhasil');
          if(type==='in') setTodayIn(true); else setTodayOut(true);
        }catch(err){ alert('Gagal simpan presensi: '+err.message); }
      };
      reader.readAsDataURL(f);
    };
  }

  return (
    <div>
      <h3>Presensi Karyawan</h3>
      <div style={{display:'flex',gap:8}}>
        <button className='btn' onClick={()=>handlePresensi('in')} disabled={todayIn}>Datang</button>
        <button className='btn' onClick={()=>handlePresensi('out')} disabled={todayOut}>Pulang</button>
      </div>
      <input type='file' accept='image/*' capture='user' style={{display:'none'}} ref={fileRef} />
      <div style={{marginTop:12}}>
        <h4>Map Lokasi Presensi Terbaru</h4>
        <MapView showLatestOnly={true} />
      </div>
    </div>
  );
}
