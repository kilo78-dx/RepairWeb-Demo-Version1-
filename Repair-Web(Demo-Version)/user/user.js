import { db } from "../firebase.js";
import {
	collection,
	addDoc,
	serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

function fileToBase64(file) {
	return new Promise((resolve, reject) => {
		if (!file) return resolve(null);
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result);
		reader.onerror = (err) => reject(err);
		reader.readAsDataURL(file);
	});
}

async function filesToBase64Array(fileList) {
	if (!fileList || fileList.length === 0) return [];
	const arr = Array.from(fileList);
	const promises = arr.map(f => fileToBase64(f));
	return Promise.all(promises);
}

document.addEventListener("DOMContentLoaded", () => {
	const currentUserRaw = localStorage.getItem("currentUser");
	if (!currentUserRaw) {
		alert("กรุณาเข้าสู่ระบบก่อน");
		window.location.href = "../index.html";
		return;
	}

	const currentUser = JSON.parse(currentUserRaw);

	const userInfoDiv = document.getElementById("userInfo");
	if (userInfoDiv) userInfoDiv.innerHTML = `<p>ผู้แจ้ง: ${currentUser.name || "-"} (${currentUser.studentId || "-"})</p>`;

	const roomEl = document.getElementById("room");
	if (roomEl) roomEl.value = currentUser.room || "";

	const phoneEl = document.getElementById("phone");
	if (phoneEl) phoneEl.value = currentUser.phone || "";

	const submitBtn = document.getElementById("submitBtn");

	const logoutBtn = document.getElementById('logoutBtn');
	if (logoutBtn) {
		logoutBtn.addEventListener('click', () => {
			try{ localStorage.removeItem('currentUser'); }catch(e){}
			window.location.href = "../index.html";
		});
	}
	if (submitBtn) {
		submitBtn.addEventListener("click", async () => {
			const descriptionEl = document.getElementById("description");
			const photoInput = document.getElementById("photo");
			const categoryEl = document.getElementById("category");
			const preferredEl = document.getElementById("preferredTime");
			const urgentEl = document.getElementById("urgent");

			const description = descriptionEl ? descriptionEl.value.trim() : "";
			const room = roomEl ? roomEl.value.trim() : (currentUser.room || "");
			const phone = phoneEl ? phoneEl.value.trim() : (currentUser.phone || "");
			const category = categoryEl ? categoryEl.value : "อื่นๆ";
			const preferredTime = preferredEl ? preferredEl.value : null;
			const urgent = urgentEl ? urgentEl.checked : false;

			if (!description) {
				alert("กรุณากรอกรายละเอียดปัญหา");
				return;
			}

			try {
				const imagesArray = await filesToBase64Array(photoInput ? photoInput.files : []);
				const firstImage = imagesArray.length > 0 ? imagesArray[0] : null;

				const docRef = await addDoc(collection(db, "repairs"), {
					studentId: currentUser.studentId || null,
					name: currentUser.name || null,
					room: room || null,
					phone: phone || null,
					category: category || null,
					preferredTime: preferredTime || null,
					urgent: urgent,
					description,
					image: firstImage || null,
					images: imagesArray.length > 0 ? imagesArray : null,
					status: "pending",
					createdAt: serverTimestamp()
				});

				alert("ส่งคำร้องเรียบร้อย หมายเลข: " + docRef.id);
				if (descriptionEl) descriptionEl.value = "";
				if (photoInput) photoInput.value = null;
				if (preferredEl) preferredEl.value = null;
				if (urgentEl) urgentEl.checked = false;

			} catch (err) {
				console.error("Error sending repair:", err);
				alert("เกิดข้อผิดพลาดในการส่งคำร้อง โปรดลองอีกครั้ง");
			}
		});
	}
});
