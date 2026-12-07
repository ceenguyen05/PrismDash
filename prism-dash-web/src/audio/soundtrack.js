
const THEMES={
  plains:{root:50,bpm:116,scale:[0,2,4,5,7,9,11],bass:'triangle',arp:'sine',lead:'triangle'},
  blossom:{root:55,bpm:116,scale:[0,2,4,5,7,9,11],bass:'triangle',arp:'sine',lead:'sine'},
  garden:{root:53,bpm:118,scale:[0,2,3,5,7,9,10],bass:'sine',arp:'triangle',lead:'sine'},
  crest:{root:48,bpm:124,scale:[0,2,3,5,7,8,10],bass:'triangle',arp:'sine',lead:'triangle'},
  molten:{root:52,bpm:140,scale:[0,2,3,5,7,8,10],bass:'sawtooth',arp:'triangle',lead:'triangle'},
  skyward:{root:57,bpm:124,scale:[0,2,4,5,7,9,10],bass:'sine',arp:'sine',lead:'triangle'},
  glacier:{root:54,bpm:100,scale:[0,2,3,5,7,9,10],bass:'sine',arp:'sine',lead:'sine'},
  nebula:{root:48,bpm:128,scale:[0,2,3,5,7,8,10],bass:'sawtooth',arp:'triangle',lead:'sine'},
};
const HARMONY=[0,4,5,3];
const TONES=[0,2,4,7,4,2,6,2];

function note(theme,degree,octaves=0) {
  const octave=Math.floor(degree/7);
  const midi=theme.root+theme.scale[(degree%7+7)%7]+12*(octave+octaves);
  return 440*2**((midi-69)/12);
}

export function createSoundtrack(context) {
  const bus=context.createGain();
  bus.gain.value=.22;
  const limiter=context.createDynamicsCompressor();
  limiter.threshold.value=-12;
  limiter.ratio.value=4;
  bus.connect(limiter).connect(context.destination);
  let seed=0x43d9ab;
  const noise=context.createBuffer(1,Math.round(context.sampleRate*.16),context.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i+=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/4294967296*2-1;}
  const playing=new Set();
  let interval, level, beat=0, next=0, progress=0, volume=.48;

  function envelope(source,t,duration,amplitude,attack,filter) {
    const gain=context.createGain();
    if(filter)source.connect(filter).connect(gain);
    else source.connect(gain);
    gain.connect(bus);
    gain.gain.setValueAtTime(.00001,t);
    gain.gain.exponentialRampToValueAtTime(amplitude,t+attack);
    gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
    source.onended=()=>{playing.delete(source);source.disconnect();filter?.disconnect();gain.disconnect();};
    playing.add(source);
    source.start(t);
    source.stop(t+duration+.005);
  }
  function tone(hz,wave,t,duration,amplitude,attack=.013,cutoff=0) {
    const voice=context.createOscillator();
    voice.type=wave;voice.frequency.value=hz;
    let filter;
    if(cutoff){filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=cutoff;}
    envelope(voice,t,duration,amplitude,attack,filter);
  }
  function kick(t) {
    const voice=context.createOscillator();
    voice.type='sine';
    voice.frequency.setValueAtTime(116,t);
    voice.frequency.exponentialRampToValueAtTime(51,t+.086);
    envelope(voice,t,.13,.32,.004);
  }
  function percussion(t,duration,frequency,amplitude) {
    const voice=context.createBufferSource();
    voice.buffer=noise;
    const filter=context.createBiquadFilter();
    filter.type='highpass';filter.frequency.value=frequency;
    envelope(voice,t,duration,amplitude,.003,filter);
  }
  function queue(t,step) {
    const theme=THEMES[level.theme]??THEMES[level.world?.toLowerCase()]??THEMES.plains;
    const seconds=60/(level.bpm||theme.bpm)/4;
    const phrase=Math.floor(step/16);
    const index=step%16;
    const variation=(level.musicSeed>>>3)%4;
    const degree=HARMONY[(phrase+variation)%HARMONY.length];
    if(index===0||index===8||(index===14&&progress>36))kick(t);
    if(index===4||index===12)percussion(t,.093,1220,.15);
    else if(index%2===0)percussion(t,.037,6800,progress>22?.07:.047);
    if(index%4===0)tone(note(theme,degree+(index===12?4:0),-1),theme.bass,t,seconds*2.95,.19,.018,740);
    if(index===0)for(const offset of [0,2,4])tone(note(theme,degree+offset,1),'sine',t,seconds*15,.042,.18);
    if(progress>=16&&index%2===0){
      const offset=TONES[(step/2+variation)%TONES.length];
      tone(note(theme,degree+offset,2),theme.arp,t,seconds*1.54,.07);
    }
    if(progress>=42&&[1,6,10,14].includes(index)){
      const offset=TONES[(phrase+variation+index)%TONES.length];
      tone(note(theme,degree+offset,2),theme.lead,t,seconds*2.8,.075,.025,3200);
    }
    return seconds;
  }
  function schedule() {
    if(!level||context.state!=='running')return;
    const now=context.currentTime;
    if(next<now-.07)next=now+.025;
    for(let i=0;i<8&&next<now+.17;i+=1)next+=queue(next,beat++);
  }
  function pause(){
    if(interval!==undefined)clearInterval(interval);
    interval=undefined;
    for(const node of playing){try{node.stop();}catch{}}
  }
  return {
    setVolume(value){volume=value;bus.gain.setTargetAtTime(volume*.43,context.currentTime,.035);},
    progress(value){progress=value;},
    play(course,reset=false){
      if(course!==level||reset){pause();level=course;beat=0;progress=0;}
      if(interval!==undefined||!course)return;
      next=context.currentTime+.045;
      schedule();interval=setInterval(schedule,25);
    },
    pause,
    get playing(){return interval!==undefined&&volume>0;},
  };
}
