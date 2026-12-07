import { WORLDS, COURSES, recordAt, isOpen, suggestCourse, formatTime } from '../game/progression.js';

const points = [[13,53],[36,43],[62,61],[86,36]];
function el(tag, cls, label) {
  const node = document.createElement(tag);
  node.className = cls;
  if (label) node.textContent = label;
  return node;
}

function scenery(kind) {
  const art = el('div','atlas-art');
  art.setAttribute('aria-hidden','true');
  art.append(el('i','map-sun'),el('i','map-ridge ridge-far'),el('i','map-ridge ridge-near'),el('i','map-water'));
  const offset = WORLDS.findIndex(world => world.id === kind) * 17;
  for(let i=0;i<9;i+=1) {
    const shard = el('i','map-spire');
    shard.style.setProperty('--x', ((i * 19 + 7 + offset) % 94) + '%');
    shard.style.setProperty('--y', (8 + (i * 31 + offset) % 29) + '%');
    shard.style.setProperty('--size', (18 + (i * 39 + offset) % 51) + 'px');
    shard.style.setProperty('--tilt', ((i*7+offset)%16-8) + 'deg');
    art.append(shard);
  }
  for(let i=0;i<13;i+=1){
    const mote=el('i','atlas-mote');
    mote.style.left=(i*37+offset)%99+'%';
    mote.style.top=(i*23+13)%67+'%';
    art.append(mote);
  }
  return art;
}

export function createAtlas({ currentSave, onPlay }) {
  const scroll = document.getElementById('atlas-scroll');
  const summary = document.getElementById('atlas-summary');
  const selectedTitle = document.getElementById('map-level-title');
  const selectedNote = document.getElementById('map-level-note');
  const selectedScores = document.getElementById('map-level-scores');
  const practice = document.getElementById('map-practice');
  const go = document.getElementById('map-play');
  const live = document.getElementById('map-total');
  const nodes = new Map();
  const routes = new Map();
  const worlds = new Map();
  let selected = suggestCourse(currentSave());

  function select(id) {
    if (!isOpen(currentSave(), id)) return;
    selected = id;
    refresh();
  }

  const observer = new ResizeObserver(records => {
    for (const { target } of records) {
      const links = routes.get(target);
      if (!links) continue;
      const w=target.clientWidth,h=target.clientHeight;
      for(let i=0;i<links.length;i+=1){
        const [x,y]=points[i].map((n,axis)=>n/100*(axis?h:w));
        const [nx,ny]=points[i+1].map((n,axis)=>n/100*(axis?h:w));
        links[i].style.left=x+'px';
        links[i].style.top=y+'px';
        links[i].style.width=Math.hypot(nx-x,ny-y)+'px';
        links[i].style.transform='rotate('+Math.atan2(ny-y,nx-x)+'rad)';
      }
    }
  });

  WORLDS.forEach((world, index) => {
    const section = el('section','atlas-world');
    section.dataset.world = world.id;
    const header = el('header','world-head');
    const intro = el('div','world-intro');
    intro.append(el('h3','world-name',world.name),el('p','world-note',world.note));
    const status = el('p','world-status');
    header.append(intro,status);
    const route = el('div','world-route');
    route.setAttribute('aria-label',world.name+' courses');
    const links=Array.from({length:3},()=>el('i','route-link'));
    for(const link of links){link.setAttribute('aria-hidden','true');route.append(link);}
    routes.set(route,links);
    observer.observe(route);
    world.courses.forEach((course, i) => {
      const entry = el('div','route-node');
      entry.style.left=points[i][0]+'%';
      entry.style.top=points[i][1]+'%';
      const button = el('button','level-pin');
      button.type='button';
      button.id='level-'+course.id.slice(0,2);
      const number=el('span','pin-number',String(index*4+i+1));
      number.setAttribute('aria-hidden','true');
      const stars=el('span','pin-coins');
      stars.setAttribute('aria-hidden','true');
      const label=el('span','pin-caption',course.name);
      button.append(number,stars);
      entry.append(button,label);
      button.addEventListener('click',()=>select(course.id));
      nodes.set(course.id,{button,stars,entry});
      route.append(entry);
    });
    section.append(scenery(world.id),header,route);
    scroll.append(section);
    worlds.set(world.id,{section,status});
  });

  function refresh() {
    const save = currentSave();
    if (!isOpen(save,selected)) selected=suggestCourse(save);
    let total=0;
    for (const world of WORLDS) {
      let complete=0;
      for (const course of world.courses) {
        const record=recordAt(save,course.id);
        const open=isOpen(save,course.id);
        const node=nodes.get(course.id);
        total+=record.coins.length;
        if(record.cleared) complete+=1;
        node.button.disabled=!open;
        node.button.dataset.cleared=String(record.cleared);
        node.button.setAttribute('aria-pressed', String(selected===course.id));
        node.button.setAttribute('aria-label',course.name+', '+(open?record.coins.length+' of 3 prisms':'locked'));
        node.entry.dataset.open=String(open);
        const beads='◆'.repeat(record.coins.length)+'◇'.repeat(3-record.coins.length);
        node.stars.textContent=beads;
      }
      const panel=worlds.get(world.id);
      panel.status.textContent=complete+' / 4 cleared';
      panel.section.dataset.complete=String(complete===4);
    }
    const info=COURSES.find(course=>course.id===selected);
    const record=recordAt(save,selected);
    live.textContent=total+' prisms';
    selectedTitle.textContent=info?.name ?? '';
    selectedNote.textContent=info?.note ?? '';
    selectedScores.textContent='Best '+record.progress+'% · '+formatTime(record.bestTicks)+' · '+record.coins.length+'/3 prisms';
    summary.hidden=!info;
  }
  go.addEventListener('click', () => onPlay(selected, practice.checked));
  return {
    show(id) {
      selected=isOpen(currentSave(),id)?id:suggestCourse(currentSave());
      refresh();
      if (id) nodes.get(selected)?.entry.closest('.atlas-world')?.scrollIntoView({ block:'nearest' });
    },
    refresh,
  };
}
