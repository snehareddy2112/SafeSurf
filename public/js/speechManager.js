/**
 * Safe Surfing for Kids - Voice Search & Text-to-Speech Manager
 * Uses browser native Web Speech API (zero external AI API required)
 */

class SpeechManager {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.synth = window.speechSynthesis || null;
    this.initRecognition();
  }

  initRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';
    }
  }

  isVoiceSupported() {
    return !!this.recognition;
  }

  /**
   * Start listening for kid voice search
   */
  startListening(onResult, onError, onEnd) {
    if (!this.recognition) {
      if (onError) onError('Voice search is not supported in this browser.');
      return;
    }

    if (this.isListening) {
      this.stopListening();
      return;
    }

    this.isListening = true;

    this.recognition.onstart = () => {
      this.isListening = true;
      if (window.soundManager) window.soundManager.playPop();
    };

    this.recognition.onresult = (event) => {
      this.isListening = false;
      const transcript = event.results[0][0].transcript;
      if (onResult) onResult(transcript);
    };

    this.recognition.onerror = (event) => {
      this.isListening = false;
      console.warn('Speech recognition error:', event.error);
      if (onError) onError(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      if (onEnd) onEnd();
    };

    try {
      this.recognition.start();
    } catch (e) {
      this.isListening = false;
      if (onError) onError(e.message);
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  /**
   * Read text aloud for younger/preschool kids
   */
  speakText(text) {
    if (!this.synth) return;
    this.synth.cancel(); // Stop any active speech

    if (!text || typeof text !== 'string') return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // Slightly slower for clarity
    utterance.pitch = 1.15; // Cheerful, kid-friendly pitch

    // Try to select an English female/clear voice if available
    const voices = this.synth.getVoices();
    const kidFriendlyVoice = voices.find(v => 
      (v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Natural') || v.name.includes('Zira')))
    );

    if (kidFriendlyVoice) {
      utterance.voice = kidFriendlyVoice;
    }

    this.synth.speak(utterance);
  }

  stopSpeaking() {
    if (this.synth) {
      this.synth.cancel();
    }
  }
}

window.speechManager = new SpeechManager();
