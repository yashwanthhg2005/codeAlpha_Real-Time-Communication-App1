# ConnectSphere — Real-Time Communication & Collaboration

ConnectSphere is a premium, responsive WebRTC-based Real-Time Communication & Collaboration Web App built with React and Vanilla CSS. It features professional video calling grid channels, instant chat feeds, drag-and-drop file locks, and an interactive collaborative drawing whiteboard canvas.

Built with a **dual architecture**, ConnectSphere works out of the box in **Demo Mode** (perfect for static hosting like GitHub Pages) and connects seamlessly to a Node.js/Socket.io signaling backend for multi-user peer sessions.

---

## 🌟 Key Features

* **HD Video & Audio Calling**: Direct peer connection utilizing browser WebRTC APIs, grid layout configurations, and microphone mute/video toggle indicators.
* **Seamless Screen Sharing**: Real-time browser capture display using `getDisplayMedia` to share entire screens, browser windows, or single tabs.
* **Collaborative Canvas Whiteboard**: Visual sketchbook workspace featuring standard pencil brushes, rectangles, lines, circles, custom color selectors, brush size parameters, full undo/redo stacks, and png image downloads.
* **Real-Time Text Chats**: Unified session messaging panel supporting text messages, timestamps, client indicators, and system logs (joins, leaves, screenshares).
* **Secure File Transfer**: Drag-and-drop file cabinet supporting PDF, DOCX, PPTX, JPG, PNG, TXT, and ZIP uploads with active upload loaders.
* **Host Control Suite**: Administrative permission panels allowing room hosts to mute participants, kick users, or transfer host duties.
* **Premium SaaS Design**: Stunning dark navy theme, fluid CSS micro-animations, glassmorphism panels, fully responsive sidebar menu drawers, and instant toast alerts.
* **Appearance Customizer**: Full light/dark mode styling sync with user `localStorage` persistence.

---

## 🛠️ Technology Stack

* **Frontend**: React.js (JavaScript, Hooks, Context API)
* **Styling**: Vanilla CSS (CSS Custom Variables, Flexbox, CSS Grid)
* **Real-time Signaling**: Socket.io (Client-side signaling bindings)
* **Real-time Media**: WebRTC (`RTCPeerConnection`, `getUserMedia`, `getDisplayMedia`, ICE)
* **Collaborative Whiteboard**: HTML5 Canvas 2D API
* **Icons**: Lucide React

---

## 📦 Installation & Setup

To get a local server running on your computer:

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/yourusername/connectsphere.git
   cd connectsphere
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run Dev Server**:
   ```bash
   npm run dev
   ```
   Open your browser to the local address displayed in your terminal (typically `http://localhost:5173`).

4. **Build Production Assets**:
   ```bash
   npm run build
   ```

---

## 🚀 GitHub Pages Deployment

ConnectSphere is configured for direct static hosting deployment using the `gh-pages` package:

1. **Update package.json (Optional)**:
   Add a `homepage` property mapping to your GitHub Pages address:
   ```json
   "homepage": "https://<your-username>.github.io/<your-repo-name>/"
   ```

2. **Deploy script**:
   Run the deployment command:
   ```bash
   npm run deploy
   ```
   *Note: If deploy script is not set in package.json, you can run:*
   ```bash
   npx gh-pages -d dist
   ```

Since GitHub Pages is a static hosting platform, the application automatically boots into **Demo Mode** upon deployment. In Demo Mode, remote participants are simulated to demonstrate video streams, chats, file trades, and whiteboard draws in-browser.

---

## 🔌 Backend signaling Setup (For Real Peer connections)

To establish real video calls between two actual users on separate computers, a WebSocket signaling server is required to perform the initial WebRTC handshakes:

1. **Build a Node.js Socket.io server** (e.g. running on Render, Heroku, or a local server) that listens for these core events:
   * `join-room` / `user-joined`
   * `offer` / `answer`
   * `ice-candidate`
   * `chat-message` / `file-shared` / `whiteboard-update`

2. **Connect the App**:
   Go to Sidebar -> **Settings** -> **Audio & Video Devices**, and update the Signaling server URL input. Once connected, ConnectSphere will automatically coordinate real peer connections instead of running in Demo Mode.

---

## 🔒 Security Architecture

ConnectSphere is designed around user privacy:
* **True Peer streams**: Video and audio media feeds are encrypted end-to-end by the browser and traded directly between users (`RTCPeerConnection`). The signaling server never receives or intercepts media.
* **In-Memory Data storage**: Shared files, text chats, and whiteboard shapes are stored temporarily in browser React state. No database is used, and all session data is permanently deleted the moment the room is closed.
* **Room Access Control**: Direct passcodes are required to join existing sessions, preventing unauthorized entries.
