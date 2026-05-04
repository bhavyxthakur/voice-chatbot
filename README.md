# Voice Chatbot

A real-time voice-enabled chatbot demo using:

- Web Speech API (`SpeechRecognition` + `SpeechSynthesis`)
- Node.js + Express
- Socket.IO for live messaging
- Google Dialogflow for chatbot intelligence

## Features
- Voice input from the browser microphone
- Text fallback input for manual messages
- Real-time conversation updates via Socket.IO
- Spoken responses using browser speech synthesis
- Lightweight static front end with a Node.js backend

## Requirements
- Node.js 18+ installed
- A Google Dialogflow agent configured
- Dialogflow service account key file or `GOOGLE_APPLICATION_CREDENTIALS`

## Setup
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Dialogflow credentials:
   - Set `GOOGLE_APPLICATION_CREDENTIALS` to the path of your Dialogflow JSON key file
   - Or place the key file in the project root and name it `dialogflow-key.json`
4. Optionally set `PROJECT_ID` in a `.env` file if you are not using the default project ID:
   ```env
   PROJECT_ID=your-dialogflow-project-id
   ```
5. Start the app:
   ```bash
   npm start
   ```
6. Open http://localhost:3000 in a compatible browser.

## Development
- Run with automatic restart:
  ```bash
  npm run dev
  ```

## Project Structure
- `index.html` — front-end UI
- `public/style.css` — app styling
- `public/script.js` — client voice/chat logic
- `server.js` — Express + Socket.IO backend
- `package.json` — dependencies and scripts

## Notes
- Requires browser support for the Web Speech API.
- Dialogflow responses are limited to the first 500 characters per request.
- If speech recognition is unavailable, text entry still works.

## License
ISC
