import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import {
  getFirestore, doc, setDoc, deleteDoc, onSnapshot, collection, addDoc,
  query, where, orderBy, limit, getDocs, writeBatch, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const cfg = window.MUHASABA_FIREBASE_CONFIG;
let db = null;
try {
  if (cfg && cfg.apiKey && !cfg.apiKey.includes("YOUR_")) {
    db = getFirestore(initializeApp(cfg));
  }
} catch (err) {
  console.warn("Firebase init skipped:", err);
}

const safeParse = (raw, fallback) => {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const getUser = () => safeParse(localStorage.getItem("muhasaba_active_user_v1") || "{}", {});

const isLinkedMember = (u) => {
  if (!u || !u.phone) return false;
  if (["developer", "special_admin", "general_admin"].includes(u.role)) return true;
  return Boolean(u.parentAdminPhone || u.createdByPhone || (u.circle && u.circle !== "SELF"));
};

const onSnapError = (tag) => (err) => console.warn(`Firestore watch error (${tag}):`, err);

// 1. پروفائل و شجرہ
export async function syncCurrentUser(extra = {}) {
  const u = { ...getUser(), ...extra };
  if (!u.phone) return;
  localStorage.setItem("muhasaba_active_user_v1", JSON.stringify(u));
  if (!db || !isLinkedMember(u)) return;

  try {
    await setDoc(doc(db, "users", String(u.phone)), {
      name: u.name || "",
      phone: String(u.phone),
      circle: u.circle || "",
      role: u.role || "special_user",
      createdByPhone: u.createdByPhone || "",
      parentAdminPhone: u.parentAdminPhone || "",
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.warn("syncCurrentUser failed:", err);
  }
}

export function watchCircleMembers(cb) {
  const u = getUser();
  if (!db || !u.phone) return () => {};
  const col = collection(db, "users");
  const q = u.role === "developer"
    ? query(col, limit(200))
    : query(col, where("circle", "==", String(u.circle || "12135")), limit(200));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
    onSnapError("watchCircleMembers")
  );
}

// 2. نماز و وظائف فیڈ
export async function publishEntryFeed(dateKey, summary) {
  const u = getUser();
  if (!db || !isLinkedMember(u) || u.role === "general_user") return;
  const supervisorPhone = u.parentAdminPhone || u.createdByPhone || "";
  if (!supervisorPhone && u.role !== "developer") return;

  try {
    await setDoc(doc(db, "entries_feed", `${u.phone}_${dateKey}`), {
      ownerPhone: String(u.phone),
      ownerName: u.name || "",
      role: u.role || "special_user",
      circle: u.circle || "",
      supervisorPhone: String(supervisorPhone),
      dateKey: String(dateKey),
      summary,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.warn("publishEntryFeed failed:", err);
  }
}

export function watchSupervisedEntries(dateKey, cb) {
  const u = getUser();
  if (!db || !u.phone) return () => {};
  const col = collection(db, "entries_feed");
  const q = u.role === "developer"
    ? query(col, where("dateKey", "==", String(dateKey)), limit(100))
    : query(col, where("dateKey", "==", String(dateKey)), where("supervisorPhone", "==", String(u.phone)), limit(100));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
    onSnapError("watchSupervisedEntries")
  );
}

// 3. سوال و جواب اور خصوصی پیغامات
export function getQaThreadId(targetMemberPhone = "") {
  const u = getUser();
  if (u.role === "general_admin" || u.role === "special_admin" || u.role === "developer") {
    return targetMemberPhone ? `qa_${u.phone}_${targetMemberPhone}` : `qa_group_${u.phone}`;
  }
  const adminPhone = u.parentAdminPhone || u.createdByPhone || "";
  return adminPhone ? `qa_${adminPhone}_${u.phone}` : "";
}

export function watchQa(threadId, cb) {
  if (!db || !threadId) return () => {};
  const q = query(collection(db, "qa_threads", threadId, "items"), orderBy("createdAt", "asc"), limit(80));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
    onSnapError("watchQa")
  );
}

export async function sendQa(threadId, text, memberPhone = "") {
  const u = getUser();
  if (!db || !threadId || !text.trim() || !isLinkedMember(u)) return;
  try {
    await addDoc(collection(db, "qa_threads", threadId, "items"), {
      senderPhone: String(u.phone),
      senderName: u.name || "",
      senderRole: u.role || "special_user",
      memberPhone: String(memberPhone || u.phone),
      text: text.trim(),
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.warn("sendQa failed:", err);
  }
}

// 4. خفیہ نوٹ
export async function saveSecretNote(memberId, noteText) {
  const u = getUser();
  const allNotes = safeParse(localStorage.getItem("muhasaba_admin_notes_v1") || "{}", {});
  allNotes[memberId] = noteText;
  localStorage.setItem("muhasaba_admin_notes_v1", JSON.stringify(allNotes));

  if (!db || !["developer", "special_admin", "general_admin"].includes(u.role) || !memberId) return;
  try {
    await setDoc(doc(db, "admin_notes", `${u.phone}_${memberId}`), {
      adminPhone: String(u.phone),
      memberId: String(memberId),
      note: noteText,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.warn("saveSecretNote failed:", err);
  }
}

export function watchSecretNotes(cb) {
  const u = getUser();
  if (!db || !u.phone || !["developer", "special_admin", "general_admin"].includes(u.role)) return () => {};
  const q = query(collection(db, "admin_notes"), where("adminPhone", "==", String(u.phone)), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const map = {};
      snap.docs.forEach(d => {
        const data = d.data();
        if (data.memberId) map[data.memberId] = data.note || "";
      });
      localStorage.setItem("muhasaba_admin_notes_v1", JSON.stringify(map));
      cb(map);
    },
    onSnapError("watchSecretNotes")
  );
}

// 5. مضامین و کنفیگ سنک
export function bindAboutSync(onRemote) {
  if (!db) return () => {};
  return onSnapshot(
    doc(db, "app_config", "about_sections"),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      const existing = safeParse(localStorage.getItem("muhasaba_about_sections_v1") || "{}", {});
      const merged = { ...existing, ...data };
      localStorage.setItem("muhasaba_about_sections_v1", JSON.stringify(merged));
      onRemote(merged);
    },
    onSnapError("bindAboutSync")
  );
}

export async function saveAboutRemote(data) {
  const u = getUser();
  const existing = safeParse(localStorage.getItem("muhasaba_about_sections_v1") || "{}", {});
  const merged = { ...existing, ...(data || {}) };
  localStorage.setItem("muhasaba_about_sections_v1", JSON.stringify(merged));
  if (!db || u.role !== "developer") return;
  try {
    await setDoc(doc(db, "app_config", "about_sections"), { ...data, updatedAt: serverTimestamp() }, { merge: true });
  } catch (err) {
    console.warn("saveAboutRemote failed:", err);
  }
}

// 6. صفائی / بوجھ کم کرنا
export async function deleteFeedEntry(docId) {
  const u = getUser();
  if (!db || u.role !== "developer" || !docId) return;
  try {
    await deleteDoc(doc(db, "entries_feed", docId));
  } catch (err) {
    console.warn("deleteFeedEntry failed:", err);
  }
}

export async function purgeOldFeedEntries(beforeDateKey) {
  const u = getUser();
  if (!db || u.role !== "developer" || !beforeDateKey) return 0;
  try {
    const snap = await getDocs(query(collection(db, "entries_feed"), where("dateKey", "<", String(beforeDateKey))));
    if (snap.empty) return 0;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    return snap.size;
  } catch (err) {
    console.warn("purgeOldFeedEntries failed:", err);
    return 0;
  }
}

window.MuhasabaFirebase = {
  db,
  syncCurrentUser,
  watchCircleMembers,
  publishEntryFeed,
  watchSupervisedEntries,
  getQaThreadId,
  watchQa,
  sendQa,
  saveSecretNote,
  watchSecretNotes,
  bindAboutSync,
  saveAboutRemote,
  deleteFeedEntry,
  purgeOldFeedEntries
};