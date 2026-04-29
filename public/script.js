console.log('Voice Bot loaded');

(function() {
  'use strict';

  // DOM Elements
  const sendBtn = document.getElementById('sendBtn');
  const statusPara = document.getElementById('status');
  const chatMessages = document.getElementById('chatMessages');
  const textInput = document.getElementById('textInput');
  const sendTextBtn = document.getElementById('sendTextBtn');

  // Socket connection
  const socket = io();

  socket.on('connect', () => {
    console.log('Connected to server');
    updateStatus('Connected');
  });

  socket.on('disconnect', () => {
    console.log('Disconnected from server');
    updateStatus('Disconnected - reconnecting...');
  });

  socket.on('connect_error', (err) => {
    console.error('Connection error:', err.message);
    updateStatus('Connection error');
  });

  // Speech Recognition setup
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      sendBtn.classList.add('listening');
      updateStatus('Listening...');
    };

    recognition.onend = () => {
      isListening = false;
      sendBtn.classList.remove('listening');
    };

    recognition.onresult = event => {
      const text = event.results[0][0].transcript;
      console.log('You said:', text);
      sendMessage(text);
    };

    recognition.onerror = event => {
      console.error('Speech error:', event.error);
      if (event.error === 'no-speech') {
        updateStatus('No speech detected. Try again.');
      } else if (event.error === 'audio-capture') {
        updateStatus('No microphone found.');
      } else {
        updateStatus(`Speech error: ${event.error}`);
      }
    };
  } else {
    sendBtn.disabled = true;
    sendBtn.textContent = 'Not Supported';
    updateStatus('Speech recognition not supported in this browser.');
  }

  // Helper functions
  function updateStatus(message) {
    statusPara.textContent = message;
  }

  function addMessage(text, isUser) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;

    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = isUser ? 'You' : 'Bot';

    const paragraph = document.createElement('p');
    paragraph.textContent = text;

    messageDiv.appendChild(label);
    messageDiv.appendChild(paragraph);
    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot';
    typingDiv.id = 'typing-indicator';

    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = 'Bot';

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<span></span><span></span><span></span>';

    typingDiv.appendChild(label);
    typingDiv.appendChild(indicator);
    chatMessages.appendChild(typingDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  function sendMessage(text) {
    if (!text || !text.trim()) return;

    addMessage(text.trim(), true);
    updateStatus('Processing...');
    socket.emit('user-message', text.trim());
    showTypingIndicator();
  }

  function speak(text) {
    // Cancel any ongoing speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    // Try to get a natural English voice
    const voices = speechSynthesis.getVoices();
    const preferredVoice = voices.find(voice =>
      voice.lang.includes('en') && voice.name.includes('Natural')
    ) || voices.find(voice => voice.lang.includes('en')) || voices[0];

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    speechSynthesis.speak(utterance);
  }

  // Event Listeners
  sendBtn.addEventListener('click', () => {
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  });

  socket.on('server-reply', msg => {
    console.log('Bot:', msg);
    removeTypingIndicator();
    addMessage(msg, false);
    speak(msg);
    updateStatus('');
  });

  // Text input functionality
  sendTextBtn.addEventListener('click', () => {
    sendMessage(textInput.value);
    textInput.value = '';
  });

  textInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendMessage(textInput.value);
      textInput.value = '';
    }
  });

  // Load voices when available
  if (speechSynthesis) {
    speechSynthesis.onvoiceschanged = () => {
      speechSynthesis.getVoices();
    };
  }

})();
