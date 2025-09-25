import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebaseInit';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export default function Login(){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e)=>{
    e.preventDefault();
    try{
      const cred = await signInWithEmailAndPassword(auth, email, password);
      // read role from users collection
      const snap = await getDoc(doc(db,'users',cred.user.uid));
      const role = snap.exists() ? snap.data().role : 'employee';
      if(role === 'admin') navigate('/admin'); else navigate('/employee');
    }catch(err){ alert('Login gagal: '+err.message); }
  };

  return (
    <div style={{maxWidth:480}}>
      <h3>Login</h3>
      <form onSubmit={handleLogin} style={{display:'grid',gap:8}}>
        <input placeholder='Email' value={email} onChange={e=>setEmail(e.target.value)} />
        <input type='password' placeholder='Password' value={password} onChange={e=>setPassword(e.target.value)} />
        <div style={{display:'flex',gap:8}}>
          <button className='btn' type='submit'>Login</button>
        </div>
      </form>
      <div style={{marginTop:12}} className='notice'>Catatan: akun admin harus dibuat melalui Firebase Console (users collection) atau seed script.</div>
    </div>
  );
}
