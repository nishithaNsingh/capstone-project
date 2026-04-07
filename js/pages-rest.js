// ─── Counselling Booking Page ─────────────────────────────────────────────────

const AVAILABLE_SLOTS = [
  'Mon 10:00 AM', 'Mon 2:00 PM', 'Mon 4:00 PM',
  'Tue 11:00 AM', 'Tue 3:00 PM',
  'Wed 10:00 AM', 'Wed 2:00 PM', 'Wed 5:00 PM',
  'Thu 9:00 AM',  'Thu 3:00 PM',
  'Fri 10:00 AM', 'Fri 1:00 PM', 'Fri 4:00 PM',
];

let selectedSlot = null;

async function renderBooking(container) {
  const user = getCurrentUser();
  selectedSlot = null;

  container.innerHTML = `
    <div class="booking-page">
      <div class="page-header">
        <h2>Book a Counselling Session</h2>
        <p>Speak privately with a trained campus counsellor. All sessions are confidential.</p>
      </div>

      <div class="card">
        <h3>👩‍⚕️ About Your Counsellor</h3>
        <div style="display:flex;gap:1rem;align-items:flex-start;flex-wrap:wrap;margin-top:0.5rem">
          <div style="width:64px;height:64px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:1.8rem;flex-shrink:0">🌸</div>
          <div>
            <div style="font-weight:600;font-size:1rem">College Counselling Centre</div>
            <div style="font-size:0.85rem;color:var(--text3);margin-top:0.2rem">Certified mental health professionals</div>
            <div style="font-size:0.82rem;color:var(--text2);margin-top:0.5rem">Available Monday to Friday · Sessions are 45–60 minutes · Completely confidential</div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>📅 Choose a Time Slot</h3>
        <div class="slots-grid" id="slots-grid">
          ${AVAILABLE_SLOTS.map(s => `
            <button class="slot-btn" onclick="selectSlot('${s}')">${s}</button>`).join('')}
        </div>
      </div>

      <div class="card" id="booking-form" style="display:none">
        <h3>✏️ A Little More Info</h3>
        <div style="display:flex;flex-direction:column;gap:1rem;margin-top:0.5rem">
          <div class="form-group">
            <label class="form-label">Your Name</label>
            <input type="text" id="book-name" placeholder="Your full name" />
          </div>
          <div class="form-group">
            <label class="form-label">Department</label>
            <select id="book-dept">
              <option value="">Select department</option>
              <option>Computer Science</option>
              <option>Electronics & Communication</option>
              <option>Mechanical Engineering</option>
              <option>Civil Engineering</option>
              <option>Business Administration</option>
              <option>Psychology</option>
              <option>Arts & Humanities</option>
              <option>Science</option>
              <option>Other</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Brief reason (optional & confidential)</label>
            <textarea id="book-reason" rows="3" placeholder="E.g., academic stress, anxiety, personal issues…"></textarea>
          </div>
          <button class="btn-primary" id="btn-book" onclick="confirmBooking()">Confirm Appointment</button>
        </div>
      </div>

      <div class="card" style="margin-top:1.5rem">
        <h3 style="margin-bottom:0.75rem">📋 Your Upcoming Appointments</h3>
        <div id="appt-list">
          <div style="color:var(--text3);font-size:0.88rem">Loading…</div>
        </div>
      </div>
    </div>`;

  loadAppointments(user.uid);
}

function selectSlot(slot) {
  selectedSlot = slot;
  document.querySelectorAll('.slot-btn').forEach(b => b.classList.toggle('selected', b.textContent === slot));
  document.getElementById('booking-form').style.display = 'block';
  document.getElementById('booking-form').scrollIntoView({ behavior: 'smooth' });
}

async function confirmBooking() {
  const user   = getCurrentUser();
  const name   = document.getElementById('book-name')?.value.trim();
  const dept   = document.getElementById('book-dept')?.value;
  const reason = document.getElementById('book-reason')?.value.trim();
  if (!name || !dept) { showToast('Please fill in your name and department.', 'error'); return; }
  if (!selectedSlot)  { showToast('Please choose a time slot.', 'error'); return; }

  const btn = document.getElementById('btn-book');
  btn.disabled = true; btn.textContent = 'Booking…';

  try {
    await bookAppointment(user.uid, name, dept, selectedSlot, reason);
    showToast('Appointment booked! ✅ You\'ll receive confirmation shortly.', 'success');
    document.getElementById('booking-form').style.display = 'none';
    document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
    selectedSlot = null;
    loadAppointments(user.uid);
  } catch(e) {
    showToast('Booking failed. Please try again.', 'error');
    btn.disabled = false; btn.textContent = 'Confirm Appointment';
  }
}

async function loadAppointments(userId) {
  const list = document.getElementById('appt-list');
  if (!list) return;
  try {
    const appts = await getUserAppointments(userId);
    if (appts.length === 0) {
      list.innerHTML = '<div style="color:var(--text3);font-size:0.88rem">No appointments yet.</div>';
      return;
    }
    list.innerHTML = `<div class="appt-list">
      ${appts.map(a => `
        <div class="appt-item">
          <div>
            <div style="font-weight:500;font-size:0.9rem">${a.slot}</div>
            <div style="font-size:0.78rem;color:var(--text3);margin-top:2px">${a.reason || 'No reason provided'}</div>
          </div>
          <span class="appt-status ${a.status}">${a.status}</span>
        </div>`).join('')}
    </div>`;
  } catch(e) {
    list.innerHTML = '<div style="color:var(--text3);font-size:0.88rem">Could not load appointments.</div>';
  }
}

// ─── Peer Support Forum Page ───────────────────────────────────────────────────

const FORUM_TAGS = ['All', 'Academic Stress', 'Anxiety', 'Relationships', 'Homesickness', 'Career', 'Sleep', 'General'];

let activeForumTag = 'All';

async function renderForum(container) {
  container.innerHTML = `
    <div class="forum-page">
      <div class="page-header">
        <h2>Peer Support Circles</h2>
        <p>A safe, moderated space to share and listen. You are not alone.</p>
      </div>

      <div class="card" style="margin-bottom:1.25rem">
        <h3>Share with the community</h3>
        <div style="display:flex;flex-direction:column;gap:0.75rem;margin-top:0.5rem">
          <textarea id="forum-content" placeholder="Share how you're feeling, ask for advice, or offer some encouragement…" rows="3"></textarea>
          <div style="display:flex;gap:0.75rem;align-items:center;flex-wrap:wrap">
            <select id="forum-tag" style="width:auto;flex:0 0 auto">
              ${FORUM_TAGS.filter(t => t !== 'All').map(t => `<option>${t}</option>`).join('')}
            </select>
            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.85rem;cursor:pointer">
              <input type="checkbox" id="forum-anon" checked />
              Post anonymously
            </label>
            <button class="btn-primary" onclick="submitForumPost()" style="margin-top:0;padding:0.65rem 1.25rem">Post</button>
          </div>
        </div>
      </div>

      <div class="forum-tags">
        ${FORUM_TAGS.map(t => `
          <button class="forum-tag-btn ${t === 'All' ? 'active' : ''}" onclick="filterForum('${t}')">${t}</button>
        `).join('')}
      </div>

      <div class="forum-posts" id="forum-posts">
        <div style="color:var(--text3);font-size:0.88rem">Loading posts…</div>
      </div>
    </div>`;

  loadForumPosts();
}

async function submitForumPost() {
  const user    = getCurrentUser();
  const content = document.getElementById('forum-content')?.value.trim();
  const tag     = document.getElementById('forum-tag')?.value;
  const anon    = document.getElementById('forum-anon')?.checked;
  if (!content) { showToast('Please write something first.', 'error'); return; }

  const displayName = anon ? 'Anonymous Student' : (user?.displayName || 'Student');
  try {
    await postForumMessage(user.uid, displayName, content, tag);
    document.getElementById('forum-content').value = '';
    showToast('Your post has been shared 💚', 'success');
    loadForumPosts();
  } catch(e) {
    showToast('Could not post. Please try again.', 'error');
  }
}

function filterForum(tag) {
  activeForumTag = tag;
  document.querySelectorAll('.forum-tag-btn').forEach(b => b.classList.toggle('active', b.textContent === tag));
  loadForumPosts();
}

async function loadForumPosts() {
  const list = document.getElementById('forum-posts');
  if (!list) return;
  try {
    const posts = await getForumPosts(30);
    const filtered = activeForumTag === 'All' ? posts : posts.filter(p => p.tag === activeForumTag);
    if (filtered.length === 0) {
      list.innerHTML = '<div style="color:var(--text3);font-size:0.88rem;padding:1rem 0">No posts yet in this category. Be the first!</div>';
      return;
    }
    list.innerHTML = filtered.map(p => {
      const initials = p.displayName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);
      const time = p.timestamp?.toDate ? timeAgo(p.timestamp.toDate()) : 'just now';
      return `
        <div class="forum-post">
          <div class="post-meta">
            <div class="post-avatar">${initials}</div>
            <span class="post-name">${p.displayName}</span>
            <span class="post-tag">${p.tag || 'General'}</span>
            <span class="post-time">${time}</span>
          </div>
          <div class="post-content">${p.content.replace(/\n/g, '<br>')}</div>
        </div>`;
    }).join('');
  } catch(e) {
    list.innerHTML = '<div style="color:var(--text3);font-size:0.88rem">Could not load posts.</div>';
  }
}

function timeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return 'just now';
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return Math.floor(hrs / 24) + 'd ago';
}

// ─── Self-Help Resources Page ─────────────────────────────────────────────────

const RESOURCES = [
  { icon: '🧘', title: 'Guided Meditation', desc: 'Short 5–10 min guided meditations for stress and anxiety relief.', link: 'https://www.headspace.com/meditation/stress', linkLabel: 'Explore →' },
  { icon: '💤', title: 'Sleep Hygiene Guide', desc: 'Science-backed tips to improve your sleep quality and routine.', link: 'https://www.sleepfoundation.org/sleep-hygiene', linkLabel: 'Read Guide →' },
  { icon: '📝', title: 'PHQ-9 Depression Screen', desc: 'A standard 9-question assessment used globally for depression screening.', link: 'https://www.mdcalc.com/calc/1725/phq-9-patient-health-questionnaire-9', linkLabel: 'Take Assessment →' },
  { icon: '😰', title: 'GAD-7 Anxiety Screen', desc: 'Clinically validated 7-question tool to assess anxiety levels.', link: 'https://www.mdcalc.com/calc/1727/gad-7-general-anxiety-disorder-7', linkLabel: 'Take Assessment →' },
  { icon: '🌬️', title: '4-7-8 Breathing Exercise', desc: 'A calming breathwork technique to reduce stress in minutes.', link: 'https://www.healthline.com/health/4-7-8-breathing', linkLabel: 'Learn How →' },
  { icon: '📖', title: 'Exam Stress Toolkit', desc: 'Practical strategies for managing academic pressure and exam anxiety.', link: 'https://www.mind.org.uk/information-support/tips-for-everyday-living/student-life/', linkLabel: 'View Toolkit →' },
  { icon: '🤝', title: 'iCall Counselling (India)', desc: 'Free professional tele-counselling by trained psychologists.', link: 'https://icallhelpline.org', linkLabel: 'Visit iCall →' },
  { icon: '🌐', title: 'NIMHANS Resources', desc: 'Mental health resources and helplines from India\'s premier institute.', link: 'https://nimhans.ac.in', linkLabel: 'Visit NIMHANS →' },
  { icon: '🎵', title: 'Relaxation Music', desc: 'Curated playlists for focus, calm, and better sleep.', link: 'https://www.youtube.com/watch?v=lFcSrYw-ARY', linkLabel: 'Listen Now →' },
];

function renderResources(container) {
  container.innerHTML = `
    <div class="resources-page">
      <div class="page-header">
        <h2>Self-Help Library</h2>
        <p>Curated tools and resources for your mental wellness journey.</p>
      </div>

      <div class="resources-grid">
        ${RESOURCES.map(r => `
          <div class="resource-card">
            <div class="resource-icon">${r.icon}</div>
            <h3>${r.title}</h3>
            <p>${r.desc}</p>
            <a href="${r.link}" target="_blank" class="resource-link">${r.linkLabel}</a>
          </div>`).join('')}
      </div>
    </div>`;
}

// ─── Anonymous Help Page ──────────────────────────────────────────────────────

async function renderAnon(container) {
  container.innerHTML = `
    <div class="booking-page">
      <div class="anon-banner">
        <h3>🔒 Anonymous Support</h3>
        <p>Your identity is completely protected. Send your message and our team will respond. No login, no tracking.</p>
      </div>

      <div class="card">
        <h3>Send a Support Request</h3>
        <div style="display:flex;flex-direction:column;gap:1rem;margin-top:0.5rem">
          <div class="form-group">
            <label class="form-label">Category</label>
            <select id="anon-cat">
              <option value="general">General Support</option>
              <option value="crisis">I'm in crisis / need urgent help</option>
              <option value="academic">Academic Stress</option>
              <option value="relationships">Relationship Issues</option>
              <option value="family">Family Problems</option>
              <option value="financial">Financial Stress</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Your Message</label>
            <textarea id="anon-msg" rows="6" placeholder="Write freely. This message is completely anonymous and reaches our support team…"></textarea>
          </div>
          <button class="btn-primary" id="btn-anon-send" onclick="sendAnon()">Send Anonymously</button>
        </div>
      </div>

      <div class="card" style="margin-top:1.25rem">
        <h3>📞 Immediate Crisis Support</h3>
        <p style="font-size:0.88rem;color:var(--text3);margin-bottom:1rem">If you need to talk to someone right now:</p>
        <div style="display:flex;flex-direction:column;gap:0.75rem">
          ${[
            { name: 'iCall',                 num: '9152987821',     time: 'Mon–Sat 8am–10pm' },
            { name: 'Vandrevala Foundation', num: '1860-2662-345',  time: '24/7 free' },
            { name: 'NIMHANS Helpline',      num: '080-46110007',   time: 'National helpline' },
            { name: 'AASRA',                 num: '9820466627',     time: '24/7' },
          ].map(c => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:0.75rem 1rem;background:var(--surface2);border-radius:8px;border:1px solid var(--border)">
              <div>
                <div style="font-weight:600;font-size:0.9rem">${c.name}</div>
                <div style="font-size:0.75rem;color:var(--text3)">${c.time}</div>
              </div>
              <a href="tel:${c.num.replace(/-/g,'')}" style="font-size:0.95rem;font-weight:600;color:var(--accent)">${c.num}</a>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

async function sendAnon() {
  const msg = document.getElementById('anon-msg')?.value.trim();
  const cat = document.getElementById('anon-cat')?.value;
  if (!msg) { showToast('Please write your message first.', 'error'); return; }
  const btn = document.getElementById('btn-anon-send');
  btn.disabled = true; btn.textContent = 'Sending…';
  try {
    await sendAnonMessage(msg, cat);
    showToast('Message sent. Our team will reach out. You are not alone. 💚', 'success');
    document.getElementById('anon-msg').value = '';
    btn.textContent = 'Message Sent ✓';
  } catch(e) {
    showToast('Could not send. Please try again.', 'error');
    btn.disabled = false; btn.textContent = 'Send Anonymously';
  }
}

// ─── Admin Dashboard Page ─────────────────────────────────────────────────────

async function renderAdmin(container) {
  container.innerHTML = `
    <div class="admin-page">
      <div class="page-header">
        <h2>Admin Dashboard</h2>
        <p>Anonymous analytics to understand student wellness trends.</p>
      </div>
      <div id="admin-stats">
        <div class="loader" style="height:200px"><div class="spin"></div>Loading stats…</div>
      </div>
    </div>`;

  try {
    const stats = await getAdminStats();
    const moodColors = { terrible:'#e74c3c', sad:'#e67e22', okay:'#f1c40f', good:'#2ecc71', great:'#27ae60' };

    document.getElementById('admin-stats').innerHTML = `
      <div class="stats-row">
        <div class="stat-card"><div class="stat-num">${stats.totalMoods}</div><div class="stat-label">Total Mood Entries</div></div>
        <div class="stat-card"><div class="stat-num">${stats.totalAppointments}</div><div class="stat-label">Appointments Booked</div></div>
        <div class="stat-card"><div class="stat-num">${stats.pendingAppointments}</div><div class="stat-label">Pending Appointments</div></div>
        <div class="stat-card"><div class="stat-num">${stats.anonMessages}</div><div class="stat-label">Anonymous Messages</div></div>
        <div class="stat-card"><div class="stat-num">${stats.forumPosts}</div><div class="stat-label">Forum Posts</div></div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:1.25rem">Mood Distribution</h3>
        <div style="display:flex;flex-direction:column;gap:0.75rem">
          ${Object.entries(stats.moodDist).map(([mood, count]) => {
            const pct = stats.totalMoods > 0 ? ((count/stats.totalMoods)*100).toFixed(1) : 0;
            return `
              <div style="display:flex;align-items:center;gap:1rem">
                <div style="width:80px;font-size:0.85rem;text-transform:capitalize;color:var(--text2)">${mood}</div>
                <div style="flex:1;background:var(--border);border-radius:4px;height:22px;overflow:hidden">
                  <div style="width:${pct}%;height:100%;background:${moodColors[mood]||'var(--accent)'};border-radius:4px;transition:width 0.8s ease"></div>
                </div>
                <div style="width:60px;text-align:right;font-size:0.82rem;color:var(--text3)">${count} (${pct}%)</div>
              </div>`;
          }).join('')}
        </div>
      </div>`;
  } catch(e) {
    document.getElementById('admin-stats').innerHTML = '<div style="color:var(--danger);font-size:0.9rem">Could not load admin data. Make sure you have admin access.</div>';
  }
}
