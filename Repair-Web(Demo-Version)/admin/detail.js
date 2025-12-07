import { db } from "../firebase.js";
import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

function qParam(name){
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function fmtTime(ts){
  if (!ts) return '-';
  try{
    if (ts.toDate) return ts.toDate().toLocaleString();
    return new Date(ts).toLocaleString();
  }catch(e){ return String(ts); }
}

async function loadDetail(){
  const id = qParam('id');
  if (!id){
    document.getElementById('title').textContent = 'ไม่พบหมายเลขคำร้อง (id ไม่ถูกต้อง)';
    return;
  }

  try{
    const ref = doc(db, 'repairs', id);
    const snap = await getDoc(ref);
    if (!snap.exists()){
      document.getElementById('title').textContent = 'ไม่พบคำร้องนี้';
      return;
    }

    const data = snap.data();
    document.getElementById('title').textContent = `คำร้อง #${id}`;
    document.getElementById('meta').textContent = `สร้างเมื่อ: ${fmtTime(data.createdAt)} `;

    document.getElementById('name').textContent = data.name || '-';
    document.getElementById('studentId').textContent = data.studentId || '-';
    document.getElementById('room').textContent = data.room || '-';
    document.getElementById('category').textContent = data.category || '-';
    document.getElementById('phone').textContent = data.phone || '-';
    document.getElementById('preferredTime').textContent = data.preferredTime ? new Date(data.preferredTime).toLocaleString() : '-';
    document.getElementById('urgent').innerHTML = data.urgent ? '<span style="color:#b91c1c;font-weight:700">ใช่</span>' : 'ไม่';
    document.getElementById('description').textContent = data.description || '-';

    
    const imagesDiv = document.getElementById('images');
    imagesDiv.innerHTML = '';
    const images = data.images && Array.isArray(data.images) ? data.images : (data.image ? [data.image] : []);
    if (images.length === 0) imagesDiv.textContent = '-';
    else{
      images.forEach(src => {
        const img = document.createElement('img');
        img.src = src;
        img.className = 'img-preview';
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', ()=>{
          window.open(src, '_blank');
        });
        imagesDiv.appendChild(img);
      });
    }

    const STATUS_LABELS = {
      pending: 'รอดำเนินการ',
      in_progress: 'กำลังดำเนินการ',
      done: 'เสร็จแล้ว',
      rejected: 'ปฏิเสธ'
    };
    const statusSelect = document.getElementById('statusSelect');
    statusSelect.innerHTML = '';
    Object.keys(STATUS_LABELS).forEach(key => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = STATUS_LABELS[key];
      statusSelect.appendChild(opt);
    });
    statusSelect.value = data.status || 'pending';

    document.getElementById('btnUpdateStatus').addEventListener('click', async ()=>{
      const newStatus = statusSelect.value;
      try{
        await updateDoc(ref, { status: newStatus, updatedAt: serverTimestamp() });
        alert('อัพเดตสถานะเรียบร้อย');
      }catch(err){
        console.error(err);
        alert('อัพเดตสถานะไม่สำเร็จ');
      }
    });

    const hist = data.history || null;
    const histDiv = document.getElementById('history');
    if (hist && Array.isArray(hist) && hist.length>0){
      histDiv.innerHTML = '<h4>ประวัติการเปลี่ยนสถานะ</h4>' + hist.map(h=>`<div style="padding:8px;border-radius:8px;border:1px solid var(--border);margin-bottom:6px"><strong>${h.status}</strong> โดย ${h.by||'-'} เมื่อ ${h.at? new Date(h.at.seconds*1000).toLocaleString() : h.at || '-'}<div style="margin-top:6px">${h.note || ''}</div></div>`).join('');
    } else {
      histDiv.innerHTML = '';
    }

  }catch(err){
    console.error(err);
    document.getElementById('title').textContent = 'เกิดข้อผิดพลาดในการโหลดข้อมูล';
  }
}

document.addEventListener('DOMContentLoaded', loadDetail);
