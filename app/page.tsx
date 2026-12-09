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

const questionSets = {
  rookie: [
    {q:"What is phishing?",a:["A fake message designed to trick someone","A way to encrypt files","A tool that blocks spam","A computer cable"],correct:0,why:"Phishing uses fake messages to trick people into sharing information or opening something unsafe."},
    {q:"What does malware mean?",a:["Helpful software","Software designed to harm or misuse a device","A secure website","A computer update"],correct:1,why:"Malware is software created to damage, disrupt, spy on, or gain access to systems."},
    {q:"Why do websites use HTTPS?",a:["To make pages load brighter","To help protect information sent between you and the site","To stop every attack","To hide the website name"],correct:1,why:"HTTPS encrypts information sent between your browser and the website."},
    {q:"What should you do with an unexpected email attachment?",a:["Open it quickly","Forward it to friends","Check the sender and report it if suspicious","Rename it"],correct:2,why:"Unexpected attachments can contain malware. Check first and report suspicious messages."},
    {q:"What is a backup?",a:["A second copy of important data","A password hint","A type of virus","A network address"],correct:0,why:"A backup is another copy of data that can help restore information if the original is lost."}
  ],
  analyst: [
    {q:"A login page has a certificate warning. What is safest?",a:["Ignore it","Stop and verify the site before entering credentials","Refresh until it disappears","Use a different password"],correct:1,why:"A certificate warning can mean the site's identity cannot be trusted."},
    {q:"What does hashing help an investigator check?",a:["Whether a file has changed","Who owns a computer","How fast a network is","Whether an email is polite"],correct:0,why:"A hash is a digital fingerprint. A changed file usually produces a different hash."},
    {q:"Which log entry is most suspicious?",a:["A user logs in at a normal time","A scheduled backup completes","Many failed logins followed by a success","A printer runs out of paper"],correct:2,why:"Repeated failures followed by a success may indicate a password attack."},
    {q:"What does least privilege mean?",a:["Everyone gets admin rights","Users receive only the access needed for their job","No one can access files","Passwords never expire"],correct:1,why:"Least privilege limits damage by reducing unnecessary access."},
    {q:"What is lateral movement?",a:["An attacker moving between systems inside a network","A user changing desks","A computer restarting","Data moving to backup"],correct:0,why:"Lateral movement is when an attacker uses one foothold to reach other systems."}
  ],
  commander: [
    {q:"Several endpoints show the same malicious process. What is the best initial priority?",a:["Wipe every device immediately","Scope the incident and contain affected systems while preserving evidence","Disable all accounts permanently","Wait for more alerts"],correct:1,why:"Scope and containment reduce spread while preserving evidence needed for response."},
    {q:"A certificate chain ends at an untrusted root. What does that indicate?",a:["The connection is safe","The browser cannot establish trust in the presented identity","The website has no encryption","The server is offline"],correct:1,why:"Trust depends on a valid chain to a trusted root certificate authority."},
    {q:"Which action best supports evidence integrity?",a:["Edit suspicious files","Record hashes and maintain a chain of custody","Email evidence to personal accounts","Rename all evidence"],correct:1,why:"Hashes and documented handling help show evidence has not been altered."},
    {q:"What is the goal of eradication?",a:["Remove the threat and its persistence","Notify every customer first","Restore any backup","Collect more passwords"],correct:0,why:"Eradication removes malware, attacker access, and persistence mechanisms."},
    {q:"Why segment a network after detecting lateral movement?",a:["Limit access between systems and reduce spread","Make every device public","Remove encryption","Disable backups"],correct:0,why:"Segmentation can restrict attacker movement between network zones."}
  ]
};

const modes = [
  ["⌖","KNOWLEDGE-POWERED MOVEMENT","Answer correctly, roll a die, and travel through the city.","LIVE"],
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
  const [roomsCleared,setRoomsCleared] = useState(0);
  const [questionIndex,setQuestionIndex] = useState(0);
  const [answerState,setAnswerState] = useState<"waiting"|"wrong"|"correct">("waiting");
  const [canRoll,setCanRoll] = useState(false);
  const [lastRoll,setLastRoll] = useState<number|null>(null);
  const [isMoving,setIsMoving] = useState(false);
  const [lastMove,setLastMove] = useState("");
  const question = questionSets[difficulty as keyof typeof questionSets][questionIndex % questionSets[difficulty as keyof typeof questionSets].length];
  const current = missions[selected];
  const distance = Math.abs(player.x-current.x)+Math.abs(player.y-current.y);
  const atLocation = distance===0;
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("breach-campaign")||"{}");
      setXp(Number(saved.xp||0));
      const roomIds = ["mission-1","mission-2","mission-3","mission-4","mission-5"];
      setRoomsCleared(roomIds.filter(id => window.localStorage.getItem("breach:room-entry:" + id) === "complete").length);
      const role=window.localStorage.getItem("breach:difficulty");
      if(role==="rookie"||role==="analyst"||role==="commander")setDifficulty(role);
    } catch {}
  }, []);


  const answerQuestion = (choice:number) => {
    if(canRoll) return;
    if(choice===question.correct) {
      setAnswerState("correct"); setCanRoll(true); setXp(value=>value+10);
      try { const saved=JSON.parse(window.localStorage.getItem("breach-campaign")||"{}"); window.localStorage.setItem("breach-campaign",JSON.stringify({...saved,xp:Number(saved.xp||0)+10})); } catch {}
    } else {
      setAnswerState("wrong");
      setTimeout(()=>{setQuestionIndex(value=>value+1);setAnswerState("waiting");},800);
    }
  };
  const rollDice = async () => {
    if(!canRoll || atLocation || isMoving) return;
    const roll=Math.floor(Math.random()*6)+1;
    setLastRoll(roll);
    setIsMoving(true);
    setLastMove("Rolling " + roll + " — plotting route...");

    let pos={...player};
    let moved=0;
    for(let step=0;step<roll;step++) {
      const queue: {p:{x:number;y:number};path:{x:number;y:number}[]}[]=[{p:pos,path:[]}];
      const seen=new Set([pos.x+","+pos.y]);
      let route: {x:number;y:number}[]|null=null;
      while(queue.length && !route) {
        const item=queue.shift()!;
        if(item.p.x===current.x && item.p.y===current.y){route=item.path;break;}
        for(const n of [{x:item.p.x+1,y:item.p.y},{x:item.p.x-1,y:item.p.y},{x:item.p.x,y:item.p.y+1},{x:item.p.x,y:item.p.y-1}]) {
          const key=n.x+","+n.y;
          if(n.x<0||n.x>=COLS||n.y<0||n.y>=ROWS||blocked.has(key)||seen.has(key))continue;
          seen.add(key);
          queue.push({p:n,path:[...item.path,n]});
        }
      }
      if(!route?.length) break;
      pos=route[0];
      setPlayer({...pos});
      moved++;
      setLastMove("Moving " + moved + " of " + roll + " spaces");
      const reached=missions.findIndex(m=>m.x===pos.x&&m.y===pos.y);
      if(reached>=0) {
        setSelected(reached);
        break;
      }
      await new Promise(resolve=>window.setTimeout(resolve,320));
    }
    setLastMove(moved>0 ? "Moved " + moved + " space" + (moved===1?"":"s") : "No open route found");
    setIsMoving(false);
    setCanRoll(false);
    setAnswerState("waiting");
    setQuestionIndex(value=>value+1);
  };
  const enter = useCallback(() => {
    if(atLocation)router.push(current.href);
  },[atLocation,current.href,router]);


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
      <div><div className="world-kicker">THE CITY IS YOURS TO INVESTIGATE <span>/</span> ANSWER · ROLL · MOVE</div><h1>ONE CITY.<br/><em>ONE BREACH.</em></h1><p>A connected incident has spread across the city. Answer cybersecurity questions, roll the die, and move your agent across the city. Reach a location to begin its investigation.</p></div>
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
              return <div key={x+"-"+y} role="gridcell" aria-label={mission?mission.name:isPlayer?"Your current location":"City tile "+(x+1)+", "+(y+1)} className={"city-grid-cell "+cellTerrain(x,y)+(mission?" grid-cell-mission":"")+(isPlayer?" grid-cell-player":"")} onClick={()=>{if(mission)setSelected(missionIndex);}}>
                {mission&&<span className="grid-site"><b>{mission.icon}</b><small>{mission.number}</small><em>{mission.place}</em></span>}
                {isPlayer&&<span className="grid-player-token"><b>▲</b><small>YOU</small></span>}
                {!mission&&!isPlayer&&blocked.has(x+","+y)&&<span className="grid-building-mark">▦</span>}
              </div>;
            }))}
          </div>
          <div className="map-grid-overlay-label">CENTRAL CITY GRID / ALL BLOCKS EXPLORABLE</div>
          <div className="map-compass">N<br/><strong>↑</strong></div>
          <div className="map-legend"><span><i/> YOUR AGENT</span><span><b/> MISSION SITE</span><span><em/> BUILDING</span></div>
        </div>
        <div className="travel-quiz">
          <div className="travel-quiz-head"><span>FIELD KNOWLEDGE CHECK</span><b>{difficulty==="rookie"?"ROOKIE":difficulty==="analyst"?"ANALYST":"COMMANDER"} PATH</b></div>
          <div className="travel-question">{question.q}</div>
          <div className="travel-answers">{question.a.map((answer,index)=><button key={answer} disabled={canRoll} className="travel-answer" onClick={()=>answerQuestion(index)}><b>{String.fromCharCode(65+index)}</b>{answer}</button>)}</div>
          {answerState==="wrong"&&<div className="travel-feedback wrong">NOT QUITE. Try the next question. No movement yet.</div>}
          {answerState==="correct"&&<div className="travel-feedback right">CORRECT. {question.why}</div>}
          <div className="travel-dice-row"><div className="travel-dice">{lastRoll??"?"}</div><div className="travel-dice-copy"><strong>{canRoll?"YOUR TURN TO ROLL":atLocation?"LOCATION REACHED":"ANSWER TO UNLOCK THE DIE"}</strong><small>{isMoving?lastMove:lastMove|| (atLocation?"You made it. Enter the building to begin.":canRoll?"Roll once. Your agent moves that many city spaces.":"Correct answers earn 10 XP and one dice roll.")}</small></div><button className="roll-dice-button" disabled={!canRoll||atLocation||isMoving} onClick={rollDice}>{isMoving?"MOVING...":canRoll?"ROLL DICE":"DICE LOCKED"} <span>⚄</span></button></div>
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
    {briefing&&<div className="briefing-overlay" role="dialog" aria-modal="true"><div className="briefing-card"><button className="briefing-close" onClick={()=>setBriefing(false)}>×</button><div className="world-kicker">MISSION CONTROL / BRIEFING</div><h2>YOUR NEXT MOVE.</h2><p>Answer the vocabulary or procedure question. A correct answer unlocks the six-sided die. Roll to move that many spaces toward the selected location. A wrong answer gives you a new question, but no movement. Reach a building to enter its mission.</p><button className="enter-location" onClick={()=>setBriefing(false)}>UNDERSTOOD <span>→</span></button></div></div>}
  </main>;
}
