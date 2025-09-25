import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Employee from './pages/Employee';
import Admin from './pages/Admin';
import { auth } from './firebaseInit';
import { onAuthStateChanged, signOut } from 'firebase/auth';

function App(){
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(()=>{
    const unsub = onAuthStateChanged(auth, async (u)=>{
      if(u){ // we'll fetch role in pages as needed
        setUser(u);
      } else {
        setUser(null); setRole(null);
      }
    });
    return () => unsub();
  },[]);

  const logout = async () => { await signOut(auth); setUser(null); setRole(null); };

  return (
    <BrowserRouter>
      <div className='app'>
        <div className='header'>
          <h2>Presensi Karyawan</h2>
          <div style={{marginLeft:'auto'}}>
            {user ? <button className='ghost' onClick={logout}>Logout</button> : <Link to='/login'><button className='btn'>Login</button></Link>}
          </div>
        </div>
        <Routes>
          <Route path='/' element={user ? <Navigate to='/employee'/> : <Navigate to='/login'/>} />
          <Route path='/login' element={<Login/>} />
          <Route path='/employee' element={<Employee/>} />
          <Route path='/admin' element={<Admin/>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
