"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./game-world.css";

const COLS = 24;
const ROWS = 14;
const missions = [
  { number:"01", name:"The Infiltration", place:"WEST WING", type:"MAILROOM / EVIDENCE SORT", topic:"Search the building, connect the evidence, and identify how the intruder got in.", href:"/mission-1", icon:"✉", x:3, y:10 },
  { number:"02", name:"The Impostor", place:"CITY CENTER", type:"CERTIFICATE TRUST LAB", topic:"Investigate a suspicious identity and decide which website connections can be trusted.", href:"/mission-2", icon:"◈", x:8, y:4 },
  { number:"03", name:"Hidden Evidence", place:"ARCHIVE DISTRICT", type:"DIGITAL FORENSICS ROOM", topic:"Inspect artifacts, verify file integrity, and uncover a hidden message.", href:"/mission-3", icon:"▤", x:13, y:11 },
  { number:"04", name:"Network Under Attack", place:"DATA CENTER", type:"NETWORK OPERATIONS FLOOR", topic:"Trace suspicious traffic, connect events, and identify attacker movement.", href:"/mission-4", icon:"⌘", x:18, y:5 },
  { number:"05", name:"Incident Response", place:"COMMAND HQ", type:"INCIDENT COMMAND CENTER", topic:"Coordinate containment, eradication, recovery, and lessons learned.", href:"/mission-5", icon:"⬡", x:21, y:10 },
  { number:"06", name:"Stolen Credentials", place:"LINUX OPERATIONS", type:"BONUS FIELD LAB", topic:"Investigate a simulated Linux host and identify which account was compromised.", href:"/mission-6", icon:">$", x:21, y:2, bonus:true },
];
const blocked = new Set(["5,2","6,2","7,2","10,6","11,6","12,6","15,3","16,3","17,3","17,8","18,8","19,8","4,12","5,12","20,6","20,7"]);
const modes = [
  ["⌖","GRID EXPLORATION","Move tile by tile through the city, including its central blocks.","LIVE"],
  ["▤","ROOM WORKBENCHES","Complete a hands-on reinforcement activity before each investigation.","5 ROOMS"],
  ["◇","CONNECTED CASE","Evidence from earlier missions supports later decisions.","1 INCIDENT"],
  [">_","BONUS FIELD LAB","Open the simulated Linux evidence environment after the main campaign.","OPTIONAL"],
];

export default function Home() {
  const router = useRouter();
  const [selected,setSelected] = useState(0);
  const [player,setPlayer] = useState({x:2,y:10});
  const [briefing,setBriefing] = useState(false);
  const [difficulty,setDifficulty] = useState("rookie");
  const [xp,setXp] = useState(0);
  const [completed,setCompleted] = useState<string[]>([]);
  const [roomsCleared,setRoomsCleared] = useState(0);
  const current = missions[selected];
  const distance = Math.abs(player.x-current.x)+Math.abs(player.y-current.y);
  const atLocation = distance===0;
  const completed = useMemo(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(window.localStorage.getItem("breach-campaign")||"{}").completedMissions ?? []; } catch { return []; }
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("breach-campaign")||"{}");
      setXp(Number(saved.xp||0));
      const role=window.localStorage.getItem("breach:difficulty");
      if(role==="rookie"||role==="analyst"||role==="commander")setDifficulty(role);
    } catch {}
  }, []);

  const move = useCallback((dx:number,dy:number) => {
    setPlayer(pos => {
      const x=Math.max(0,Math.min(COLS-1,pos.x+dx));
      const y=Math.max(0,Math.min(ROWS-1,pos.y+dy));
      if(blocked.has(x+","+y)) return pos;
      const found=missions.findIndex(m=>m.x===x&&m.y===y);
      if(found>=0)setSelected(found);
      return {x,y};
    });
  },[]);

  const stepToward = useCallback((target:{x:number;y:number}) => {
    setPlayer(pos => {
      const dx=target.x===pos.x?0:(target.x>pos.x?1:-1);
      const dy=target.y===pos.y?0:(target.y>pos.y?1:-1);
      const candidates=dx!==0?[{x:pos.x+dx,y:pos.y},{x:pos.x,y:pos.y+dy}]:[{x:pos.x,y:pos.y+dy}];
      const next=candidates.find(p=>p.x>=0&&p.x<COLS&&p.y>=0&&p.y<ROWS&&!blocked.has(p.x+","+p.y));
      if(!next)return pos;
      const found=missions.findIndex(m=>m.x===next.x&&m.y===next.y);
      if(found>=0)setSelected(found);
      return next;
    });
  },[]);

  const enter = useCallback(() => {
    if(atLocation)router.push(current.href);
  },[atLocation,current.href,router]);

  useEffect(() => {
    function keys(e:KeyboardEvent) {
      const target=e.target as HTMLElement|null;
      if(target && ["INPUT","TEXTAREA","SELECT"].includes(target.tagName))return;
      const key=e.key.toLowerCase();
      if(["arrowright","d"].includes(key)){e.preventDefault();move(1,0);}
      else if(["arrowleft","a"].includes(key)){e.preventDefault();move(-1,0);}
      else if(["arrowup","w"].includes(key)){e.preventDefault();move(0,-1);}
      else if(["arrowdown","s"].includes(key)){e.preventDefault();move(0,1);}
      else if(key==="enter"){e.preventDefault();enter();}
      else if(key==="escape")setBriefing(false);
    }
    window.addEventListener("keydown",keys);
    return () => window.removeEventListener("keydown",keys);
  },[move,enter]);

  function cellTerrain(x:number,y:number) {
    if(blocked.has(x+","+y))return "grid-cell-building";
    if((x+y)%7===0)return "grid-cell-park";
    if(x%5===0||y%4===0)return "grid-cell-road";
    return "grid-cell-open";
  }

  return <main className="world-shell">
    <header className="world-topbar">
      <Link className="world-brand" href="/"><span className="world-brand-mark">B</span><span>BREACH<span className="world-period">.</span></span></Link>
      <div className="world-season"><i className="live-dot"/> CAMPAIGN 01 <b/> INCIDENT 2026-0417</div>
      <div className="world-player"><span className="player-avatar">J</span><span><strong>{difficulty==="rookie"?"ROOKIE INVESTIGATOR":difficulty==="analyst"?"SECURITY ANALYST":"INCIDENT COMMANDER"}</strong><small>FIELD AGENT · {xp} XP</small><select className="world-role-select" aria-label="Campaign difficulty" value={difficulty} onChange={event=>{setDifficulty(event.target.value);try{window.localStorage.setItem("breach:difficulty",event.target.value);}catch{}}}><option value="rookie">Rookie path</option><option value="analyst">Analyst path</option><option value="commander">Commander path</option></select></span></div>
    </header>
    <section className="world-intro">
      <div><div className="world-kicker">THE CITY IS YOURS TO INVESTIGATE <span>/</span> TILE-BY-TILE EXPLORATION</div><h1>ONE CITY.<br/><em>ONE BREACH.</em></h1><p>A connected incident has spread across the city. Walk the blocks, enter locations, complete the room workbench, and investigate the attack. The whole grid is open to explore—including the middle of the city.</p></div>
      <div className="world-stats"><div><strong>05</strong><small>CORE MISSIONS</small></div><div><strong>06</strong><small>LOCATIONS</small></div><div><strong>{roomsCleared}</strong><small>ROOMS CLEARED</small></div></div>
    </section>
    <section className="world-layout">
      <div className="city-map-panel">
        <div className="map-topline"><span><i className="map-pulse"/> LIVE CITY GRID</span><span>SECTOR 04 / WEATHERFORD METRO · {COLS} × {ROWS} TILES</span></div>
        <div className="city-map">
          <div className="city-grid-board" role="grid" aria-label="City exploration grid">
            {Array.from({length:ROWS},(_,y)=>Array.from({length:COLS},(_,x)=>{
              const missionIndex=missions.findIndex(m=>m.x===x&&m.y===y);
              const mission=missions[missionIndex];
              const isPlayer=player.x===x&&player.y===y;
              return <button key={x+"-"+y} role="gridcell" aria-label={mission?mission.name:isPlayer?"Your current location":"City tile "+(x+1)+", "+(y+1)} className={"city-grid-cell "+cellTerrain(x,y)+(mission?" grid-cell-mission":"")+(isPlayer?" grid-cell-player":"")} onClick={()=>{if(mission){setSelected(missionIndex);stepToward({x,y});}else stepToward({x,y});}}>
                {mission&&<span className="grid-site"><b>{mission.icon}</b><small>{mission.number}</small><em>{mission.place}</em></span>}
                {isPlayer&&<span className="grid-player-token"><b>▲</b><small>YOU</small></span>}
                {!mission&&!isPlayer&&blocked.has(x+","+y)&&<span className="grid-building-mark">▦</span>}
              </button>;
            }))}
          </div>
          <div className="map-grid-overlay-label">CENTRAL CITY GRID / ALL BLOCKS EXPLORABLE</div>
          <div className="map-compass">N<br/><strong>↑</strong></div>
          <div className="map-legend"><span><i/> YOUR AGENT</span><span><b/> MISSION SITE</span><span><em/> BUILDING</span></div>
        </div>
        <div className="map-controls">
          <div className="map-dpad"><button onClick={()=>move(0,-1)} aria-label="Move north">↑</button><button onClick={()=>move(-1,0)} aria-label="Move west">←</button><button onClick={()=>move(0,1)} aria-label="Move south">↓</button><button onClick={()=>move(1,0)} aria-label="Move east">→</button></div>
          <span><b>MOVE</b> WASD / ARROW KEYS <i/> <b>ENTER</b> ENTER ROOM <i/> <b>STEP</b> ONE TILE AT A TIME</span>
          <small>SELECT A TILE OR USE THE KEYS</small>
        </div>
      </div>
      <aside className="mission-dossier">
        <div className="dossier-top"><span>LOCATION DOSSIER</span><b><i/>{atLocation?"AT LOCATION":"TRAVEL REQUIRED"}</b></div>
        <div className="dossier-number">{current.bonus?"OPTIONAL BONUS":"MISSION "+current.number}</div><div className="dossier-icon">{current.icon}</div><div className="dossier-place">{current.place}</div><h2>{current.name}<em>.</em></h2><div className="dossier-type">{current.type}</div><p>{current.topic}</p>
        <div className="dossier-divider"/>
        <div className="dossier-meta"><span>CASE FILE</span><b>0417-{current.number}</b></div>
        <div className="dossier-meta"><span>GRID DISTANCE</span><b>{distance} TILES</b></div>
        <div className="dossier-meta"><span>ENVIRONMENT</span><b>SIMULATED</b></div>
        <button className="enter-location" disabled={!atLocation} onClick={enter}>{atLocation?"ENTER LOCATION":"MOVE TO LOCATION"} <span>{atLocation?"↗":"⌖"}</span></button>
        <small className="dossier-footnote">{atLocation?"LOCATION REACHED — PRESS ENTER":"WALK TO THE MARKED TILE TO ENTER"}</small>
      </aside>
    </section>
    <section className="game-mode-section"><div className="mode-heading"><div><div className="world-kicker">CHOOSE HOW YOU PLAY <span>/</span> GAME MODES</div><h2>THE WORLD IS<br/><em>JUST THE BEGINNING.</em></h2></div><p>One connected campaign. Different ways to experience the work of a cybersecurity investigator.</p></div>
      <div className="mode-grid">{modes.map((m,i)=><article className={"mode-card "+(i===0?"mode-card-active":"")} key={m[1]}><span className="mode-symbol">{m[0]}</span><small>{m[3]}</small><h3>{m[1]}</h3><p>{m[2]}</p><div className="mode-bottom">{i===0?"CURRENT MODE":"BUILT INTO CAMPAIGN"} <b>{i===0?"●":"↗"}</b></div></article>)}</div>
    </section>
    <section className="world-alert"><b className="alert-icon">!</b><div><strong>INCIDENT ALERT</strong><p>Unauthorized access detected. Evidence across the city may be compromised. All people, systems, and events in BREACH are fictional training simulations.</p></div><small>THREAT LEVEL: ELEVATED</small></section>
    <footer className="world-footer"><span>BREACH<span className="world-period">.</span> <small>CYBERSECURITY CAMPAIGN</small></span><span>FICTIONAL TRAINING ENVIRONMENT · NO LIVE SYSTEMS</span></footer>
    <button className="briefing-help" onClick={()=>setBriefing(true)} aria-label="Campaign controls">?</button>
    {briefing&&<div className="briefing-overlay" role="dialog" aria-modal="true"><div className="briefing-card"><button className="briefing-close" onClick={()=>setBriefing(false)}>×</button><div className="world-kicker">MISSION CONTROL / BRIEFING</div><h2>YOUR NEXT MOVE.</h2><p>Move one tile at a time with WASD or the arrow keys. You can walk through the center of the city. Reach a mission marker, then press Enter to enter its room. Each room starts with a hands-on evidence workbench before the main investigation.</p><button className="enter-location" onClick={()=>setBriefing(false)}>UNDERSTOOD <span>→</span></button></div></div>}
  </main>;
}
