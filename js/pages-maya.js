// ─── Maya AI Therapist — Powered by Hume EVI ─────────────────────────────────

const HUME_API_KEY   = '6PXWC1lj8ZDJfJKYiiUVcBEhfAL5VW7eppypE5W0iVVCzyFf';
const HUME_CONFIG_ID = '37d43a08-0090-4c0f-9afa-9f994d0478b4';
const HUME_SECRET_KEY = 'xXEv4UASsGksuJK6PyINvPTU2nqbz51XbuREpSX4Z40Pqqq9b85pwS2ccj5nN6Cm';

// Hume EVI WebSocket state
let humeSocket      = null;
let mediaRecorder   = null;
let audioContext    = null;
let audioQueue      = [];
let isPlaying       = false;
let isConnected     = false;
let resumeToken     = null;

// face-api state
const EMOTIONS       = ['neutral', 'happy', 'sad', 'angry', 'fearful', 'disgusted', 'surprised'];
let faceApiLoaded    = false;
let cameraActive     = false;
let detectionInterval = null;
let currentEmotion   = 'neutral';

// text chat history for fallback
let textHistory = [];

// ─── Render ───────────────────────────────────────────────────────────────────

function renderMaya(container) {
  disconnectHume();
  if (detectionInterval) { clearInterval(detectionInterval); detectionInterval = null; }
  textHistory = [];

  container.innerHTML = `
    <div class="maya-layout">

      <!-- Sidebar -->
      <div class="maya-sidebar">
        <div class="maya-avatar-wrap">
          <div class="maya-avatar">🌿</div>
          <div class="maya-name">Maya</div>
          <div class="maya-role">Your Wellness Companion</div>
          <div class="status-row">
            <div class="dot-online" id="conn-dot" style="background:#aaa"></div>
            <span id="conn-label">Text mode</span>
          </div>
        </div>

        <!-- Emotion display from Hume -->
        <div class="sidebar-section">
          <h4>Detected Emotion</h4>
          <div class="emotion-box">
            <div class="emotion-mini-label">From your voice</div>
            <div class="emotion-top" id="emotion-top">—</div>
          </div>
          <div class="emotion-bars" id="emotion-bars" style="margin-top:0.75rem"></div>
        </div>

        <!-- Optional camera -->
        <div class="sidebar-section">
          <h4>📷 Camera (optional)</h4>
          <div class="camera-wrap">
            <video id="video" autoplay muted playsinline></video>
            <canvas id="overlay"></canvas>
            <div class="cam-off-msg" id="cam-off-msg">
              <div class="cam-icon">📷</div>
              <div>Camera off</div>
            </div>
          </div>
          <button class="btn-cam" id="btn-cam" onclick="toggleCamera()" style="margin-top:0.5rem">Enable Camera</button>
        </div>
      </div>

      <!-- Chat Panel -->
      <div class="chat-panel">
        <div class="chat-header">
          <h2>Talk to Maya</h2>
          <p>Type anytime, or connect your voice for a live conversation.</p>
        </div>

        <div class="chat-messages" id="chat-messages">
          <div class="msg maya">
            <div class="msg-label">Maya</div>
            <div class="msg-bubble">
              Hi, I'm Maya. I'm really glad you're here. You can type to me anytime, or press Connect to talk with your voice — I'm listening.
            </div>
          </div>
        </div>

        <div class="chat-input-area">
          <!-- Connect / Disconnect bar -->
          <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1rem;flex-wrap:wrap">
            <button class="btn-primary" id="btn-connect" onclick="startHume()"
              style="padding:0.65rem 1.5rem;margin:0;width:auto">
              🎙️ Connect Voice
            </button>
            <button class="btn-secondary" id="btn-disconnect" onclick="disconnectHume()"
              style="padding:0.65rem 1rem;display:none">
              Disconnect
            </button>
            <span id="hume-status" style="font-size:0.82rem;color:var(--text3)">
              Voice off — typing works anytime
            </span>
          </div>

          <!-- Text input — always works -->
          <div class="input-row">
            <textarea id="chat-input" placeholder="Type how you're feeling…" rows="1"
              onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendTextMessage()}"
              oninput="this.style.height='auto';this.style.height=this.scrollHeight+'px'"></textarea>
            <button class="btn-send" id="btn-send" onclick="sendTextMessage()">➤</button>
          </div>
        </div>
      </div>
    </div>`;
}

// ─── Hume EVI Connection ──────────────────────────────────────────────────────

async function startHume() {
  setStatus('Connecting…', '#e67e22');
  const btn = document.getElementById('btn-connect');
  btn.disabled = true;
  btn.textContent = 'Connecting…';

  try {
    const accessToken = await getHumeAccessToken();
    openHumeSocket(accessToken);
  } catch(err) {
    setStatus('Connection failed', 'var(--danger)');
    btn.disabled = false;
    btn.textContent = '🎙️ Connect Voice';
    showToast('Could not connect to voice. You can still type.', 'error');
  }
}

async function getHumeAccessToken() {
  const creds = btoa(`${HUME_API_KEY}:${HUME_SECRET_KEY}`);
  const res = await fetch('https://api.hume.ai/oauth2-cc/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${creds}`
    },
    body: 'grant_type=client_credentials'
  });
  if (!res.ok) throw new Error('Auth failed');
  const data = await res.json();
  return data.access_token;
}

function openHumeSocket(token) {
  let wsUrl = `wss://api.hume.ai/v0/evi/chat?access_token=${token}&config_id=${HUME_CONFIG_ID}`;
  if (resumeToken) wsUrl += `&resumed_chat_group_id=${resumeToken}`;

  humeSocket = new WebSocket(wsUrl);

  humeSocket.onopen = async () => {
    isConnected = true;
    setStatus('🔴 Live — Maya is listening', 'var(--success)');
    document.getElementById('btn-connect').style.display    = 'none';
    document.getElementById('btn-disconnect').style.display = 'inline-flex';
    document.getElementById('hume-status').textContent      = 'Speak naturally — Maya hears you';
    await startMicrophone();
  };

  humeSocket.onmessage = (event) => {
    handleHumeMessage(JSON.parse(event.data));
  };

  humeSocket.onclose = () => {
    isConnected = false;
    stopMicrophone();
    setStatus('Text mode', '#aaa');
    document.getElementById('btn-connect').style.display    = 'inline-flex';
    document.getElementById('btn-connect').disabled         = false;
    document.getElementById('btn-connect').textContent      = '🎙️ Connect Voice';
    document.getElementById('btn-disconnect').style.display = 'none';
    document.getElementById('hume-status').textContent      = 'Voice off — typing works anytime';
  };

  humeSocket.onerror = () => setStatus('Connection error', 'var(--danger)');
}

function handleHumeMessage(msg) {
  switch (msg.type) {
    case 'chat_metadata':
      resumeToken = msg.chat_group_id;
      break;

    case 'user_message':
      // Only show voice transcriptions (role === 'user' and from audio)
      if (msg.message?.content && msg.message?.role === 'user') {
        // Avoid duplicating typed messages we already appended
        if (msg.input_type !== 'text') {
          appendMsg('user', msg.message.content);
        }
        if (msg.models?.prosody?.scores) {
          updateEmotionBars(msg.models.prosody.scores);
        }
      }
      break;

    case 'assistant_message':
      if (msg.message?.content) {
        appendMsg('maya', msg.message.content);
      }
      break;

    case 'audio_output':
      if (msg.data) queueAudio(msg.data);
      break;

    case 'assistant_end':
      document.getElementById('hume-status').textContent = 'Speak naturally — Maya hears you';
      break;

    case 'user_interruption':
      stopAudio();
      break;

    case 'error':
      appendMsg('maya', 'Something went wrong. Please try reconnecting.');
      break;
  }
}

function disconnectHume() {
  stopMicrophone();
  stopAudio();
  if (humeSocket) { humeSocket.close(); humeSocket = null; }
  isConnected = false;
}

// ─── Microphone → WebSocket ───────────────────────────────────────────────────

async function startMicrophone() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
    mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });

    mediaRecorder.ondataavailable = async (e) => {
      if (e.data.size > 0 && humeSocket?.readyState === WebSocket.OPEN) {
        const base64 = arrayBufferToBase64(await e.data.arrayBuffer());
        humeSocket.send(JSON.stringify({ type: 'audio_input', data: base64 }));
      }
    };

    mediaRecorder.start(100);
  } catch(err) {
    appendMsg('maya', 'I need microphone access to hear you. You can still type to me below.');
    disconnectHume();
  }
}

function stopMicrophone() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
    mediaRecorder.stream?.getTracks().forEach(t => t.stop());
  }
  mediaRecorder = null;
}

// ─── Audio Playback ───────────────────────────────────────────────────────────

async function queueAudio(base64Data) {
  audioQueue.push(base64Data);
  if (!isPlaying) playNextAudio();
}

async function playNextAudio() {
  if (audioQueue.length === 0) { isPlaying = false; return; }
  isPlaying = true;
  const base64 = audioQueue.shift();
  try {
    const ctx = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const audioBuffer = await ctx.decodeAudioData(bytes.buffer);
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.onended = () => playNextAudio();
    source.start(0);
    const el = document.getElementById('hume-status');
    if (el) el.textContent = 'Maya is speaking…';
  } catch(e) {
    playNextAudio();
  }
}

function stopAudio() {
  audioQueue = [];
  isPlaying  = false;
  if (audioContext) {
    try { audioContext.close(); } catch(e) {}
    audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
  }
}

// ─── Text input — works with or without voice connection ─────────────────────

function sendTextMessage() {
  const input = document.getElementById('chat-input');
  const text  = input?.value.trim();
  if (!text) return;
  input.value = '';
  input.style.height = 'auto';

  appendMsg('user', text);

  if (humeSocket?.readyState === WebSocket.OPEN) {
    // Send to Hume — it will respond with voice + text
    humeSocket.send(JSON.stringify({ type: 'user_input', text }));
  } else {
    // No voice connection — use OpenRouter text fallback
    sendTextFallback(text);
  }
}

async function sendTextFallback(text) {
  textHistory.push({ role: 'user', content: text });
  const typingDiv = appendTyping();

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer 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',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'MindMate'
      },
      body: JSON.stringify({
        model: 'anthropic/claude-haiku-4.5',
        max_tokens: 300,
        messages: [
          { role: 'system', content: 'You are Maya, a warm empathetic mental health companion for college students in India. Keep responses 2-3 sentences max. Ask one question at a time. No emojis. Plain text only. Never say you are an AI.' },
          ...textHistory.slice(-10)
        ]
      })
    });

    const data = await res.json();
    typingDiv.remove();
    const reply = (data.choices?.[0]?.message?.content || "I hear you. Can you tell me more?")
      .replace(/[\u{1F300}-\u{1FFFF}\u{2600}-\u{27FF}]/gu, '').trim();
    textHistory.push({ role: 'assistant', content: reply });
    appendMsg('maya', reply);
  } catch(e) {
    typingDiv.remove();
    appendMsg('maya', "I'm having trouble responding right now. Please try again.");
  }
}

// ─── Emotion Bars ─────────────────────────────────────────────────────────────

function updateEmotionBars(scores) {
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topEl = document.getElementById('emotion-top');
  if (topEl && sorted[0]) topEl.textContent = sorted[0][0];
  const barsEl = document.getElementById('emotion-bars');
  if (!barsEl) return;
  barsEl.innerHTML = sorted.map(([name, score]) => `
    <div class="bar-row">
      <span class="bar-label" style="width:80px;font-size:0.68rem;color:var(--text3);text-align:right;text-transform:capitalize">${name}</span>
      <div class="bar-track" style="flex:1;height:3px;background:var(--border);border-radius:2px;overflow:hidden;margin:0 0.5rem">
        <div style="width:${(score*100).toFixed(1)}%;height:100%;background:var(--accent);border-radius:2px;transition:width 0.4s"></div>
      </div>
      <span style="font-size:0.65rem;color:var(--text3);width:32px">${(score*100).toFixed(0)}%</span>
    </div>`).join('');
}

// ─── Chat UI helpers ──────────────────────────────────────────────────────────

function appendMsg(role, text) {
  const msgs = document.getElementById('chat-messages');
  if (!msgs) return;
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  div.innerHTML = `
    <div class="msg-label">${role === 'maya' ? 'Maya' : 'You'}</div>
    <div class="msg-bubble">${text.replace(/\n/g, '<br>')}</div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  return div;
}

function appendTyping() {
  const msgs = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'msg maya';
  div.innerHTML = `
    <div class="msg-label">Maya</div>
    <div class="msg-bubble">
      <div class="typing-dots"><span></span><span></span><span></span></div>
    </div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  return div;
}

function setStatus(text, color) {
  const dot   = document.getElementById('conn-dot');
  const label = document.getElementById('conn-label');
  if (dot)   dot.style.background = color;
  if (label) label.textContent    = text;
}

// ─── Camera (optional) ────────────────────────────────────────────────────────

async function toggleCamera() {
  cameraActive ? stopCamera() : await startCamera();
}

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    const video = document.getElementById('video');
    video.srcObject = stream;
    document.getElementById('cam-off-msg').style.display = 'none';
    cameraActive = true;
    document.getElementById('btn-cam').textContent = 'Disable Camera';
    await loadFaceApi();
    startFaceDetection();
  } catch(err) {
    showToast('Camera access denied: ' + err.message, 'error');
  }
}

function stopCamera() {
  const video = document.getElementById('video');
  if (video?.srcObject) video.srcObject.getTracks().forEach(t => t.stop());
  if (video) video.srcObject = null;
  if (detectionInterval) { clearInterval(detectionInterval); detectionInterval = null; }
  document.getElementById('cam-off-msg').style.display = 'flex';
  cameraActive = false;
  const btn = document.getElementById('btn-cam');
  if (btn) btn.textContent = 'Enable Camera';
}

async function loadFaceApi() {
  if (faceApiLoaded) return;
  const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/weights';
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
  ]);
  faceApiLoaded = true;
}

function startFaceDetection() {
  const video = document.getElementById('video');
  detectionInterval = setInterval(async () => {
    if (!cameraActive || !faceApiLoaded || !video) return;
    try {
      const result = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceExpressions();
      if (result) {
        let top = 'neutral', topScore = 0;
        EMOTIONS.forEach(e => {
          if ((result.expressions[e] || 0) > topScore) { topScore = result.expressions[e]; top = e; }
        });
        currentEmotion = top;
      }
    } catch(e) {}
  }, 800);
}

// ─── Utility ──────────────────────────────────────────────────────────────────

function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}