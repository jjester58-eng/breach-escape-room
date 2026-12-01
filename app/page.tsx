"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./game-world.css";

const missions = [
  { number:"01", name:"The Infiltration", place:"WEST WING", type:"SEARCH FOR THE ENTRY POINT", topic:"Inspect the suspicious message and trace how the attacker first got inside.", href:"/mission-1/play", icon:"⌖", x:13, y:65 },
  { number:"02", name:"The Impostor", place:"CITY CENTER", type:"TEST WHO TO TRUST", topic:"Check identities and certificates. Which connections belong to the real organization?", href:"/mission-2/play", icon:"◈", x:35, y:31 },
  { number:"03", name:"Hidden Evidence", place:"ARCHIVE DISTRICT", type:"EXAMINE THE EVIDENCE", topic:"Recover hidden clues and connect the digital evidence to the attacker.", href:"/mission-3/play", icon:"▤", x:57, y:70 },
  { number:"04", name:"Network Under Attack", place:"DATA CENTER", type:"TRACE THE ATTACK", topic:"Follow suspicious traffic to learn which systems the attacker reached.", href:"/mission-4", icon:"⌘", x:77, y:34 },
  { number:"05", name:"Incident Report", place:"COMMAND HQ", type:"MAKE YOUR CASE · SAVE THE NETWORK", topic:"Name the culprit, explain where they got in, and cite the evidence. Then recommend how to contain the threat and restore the network.", href:"/mission-5", icon:"⬡", x:90, y:75 },
  { number:"06", name:"Linux Lab", place:"BONUS · LINUX OPERATIONS", type:"BONUS LEVEL", topic:"After the incident response, investigate a simulated Linux host and identify the compromised account.", href:"/mission-6", icon:">$", x:91, y:23 },
];
const modes = [
  ["⌖","INVESTIGATE","Travel between locations and collect the clues.","MISSIONS 01–04"],
  ["▤","BUILD YOUR REPORT","Identify who, where they entered, and the evidence.","MISSION 05"],
  ["◈","SAVE THE NETWORK","Choose how to contain the threat and recover.","MISSION 05"],
  [">_","BONUS: LINUX LAB","Take your investigation into a simulated Linux host.","BONUS LEVEL"],
];

export default function Home() {
  const router = useRouter();
  const [selected,setSelected] = useState(0);
  const [briefing,setBriefing] = useState(false);
  const current = missions[selected];
  const move = useCallback((direction:number) => setSelected(v => (v + direction + missions.length) % missions.length),[]);
  const enter = useCallback(() => router.push(current.href),[current.href,router]);
  useEffect(() => {
    function keys(e:KeyboardEvent) {
      const key=e.key.toLowerCase();
      if(["arrowright","d","arrowdown","s"].includes(key)){e.preventDefault();move(1);}
      if(["arrowleft","a","arrowup","w"].includes(key)){e.preventDefault();move(-1);}
      if(key==="enter"){e.preventDefault();enter();}
      if(key==="escape")setBriefing(false);
    }
    window.addEventListener("keydown",keys);
    return () => window.removeEventListener("keydown",keys);
  },[move,enter]);
  return <main className="world-shell">
    <header className="world-topbar">
      <Link className="world-brand" href="/"><span className="world-brand-mark">B</span><span>BREACH<span className="world-period">.</span></span></Link>
      <div className="world-season"><i className="live-dot"/> CAMPAIGN 01 <b/> INCIDENT 2026-0417</div>
      <div className="world-player"><span className="player-avatar">J</span><span><strong>ROOKIE INVESTIGATOR</strong><small>LEVEL 01 · FIELD AGENT</small></span></div>
    </header>
    <section className="world-intro">
      <div><div className="world-kicker">FOLLOW THE CLUES <span>/</span> BUILD YOUR INCIDENT REPORT</div><h1>SOLVE THE CASE.<br/><em>SAVE THE NETWORK.</em></h1><p>Travel between locations and piece together one connected incident. Identify the culprit, pinpoint where they got in, and support your report with evidence. Then choose how to save the network.</p></div>
      <div className="world-stats"><div><strong>04</strong><small>CLUE LOCATIONS</small></div><div><strong>01</strong><small>INCIDENT REPORT</small></div><div><strong>01</strong><small>BONUS LINUX LAB</small></div></div>
    </section>
    <section className="world-layout">
      <div className="city-map-panel">
        <div className="map-topline"><span><i className="map-pulse"/> CASE MAP · SELECT A LOCATION</span><span>SECTOR 04 / WEATHERFORD METRO</span></div>
        <div className="city-map">
          <div className="map-grid"/><div className="map-river"/><div className="map-road road-one"/><div className="map-road road-two"/><div className="map-road road-three"/>
          <svg className="map-routes" viewBox="0 0 1000 650" preserveAspectRatio="none" aria-hidden="true"><path className="route-shadow" d="M130 420 L350 200 L570 455 L770 220 L900 490"/><path className="route-line" d="M130 420 L350 200 L570 455 L770 220 L900 490"/></svg>
          <div className="map-district district-a">INDUSTRIAL<br/>QUARTER</div><div className="map-district district-b">CENTRAL<br/>BUSINESS DISTRICT</div><div className="map-district district-c">ARCHIVE<br/>DISTRICT</div><div className="map-district district-d">SECURE<br/>CAMPUS</div>
          {missions.map((m,i)=><button key={m.number} className={"map-location "+(selected===i?"map-location-selected":"")} style={{left:m.x+"%",top:m.y+"%"}} onClick={()=>setSelected(i)} aria-pressed={selected===i}><i className="location-ping"/><span className="location-icon">{m.icon}</span><span className="location-number">{m.number}</span><span className="location-name">{m.place}</span></button>)}
          <div className="map-player" style={{left:current.x+"%",top:current.y+"%"}}><span className="player-figure">⌁</span><small>YOU ARE HERE</small></div>
          <div className="map-compass">N<br/><strong>↑</strong></div><div className="map-legend"><span><i/> YOUR AGENT</span><span><b/> MISSION SITE</span></div>
        </div>
        <div className="map-controls"><div className="map-dpad"><button onClick={()=>move(-1)} aria-label="Previous location">←</button><button onClick={()=>move(1)} aria-label="Next location">→</button></div><span><b>MOVE</b> WASD / ARROW KEYS <i/> <b>ENTER</b> INVESTIGATE / REPORT / BONUS</span><small>CLICK A LOCATION TO SELECT</small></div>
      </div>
      <aside className="mission-dossier">
        <div className="dossier-top"><span>LOCATION DOSSIER</span><b><i/> AVAILABLE</b></div><div className="dossier-number">MISSION {current.number}</div><div className="dossier-icon">{current.icon}</div><div className="dossier-place">{current.place}</div><h2>{current.name}<em>.</em></h2><div className="dossier-type">{current.type}</div><p>{current.topic}</p>
        <div className="dossier-divider"/><div className="dossier-meta"><span>CASE FILE</span><b>0417-{current.number}</b></div><div className="dossier-meta"><span>ENVIRONMENT</span><b>SIMULATED</b></div>
        <button className="enter-location" onClick={enter}>ENTER LOCATION <span>↗</span></button><small className="dossier-footnote">PRESS ENTER TO DEPLOY</small>
      </aside>
    </section>
    <section className="game-mode-section"><div className="mode-heading"><div><div className="world-kicker">YOUR CASE HAS THREE PHASES <span>/</span> INVESTIGATE · PROPOSE · DEFEND</div><h2>FOLLOW THE CLUES.<br/><em>MAKE THE CALL.</em></h2></div><p>Your incident report brings the evidence together. Your response proposal decides what happens to the network next.</p></div>
      <div className="mode-grid">{modes.map((m,i)=><article className={"mode-card "+(i===0?"mode-card-active":"")} key={m[1]}><span className="mode-symbol">{m[0]}</span><small>{m[3]}</small><h3>{m[1]}</h3><p>{m[2]}</p><div className="mode-bottom">{i===0?"CURRENT MODE":"OPEN FROM THE MAP"} <b>{i===0?"●":"↗"}</b></div></article>)}</div>
    </section>
    <section className="world-alert"><b className="alert-icon">!</b><div><strong>YOUR FINAL PROPOSAL</strong><p>Connect the culprit, entry point, and evidence in your incident report. Recommend a response that contains the threat and protects recovery. Then continue to the optional Linux Lab bonus.</p></div><small>THREAT LEVEL: ELEVATED</small></section>
    <footer className="world-footer"><span>BREACH<span className="world-period">.</span> <small>CYBERSECURITY CAMPAIGN</small></span><span>FICTIONAL TRAINING ENVIRONMENT · NO LIVE SYSTEMS</span></footer>
    <button className="briefing-help" onClick={()=>setBriefing(true)} aria-label="Campaign controls">?</button>
    {briefing&&<div className="briefing-overlay" role="dialog" aria-modal="true"><div className="briefing-card"><button className="briefing-close" onClick={()=>setBriefing(false)}>×</button><div className="world-kicker">MISSION CONTROL / BRIEFING</div><h2>YOUR NEXT MOVE.</h2><p>Select a location on the map. Use WASD or the arrow keys to travel between mission sites. Press Enter to enter the selected location. Each mission reveals another piece of the same incident.</p><button className="enter-location" onClick={()=>setBriefing(false)}>UNDERSTOOD <span>→</span></button></div></div>}
  </main>;
}

