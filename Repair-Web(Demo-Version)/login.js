import { db } from "./firebase.js";
import {
  getDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

document.getElementById("loginBtn").addEventListener("click", login);

async function login() {
  const studentId = document.getElementById("studentId").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!studentId || !password) {
    alert("กรุณากรอกข้อมูลให้ครบ");
    return;
  }

  try {
    const userRef = doc(db, "users", studentId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      alert("ไม่พบบัญชีผู้ใช้");
      return;
    }

    const user = userSnap.data();

    if (user.password !== password) {
      alert("รหัสผ่านไม่ถูกต้อง");
      return;
    }

  localStorage.setItem("currentUser", JSON.stringify(user));

    if (user.role === "admin") {
      window.location.href = "admin/dashboard.html";
    } else {
      window.location.href = "user/request.html";
    }

  } catch (err) {
    console.error("Login Error:", err);
    alert("เกิดข้อผิดพลาด โปรดลองอีกครั้ง");
  }
}
