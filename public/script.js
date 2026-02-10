console.log('script.js loaded');

  window.addEventListener('DOMContentLoaded', () => {
  document.body.style.backgroundColor = '#111';
  document.body.style.color = 'rgb(255, 25, 0)';

  function speak(text) {
  const utterance = new SpeechSynthesisUtterance(text);
  speechSynthesis.speak(utterance);
  }


  const socket = io();

  socket.on('connect', () => {
    console.log('Socket connected to server');
  });

  const button = document.getElementById('sendBtn');
  const replyPara = document.getElementById('reply');
  const statusPara = document.getElementById('status');

  // Speech Recognition setup
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    statusPara.textContent = 'Speech recognition not supported in this browser.';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;

  button.addEventListener('click', () => {
  statusPara.textContent = 'Listening...';
  button.style.boxShadow = '0 0 60px rgba(99,102,241,1)';
  recognition.start();
  });


  recognition.onresult = event => {
    const text = event.results[0][0].transcript;
    console.log('You said:', text);
    statusPara.textContent = `You said: "${text}"`;

    socket.emit('user-message', text);
  };

  recognition.onerror = event => {
    console.error('Speech error:', event.error);
    statusPara.textContent = `Speech error: ${event.error}`;
  };

  socket.on('server-reply', msg => {
  console.log('Received from server:', msg);
  replyPara.textContent = msg;
  speak(msg);
  });

});
