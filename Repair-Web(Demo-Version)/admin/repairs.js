import { db } from "../firebase.js";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  updateDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

const repairsTableBody = document.querySelector("#repairsTable tbody");
const repairsCategorySelect = document.getElementById('repairsCategory');
const clearRepairsFilter = document.getElementById('clearRepairsFilter');
const newRepairsCountEl = document.getElementById('newRepairsCount');

let repairsCache = [];

let adminLastVisit = null;
try{
  const v = localStorage.getItem('adminLastVisit');
  if (v) adminLastVisit = parseInt(v, 10);
}catch(e){ adminLastVisit = null }

function renderRow(id, data) {
  const tr = document.createElement("tr");

  const timeStr = data.createdAt && data.createdAt.toDate ? data.createdAt.toDate().toLocaleString() : "-";

  
  const imgTd = document.createElement("td");
  const images = data.images && Array.isArray(data.images) ? data.images : (data.image ? [data.image] : []);
  if (images && images.length > 0) {
    images.forEach(src => {
      const img = document.createElement("img");
      img.src = src;
      img.className = "img-preview";
      img.style.marginRight = "8px";
      imgTd.appendChild(img);
    });
  } else {
    imgTd.textContent = "-";
  }

  const STATUS_LABELS = {
    pending: 'รอดำเนินการ',
    in_progress: 'กำลังดำเนินการ',
    done: 'เสร็จแล้ว',
    rejected: 'ปฏิเสธ'
  };
  const statusTd = document.createElement("td");
  const statusKey = data.status || 'pending';
  const statusLabel = STATUS_LABELS[statusKey] || statusKey || "-";
  const statusSpan = document.createElement('span');
  statusSpan.textContent = statusLabel;
  statusSpan.classList.add('status-cell');
  if (statusKey === 'done') statusSpan.classList.add('status-done');
  else if (statusKey === 'pending' || statusKey === 'in_progress') statusSpan.classList.add('status-pending');
  statusTd.appendChild(statusSpan);
  statusTd.style.textTransform = 'none';

  const urgentText = data.urgent ? '<span style="color:#b91c1c;font-weight:700">ใช่</span>' : 'ไม่';

  const detailLink = document.createElement('a');
  detailLink.href = `detail.html?id=${encodeURIComponent(id)}`;
  detailLink.textContent = id;
  detailLink.style.color = 'var(--primary)';
  detailLink.style.textDecoration = 'none';

  const idTd = document.createElement('td');
  idTd.appendChild(detailLink);

  const nameTd = document.createElement('td');
  nameTd.innerHTML = `${data.name || "-"} (${data.studentId || "-"})`;

  const roomTd = document.createElement('td');
  roomTd.textContent = data.room || "-";

  const categoryTd = document.createElement('td');
  categoryTd.textContent = data.category || "-";

  const phoneTd = document.createElement('td');
  phoneTd.textContent = data.phone || "-";

  const prefTd = document.createElement('td');
  prefTd.textContent = data.preferredTime || "-";

  const urgentTd = document.createElement('td');
  urgentTd.innerHTML = urgentText;

  const descTd = document.createElement('td');
  descTd.innerHTML = (data.description || "-").replace(/\n/g, "<br>");

  
  
  const createdAt = data.createdAt;
  let createdTs = null;
  if (createdAt) {
    if (typeof createdAt.toMillis === 'function') createdTs = createdAt.toMillis();
    else if (typeof createdAt.toDate === 'function') createdTs = createdAt.toDate().getTime();
    else if (createdAt.seconds) createdTs = createdAt.seconds * 1000;
  }
  if (adminLastVisit && createdTs && createdTs > adminLastVisit) {
    const badge = document.createElement('span');
    badge.className = 'new-badge';
    badge.textContent = 'ใหม่';
    idTd.appendChild(badge);
    tr.classList.add('highlight-new');
  }

  tr.appendChild(idTd);
  tr.appendChild(nameTd);
  tr.appendChild(roomTd);
  tr.appendChild(categoryTd);
  tr.appendChild(phoneTd);
  tr.appendChild(prefTd);
  tr.appendChild(urgentTd);
  tr.appendChild(descTd);

  tr.appendChild(imgTd);
  tr.appendChild(statusTd);

  const timeTd = document.createElement("td");
  timeTd.textContent = timeStr;
  tr.appendChild(timeTd);

  return tr;
}

function renderRepairs(){
  if (!repairsTableBody) return;
  repairsTableBody.innerHTML = '';
  const selected = repairsCategorySelect ? repairsCategorySelect.value : 'all';
  let newCount = 0;
  repairsCache.forEach(docSnap => {
    const data = docSnap.data();
    if (selected && selected !== 'all'){
      if ((data.category || '').toLowerCase() !== selected.toLowerCase()) return;
    }
    const tr = renderRow(docSnap.id, data);
    
    if (tr.classList.contains('highlight-new')) newCount++;
    repairsTableBody.appendChild(tr);
  });
  if (newRepairsCountEl) newRepairsCountEl.textContent = newCount > 0 ? `(${newCount} ใหม่)` : '';
}

if (repairsCategorySelect) repairsCategorySelect.addEventListener('change', renderRepairs);
if (clearRepairsFilter) clearRepairsFilter.addEventListener('click', ()=>{ if (repairsCategorySelect) repairsCategorySelect.value='all'; renderRepairs(); });

const q = query(collection(db, "repairs"), orderBy("createdAt", "desc"));
onSnapshot(q, (snapshot) => {
  repairsCache = snapshot.docs;
  renderRepairs();
});

window.addEventListener('beforeunload', ()=>{
  try{ localStorage.setItem('adminLastVisit', String(Date.now())); }catch(e){}
});
