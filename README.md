# MindMate - Student Mental Health Platform
## Project Architecture & Structure Documentation

---

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Architecture Diagram](#architecture-diagram)
5. [Core Features](#core-features)
6. [File Breakdown](#file-breakdown)
7. [Data Flow](#data-flow)
8. [How It Works](#how-it-works)

---

## 🎯 Project Overview

**MindMate** is a comprehensive digital mental health support platform designed specifically for college students in India. It provides multiple channels of support including AI-powered chat therapy, mood tracking with facial emotion detection, professional counselling booking, peer support forums, and crisis resources.

### Key Value Proposition
- **24/7 AI Support**: Maya, an empathetic AI companion powered by Hume EVI (voice) and Claude (text)
- **Privacy-First**: Anonymous help options, secure data storage
- **Multi-Modal Support**: Voice, text, peer community, professional counselling
- **Culturally Relevant**: Designed for Indian students with local crisis helplines

---

## 🛠️ Tech Stack

### Frontend
- **HTML5**: Single-page structure
- **CSS3**: Custom styling with CSS variables for theming
- **Vanilla JavaScript**: No frameworks - pure ES6+ JavaScript
- **Face-API.js**: Facial emotion detection for mood tracking

### Backend & Services
- **Firebase (Backend-as-a-Service)**
  - Firebase Authentication: User login/registration
  - Firebase Realtime Database: Store mood entries, appointments, forum posts
  
- **AI Services**
  - **Hume EVI API**: Voice-based emotional AI therapy (real-time voice conversation)
  - **OpenRouter API**: Text-based AI fallback (uses Claude Haiku for chat)
  - **Face-API.js**: Client-side facial emotion recognition

### APIs & Libraries
- **WebSocket**: Real-time communication with Hume EVI
- **MediaRecorder API**: Audio capture from microphone
- **Web Audio API**: Audio playback
- **getUserMedia API**: Camera/microphone access
- **FileReader API**: Image upload handling

---

## 📁 Project Structure

```
mindmate/
│
├── index.html                  # Main entry point (SPA structure)
│
├── css/
│   └── styles.css             # All styling (variables, layouts, components)
│
├── js/
│   ├── firebase-config.js     # Firebase initialization & auth
│   ├── app.js                 # Main controller (routing, navigation, auth flow)
│   ├── pages-dashboard.js     # Dashboard & mood check-in pages
│   ├── pages-maya.js          # Maya AI therapist page (Hume EVI integration)
│   └── pages-rest.js          # Other pages (booking, forum, resources, anon)
│
└── .firebaserc                # Firebase project configuration
```

---

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                        │
│                       (Single Page App)                      │
└────────────────┬────────────────────────────────────────────┘
                 │
    ┌────────────┴────────────┐
    │                         │
    ▼                         ▼
┌─────────────┐         ┌──────────────┐
│   app.js    │◄────────┤  index.html  │
│ (Controller)│         │   (Shell)    │
└──────┬──────┘         └──────────────┘
       │
       │ Routes to different pages
       │
       ├──────────────────┬──────────────────┬────────────────┐
       ▼                  ▼                  ▼                ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐  ┌─────────────┐
│  Dashboard  │   │    Maya     │   │   Booking   │  │    Forum    │
│  & Mood     │   │  (AI Chat)  │   │ Counselling │  │   & Other   │
│  Check-in   │   │             │   │             │  │    Pages    │
└──────┬──────┘   └──────┬──────┘   └──────┬──────┘  └──────┬──────┘
       │                 │                  │                │
       │                 │                  │                │
       ▼                 ▼                  ▼                ▼
┌─────────────────────────────────────────────────────────────┐
│                    FIREBASE SERVICES                         │
│  ┌──────────┐    ┌──────────────────┐   ┌───────────────┐  │
│  │   Auth   │    │ Realtime Database│   │    Storage    │  │
│  └──────────┘    └──────────────────┘   └───────────────┘  │
└─────────────────────────────────────────────────────────────┘
       │                 │
       │                 │
       ▼                 ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│   Hume EVI   │   │  OpenRouter  │   │  Face-API.js │
│  (Voice AI)  │   │  (Text AI)   │   │  (Emotion)   │
└──────────────┘   └──────────────┘   └──────────────┘
```

---

## ✨ Core Features

### 1. **Authentication System**
- Email/password registration with institutional email validation
- Student profile creation (name, roll number, department)
- Secure Firebase Authentication

### 2. **Dashboard**
- Personalized greeting with student name
- Quick access cards to all features
- Recent mood history visualization (last 7 days)
- Crisis helpline contacts (iCall, Vandrevala, NIMHANS)

### 3. **Mood Check-In with AI Detection** ⭐ NEW
**How it works:**
- **Manual Selection**: Students select from 5 mood levels (Terrible → Great)
- **Photo Upload**: Upload a selfie → AI detects facial expression → Auto-suggests mood
- **Live Camera**: Use webcam → Real-time emotion detection → Auto-selects mood
- **Context Tags**: Select contributing factors (academic stress, relationships, etc.)
- **Notes**: Private journaling space

**Tech Implementation:**
```javascript
Photo/Camera → Face-API.js Detection → Emotion Scores
  → Map to Mood Categories → Auto-select Mood Button
  → Save to Firebase with timestamp
```

### 4. **Maya - AI Therapist**
**Dual Mode Operation:**

**Voice Mode (Hume EVI):**
- Real-time voice conversation using WebSocket
- Emotional intelligence in responses
- Voice activity detection
- Audio streaming (16kHz sample rate)

**Text Mode (Claude Haiku via OpenRouter):**
- Works when voice is unavailable
- Fallback for text-only conversations
- Maintains conversation history (last 10 messages)

**Optional Camera:**
- Real-time facial emotion detection
- Displays detected emotions while talking
- Helps Maya understand user's emotional state

### 5. **Counselling Booking**
- View available time slots (Mon-Fri)
- Book appointments with campus counsellors
- Track appointment status (pending/confirmed/completed)
- Confidential session notes

### 6. **Peer Support Forum**
- Post anonymously or with name
- Category-based filtering (Academic, Anxiety, Relationships, etc.)
- Real-time updates
- Moderated safe space

### 7. **Self-Help Resources**
- Curated mental health resources
- Guided meditations, breathing exercises
- PHQ-9 (depression) and GAD-7 (anxiety) screening tools
- Sleep hygiene guides

### 8. **Anonymous Help**
- Send support requests without login
- Complete anonymity guaranteed
- Crisis contact directory
- Direct links to helplines

---

## 📂 File Breakdown

### **index.html**
```html
<!-- Single Page Application Shell -->
- Loads all scripts in order
- Contains empty <div id="app-root"> 
- All UI is dynamically rendered by JavaScript
- Includes Firebase SDK and Face-API.js from CDN
```

### **js/app.js** (Main Controller)
**Responsibilities:**
- Initialize app on page load
- Handle authentication state changes
- Render login/register forms
- Create navigation shell after login
- Route between pages
- Toast notifications
- Logout functionality

**Key Functions:**
```javascript
showAuthPage()      // Render login/register UI
showApp(user)       // Render navigation + page container
navigate(page)      // Switch between pages
handleLogin()       // Process login
handleRegister()    // Process registration
```

### **js/firebase-config.js**
**Responsibilities:**
- Initialize Firebase app
- Configure authentication
- Setup Realtime Database
- Provide helper functions for database operations

**Key Functions:**
```javascript
// Authentication
loginUser(email, password)
registerStudent(email, password, name, roll, dept)
onAuthChange(callback)

// Database Operations
saveMoodEntry(userId, mood, score, tags, note)
getMoodHistory(userId, days)
bookAppointment(userId, name, dept, slot, reason)
postForumMessage(userId, displayName, content, tag)
sendAnonMessage(message, category)
getAdminStats()
```

### **js/pages-dashboard.js**
**Contains:**

**Dashboard Page:**
- Greeting with user's name
- 6 feature cards (clickable navigation)
- Recent mood history strip
- Crisis contacts

**Mood Check-In Page:**
- 📸 Face Detection Section
  - Upload photo button
  - Use camera button
  - Loading states
  - Detection result display
- 😊 Mood Selection (5 emoji buttons)
- 🏷️ Contributing Factors (tag selection)
- 📝 Private Notes (textarea)
- 💾 Save functionality

**Facial Emotion Detection:**
```javascript
// Workflow
1. User uploads photo or enables camera
2. Load Face-API.js models (if not loaded)
3. Detect face in image/video frame
4. Extract facial expressions (happy, sad, angry, etc.)
5. Map to mood categories (terrible, sad, okay, good, great)
6. Display result with confidence percentage
7. Auto-select mood button
8. User can adjust or confirm
9. Save to Firebase
```

**Emotion to Mood Mapping:**
```javascript
{
  happy: 'great',
  surprised: 'good',
  neutral: 'okay',
  sad: 'sad',
  angry: 'terrible',
  fearful: 'terrible',
  disgusted: 'sad'
}
```

### **js/pages-maya.js**
**Maya AI Integration - Two Systems:**

**1. Hume EVI (Voice AI):**
```javascript
// Connection Flow
1. Get OAuth token from Hume API
2. Open WebSocket connection
3. Start microphone capture (MediaRecorder)
4. Stream audio chunks to Hume (base64)
5. Receive responses:
   - user_message: transcription + emotion scores
   - assistant_message: Maya's text response
   - audio_output: Maya's voice (base64)
6. Play audio responses
7. Display emotion bars (top emotions detected)
```

**2. OpenRouter (Text Fallback):**
```javascript
// When voice is disconnected
1. User types message
2. Send to OpenRouter API (Claude Haiku)
3. System prompt: "You are Maya, empathetic counselor"
4. Receive text response
5. Display in chat
6. Keep last 10 messages as context
```

**Optional Camera:**
- Face-API.js detects emotions from webcam
- Updates emotion display every 800ms
- Visual feedback with face landmarks

### **js/pages-rest.js**
**Contains All Other Pages:**

**Counselling Booking:**
- Available slots grid (hardcoded for demo)
- Booking form (name, dept, reason)
- Appointments list (from Firebase)
- Appointment status tracking

**Peer Support Forum:**
- Post creation (anonymous option)
- Category filtering
- Real-time post loading
- Time-ago formatting

**Resources Page:**
- Static resource cards
- External links to:
  - Meditation guides
  - PHQ-9/GAD-7 assessments
  - Sleep hygiene
  - Crisis helplines

**Anonymous Help:**
- Message submission form
- Category selection
- Crisis contacts display
- No authentication required

**Admin Dashboard:**
- Total stats (moods, appointments, posts)
- Mood distribution visualization
- Pending appointments count

---

## 🔄 Data Flow

### **Authentication Flow**
```
1. User enters email/password
2. app.js calls firebase-config.loginUser()
3. Firebase Auth validates credentials
4. onAuthChange() callback triggered
5. app.js calls showApp(user)
6. Navigation shell rendered
7. Dashboard page loaded
```

### **Mood Check-In Flow**
```
USER ACTION                    SYSTEM RESPONSE
───────────                    ───────────────
Upload photo                → Show loading indicator
                            → Load Face-API models (first time)
                            → Detect face in image
                            → Extract expression scores
                            → Find dominant emotion
                            → Map to mood category
                            → Display result with confidence
                            → Auto-select mood button
Click mood button           → Expand tags and notes sections
Select tags (optional)      → Track selections
Write note (optional)       → Store in variable
Click "Save"                → firebase-config.saveMoodEntry()
                            → Save to Firebase: /moods/{userId}/{timestamp}
                            → Show success message
                            → Offer next actions (Talk to Maya / Home)
```

### **Maya Voice Chat Flow**
```
USER ACTION                    SYSTEM RESPONSE
───────────                    ───────────────
Click "Connect Voice"       → Get Hume OAuth token
                            → Open WebSocket to Hume EVI
                            → Request microphone access
                            → Start MediaRecorder
User speaks                 → Capture audio chunks
                            → Convert to base64
                            → Send via WebSocket
Hume processes              → Receive transcription
                            → Receive emotion scores
                            → Display in sidebar
                            → Receive AI response (text + audio)
Play response               → Decode base64 audio
                            → Create AudioBuffer
                            → Play through speakers
User speaks again           → Continue conversation loop
Click "Disconnect"          → Close WebSocket
                            → Stop microphone
                            → Clear audio queue
```

### **Firebase Data Structure**
```
mindmate-db/
├── users/
│   └── {userId}/
│       ├── name: "Student Name"
│       ├── rollNumber: "2024CS001"
│       ├── department: "Computer Science"
│       └── email: "student@college.edu"
│
├── moods/
│   └── {userId}/
│       └── {timestamp}/
│           ├── mood: "sad"
│           ├── score: 2
│           ├── tags: ["Academic Stress", "Exams"]
│           ├── note: "Feeling overwhelmed..."
│           └── date: "2025-04-07"
│
├── appointments/
│   └── {appointmentId}/
│       ├── userId: "abc123"
│       ├── name: "John Doe"
│       ├── department: "CS"
│       ├── slot: "Mon 10:00 AM"
│       ├── reason: "Anxiety"
│       ├── status: "pending"
│       └── timestamp: {Firebase timestamp}
│
├── forum/
│   └── {postId}/
│       ├── userId: "abc123"
│       ├── displayName: "Anonymous Student"
│       ├── content: "Feeling stressed about exams..."
│       ├── tag: "Academic Stress"
│       └── timestamp: {Firebase timestamp}
│
└── anonymous/
    └── {messageId}/
        ├── message: "Need help..."
        ├── category: "crisis"
        └── timestamp: {Firebase timestamp}
```

---

## 💡 How It Works - Step by Step

### **First Time User Journey**

1. **Landing Page**
   - User sees auth page with features listed
   - Tabs: "Log In" / "Register"

2. **Registration**
   - Enter: Name, Roll Number, Department, Email, Password
   - Firebase creates auth account
   - User profile saved to database
   - Auto-login after registration

3. **Dashboard**
   - Personalized greeting: "Hello, John 👋"
   - See 6 feature cards
   - Empty mood history (new user)
   - Crisis contacts visible

4. **First Mood Check-In**
   - Click "Daily Mood Check-In" card
   - Option 1: Select mood manually (click emoji)
   - Option 2: Upload selfie → AI detects mood
   - Option 3: Use camera → Real-time detection
   - Add tags (optional)
   - Write note (optional)
   - Save → Shows success screen

5. **Talk to Maya**
   - Click "Talk to Maya" card
   - See Maya sidebar with avatar
   - Option 1: Type message (works immediately)
   - Option 2: Click "Connect Voice" → Speak to Maya
   - Optional: Enable camera for emotion detection
   - Conversation saved in session (not persisted)

6. **Book Counselling**
   - Click "Book Counselling" card
   - See available time slots
   - Select a slot
   - Fill form (name, dept, reason)
   - Submit → Appointment saved
   - View in "Upcoming Appointments" section

7. **Peer Support**
   - Click "Peer Support Circles" card
   - Read existing posts
   - Filter by category
   - Post anonymously or with name
   - Select category tag
   - Submit → Post appears in feed

---

## 🔐 Security & Privacy

### **Authentication**
- Firebase Authentication handles password hashing
- Institutional email validation
- Session management via Firebase

### **Data Privacy**
- Mood entries: User-specific, private
- Maya conversations: Not stored (session only)
- Forum posts: Can be anonymous
- Anonymous help: No user association

### **API Keys** (Note: Should be moved to backend in production)
- Hume API keys in client code (demo only)
- Firebase config exposed (normal for Firebase)
- Production: Use Firebase Cloud Functions for API calls

---

## 🚀 Future Enhancements

1. **Mood Analytics Dashboard**
   - Weekly/monthly mood trends
   - Correlation analysis (tags vs mood)
   - Personalized insights

2. **Counsellor Portal**
   - View appointments
   - Manage schedule
   - Session notes

3. **Notifications**
   - Appointment reminders
   - Daily check-in prompts
   - Crisis alerts

4. **Group Therapy Sessions**
   - Scheduled video calls
   - Topic-based groups
   - Moderated discussions

5. **Mobile App**
   - React Native or Flutter
   - Push notifications
   - Offline mood tracking

---

## 📊 Technology Choices - Why?

### **Why Firebase?**
- ✅ Quick setup (no backend code needed)
- ✅ Real-time updates (mood, forum, appointments)
- ✅ Built-in authentication
- ✅ Free tier sufficient for student project
- ❌ Con: Vendor lock-in

### **Why Vanilla JavaScript (No React/Vue)?**
- ✅ Lightweight (faster load)
- ✅ No build process needed
- ✅ Easier to understand for beginners
- ✅ Direct DOM manipulation (learning)
- ❌ Con: More boilerplate code

### **Why Hume EVI?**
- ✅ Emotional intelligence in voice
- ✅ Real-time conversation (WebSocket)
- ✅ Designed for therapy/wellness
- ✅ Voice + emotion detection combined
- ❌ Con: Paid API (limited free tier)

### **Why Face-API.js?**
- ✅ Client-side processing (privacy)
- ✅ No image data sent to servers
- ✅ Works offline after model download
- ✅ Multiple emotion detection
- ❌ Con: Not as accurate as cloud APIs

---

## 🎓 Presentation Points

### **Problem Statement**
"1 in 4 college students experience mental health issues, but only 20% seek help due to stigma, lack of awareness, and limited access to counselling."

### **Solution**
"MindMate provides a safe, accessible, and comprehensive digital platform offering:
- AI-powered support (voice + text)
- Mood tracking with facial emotion AI
- Professional counselling booking
- Anonymous peer support
- Crisis resources"

### **Innovation**
- **First** student wellness platform with facial emotion-based mood tracking
- **Hybrid AI approach** (voice + text) for 24/7 support
- **Privacy-first design** with anonymous options
- **Culturally relevant** for Indian students

### **Impact**
- Reduces barriers to seeking help
- Early detection through mood tracking
- 24/7 availability (no waiting)
- Scalable to thousands of students

### **Technical Highlights**
- Real-time voice AI with emotion detection
- Client-side facial recognition (privacy)
- Single-page application (smooth UX)
- Firebase backend (no server management)

---

## 📞 Support & Resources

**Crisis Helplines (India):**
- iCall: 9152987821 (Mon-Sat, 8am-10pm)
- Vandrevala Foundation: 1860-2662-345 (24/7)
- NIMHANS: 080-46110007
- AASRA: 9820466627 (24/7)

---

