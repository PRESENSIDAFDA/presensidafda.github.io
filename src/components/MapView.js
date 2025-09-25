import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebaseInit';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function MapView({ showLatestOnly=false }){
  const [points, setPoints] = useState([]);

  useEffect(()=>{
    (async ()=>{
      const snap = await getDocs(query(collection(db,'attendance'), orderBy('timestamp','desc')));
      const arr = [];
      snap.forEach(d=>{ const data = d.data(); if(data.location) arr.push({ id:d.id, name:data.name, type:data.type, ts:data.timestamp, lat:data.location.lat, lng:data.location.lng, photoURL:data.photoURL }); });
      setPoints(arr);
    })();
  },[]);

  const pts = showLatestOnly ? points.slice(0,5) : points;

  if(pts.length===0) return <div className='card'>Belum ada titik presensi untuk ditampilkan.</div>;

  const center = [pts[0].lat, pts[0].lng];
  return (
    <MapContainer center={center} zoom={15} style={{height:360,width:'100%'}}>
      <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' attribution='&copy; OpenStreetMap contributors' />
      {pts.map(p=> <Marker key={p.id} position={[p.lat,p.lng]}><Popup><div><strong>{p.name}</strong><div>{p.type} - {new Date(p.ts).toLocaleString()}</div>{p.photoURL && <div><a href={p.photoURL} target='_blank' rel='noreferrer'>Lihat Foto</a></div>}</div></Popup></Marker>)}
    </MapContainer>
  );
}
