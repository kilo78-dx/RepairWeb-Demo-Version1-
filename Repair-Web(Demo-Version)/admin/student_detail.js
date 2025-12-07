import { db } from "../firebase.js";
import { doc, getDoc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

function qParam(name){
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

async function loadStudent(){
  const id = qParam('id');
  if (!id) {
    alert('ไม่พบรหัสนักศึกษาในพารามิเตอร์');
    window.location.href = 'dashboard.html';
    return;
  }

  const studentIdEl = document.getElementById('studentId');
  const nameEl = document.getElementById('name');
  const roomEl = document.getElementById('room');
  const phoneEl = document.getElementById('phone');
  const passwordEl = document.getElementById('password');

  studentIdEl.value = id;

  try{
    const ref = doc(db, 'users', id);
    const snap = await getDoc(ref);
    if (!snap.exists()){
      alert('ไม่พบข้อมูลนักศึกษานี้');
      window.location.href = 'dashboard.html';
      return;
    }
    const data = snap.data();
    nameEl.value = data.name || '';
    roomEl.value = data.room || '';
    phoneEl.value = data.phone || '';
    passwordEl.value = data.password || '';

    document.getElementById('btnSave').addEventListener('click', async ()=>{
      const newName = nameEl.value.trim();
      const newRoom = roomEl.value.trim();
      const newPhone = phoneEl.value.trim();
      const newPass = passwordEl.value.trim();

      if (!newName){ alert('กรุณากรอกชื่อ'); return; }

      const updateObj = { name: newName, room: newRoom || null, phone: newPhone || null };
      if (newPass) updateObj.password = newPass;

      try{
        await updateDoc(ref, updateObj);
        alert('อัพเดตข้อมูลเรียบร้อย');
      }catch(err){
        console.error('Update failed', err);
        alert('อัพเดตไม่สำเร็จ');
      }
    });

    document.getElementById('btnDelete').addEventListener('click', async ()=>{
      if (!confirm(`ต้องการลบนักศึกษา ${id} จริงหรือไม่?`)) return;
      try{
        await deleteDoc(ref);
        alert('ลบข้อมูลเรียบร้อย');
        window.location.href = 'dashboard.html';
      }catch(err){
        console.error('Delete failed', err);
        alert('ลบไม่สำเร็จ');
      }
    });

  }catch(e){ console.error('Load student error', e); alert('เกิดข้อผิดพลาด'); window.location.href='dashboard.html'; }
}

document.addEventListener('DOMContentLoaded', loadStudent);
