// Vowel Thief — sound: WebAudio beeps, no files. The game stays silent when
// audio is unavailable, and the player can mute it from the start screen.

var audioCtx = null;
function sfx(kind) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    var notes = { correct: [660, 880], wrong: [160], hint: [520], click: [440] };
    var seq = notes[kind] || [440];
    seq.forEach(function (freq, i) {
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.09 + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + i * 0.09);
      osc.stop(audioCtx.currentTime + i * 0.09 + 0.14);
    });
  } catch (e) { /* silent game when audio is unavailable */ }
}
