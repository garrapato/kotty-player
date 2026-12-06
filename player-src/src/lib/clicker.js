// The wheel "click": a very short filtered noise burst, synthesized with
// Web Audio so no audio file is needed. The context is created lazily on the
// first click because browsers only allow audio after a user gesture.

let context = null;

export function click() {
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume();
    const duration = 0.012;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 4;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    filter.type = 'highpass';
    filter.frequency.value = 2000;
    gain.gain.value = 0.35;
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
  } catch {
    // Audio is a nicety; never let it break navigation.
  }
}
