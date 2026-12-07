// Short synthesized sound effects: [start Hz, end Hz, seconds, peak gain, waveform].
const SOUNDS = {
  jump: [360, 610, .115, .105, 'triangle'],
  land: [110, 56, .064, .105, 'sine'],
  coin: [650, 1046, .21, .14, 'sine'],
  death: [173, 53, .19, .19, 'triangle'],
  finish: [390, 785, .35, .19, 'triangle'],
  pad: [174, 594, .19, .12, 'triangle'],
  orb: [515, 1205, .19, .13, 'sine'],
  checkpoint: [420, 682, .16, .11, 'sine'],
  portal: [236, 889, .24, .12, 'triangle'],
  crumble: [94, 52, .12, .09, 'triangle'],
  flip: [560, 258, .18, .11, 'sine'],
};

/** Play a named effect through `bus`. Unknown names (for example gameplay events without a sound) are ignored. */
export function playEffect(context, bus, name) {
  const sound = SOUNDS[name];
  if (!sound) return;
  const [first, last, length, volume, wave] = sound;
  const start = context.currentTime;
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(first, start);
  osc.frequency.exponentialRampToValueAtTime(last, start + length * .82);
  amp.gain.setValueAtTime(.0001, start);
  amp.gain.exponentialRampToValueAtTime(volume, start + .013);
  amp.gain.exponentialRampToValueAtTime(.0001, start + length);
  osc.connect(amp).connect(bus);
  osc.onended = () => amp.disconnect();
  osc.start(start);
  osc.stop(start + length);
}
