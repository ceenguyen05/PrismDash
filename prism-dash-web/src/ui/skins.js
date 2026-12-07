import { COURSES, recordAt } from '../game/progression.js';

export const SWATCHES = [
  '#8affd8','#52bac3','#8deaf7','#7dabff','#a99ff5','#caa7fa','#f396ce','#ff9fa7',
  '#ffb38d','#ffc973','#f5e58e','#d7ff9e','#86e6bb','#fbf7f2','#afbad5','#485873',
];
export const FACES = [
  {id:'smile',name:'Smile',sample:'◉ ◉',coins:0},{id:'shades',name:'Shades',sample:'■ ■',coins:0},
  {id:'sleepy',name:'Sleepy',sample:'— —',coins:0},{id:'robot',name:'Robot',sample:'▣ ▣',coins:0},
  {id:'cat',name:'Cat',sample:'⌃ ⌃',coins:2},{id:'wink',name:'Wink',sample:'● —',coins:4},
  {id:'angry',name:'Angry',sample:'╲ ╱',coins:6},{id:'star',name:'Star eyes',sample:'★ ★',coins:8},
  {id:'determined',name:'Determined',sample:'◒ ◒',coins:11},{id:'derp',name:'Derp',sample:'◉ ˙',coins:15},
  {id:'glitch',name:'Glitch',sample:'▦ ◻',coins:22},{id:'grin',name:'Grin',sample:'◕ ◕',coins:30},
];
export const TRAILS = [
  {id:'none',name:'None',sample:'–',coins:0},{id:'sparkle',name:'Sparkle',sample:'✦ ⋆',coins:0},
  {id:'rainbow',name:'Rainbow',sample:'◆ ◆ ◆',coins:3},{id:'pixel',name:'Pixel',sample:'■ ▪ ▫',coins:9},
];
const DEFAULT = { primary:SWATCHES[0], secondary:SWATCHES[1], face:'smile', trail:'sparkle' };
export function prismCount(save) {
  return COURSES.reduce((sum, course)=>sum+recordAt(save,course.id).coins.length,0);
}
export function normalizeSkin(value, count) {
  const raw=value??{};
  const color=(name)=>/^#[\da-f]{6}$/i.test(raw[name])?raw[name].toLowerCase():DEFAULT[name];
  const unlocked=(list,name)=>list.some(item=>item.id===raw[name]&&item.coins<=count)?raw[name]:DEFAULT[name];
  return {primary:color('primary'),secondary:color('secondary'),face:unlocked(FACES,'face'),trail:unlocked(TRAILS,'trail')};
}

function hueHex(hue) {
  const a=.27, lift=.71;
  const channel=n=>{
    const k=(n+hue/30)%12;
    const value=lift-a*Math.max(-1,Math.min(k-3,9-k,1));
    return Math.round(value*255).toString(16).padStart(2,'0');
  };
  return '#'+channel(0)+channel(8)+channel(4);
}
function hueOf(hex) {
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const hi=Math.max(r,g,b),lo=Math.min(r,g,b),delta=hi-lo;
  if(!delta)return 0;
  const sector=hi===r?(g-b)/delta:hi===g?2+(b-r)/delta:4+(r-g)/delta;
  return Math.round((sector*60+360)%360);
}
const $=id=>document.getElementById(id);

export function createSkinEditor({current, record, onChange}) {
  let activeColor='primary';
  const palette=$('skin-swatches');
  const facePanel=$('skin-faces');
  const trailPanel=$('skin-trails');
  const colorTabs=[...document.querySelectorAll('[data-color-role]')];
  const swatchButtons=SWATCHES.map((hex,index)=>{
    const button=document.createElement('button');
    button.type='button';button.className='skin-swatch';button.id='skin-swatch-'+(index+1);
    button.style.setProperty('--swatch',hex);button.setAttribute('aria-label','Use '+hex);
    button.addEventListener('click',()=>set({[activeColor]:hex}));
    palette.append(button);
    return {button,hex};
  });
  function choices(items,host,role){
    return items.map(item=>{
      const button=document.createElement('button');
      button.type='button';button.className='skin-choice';button.id='skin-'+item.id;
      const art=document.createElement('span');art.className='skin-choice-art';art.textContent=item.sample;
      art.setAttribute('aria-hidden','true');
      if(role==='trail')art.dataset.trail=item.id;
      const name=document.createElement('span');name.textContent=item.name;
      const lock=document.createElement('small');
      lock.className='skin-choice-count';lock.textContent=item.coins+' prisms';
      button.append(art,name,lock);host.append(button);
      button.addEventListener('click',()=>set({[role]:item.id}));
      return {item,button,lock,role};
    });
  }
  const entries=[...choices(FACES,facePanel,'face'),...choices(TRAILS,trailPanel,'trail')];
  function set(patch){onChange({...current(),...patch});refresh();}
  for(const tab of colorTabs)tab.addEventListener('click',()=>{activeColor=tab.dataset.colorRole;refresh();});
  $('skin-hue').addEventListener('input',event=>set({[activeColor]:hueHex(event.currentTarget.valueAsNumber)}));
  function refresh(){
    const selected=current(),count=prismCount(record());
    for(const tab of colorTabs)tab.setAttribute('aria-pressed',String(tab.dataset.colorRole===activeColor));
    $('skin-hue').value=hueOf(selected[activeColor]);
    $('skin-color-label').textContent=selected[activeColor].toUpperCase();
    $('skin-balance').textContent=count+' prisms';
    $('skin-preview').style.setProperty('--primary',selected.primary);
    $('skin-preview').style.setProperty('--secondary',selected.secondary);
    $('skin-preview').dataset.trail=selected.trail;
    for(const {button,hex} of swatchButtons)button.setAttribute('aria-pressed',String(hex===selected[activeColor]));
    for(const {item,button,lock,role} of entries){
      button.disabled=item.coins>count;
      lock.hidden=!button.disabled;
      button.setAttribute('aria-pressed',String(item.id===selected[role]));
      button.setAttribute('aria-label',item.name+(button.disabled?', unlocks at '+item.coins+' prisms':''));
    }
  }
  return {refresh,preview(source){if(source)$('skin-sprite').src=source;}};
}
export function checkSkins(){
  const before=normalizeSkin({face:'cat',trail:'rainbow',primary:'bad'},1);
  const after=normalizeSkin({face:'cat',trail:'rainbow',primary:'#baff00'},3);
  return {
    starterSkinAvailable:{pass:before.face==='smile'&&before.trail==='sparkle'&&before.primary===DEFAULT.primary},
    earlyPrismRewards:{pass:after.face==='cat'&&after.trail==='rainbow'&&after.primary==='#baff00'},
    customizationRange:{pass:FACES.length>=10&&SWATCHES.length===16&&TRAILS.length===4},
  };
}
