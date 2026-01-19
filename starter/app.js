// Text to Speech - Starter JavaScript

// Get DOM elements
const textInput = document.getElementById('text-input');
const voiceSelect = document.getElementById('voice-select');
const rateInput = document.getElementById('rate');
const pitchInput = document.getElementById('pitch');
const rateValue = document.getElementById('rate-value');
const pitchValue = document.getElementById('pitch-value');
const speakBtn = document.getElementById('speak-btn');
const stopBtn = document.getElementById('stop-btn');

// Initialize speech synthesis
let synth = window.speechSynthesis;
let voices = [];

// Populate voices dropdown
function populateVoices() {
    voices = synth.getVoices();
    voiceSelect.innerHTML = '';

    if (voices.length === 0) {
        voiceSelect.innerHTML = '<option value="">No voices available</option>';
        return;
    }

    voices.forEach((voice, index) => {
        const option = document.createElement('option');
        option.textContent = `${voice.name} (${voice.lang})`;
        option.setAttribute('data-lang', voice.lang);
        option.setAttribute('data-name', voice.name);
        voiceSelect.appendChild(option);
    });
}

// Load voices (handle browser differences)
if (synth) {
    // Some browsers load voices immediately
    if (synth.getVoices().length > 0) {
        populateVoices();
    }

    // Others need the voiceschanged event
    synth.onvoiceschanged = populateVoices;
}

// Update rate display value
rateInput.addEventListener('input', () => {
    rateValue.textContent = `${rateInput.value}x`;
});

// Update pitch display value
pitchInput.addEventListener('input', () => {
    pitchValue.textContent = pitchInput.value;
});

// Speak function
function speak() {
    if (synth.speaking) {
        synth.cancel();
    }

    const text = textInput.value.trim();
    
    if (text === '') {
        alert('Please enter some text to convert to speech.');
        return;
    }

    // Create utterance
    const utterance = new SpeechSynthesisUtterance(text);

    // Set voice
    const selectedOption = voiceSelect.selectedOptions[0];
    if (selectedOption && selectedOption.value !== '') {
        const selectedVoiceName = selectedOption.getAttribute('data-name');
        const selectedVoice = voices.find(voice => voice.name === selectedVoiceName);
        if (selectedVoice) {
            utterance.voice = selectedVoice;
        }
    }

    // Set rate and pitch
    utterance.rate = parseFloat(rateInput.value);
    utterance.pitch = parseFloat(pitchInput.value);

    // Event listeners for utterance
    utterance.onstart = () => {
        speakBtn.disabled = true;
        speakBtn.textContent = 'Speaking...';
    };

    utterance.onend = () => {
        speakBtn.disabled = false;
        speakBtn.textContent = 'Speak';
    };

    utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event.error);
        speakBtn.disabled = false;
        speakBtn.textContent = 'Speak';
    };

    // Start speaking
    synth.speak(utterance);
}

// Stop function
function stop() {
    if (synth.speaking) {
        synth.cancel();
        speakBtn.disabled = false;
        speakBtn.textContent = 'Speak';
    }
}

// Event listeners for buttons
speakBtn.addEventListener('click', speak);
stopBtn.addEventListener('click', stop);

// Allow pressing Enter with Ctrl/Cmd to speak
textInput.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        speak();
    }
});

// Handle page visibility change (pause speech when tab is hidden)
document.addEventListener('visibilitychange', () => {
    if (document.hidden && synth.speaking) {
        synth.pause();
    } else if (!document.hidden && synth.paused) {
        synth.resume();
    }
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    synth.cancel();
});

