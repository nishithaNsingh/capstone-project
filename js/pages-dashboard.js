// // ─── Dashboard Page ───────────────────────────────────────────────────────────

// async function renderDashboard(container) {
//   const user = getCurrentUser();
//   const name = user?.displayName || 'Student';

//   container.innerHTML = `
//     <div class="dashboard">
//       <div class="dash-greeting">
//         <h2>Hello, ${name.split(' ')[0]} 👋</h2>
//         <p id="dash-date">${new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
//       </div>

//       <div id="mood-strip-wrap"></div>

//       <div class="dash-grid">
//         <div class="dash-card accent" onclick="navigate('checkin')">
//           <span class="dash-card-icon">😊</span>
//           <h3>Daily Mood Check-In</h3>
//           <p>Track how you're feeling today — takes just 30 seconds.</p>
//         </div>
//         <div class="dash-card warm" onclick="navigate('maya')">
//           <span class="dash-card-icon">💬</span>
//           <h3>Talk to Maya</h3>
//           <p>Your AI wellness companion — available 24/7 to listen and support.</p>
//         </div>
//         <div class="dash-card accent" onclick="navigate('booking')">
//           <span class="dash-card-icon">📅</span>
//           <h3>Book Counselling</h3>
//           <p>Schedule a private session with a campus counsellor.</p>
//         </div>
//         <div class="dash-card warm" onclick="navigate('forum')">
//           <span class="dash-card-icon">👥</span>
//           <h3>Peer Support Circles</h3>
//           <p>Connect with fellow students who understand what you're going through.</p>
//         </div>
//         <div class="dash-card accent" onclick="navigate('resources')">
//           <span class="dash-card-icon">📚</span>
//           <h3>Self-Help Library</h3>
//           <p>Relaxation guides, stress management tools, and wellness resources.</p>
//         </div>
//         <div class="dash-card warm" onclick="navigate('anon')">
//           <span class="dash-card-icon">🔒</span>
//           <h3>Anonymous Help</h3>
//           <p>Send a support request anonymously — no login required for that.</p>
//         </div>
//       </div>

//       <div class="card">
//         <h3>📞 Crisis Contacts</h3>
//         <div style="display:flex;flex-wrap:wrap;gap:1rem;margin-top:0.5rem">
//           <div style="flex:1;min-width:200px;padding:0.75rem;background:var(--surface2);border-radius:8px;font-size:0.85rem">
//             <div style="font-weight:600;color:var(--danger);margin-bottom:0.3rem">iCall</div>
//             <div style="color:var(--text2)">9152987821</div>
//             <div style="font-size:0.75rem;color:var(--text3)">Mon–Sat, 8am–10pm</div>
//           </div>
//           <div style="flex:1;min-width:200px;padding:0.75rem;background:var(--surface2);border-radius:8px;font-size:0.85rem">
//             <div style="font-weight:600;color:var(--danger);margin-bottom:0.3rem">Vandrevala Foundation</div>
//             <div style="color:var(--text2)">1860-2662-345</div>
//             <div style="font-size:0.75rem;color:var(--text3)">24/7 free helpline</div>
//           </div>
//           <div style="flex:1;min-width:200px;padding:0.75rem;background:var(--surface2);border-radius:8px;font-size:0.85rem">
//             <div style="font-weight:600;color:var(--danger);margin-bottom:0.3rem">NIMHANS</div>
//             <div style="color:var(--text2)">080-46110007</div>
//             <div style="font-size:0.75rem;color:var(--text3)">National mental health helpline</div>
//           </div>
//         </div>
//       </div>
//     </div>`;

//   // Load mood history
//   try {
//     const moods = await getMoodHistory(user.uid, 7);
//     const stripWrap = document.getElementById('mood-strip-wrap');
//     if (moods.length > 0) {
//       stripWrap.innerHTML = `
//         <div class="mood-strip">
//           <h3>Your Recent Mood</h3>
//           <div class="mood-history-row">
//             ${moods.slice(0,7).map(m => `
//               <div class="mood-chip">
//                 <span class="emoji">${MOOD_EMOJIS[m.mood] || '😐'}</span>
//                 <span>${m.date?.slice(5) || ''}</span>
//               </div>`).join('')}
//           </div>
//         </div>`;
//     }
//   } catch(e) { /* no history yet */ }
// }

// // ─── Mood Check-In Page ───────────────────────────────────────────────────────

// const MOODS = [
//   { id: 'terrible',  emoji: '😣', label: 'Terrible' },
//   { id: 'sad',       emoji: '😔', label: 'Sad' },
//   { id: 'okay',      emoji: '😐', label: 'Okay' },
//   { id: 'good',      emoji: '🙂', label: 'Good' },
//   { id: 'great',     emoji: '😄', label: 'Great' },
// ];

// const MOOD_EMOJIS = Object.fromEntries(MOODS.map(m => [m.id, m.emoji]));

// const MOOD_SCORE = { terrible: 1, sad: 2, okay: 3, good: 4, great: 5 };

// const MOOD_TAGS = [
//   'Academic Stress', 'Exams & Deadlines', 'Homesickness',
//   'Relationships', 'Career Pressure', 'Sleep Issues',
//   'Financial Stress', 'Loneliness', 'Physical Health',
//   'Family Issues', 'Feeling Overwhelmed', 'Positive Day ✨'
// ];

// let selectedMood = null;
// let selectedTags = new Set();

// function renderCheckin(container) {
//   selectedMood = null;
//   selectedTags = new Set();

//   container.innerHTML = `
//     <div class="checkin-page">
//       <div class="page-header">
//         <h2>Daily Mood Check-In</h2>
//         <p>How are you feeling today? Be honest — this is just for you.</p>
//       </div>

//       <div class="card">
//         <h3>How do you feel right now?</h3>
//         <div class="mood-emoji-row">
//           ${MOODS.map(m => `
//             <button class="mood-emoji-btn" id="mood-btn-${m.id}" onclick="selectMood('${m.id}')">
//               <span class="em">${m.emoji}</span>
//               <span class="lbl">${m.label}</span>
//             </button>`).join('')}
//         </div>
//       </div>

//       <div class="card" id="tags-card" style="display:none">
//         <h3>What's contributing to your mood? <span style="font-weight:300;color:var(--text3);font-size:0.85rem">(optional)</span></h3>
//         <div class="tags-grid">
//           ${MOOD_TAGS.map(t => `
//             <button class="tag-btn" onclick="toggleTag('${t}')">${t}</button>`).join('')}
//         </div>
//       </div>

//       <div class="card" id="note-card" style="display:none">
//         <h3>Anything you'd like to note? <span style="font-weight:300;color:var(--text3);font-size:0.85rem">(optional)</span></h3>
//         <textarea id="mood-note" placeholder="Write freely — this stays private…" rows="3"></textarea>
//       </div>

//       <div id="save-row" style="display:none;margin-top:0.5rem">
//         <button class="btn-primary" id="btn-save-mood" onclick="saveMood()">Save Today's Mood</button>
//       </div>

//       <div id="checkin-success" style="display:none">
//         <div class="card" style="text-align:center;padding:2.5rem">
//           <div style="font-size:3rem;margin-bottom:1rem" id="success-emoji"></div>
//           <h3 style="margin-bottom:0.5rem">Check-in saved!</h3>
//           <p style="color:var(--text3);font-size:0.9rem;margin-bottom:1.5rem">Thank you for checking in. Keeping track of your emotions is an important step towards wellbeing.</p>
//           <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap">
//             <button class="btn-secondary" onclick="navigate('maya')">Talk to Maya</button>
//             <button class="btn-primary" onclick="navigate('dashboard')">Back to Home</button>
//           </div>
//         </div>
//       </div>
//     </div>`;
// }

// function selectMood(moodId) {
//   selectedMood = moodId;
//   document.querySelectorAll('.mood-emoji-btn').forEach(b => b.classList.remove('selected'));
//   document.getElementById('mood-btn-' + moodId)?.classList.add('selected');
//   document.getElementById('tags-card').style.display = 'block';
//   document.getElementById('note-card').style.display = 'block';
//   document.getElementById('save-row').style.display   = 'block';
// }

// function toggleTag(tag) {
//   if (selectedTags.has(tag)) {
//     selectedTags.delete(tag);
//   } else {
//     selectedTags.add(tag);
//   }
//   document.querySelectorAll('.tag-btn').forEach(b => {
//     b.classList.toggle('selected', selectedTags.has(b.textContent));
//   });
// }

// async function saveMood() {
//   if (!selectedMood) { showToast('Please select how you feel first.', 'error'); return; }
//   const user = getCurrentUser();
//   if (!user) return;
//   const note = document.getElementById('mood-note')?.value || '';
//   const btn  = document.getElementById('btn-save-mood');
//   btn.disabled = true; btn.textContent = 'Saving…';
//   try {
//     await saveMoodEntry(user.uid, selectedMood, MOOD_SCORE[selectedMood], [...selectedTags], note);
//     document.querySelector('.checkin-page').querySelectorAll('.card, #save-row').forEach(el => el.style.display = 'none');
//     const successEl = document.getElementById('checkin-success');
//     successEl.style.display = 'block';
//     document.getElementById('success-emoji').textContent = MOOD_EMOJIS[selectedMood];
//   } catch(e) {
//     showToast('Could not save. Please try again.', 'error');
//     btn.disabled = false; btn.textContent = 'Save Today\'s Mood';
//   }
// }
// ─── Dashboard Page ───────────────────────────────────────────────────────────

async function renderDashboard(container) {
  const user = getCurrentUser();
  const name = user?.displayName || 'Student';

  container.innerHTML = `
    <div class="dashboard">
      <div class="dash-greeting">
        <h2>Hello, ${name.split(' ')[0]} 👋</h2>
        <p id="dash-date">${new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
      </div>

      <div id="mood-strip-wrap"></div>

      <div class="dash-grid">
        <div class="dash-card accent" onclick="navigate('checkin')">
          <span class="dash-card-icon">😊</span>
          <h3>Daily Mood Check-In</h3>
          <p>Track how you're feeling today — takes just 30 seconds.</p>
        </div>
        <div class="dash-card warm" onclick="navigate('maya')">
          <span class="dash-card-icon">💬</span>
          <h3>Talk to Maya</h3>
          <p>Your AI wellness companion — available 24/7 to listen and support.</p>
        </div>
        <div class="dash-card accent" onclick="navigate('booking')">
          <span class="dash-card-icon">📅</span>
          <h3>Book Counselling</h3>
          <p>Schedule a private session with a campus counsellor.</p>
        </div>
        <div class="dash-card warm" onclick="navigate('forum')">
          <span class="dash-card-icon">👥</span>
          <h3>Peer Support Circles</h3>
          <p>Connect with fellow students who understand what you're going through.</p>
        </div>
        <div class="dash-card accent" onclick="navigate('resources')">
          <span class="dash-card-icon">📚</span>
          <h3>Self-Help Library</h3>
          <p>Relaxation guides, stress management tools, and wellness resources.</p>
        </div>
        <div class="dash-card warm" onclick="navigate('anon')">
          <span class="dash-card-icon">🔒</span>
          <h3>Anonymous Help</h3>
          <p>Send a support request anonymously — no login required for that.</p>
        </div>
      </div>

      <div class="card">
        <h3>📞 Crisis Contacts</h3>
        <div style="display:flex;flex-wrap:wrap;gap:1rem;margin-top:0.5rem">
          <div style="flex:1;min-width:200px;padding:0.75rem;background:var(--surface2);border-radius:8px;font-size:0.85rem">
            <div style="font-weight:600;color:var(--danger);margin-bottom:0.3rem">iCall</div>
            <div style="color:var(--text2)">9152987821</div>
            <div style="font-size:0.75rem;color:var(--text3)">Mon–Sat, 8am–10pm</div>
          </div>
          <div style="flex:1;min-width:200px;padding:0.75rem;background:var(--surface2);border-radius:8px;font-size:0.85rem">
            <div style="font-weight:600;color:var(--danger);margin-bottom:0.3rem">Vandrevala Foundation</div>
            <div style="color:var(--text2)">1860-2662-345</div>
            <div style="font-size:0.75rem;color:var(--text3)">24/7 free helpline</div>
          </div>
          <div style="flex:1;min-width:200px;padding:0.75rem;background:var(--surface2);border-radius:8px;font-size:0.85rem">
            <div style="font-weight:600;color:var(--danger);margin-bottom:0.3rem">NIMHANS</div>
            <div style="color:var(--text2)">080-46110007</div>
            <div style="font-size:0.75rem;color:var(--text3)">National mental health helpline</div>
          </div>
        </div>
      </div>
    </div>`;

  // Load mood history
  try {
    const moods = await getMoodHistory(user.uid, 7);
    const stripWrap = document.getElementById('mood-strip-wrap');
    if (moods.length > 0) {
      stripWrap.innerHTML = `
        <div class="mood-strip">
          <h3>Your Recent Mood</h3>
          <div class="mood-history-row">
            ${moods.slice(0,7).map(m => `
              <div class="mood-chip">
                <span class="emoji">${MOOD_EMOJIS[m.mood] || '😐'}</span>
                <span>${m.date?.slice(5) || ''}</span>
              </div>`).join('')}
          </div>
        </div>`;
    }
  } catch(e) { /* no history yet */ }
}

// ─── Mood Check-In Page with Facial Emotion Detection ────────────────────────

const MOODS = [
  { id: 'terrible',  emoji: '😣', label: 'Terrible' },
  { id: 'sad',       emoji: '😔', label: 'Sad' },
  { id: 'okay',      emoji: '😐', label: 'Okay' },
  { id: 'good',      emoji: '🙂', label: 'Good' },
  { id: 'great',     emoji: '😄', label: 'Great' },
];

const MOOD_EMOJIS = Object.fromEntries(MOODS.map(m => [m.id, m.emoji]));

const MOOD_SCORE = { terrible: 1, sad: 2, okay: 3, good: 4, great: 5 };

const MOOD_TAGS = [
  'Academic Stress', 'Exams & Deadlines', 'Homesickness',
  'Relationships', 'Career Pressure', 'Sleep Issues',
  'Financial Stress', 'Loneliness', 'Physical Health',
  'Family Issues', 'Feeling Overwhelmed', 'Positive Day ✨'
];

// Map face-api emotions to our mood categories
const EMOTION_TO_MOOD = {
  happy: 'great',
  surprised: 'good',
  neutral: 'okay',
  sad: 'sad',
  angry: 'terrible',
  fearful: 'terrible',
  disgusted: 'sad'
};

let selectedMood = null;
let selectedTags = new Set();
let faceDetectionActive = false;
let faceDetectionStream = null;
let faceApiModelsLoaded = false;

function renderCheckin(container) {
  selectedMood = null;
  selectedTags = new Set();
  faceDetectionActive = false;
  
  // Cleanup any existing camera stream
  if (faceDetectionStream) {
    faceDetectionStream.getTracks().forEach(t => t.stop());
    faceDetectionStream = null;
  }

  container.innerHTML = `
    <div class="checkin-page">
      <div class="page-header">
        <h2>Daily Mood Check-In</h2>
        <p>How are you feeling today? Be honest — this is just for you.</p>
      </div>

      <!-- Face Detection Card -->
      <div class="card">
        <h3>📸 Detect Mood from Your Face <span style="font-weight:300;color:var(--text3);font-size:0.85rem">(optional)</span></h3>
        <p style="font-size:0.88rem;color:var(--text3);margin-bottom:1rem">Upload a photo or use your camera — we'll suggest your mood based on your expression.</p>
        
        <div style="display:flex;gap:1rem;margin-bottom:1rem;flex-wrap:wrap">
          <button class="btn-secondary" onclick="uploadPhoto()" style="margin:0">
            📤 Upload Photo
          </button>
          <button class="btn-secondary" onclick="toggleFaceCamera()" id="btn-face-cam" style="margin:0">
            📷 Use Camera
          </button>
        </div>

        <input type="file" id="photo-upload" accept="image/*" style="display:none" onchange="analyzeUploadedPhoto(event)" />

        <!-- Camera preview -->
        <div id="face-preview" style="display:none;margin-top:1rem">
          <div style="position:relative;width:100%;max-width:400px;margin:0 auto">
            <video id="face-video" autoplay muted playsinline style="width:100%;border-radius:12px;background:#000"></video>
            <canvas id="face-canvas" style="position:absolute;top:0;left:0;width:100%;height:100%"></canvas>
          </div>
          <div id="detected-mood" style="margin-top:1rem;padding:1rem;background:var(--surface2);border-radius:8px;text-align:center;display:none">
            <div style="font-size:3rem;margin-bottom:0.5rem" id="detected-emoji"></div>
            <div style="font-weight:600;font-size:1.1rem;margin-bottom:0.25rem" id="detected-label"></div>
            <div style="font-size:0.85rem;color:var(--text3)">AI detected mood — you can adjust below if needed</div>
          </div>
        </div>

        <!-- Analysis result for uploaded photo -->
        <div id="upload-result" style="display:none;margin-top:1rem">
          <div id="upload-loading" style="text-align:center;padding:2rem;background:var(--surface2);border-radius:12px">
            <div style="font-size:2.5rem;margin-bottom:1rem">🔍</div>
            <div style="font-weight:600;font-size:1.1rem;margin-bottom:0.5rem">Analyzing your photo...</div>
            <div style="font-size:0.85rem;color:var(--text3)">Detecting facial expressions with AI</div>
            <div style="margin-top:1rem">
              <div style="width:100%;max-width:200px;margin:0 auto;height:4px;background:var(--border);border-radius:2px;overflow:hidden">
                <div style="width:100%;height:100%;background:var(--accent);animation:progress 1.5s ease-in-out infinite"></div>
              </div>
            </div>
          </div>
          
          <div id="upload-image-container" style="display:none">
            <div style="position:relative;width:100%;max-width:400px;margin:0 auto">
              <img id="uploaded-img" style="width:100%;border-radius:12px" />
              <canvas id="upload-canvas" style="position:absolute;top:0;left:0;width:100%;height:100%"></canvas>
            </div>
            <div id="upload-detected-mood" style="margin-top:1rem;padding:1.5rem;background:var(--surface2);border-radius:12px;text-align:center;display:none">
              <div style="font-size:3.5rem;margin-bottom:0.75rem" id="upload-detected-emoji"></div>
              <div style="font-weight:600;font-size:1.2rem;margin-bottom:0.5rem;color:var(--accent)" id="upload-detected-label"></div>
              <div style="font-size:0.88rem;color:var(--text3);margin-top:0.5rem">AI detected mood — you can adjust below if needed</div>
              <button class="btn-secondary" onclick="uploadPhoto()" style="margin-top:1rem">Try Another Photo</button>
            </div>
            <div id="upload-no-face" style="margin-top:1rem;padding:1.5rem;background:var(--surface2);border-radius:12px;text-align:center;display:none">
              <div style="font-size:2.5rem;margin-bottom:0.75rem">😕</div>
              <div style="font-weight:600;font-size:1.1rem;margin-bottom:0.5rem;color:var(--danger)">No face detected</div>
              <div style="font-size:0.88rem;color:var(--text3);margin-bottom:1.25rem">Please upload a photo with a clear view of your face</div>
              <button class="btn-secondary" onclick="uploadPhoto()" style="margin:0">Try Another Photo</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>How do you feel right now?</h3>
        <p style="font-size:0.88rem;color:var(--text3);margin-bottom:1rem">Select or confirm your mood</p>
        <div class="mood-emoji-row">
          ${MOODS.map(m => `
            <button class="mood-emoji-btn" id="mood-btn-${m.id}" onclick="selectMood('${m.id}')">
              <span class="em">${m.emoji}</span>
              <span class="lbl">${m.label}</span>
            </button>`).join('')}
        </div>
      </div>

      <div class="card" id="tags-card" style="display:none">
        <h3>What's contributing to your mood? <span style="font-weight:300;color:var(--text3);font-size:0.85rem">(optional)</span></h3>
        <div class="tags-grid">
          ${MOOD_TAGS.map(t => `
            <button class="tag-btn" onclick="toggleTag('${t}')">${t}</button>`).join('')}
        </div>
      </div>

      <div class="card" id="note-card" style="display:none">
        <h3>Anything you'd like to note? <span style="font-weight:300;color:var(--text3);font-size:0.85rem">(optional)</span></h3>
        <textarea id="mood-note" placeholder="Write freely — this stays private…" rows="3"></textarea>
      </div>

      <div id="save-row" style="display:none;margin-top:0.5rem">
        <button class="btn-primary" id="btn-save-mood" onclick="saveMood()">Save Today's Mood</button>
      </div>

      <div id="checkin-success" style="display:none">
        <div class="card" style="text-align:center;padding:2.5rem">
          <div style="font-size:3rem;margin-bottom:1rem" id="success-emoji"></div>
          <h3 style="margin-bottom:0.5rem">Check-in saved!</h3>
          <p style="color:var(--text3);font-size:0.9rem;margin-bottom:1.5rem">Thank you for checking in. Keeping track of your emotions is an important step towards wellbeing.</p>
          <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap">
            <button class="btn-secondary" onclick="navigate('maya')">Talk to Maya</button>
            <button class="btn-primary" onclick="navigate('dashboard')">Back to Home</button>
          </div>
        </div>
      </div>
    </div>`;
  
  // Load face-api models if not already loaded
  if (!faceApiModelsLoaded) {
    loadFaceApiModels();
  }
}

// ─── Face API Loading ─────────────────────────────────────────────────────────

async function loadFaceApiModels() {
  console.log('🚀 loadFaceApiModels called');
  console.log('🔧 Checking if faceapi exists:', typeof faceapi !== 'undefined' ? 'YES' : 'NO');
  
  if (typeof faceapi === 'undefined') {
    console.error('❌ CRITICAL: face-api.js not loaded! Check if script tag is present in HTML.');
    throw new Error('face-api.js library not loaded');
  }
  
  try {
    // Use jsdelivr CDN which has the model files
    const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
    console.log('📥 Loading models from:', MODEL_URL);
    
    console.log('  Loading tinyFaceDetector...');
    await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
    console.log('  ✅ tinyFaceDetector loaded');
    
    console.log('  Loading faceExpressionNet...');
    await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
    console.log('  ✅ faceExpressionNet loaded');
    
    console.log('  Loading faceLandmark68Net...');
    await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
    console.log('  ✅ faceLandmark68Net loaded');
    
    faceApiModelsLoaded = true;
    console.log('🎉 All face-api models loaded successfully!');
  } catch(err) {
    console.error('❌ Failed to load face-api models:', err);
    console.error('Error details:', err.message);
    console.error('Error stack:', err.stack);
    throw err;
  }
}

// ─── Photo Upload ─────────────────────────────────────────────────────────────

function uploadPhoto() {
  document.getElementById('photo-upload').click();
}

async function analyzeUploadedPhoto(event) {
  console.log('📸 analyzeUploadedPhoto called');
  const file = event.target.files[0];
  if (!file) {
    console.log('❌ No file selected');
    return;
  }
  
  console.log('✅ File selected:', file.name, file.type, file.size);

  // Hide camera if active
  if (faceDetectionActive) {
    console.log('🎥 Stopping active camera');
    toggleFaceCamera();
  }

  // Show upload result area immediately with loading state
  const uploadResult = document.getElementById('upload-result');
  console.log('📦 Upload result element:', uploadResult ? 'found' : 'NOT FOUND');
  
  if (!uploadResult) {
    console.error('❌ CRITICAL: upload-result element not found in DOM!');
    showToast('⚠️ Page error - please refresh and try again', 'error');
    return;
  }
  
  uploadResult.style.display = 'block';
  console.log('✅ Upload result visible');
  
  // Show loading, hide image container
  const uploadLoading = document.getElementById('upload-loading');
  const uploadImageContainer = document.getElementById('upload-image-container');
  
  console.log('🔍 Loading element:', uploadLoading ? 'found' : 'NOT FOUND');
  console.log('🖼️ Image container:', uploadImageContainer ? 'found' : 'NOT FOUND');
  
  if (uploadLoading) uploadLoading.style.display = 'block';
  if (uploadImageContainer) uploadImageContainer.style.display = 'none';

  console.log('📖 Starting FileReader...');
  
  // Load and display image
  const reader = new FileReader();
  reader.onload = async (e) => {
    console.log('✅ FileReader loaded successfully');
    console.log('🔧 Checking face-api.js:', typeof faceapi !== 'undefined' ? 'LOADED' : 'NOT LOADED');
    
    // Wait for models to load
    if (!faceApiModelsLoaded) {
      console.log('📥 Loading face-api models...');
      // Update loading message
      const loadingText = document.querySelector('#upload-loading div:nth-child(2)');
      if (loadingText) loadingText.textContent = 'Loading AI models...';
      
      try {
        await loadFaceApiModels();
        console.log('✅ Face-api models loaded successfully');
        if (loadingText) loadingText.textContent = 'Analyzing your photo...';
      } catch (err) {
        console.error('❌ Failed to load face-api models:', err);
        showToast('⚠️ Failed to load AI models. Please refresh the page.', 'error');
        if (uploadLoading) uploadLoading.style.display = 'none';
        return;
      }
    } else {
      console.log('✅ Face-api models already loaded');
    }

    // Now show the image
    const img = document.getElementById('uploaded-img');
    const canvas = document.getElementById('upload-canvas');
    
    console.log('🖼️ Image element:', img ? 'found' : 'NOT FOUND');
    console.log('🎨 Canvas element:', canvas ? 'found' : 'NOT FOUND');
    
    if (!img) {
      console.error('❌ CRITICAL: uploaded-img element not found!');
      showToast('⚠️ Page error - please refresh', 'error');
      return;
    }
    
    img.src = e.target.result;
    console.log('✅ Image src set');
    
    img.onload = async () => {
      console.log('✅ Image loaded into DOM');
      console.log('📐 Image size:', img.width, 'x', img.height);
      
      try {
        console.log('🤖 Starting face detection...');
        const detections = await faceapi
          .detectSingleFace(img, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks()
          .withFaceExpressions();

        console.log('🔍 Detection result:', detections ? 'FACE FOUND' : 'NO FACE');

        // Hide loading, show image
        if (uploadLoading) uploadLoading.style.display = 'none';
        if (uploadImageContainer) uploadImageContainer.style.display = 'block';

        if (!detections) {
          console.log('❌ No face detected in image');
          // No face detected
          const noFaceEl = document.getElementById('upload-no-face');
          const detectedMoodEl = document.getElementById('upload-detected-mood');
          if (noFaceEl) noFaceEl.style.display = 'block';
          if (detectedMoodEl) detectedMoodEl.style.display = 'none';
          showToast('❌ No face detected in the photo', 'error');
          return;
        }

        console.log('✅ Face detected! Processing expressions...');
        console.log('📊 Expressions:', detections.expressions);

        // Draw face detection box
        const displaySize = { width: img.width, height: img.height };
        faceapi.matchDimensions(canvas, displaySize);
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
        faceapi.draw.drawDetections(canvas, resizedDetections);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
        console.log('✅ Face box drawn on canvas');

        // Get dominant emotion
        const expressions = detections.expressions;
        let dominantEmotion = 'neutral';
        let maxScore = 0;
        
        Object.entries(expressions).forEach(([emotion, score]) => {
          console.log(`  ${emotion}: ${(score * 100).toFixed(1)}%`);
          if (score > maxScore) {
            maxScore = score;
            dominantEmotion = emotion;
          }
        });

        console.log('🎯 Dominant emotion:', dominantEmotion, `(${(maxScore * 100).toFixed(1)}%)`);

        // Map to our mood
        const detectedMood = EMOTION_TO_MOOD[dominantEmotion] || 'okay';
        const moodObj = MOODS.find(m => m.id === detectedMood);
        
        console.log('😊 Mapped to mood:', detectedMood, '-', moodObj.label);
        
        // Display result
        const confidence = (maxScore * 100).toFixed(0);
        const emojiEl = document.getElementById('upload-detected-emoji');
        const labelEl = document.getElementById('upload-detected-label');
        const moodDisplayEl = document.getElementById('upload-detected-mood');
        const noFaceEl = document.getElementById('upload-no-face');
        
        if (emojiEl) emojiEl.textContent = moodObj.emoji;
        if (labelEl) labelEl.textContent = `Your mood looks ${moodObj.label} (${confidence}% confident)`;
        if (moodDisplayEl) moodDisplayEl.style.display = 'block';
        if (noFaceEl) noFaceEl.style.display = 'none';
        
        console.log('✅ Result displayed on screen');
        
        // Auto-select the mood
        selectMood(detectedMood);
        console.log('✅ Mood auto-selected');
        
        // Show success message
        showToast(`✨ Detected: ${moodObj.label}! Auto-selected below.`, 'success');
        
        // Scroll to mood selection
        setTimeout(() => {
          const moodRow = document.querySelector('.mood-emoji-row');
          if (moodRow) {
            moodRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
            console.log('✅ Scrolled to mood selection');
          }
        }, 500);
        
        console.log('🎉 Photo analysis complete!');
        
      } catch(err) {
        console.error('❌ Face detection error:', err);
        console.error('Error stack:', err.stack);
        if (uploadLoading) uploadLoading.style.display = 'none';
        if (uploadImageContainer) uploadImageContainer.style.display = 'block';
        const noFaceEl = document.getElementById('upload-no-face');
        const moodDisplayEl = document.getElementById('upload-detected-mood');
        if (noFaceEl) noFaceEl.style.display = 'block';
        if (moodDisplayEl) moodDisplayEl.style.display = 'none';
        showToast('⚠️ Error analyzing photo. Please try again.', 'error');
      }
    };
    
    img.onerror = (err) => {
      console.error('❌ Image failed to load:', err);
      if (uploadLoading) uploadLoading.style.display = 'none';
      showToast('⚠️ Could not load image. Please try another file.', 'error');
    };
  };
  
  reader.onerror = (err) => {
    console.error('❌ FileReader error:', err);
    uploadResult.style.display = 'none';
    showToast('⚠️ Could not read file. Please try again.', 'error');
  };
  
  reader.readAsDataURL(file);
  console.log('📖 FileReader.readAsDataURL called');
}

// ─── Camera Detection ─────────────────────────────────────────────────────────

async function toggleFaceCamera() {
  if (faceDetectionActive) {
    stopFaceCamera();
  } else {
    await startFaceCamera();
  }
}

async function startFaceCamera() {
  try {
    // Show loading state
    showToast('🎥 Starting camera...', 'info');
    
    // Wait for models to load
    if (!faceApiModelsLoaded) {
      showToast('🤖 Loading AI models... this may take a moment', 'info');
      await loadFaceApiModels();
      showToast('✅ AI models loaded!', 'success');
    }

    // Hide upload result if showing
    document.getElementById('upload-result').style.display = 'none';

    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: { facingMode: 'user' } 
    });
    
    faceDetectionStream = stream;
    const video = document.getElementById('face-video');
    const canvas = document.getElementById('face-canvas');
    
    video.srcObject = stream;
    document.getElementById('face-preview').style.display = 'block';
    document.getElementById('btn-face-cam').textContent = '⏸️ Stop Camera';
    faceDetectionActive = true;
    
    showToast('✅ Camera started! Looking for your face...', 'success');

    // Start detection loop
    video.addEventListener('play', () => {
      let faceFoundOnce = false;
      
      const detectLoop = async () => {
        if (!faceDetectionActive) return;

        try {
          const detections = await faceapi
            .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions();

          // Clear canvas
          const displaySize = { width: video.videoWidth, height: video.videoHeight };
          faceapi.matchDimensions(canvas, displaySize);
          canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);

          if (detections) {
            // Show success message first time face is found
            if (!faceFoundOnce) {
              showToast('😊 Face detected! Analyzing your mood...', 'success');
              faceFoundOnce = true;
            }
            
            // Draw face detection
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            faceapi.draw.drawDetections(canvas, resizedDetections);
            faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);

            // Get dominant emotion
            const expressions = detections.expressions;
            let dominantEmotion = 'neutral';
            let maxScore = 0;
            
            Object.entries(expressions).forEach(([emotion, score]) => {
              if (score > maxScore) {
                maxScore = score;
                dominantEmotion = emotion;
              }
            });

            // Map to our mood
            const detectedMood = EMOTION_TO_MOOD[dominantEmotion] || 'okay';
            const moodObj = MOODS.find(m => m.id === detectedMood);
            
            // Update display with confidence
            const confidence = (maxScore * 100).toFixed(0);
            document.getElementById('detected-emoji').textContent = moodObj.emoji;
            document.getElementById('detected-label').textContent = `Detected: ${moodObj.label} (${confidence}% confident)`;
            document.getElementById('detected-mood').style.display = 'block';
            
            // Auto-select mood
            selectMood(detectedMood);
          } else if (faceFoundOnce) {
            // Face was found before but lost now
            document.getElementById('detected-mood').style.display = 'none';
          }
        } catch(err) {
          console.error('Detection error:', err);
        }

        // Continue loop
        if (faceDetectionActive) {
          setTimeout(detectLoop, 500);
        }
      };

      detectLoop();
    });

  } catch(err) {
    console.error('Camera error:', err);
    showToast('❌ Camera access denied. Please allow camera access in your browser settings.', 'error');
    document.getElementById('btn-face-cam').textContent = '📷 Use Camera';
  }
}

function stopFaceCamera() {
  if (faceDetectionStream) {
    faceDetectionStream.getTracks().forEach(t => t.stop());
    faceDetectionStream = null;
  }
  
  const video = document.getElementById('face-video');
  if (video) video.srcObject = null;
  
  document.getElementById('face-preview').style.display = 'none';
  document.getElementById('btn-face-cam').textContent = '📷 Use Camera';
  faceDetectionActive = false;
}

// ─── Mood Selection ───────────────────────────────────────────────────────────

function selectMood(moodId) {
  selectedMood = moodId;
  document.querySelectorAll('.mood-emoji-btn').forEach(b => b.classList.remove('selected'));
  const selectedBtn = document.getElementById('mood-btn-' + moodId);
  selectedBtn?.classList.add('selected');
  
  // Add a brief highlight animation
  if (selectedBtn) {
    selectedBtn.style.transform = 'scale(1.1)';
    setTimeout(() => {
      selectedBtn.style.transform = '';
    }, 300);
  }
  
  document.getElementById('tags-card').style.display = 'block';
  document.getElementById('note-card').style.display = 'block';
  document.getElementById('save-row').style.display   = 'block';
}

function toggleTag(tag) {
  if (selectedTags.has(tag)) {
    selectedTags.delete(tag);
  } else {
    selectedTags.add(tag);
  }
  document.querySelectorAll('.tag-btn').forEach(b => {
    b.classList.toggle('selected', selectedTags.has(b.textContent));
  });
}

async function saveMood() {
  if (!selectedMood) { showToast('Please select how you feel first.', 'error'); return; }
  const user = getCurrentUser();
  if (!user) return;
  
  // Stop camera if active
  if (faceDetectionActive) {
    stopFaceCamera();
  }
  
  const note = document.getElementById('mood-note')?.value || '';
  const btn  = document.getElementById('btn-save-mood');
  btn.disabled = true; btn.textContent = 'Saving…';
  
  try {
    await saveMoodEntry(user.uid, selectedMood, MOOD_SCORE[selectedMood], [...selectedTags], note);
    document.querySelector('.checkin-page').querySelectorAll('.card, #save-row').forEach(el => el.style.display = 'none');
    const successEl = document.getElementById('checkin-success');
    successEl.style.display = 'block';
    document.getElementById('success-emoji').textContent = MOOD_EMOJIS[selectedMood];
  } catch(e) {
    showToast('Could not save. Please try again.', 'error');
    btn.disabled = false; btn.textContent = 'Save Today\'s Mood';
  }
}