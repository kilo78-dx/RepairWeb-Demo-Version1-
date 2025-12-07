import { db } from "../firebase.js";
import { doc, setDoc, collection, query, orderBy, onSnapshot, deleteDoc } 
  from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

const btnAdd = document.getElementById("btnAdd");
if (btnAdd) btnAdd.addEventListener("click", addStudent);

async function addStudent() {
  const studentId = document.getElementById("studentId").value.trim();
  const name = document.getElementById("name").value.trim();
  const room = document.getElementById("room").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!studentId || !name || !room || !phone || !password) {
    alert("กรุณากรอกข้อมูลให้ครบ");
    return;
  }

  try {
    await setDoc(doc(db, "users", studentId), {
      studentId,
      name,
      room,
      phone,
      password,
      role: "user"
    });

    alert("เพิ่มนักศึกษาเรียบร้อย");
    window.location.href = "dashboard.html";

  } catch (error) {
    console.error("เกิดข้อผิดพลาด:", error);
    alert("เพิ่มข้อมูลไม่สำเร็จ โปรดตรวจสอบ Console");
  }
}

const studentTableBody = document.querySelector('#studentTable tbody');
let usersCache = [];
let studentSearchTerm = '';

function renderUsers(){
  if (!studentTableBody) return;
  studentTableBody.innerHTML = '';
  const term = studentSearchTerm.trim().toLowerCase();
  usersCache.forEach(docSnap => {
    const data = docSnap.data();
    const id = data.studentId || docSnap.id || '';
    const name = data.name || '';
    
    if (term) {
      if (!(id.toLowerCase().includes(term) || name.toLowerCase().includes(term))) return;
    }

  const tr = document.createElement('tr');
  const idTd = document.createElement('td');
  
  const idLink = document.createElement('a');
  idLink.href = `student_detail.html?id=${encodeURIComponent(id)}`;
  idLink.textContent = id;
  idLink.style.color = 'var(--primary)';
  idLink.style.textDecoration = 'none';
  idLink.style.fontWeight = '700';
  idTd.appendChild(idLink);

    const nameTd = document.createElement('td');
    nameTd.textContent = name || '-';

    const roomTd = document.createElement('td');
    roomTd.textContent = data.room || '-';

    const phoneTd = document.createElement('td');
    phoneTd.textContent = data.phone || '-';

    const manageTd = document.createElement('td');
    
    const delBtn = document.createElement('button');
    delBtn.className = 'btn btn-danger';
    delBtn.textContent = 'ลบ';
    delBtn.addEventListener('click', async () => {
      if (!confirm(`ต้องการลบนักศึกษา ${id} จริงหรือไม่?`)) return;
      try{
        await deleteDoc(doc(db, 'users', id));
      }catch(err){
        console.error('Delete user failed', err);
        alert('ลบไม่สำเร็จ');
      }
    });
    manageTd.appendChild(delBtn);

    tr.appendChild(idTd);
    tr.appendChild(nameTd);
    tr.appendChild(roomTd);
    tr.appendChild(phoneTd);
    tr.appendChild(manageTd);

    studentTableBody.appendChild(tr);
  });
}

const studentSearchInput = document.getElementById('studentSearch');
const clearStudentBtn = document.getElementById('clearStudentSearch');
if (studentSearchInput) {
  studentSearchInput.addEventListener('input', (e)=>{
    studentSearchTerm = e.target.value || '';
    renderUsers();
  });
}
if (clearStudentBtn) {
  clearStudentBtn.addEventListener('click', ()=>{
    if (studentSearchInput) studentSearchInput.value = '';
    studentSearchTerm = '';
    renderUsers();
  });
}

try{
  const q = query(collection(db, 'users'), orderBy('studentId', 'desc'));
  onSnapshot(q, (snapshot)=>{
    usersCache = snapshot.docs;
    renderUsers();
  }, err=>{ console.error('users snapshot error', err); });
}catch(e){ console.error('Failed to listen users', e); }
