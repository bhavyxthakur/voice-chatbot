const express = require('express');
const app = express();
const path = require('path');
const http = require('http').createServer(app);
const io = require('socket.io')(http, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST']
  }
});
const dialogflow = require('@google-cloud/dialogflow');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const sessionClient = new dialogflow.SessionsClient({
  keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS || path.join(__dirname, 'dialogflow-key.json')
});

const defaultProjectId = process.env.PROJECT_ID || 'simple-chat-bot-nxlg'; 



app.use('/public', express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

async function getAIReply(text, projectId, sessionId) {
  const sessionPath = sessionClient.projectAgentSessionPath(
    projectId,
    sessionId
  );

  const request = {
    session: sessionPath,
    queryInput: {
      text: {
        text: text.substring(0, 500),
        languageCode: 'en-US'
      }
    }
  };

  const responses = await sessionClient.detectIntent(request);
  return responses[0].queryResult.fulfillmentText;
}

io.on('connection', socket => {
  const sessionId = uuidv4();
  console.log('User connected:', socket.id);

  socket.on('user-message', async msg => {
    if (!msg || typeof msg !== 'string' || !msg.trim()) {
      socket.emit('server-reply', 'Please say something.');
      return;
    }

    console.log(`User ${socket.id} said:`, msg);

    try {
      const reply = await getAIReply(msg.trim(), defaultProjectId, sessionId);
      socket.emit('server-reply', reply || "I didn't understand that.");
    } catch (err) {
      console.error(`Dialogflow error for user ${socket.id}:`, err.message);
      socket.emit('server-reply', 'Sorry, I encountered an error processing your request.');
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;

http.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on('SIGTERM', () => {
  io.close();
  http.close(() => {
    console.log('Server shut down gracefully');
    process.exit(0);
  });
});
