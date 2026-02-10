const express = require('express');
const app = express();
const path = require('path');
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const dialogflow = require('@google-cloud/dialogflow');
const { v4: uuidv4 } = require('uuid');

const sessionClient = new dialogflow.SessionsClient({
  keyFilename: path.join(__dirname, 'dialogflow-key.json')
});

const sessionId = uuidv4();
const projectId = 'simple-chat-bot-nxlg'; 



app.use('/public', express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

async function getAIReply(text) {
  const sessionPath = sessionClient.projectAgentSessionPath(
    projectId,
    sessionId
  );

  const request = {
    session: sessionPath,
    queryInput: {
      text: {
        text,
        languageCode: 'en-US'
      }
    }
  };

  const responses = await sessionClient.detectIntent(request);
  return responses[0].queryResult.fulfillmentText;
}

io.on('connection', socket => {
  console.log('User connected');

  socket.on('user-message', async msg => {
  console.log('User said:', msg);

  try {
    const reply = await getAIReply(msg);
    socket.emit('server-reply', reply || "I didn't understand that.");
  } catch (err) {
    console.error(err);
    socket.emit('server-reply', 'AI error occurred.');
  }
  });
});

http.listen(3000, () => {
  console.log('server started...');
});
