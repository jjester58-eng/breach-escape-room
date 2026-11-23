"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type MissionMode = "infiltration" | "impostor" | "hidden" | "linux";
type Clue = { label: string; detail: string; correct: boolean };

const trails: { title: string; prompt: string; clues: Clue[] }[] = [
  { title: "The Loading Bay", prompt: "The shipment seal is intact. Which clue can tell you whether the package was opened somewhere else?", clues: [
    { label: "Dock access log", detail: "A maintenance badge opened the side door 4 minutes after the delivery truck left.", correct: true },
    { label: "Shipping label", detail: "The label has the expected destination, but it does not show who handled the package.", correct: false },
    { label: "Broken crate", detail: "The crate is damaged, but the contents and timeline are not established.", correct: false },
  ] },
  { title: "The Records Room", prompt: "The access log points to the records room. Which clue can connect a file to the missing device?", clues: [
    { label: "Matching file hash", detail: "The SHA-256 digest matches the copy found on the missing device, linking the two artifacts.", correct: true },
    { label: "A familiar filename", detail: "Filenames can be changed or copied. The name alone does not prove the file is the same.", correct: false },
    { label: "A handwritten map", detail: "It marks the right room but has no timestamp or device identifier.", correct: false },
  ] },
  { title: "The Help Desk", prompt: "One final clue can identify the affected account. Which record should you follow?", clues: [
    { label: "Authentication timeline", detail: "It shows the account reset followed by a sign-in from an unfamiliar managed-device ID.", correct: true },
    { label: "A printed staff directory", detail: "It lists names and roles but has no account activity.", correct: false },
    { label: "A browser bookmark", detail: "A bookmark shows a saved page, not who used the account or when.", correct: false },
  ] },
];

const caseClues = [
  { room: "RECEPTION", icon: "▣", title: "Visitor badge", body: "Badge V-17 belongs to a guest and was used at a staff-only door at 14:12." },
  { room: "BUSINESS LOUNGE", icon: "⌨", title: "Reset request", body: "A password reset was requested for the booking system at 14:14 from the shared terminal." },
  { room: "SERVICE HALL", icon: "◉", title: "Camera timestamp", body: "Video shows a person wearing the visitor badge entering the service hall at 14:12." },
];

const files: Record<string, string> = {
  "/home/analyst/README.txt": "SIMULATED INCIDENT IMAGE\nPreserve artifacts. Identify the affected account; do not print or recover passwords.",
  "/var/log/auth.log": "Nov 19 14:02 sshd: Accepted publickey for mrivera from 10.10.4.12\nNov 19 14:17 sshd: Failed password for nprice from 203.0.113.88\nNov 19 14:18 sshd: Accepted password for nprice from 203.0.113.88\nNov 19 14:22 sshd: Failed password for hlee from 198.51.100.25",
  "/var/log/account-events.log": "14:14 reset requested: account=nprice source=shared-terminal\n14:18 successful sign-in: account=nprice device=UNKNOWN-7\n14:24 analyst note: no password material stored in this simulation",
  "/srv/evidence/users.csv": "account,department,status\nmrivera,operations,active\nnprice,booking,active\nhlee,finance,active",
};

const commands = ["help", "pwd", "ls", "cat /home/analyst/README.txt", "grep 'Accepted password' /var/log/auth.log", "cat /var/log/account-events.log", "cat /srv/evidence/users.csv"];

function awardMission(id: string, amount = 250) {
  try {
    const record = JSON.parse(window.localStorage.getItem("breach-campaign") || "{}");
    const completed: string[] = Array.isArray(record.completedMissions) ? record.completedMissions : [];
    if (!completed.includes(id)) { completed.push(id); record.xp = Number(record.xp || 0) + amount; }
    record.completedMissions = completed;
    window.localStorage.setItem("breach-campaign", JSON.stringify(record));
  } catch { /* Keep mission completion usable if browser storage is disabled. */ }
}

export default function InteractiveMission({ mode }: { mode: MissionMode }) {
  const config = {
    infiltration: { id: "mission-1", number: "01", title: "The Infiltration", subtitle: "A staff-only door was opened with a visitor badge. Search the rooms, compare the evidence, and identify who entered the records wing." },
    impostor: { id: "mission-2", number: "02", title: "The Impostor", subtitle: "See the incident from the impostor’s point of view. A patrol is closing in. Read the scene, manage the pressure, and decide when to abandon the deception." },
    hidden: { id: "mission-3", number: "03", title: "Hidden Evidence", subtitle: "Follow a trail through the archive. At each stop, choose which of three clues is strong enough to guide the next move." },
    linux: { id: "mission-6", number: "06", title: "The Stolen Credentials", subtitle: "Use a simulated Linux terminal to examine authentication records and identify the compromised account. No real shell or passwords are involved." },
  }[mode];
  const [found, setFound] = useState<string[]>([]);
  const [suspect, setSuspect] = useState<string | null>(null);
  const [trailStep, setTrailStep] = useState(0);
  const [trailFeedback, setTrailFeedback] = useState<string | null>(null);
  const [heat, setHeat] = useState(26);
  const [beat, setBeat] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLines, setTerminalLines] = useState<string[]>(["BREACH Linux Evidence Image v1.0", "Type help to see available read-only commands.", "analyst@evidence:~$ "]);
  const [terminalSteps, setTerminalSteps] = useState<string[]>([]);

  const correctTrail = trailStep >= trails.length;
  const missionComplete = () => { setResult("complete"); awardMission(config.id); };

  function submitTrail(index: number) {
    const clue = trails[trailStep]?.clues[index];
    if (!clue) return;
    setTrailFeedback(clue.detail);
    if (clue.correct) {
      const next = trailStep + 1;
      setTrailStep(next);
      if (next === trails.length) missionComplete();
    }
  }

  function runCommand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = terminalInput.trim();
    if (!input) return;
    const [command, ...rest] = input.split(" ");
    const arg = rest.join(" ").replace(/^['"]|['"]$/g, "");
    let output = "Command not available in this read-only training image. Type help for the supported commands.";
    if (command === "help") output = "help · pwd · ls · cat <file> · grep <text> <file> · sha256sum <file>\nRead-only sandbox: no network, writes, sudo, or real credentials.";
    if (command === "pwd") output = "/home/analyst";
    if (command === "ls") output = "README.txt  /var/log/auth.log  /var/log/account-events.log  /srv/evidence/users.csv";
    if (command === "cat" && files[arg]) { output = files[arg]; setTerminalSteps((steps) => steps.includes(arg) ? steps : [...steps, arg]); }
    if (command === "grep") {
      const bits = input.match(/^grep\s+(?:-[a-zA-Z]+\s+)?(['"]?)(.*?)\1\s+(.+)$/);
      const search = bits?.[2]?.replace(/^['"]|['"]$/g, ""); const path = bits?.[3]?.trim();
      if (path && files[path] && search) {
        output = files[path].split("\n").filter((line) => line.toLowerCase().includes(search.toLowerCase())).join("\n") || "No matching lines.";
        if (path === "/var/log/auth.log" && search.toLowerCase().includes("accepted password") && output.includes("nprice")) setTerminalSteps((steps) => steps.includes("auth-match") ? steps : [...steps, "auth-match"]);
      }
    }
    if (command === "sha256sum" && files[arg]) output = "7d44b80f1b9d8a8d2d88d0ca28718956  " + arg + "  (fictional training digest)";
    const lines = [...terminalLines, `analyst@evidence:~$ ${input}`, output, "analyst@evidence:~$ "];
    setTerminalLines(lines.slice(-22)); setTerminalInput("");
  }

  function chooseTerminalFinding(value: string) {
    setSuspect(value);
    if (value === "nprice" && terminalSteps.includes("auth-match")) missionComplete();
    else setResult("review");
  }

  return <main className="game-shell interactive-mission-shell">
    <nav className="game-nav"><Link className="brand" href="/"><span className="brand-mark">B</span><span>BREACH<span className="brand-period">.</span></span></Link><span className="mission-nav-label">FIELD OPERATIONS / MISSION {config.number}</span><span className="topbar-status"><i/> SIMULATION ACTIVE</span></nav>
    <header className="game-heading"><Link href="/" className="back-link">← BACK TO CAMPAIGN MAP</Link><div className="eyebrow">MISSION {config.number} / FIELD SCENARIO</div><h1 className="game-title">{config.title.split(" ")[0]} <em>{config.title.split(" ").slice(1).join(" ").toUpperCase()}</em><span className="accent">.</span></h1><p className="game-lead">{config.subtitle}</p></header>

    {mode === "infiltration" && <section className="interactive-panel"><div className="panel-kicker">CASE BOARD / WEATHERFORD ADMIN BUILDING</div><h2>SEARCH THE SCENE</h2><p>Inspect all three rooms. Compare the badge, reset request, and camera time before naming a suspect.</p><div className="interactive-room-grid">{caseClues.map((clue) => <button key={clue.title} className={`interactive-room ${found.includes(clue.title)?"room-inspected":""}`} onClick={() => setFound((items) => items.includes(clue.title)?items:[...items,clue.title])}><span>{clue.icon}</span><small>{clue.room}</small><strong>{clue.title}</strong><i>{found.includes(clue.title)?"EVIDENCE LOGGED":"INSPECT ROOM ↗"}</i>{found.includes(clue.title)&&<p>{clue.body}</p>}</button>)}</div><div className="interactive-progress"><span>EVIDENCE {found.length}/3</span><div><i style={{width:`${found.length/3*100}%`}}/></div></div>
      <div className="interactive-decision"><h3>Who most likely used the visitor badge to enter the service hall?</h3><div className="interactive-choice-grid">{["Mina, the scheduled front-desk employee","Noah Vale, the visitor whose badge was used","A cleaner whose shift started at 15:00"].map((person) => <button key={person} disabled={found.length<3} className={suspect===person?"selected":""} onClick={()=>{setSuspect(person);if(person.startsWith("Noah Vale"))missionComplete();else setResult("review");}}>{person}</button>)}</div>{found.length<3&&<small>Inspect every room before making the call.</small>}</div></section>}

    {mode === "impostor" && <section className="interactive-panel impostor-panel"><div className="panel-kicker">IMPOSTOR VIEW / CENTRAL HOTEL</div><div className="impostor-meter-row"><div><small>AUTHORITY ATTENTION</small><strong>{heat}%</strong></div><div className="impostor-meter"><i style={{width:`${heat}%`}}/></div><span>{heat>=80?"CLOSE PURSUIT":heat>=55?"PATROL ALERT":"UNDER OBSERVATION"}</span></div><div className="impostor-scene"><div className="scene-location">{["PUBLIC LOBBY","RECEPTION DESK","STAFF CORRIDOR","EXIT HALL"][Math.min(beat,3)]}</div><div className="scene-avatar suspect-avatar">YOU <b>?</b></div><div className={`scene-avatar patrol-avatar ${heat>60?"patrol-close":""}`}>PATROL</div><div className="scene-caption">{["A staff member asks why your visitor badge is missing.","A desk clerk asks which department requested the reset.","A guard notices the visitor badge opened a restricted door.","Authorities are approaching. You still have time to end the attempt safely."][Math.min(beat,3)]}</div></div><div className="interactive-decision"><h3>{beat<3?"What do you do next?":"How do you end the incident?"}</h3><div className="interactive-choice-grid">{(beat<3?["Claim to be IT support and ask for account access","Wait at a staff-only door","Stop, remain in public, and ask the front desk to verify your visit"]:["Continue toward the staff area","Leave the restricted area and let staff know what happened","Delete the access record"]).map((choice,index)=><button key={choice} disabled={result==="complete"||result==="caught"} onClick={()=>{if((beat<3&&index===2)||(beat===3&&index===1)){setHeat(Math.max(5,heat-12));if(beat===3)missionComplete();else{setBeat(beat+1);setResult(null);}}else{const nextHeat=Math.min(100,heat+32);setHeat(nextHeat);setBeat(Math.min(3,beat+1));setResult(nextHeat>=100?"caught":"review");}}}>{choice}</button>)}</div>{result==="review"&&<p className="interactive-feedback">That action increases attention. The badge, role claim, and access attempt give staff verifiable reasons to intervene.</p>}{result==="caught"&&<div className="interactive-feedback"><strong>CAUGHT — THE EVIDENCE WAS ENOUGH TO INTERVENE.</strong><p>Review which observable signals raised attention, then restart and end the impersonation safely.</p><button onClick={()=>{setHeat(26);setBeat(0);setResult(null);}}>RESTART SCENE ↻</button></div>}</div><p className="interactive-learning-note">This fictional perspective teaches how impersonation creates observable warning signs. The safe end state is to stop and alert staff.</p></section>}

    {mode === "hidden" && <section className="interactive-panel"><div className="panel-kicker">ARCHIVE TRAIL / ROUTE {String(Math.min(trailStep+1,3)).padStart(2,"0")}</div>{correctTrail?<div className="interactive-complete"><h2>TRAIL RECONSTRUCTED</h2><p>You chose the evidence that connects the shipment, copied file, and affected account. The timeline is supported by records rather than names or guesses.</p></div>:<><h2>{trails[trailStep].title}</h2><p>{trails[trailStep].prompt}</p><div className="interactive-choice-grid trail-options">{trails[trailStep].clues.map((clue,index)=><button key={clue.label} className={trailFeedback===clue.detail?(clue.correct?"selected":"choice-miss"):""} onClick={()=>submitTrail(index)}><span>{String.fromCharCode(65+index)}</span><strong>{clue.label}</strong></button>)}</div>{trailFeedback&&<p className="interactive-feedback">{trailFeedback}{!trails[trailStep-1]?.clues.some(c=>c.detail===trailFeedback)&&!correctTrail?" Choose another clue if this one does not connect the evidence.":""}</p>}<div className="interactive-progress"><span>TRAIL {Math.min(trailStep,3)}/3</span><div><i style={{width:`${Math.min(trailStep,3)/3*100}%`}}/></div></div></>}</section>}

    {mode === "linux" && <section className="interactive-panel linux-lab"><div className="panel-kicker">LINUX FIELD LAB / READ-ONLY EVIDENCE IMAGE</div><div className="linux-objective"><strong>OBJECTIVE</strong><span>Identify the account with a successful sign-in from the suspicious external address.</span></div><div className="linux-terminal" aria-label="Simulated Linux terminal"><div className="terminal-bar"><i/><i/><i/><span>BREACH EVIDENCE IMAGE</span></div><pre>{terminalLines.join("\n")}</pre><form onSubmit={runCommand}><label htmlFor="linux-command">analyst@evidence:~$</label><input id="linux-command" value={terminalInput} onChange={(event)=>setTerminalInput(event.target.value)} autoComplete="off" spellCheck={false} aria-label="Enter a simulated Linux command"/><button type="submit">RUN</button></form></div><details className="linux-help"><summary>Available commands</summary><p>{commands.join(" · ")}</p></details><div className="interactive-decision"><h3>Which account was compromised?</h3><p>Use the log evidence; the simulation never reveals or stores passwords.</p><div className="interactive-choice-grid">{["mrivera","nprice","hlee"].map((account)=><button key={account} disabled={!terminalSteps.includes("auth-match")} className={suspect===account?"selected":""} onClick={()=>chooseTerminalFinding(account)}>{account}</button>)}</div></div>{result==="review"&&<p className="interactive-feedback">Check the successful authentication line and match its source address to the incident objective.</p>}</section>}

    {result==="complete"&&<section className="interactive-reward"><strong>+250 XP</strong><span>MISSION COMPLETE · REWARD SAVED ON THIS DEVICE</span><Link href="/">RETURN TO CAMPAIGN MAP ↗</Link></section>}
    <div className="interactive-footer-links"><Link href={`/mission-${mode==="infiltration"?"1":mode==="impostor"?"2":mode==="hidden"?"3":"6"}`}>OPEN CLASSIC CASE FILE ↗</Link><Link href="/">← CAMPAIGN MAP</Link></div>
  </main>;
}

