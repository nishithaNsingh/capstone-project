
const firebaseConfig = {
  apiKey: "AIzaSyCppnPAoxS0Kgo7FLtuyhvWlc9fGL10H9w",
  authDomain: "mindmate-f3d83.firebaseapp.com",
  projectId: "mindmate-f3d83",
  storageBucket: "mindmate-f3d83.firebasestorage.app",
  messagingSenderId: "180625116114",
  appId: "1:180625116114:web:dd2c4c43ced97ea6e8160b"
};


databaseURL = "https://mindmate-f3d83-default-rtdb.firebaseio.com";
// Initialize Firebase
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db   = firebase.database();   // ← Realtime Database, free on Spark plan

// ─── Small utility: push and return the new key ───────────────────────────────

function rtPush(ref, data) {
  return ref.push({ ...data, timestamp: Date.now() });
}

// ─── Auth Helpers ─────────────────────────────────────────────────────────────

async function registerStudent(email, password, name, rollNo, dept) {
  const cred = await auth.createUserWithEmailAndPassword(email, password);
  await cred.user.updateProfile({ displayName: name });
  await db.ref(`users/${cred.user.uid}`).set({
    name, email, rollNo, dept,
    role: 'student',
    createdAt: Date.now()
  });
  return cred.user;
}

async function loginUser(email, password) {
  return auth.signInWithEmailAndPassword(email, password);
}

function logoutUser() {
  return auth.signOut();
}

function getCurrentUser() {
  return auth.currentUser;
}

function onAuthChange(callback) {
  auth.onAuthStateChanged(callback);
}

// ─── Mood Helpers ─────────────────────────────────────────────────────────────
// Path: /moods/{userId}/{pushId}

async function saveMoodEntry(userId, mood, score, tags, note) {
  return rtPush(db.ref(`moods/${userId}`), {
    mood, score, tags,
    note: note || '',
    date: new Date().toISOString().split('T')[0]
  });
}

async function getMoodHistory(userId, days = 7) {
  const snap = await db.ref(`moods/${userId}`)
    .orderByChild('timestamp')
    .limitToLast(days)
    .once('value');
  if (!snap.exists()) return [];
  const entries = [];
  snap.forEach(child => entries.push({ id: child.key, ...child.val() }));
  return entries.reverse();
}

// ─── Chat / Session Helpers ───────────────────────────────────────────────────
// Path: /chats/{userId}/{pushId}

async function saveChatSession(userId, messages) {
  return rtPush(db.ref(`chats/${userId}`), { messages });
}

// ─── Appointment Helpers ──────────────────────────────────────────────────────
// Path: /appointments/{userId}/{pushId}

async function bookAppointment(userId, userName, dept, slot, reason) {
  return rtPush(db.ref(`appointments/${userId}`), {
    userName, dept, slot,
    reason: reason || '',
    status: 'pending'
  });
}

async function getUserAppointments(userId) {
  const snap = await db.ref(`appointments/${userId}`)
    .orderByChild('timestamp')
    .once('value');
  if (!snap.exists()) return [];
  const entries = [];
  snap.forEach(child => entries.push({ id: child.key, ...child.val() }));
  return entries.reverse();
}

// ─── Anonymous Message Helper ─────────────────────────────────────────────────
// Path: /anonMessages/{pushId}

async function sendAnonMessage(message, category) {
  return rtPush(db.ref('anonMessages'), {
    message,
    category: category || 'general',
    status: 'new'
  });
}

// ─── Peer Forum Helpers ───────────────────────────────────────────────────────
// Path: /forum/{pushId}

async function postForumMessage(userId, displayName, content, tag) {
  return rtPush(db.ref('forum'), {
    userId,
    displayName: displayName || 'Anonymous Student',
    content,
    tag: tag || 'general',
    likes: 0
  });
}

async function getForumPosts(limitCount = 20) {
  const snap = await db.ref('forum')
    .orderByChild('timestamp')
    .limitToLast(limitCount)
    .once('value');
  if (!snap.exists()) return [];
  const entries = [];
  snap.forEach(child => entries.push({ id: child.key, ...child.val() }));
  return entries.reverse();
}

// ─── Admin Helpers ────────────────────────────────────────────────────────────

async function getAdminStats() {
  const [moodsSnap, apptsSnap, anonSnap, forumSnap] = await Promise.all([
    db.ref('moods').once('value'),
    db.ref('appointments').once('value'),
    db.ref('anonMessages').once('value'),
    db.ref('forum').once('value')
  ]);

  let totalMoods = 0;
  const moodDist = {};
  if (moodsSnap.exists()) {
    moodsSnap.forEach(userNode => {
      userNode.forEach(entry => {
        totalMoods++;
        const m = entry.val().mood;
        moodDist[m] = (moodDist[m] || 0) + 1;
      });
    });
  }

  let totalAppointments = 0, pendingAppointments = 0;
  if (apptsSnap.exists()) {
    apptsSnap.forEach(userNode => {
      userNode.forEach(entry => {
        totalAppointments++;
        if (entry.val().status === 'pending') pendingAppointments++;
      });
    });
  }

  const anonMessages = anonSnap.exists()  ? Object.keys(anonSnap.val()).length  : 0;
  const forumPosts   = forumSnap.exists() ? Object.keys(forumSnap.val()).length : 0;

  return { totalMoods, moodDist, totalAppointments, pendingAppointments, anonMessages, forumPosts };
}