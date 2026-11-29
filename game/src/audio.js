// The sound of Lullock: everything is synthesized live with the Web Audio
// API, no audio files. A low warm pad hums underneath, a soft chime sounds
// when a ring settles, and a slow tone swells with each breath at the close.
// The master volume follows the dimming, so the sound quiets as the scene
// darkens, smoothly and together.
export function createLullabyAudio() {
  let context = null;
  let master = null;
  let padGain = null;
  let breathGain = null;
  let started = false;
  let dim = 0;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);

      // The pad: two low sines a fifth apart, breathing slowly on a low
      // frequency oscillator, so the hum itself feels like slow breathing.
      padGain = context.createGain();
      padGain.gain.value = 0.16;
      const lfo = context.createOscillator();
      lfo.frequency.value = 0.07;
      const lfoGain = context.createGain();
      lfoGain.gain.value = 0.05;
      lfo.connect(lfoGain);
      lfoGain.connect(padGain.gain);
      lfo.start();
      for (const frequency of [110, 164.81, 220]) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        voice.connect(padGain);
        voice.start();
      }
      padGain.connect(master);

      // The breathing tone: one very soft low sine whose gain the session
      // raises and lowers with each breath.
      breathGain = context.createGain();
      breathGain.gain.value = 0;
      const breathVoice = context.createOscillator();
      breathVoice.type = 'sine';
      breathVoice.frequency.value = 87.31;
      breathVoice.connect(breathGain);
      breathVoice.start();
      breathGain.connect(master);

      applyVolume();
      started = true;
      return true;
    } catch {
      return false;
    }
  }

  function applyVolume() {
    if (!context || !master) return;
    // Quiet from the start, and quieter still as the night deepens.
    const target = started ? 0.55 * (1 - dim * 0.8) : 0;
    master.gain.setTargetAtTime(target, context.currentTime, 1.2);
  }

  return {
    /** Start the sound. Browsers only allow audio after a gesture, so the
     * session calls this on the first click or key press. */
    ensure,
    get started() {
      return started;
    },
    /** Follow the scene's dimming: 0 is the bright opening, 1 is fully dim. */
    setDim(value) {
      dim = Math.max(0, Math.min(1, value));
      applyVolume();
    },
    /** A soft two-note chime when a ring settles: high, quiet, unhurried. */
    chime(step) {
      if (!context || !master) return;
      const now = context.currentTime;
      const notes = [523.25, 659.25, 783.99];
      const frequency = notes[Math.min(step, notes.length - 1)];
      for (const [offset, gain] of [[0, 0.12], [0.35, 0.08]]) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = offset === 0 ? frequency : frequency * 1.5;
        const envelope = context.createGain();
        envelope.gain.setValueAtTime(0, now + offset);
        envelope.gain.linearRampToValueAtTime(gain, now + offset + 0.05);
        envelope.gain.exponentialRampToValueAtTime(0.0001, now + offset + 2.4);
        voice.connect(envelope);
        envelope.connect(master);
        voice.start(now + offset);
        voice.stop(now + offset + 2.6);
      }
    },
    /** Swell the breathing tone with a breath: `amount` 0 is out, 1 is in. */
    breathe(amount) {
      if (!context || !breathGain) return;
      breathGain.gain.setTargetAtTime(amount * 0.22, context.currentTime, 0.9);
    },
  };
}
