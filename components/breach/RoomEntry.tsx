"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

type Item = { id: string; label: string; detail: string; bin: string };
type Room = { title: string; subtitle: string; task: string; bins: { id: string; label: string; note: string }[]; items: Item[] };

const rooms: Record<string, Room> = {
  "mission-1": {
    title: "The Infiltration / Mailroom",
    subtitle: "Before opening the case file, help the response team sort the evidence that arrived in the shared inbox.",
    task: "INBOX TRIAGE — Move each item into the right evidence tray. This is a workbench activity, not a quiz.",
    bins: [{id:"sender",label:"SENDER WARNING",note:"Identity or reply-path clues"},{id:"file",label:"FILE WARNING",note:"Attachment and device clues"},{id:"action",label:"SAFE RESPONSE",note:"What the employee or analyst should do"}],
    items: [
      {id:"a",label:"Reply-to points outside the district",detail:"The reply address does not match the claimed payroll office.",bin:"sender"},
      {id:"b",label:"Attachment ends in .pdf.exe",detail:"The final extension means the file can run as a program.",bin:"file"},
      {id:"c",label:"Verify using the saved payroll portal",detail:"Use a trusted address already known to the organization.",bin:"action"},
      {id:"d",label:"Display name says Payroll Services",detail:"A display name can be chosen by the sender.",bin:"sender"},
      {id:"e",label:"Unknown program launched from Downloads",detail:"An endpoint alert records an unexpected executable.",bin:"file"},
      {id:"f",label:"Preserve the message and report it",detail:"Keep useful evidence and follow the reporting process.",bin:"action"}
    ]
  },
  "mission-2": {
    title: "The Impostor / Certificate Lab",
    subtitle: "The trust desk has collected certificate details from three websites. Sort each record before investigating the suspicious identity.",
    task: "CERTIFICATE WORKBENCH — Sort identity, trust-chain, and connection records into the correct trays.",
    bins: [{id:"identity",label:"WEBSITE IDENTITY",note:"Names and domains covered by a certificate"},{id:"trust",label:"TRUST CHAIN",note:"Issuer and certificate authority details"},{id:"connection",label:"CONNECTION CHECK",note:"HTTPS and browser validation"}],
    items: [
      {id:"a",label:"Subject Alternative Name",detail:"Lists the website names the certificate covers.",bin:"identity"},
      {id:"b",label:"Certificate issuer",detail:"Identifies the certificate authority that signed the certificate.",bin:"trust"},
      {id:"c",label:"Browser reports a name mismatch",detail:"The certificate does not match the website address.",bin:"connection"},
      {id:"d",label:"Hostname: roobank-login.example",detail:"The actual website name must be compared with the known bank domain.",bin:"identity"},
      {id:"e",label:"Root certificate authority",detail:"A trusted root helps anchor the certificate chain.",bin:"trust"},
      {id:"f",label:"HTTPS padlock is present",detail:"HTTPS protects the connection, but does not prove the business is honest.",bin:"connection"}
    ]
  },
  "mission-3": {
    title: "Hidden Evidence / Digital Forensics",
    subtitle: "The evidence archive is disorganized. Sort each artifact by the kind of forensic work it needs.",
    task: "FORENSIC INTAKE — Organize the artifacts before beginning the deeper investigation.",
    bins: [{id:"integrity",label:"VERIFY INTEGRITY",note:"Check whether evidence has changed"},{id:"inspect",label:"INSPECT CONTENT",note:"Look for hidden or unusual data"},{id:"decode",label:"DECODE MESSAGE",note:"Interpret a protected message"}],
    items: [
      {id:"a",label:"SHA-256 digest",detail:"A hash can help verify that a file has not changed.",bin:"integrity"},
      {id:"b",label:"Image with unusually large file size",detail:"Inspect the image and its metadata for hidden content.",bin:"inspect"},
      {id:"c",label:"Recovered string: 01001000 01001001",detail:"Convert the binary data to readable text.",bin:"decode"},
      {id:"d",label:"Original evidence copy",detail:"Keep an unchanged copy for comparison.",bin:"integrity"},
      {id:"e",label:"PNG metadata fields",detail:"Metadata may contain useful clues about a file.",bin:"inspect"},
      {id:"f",label:"Caesar-shifted note",detail:"Try the correct letter shift to read the message.",bin:"decode"}
    ]
  },
  "mission-4": {
    title: "Network Under Attack / Operations Floor",
    subtitle: "The network operations team has exported six event cards. Sort them before tracing the attack path.",
    task: "TRAFFIC REVIEW — Separate normal network behavior from warning signs and investigation records.",
    bins: [{id:"normal",label:"EXPECTED ACTIVITY",note:"Routine network behavior"},{id:"alert",label:"SUSPICIOUS ACTIVITY",note:"Events that need investigation"},{id:"trace",label:"FOLLOW THE TRAIL",note:"Records that help reconstruct movement"}],
    items: [
      {id:"a",label:"Staff laptop requests internal DNS",detail:"A normal device looks up an internal service.",bin:"normal"},
      {id:"b",label:"One workstation contacts an unknown external host",detail:"An unexpected destination needs investigation.",bin:"alert"},
      {id:"c",label:"Firewall log records source and destination",detail:"Use the log to connect devices and timestamps.",bin:"trace"},
      {id:"d",label:"File server receives a new admin login",detail:"Unexpected privileged access is a warning sign.",bin:"alert"},
      {id:"e",label:"Scheduled backup connects to storage",detail:"A known scheduled task may be expected behavior.",bin:"normal"},
      {id:"f",label:"Authentication timeline shows a new account",detail:"Compare timestamps to trace possible lateral movement.",bin:"trace"}
    ]
  },
  "mission-5": {
    title: "Incident Response / Command Center",
    subtitle: "The response team is preparing its incident board. Sort the work into the stage where it belongs.",
    task: "RESPONSE BOARD — Organize the actions so the team can coordinate a safe recovery.",
    bins: [{id:"contain",label:"CONTAIN",note:"Limit the spread and access"},{id:"remove",label:"ERADICATE",note:"Remove the cause and attacker access"},{id:"restore",label:"RECOVER & LEARN",note:"Return safely and prevent a repeat"}],
    items: [
      {id:"a",label:"Isolate the affected workstation",detail:"Limit communication while preserving evidence.",bin:"contain"},
      {id:"b",label:"Disable the compromised account",detail:"Stop the attacker from using the account.",bin:"contain"},
      {id:"c",label:"Remove the malicious program",detail:"Clean the affected system after evidence is preserved.",bin:"remove"},
      {id:"d",label:"Reset exposed credentials and review access",detail:"Remove attacker access and close the known entry point.",bin:"remove"},
      {id:"e",label:"Restore from a verified clean backup",detail:"Return services only after checking the system is safe.",bin:"restore"},
      {id:"f",label:"Document lessons and improve controls",detail:"Use what happened to reduce future risk.",bin:"restore"}
    ]
  }
};

export default function RoomEntry({ mission, children }: { mission: string; children: ReactNode }) {
  const room = rooms[mission] ?? rooms["mission-1"];
  const storageKey = "breach:room-entry:" + mission;
  const [selected, setSelected] = useState<string | null>(null);
  const [sorted, setSorted] = useState<Record<string,string>>({});
  const [feedback, setFeedback] = useState("Select an artifact, then place it in the correct tray.");
  const [ready, setReady] = useState(false);
  const complete = Object.keys(sorted).length === room.items.length;
  const remaining = room.items.filter(item => !sorted[item.id]);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey) === "complete") setReady(true);
    } catch {}
  }, [storageKey]);

  function place(bin: string) {
    if (!selected) {
      setFeedback("Choose an artifact card first.");
      return;
    }
    const item = room.items.find(entry => entry.id === selected);
    if (!item) return;
    if (item.bin !== bin) {
      setFeedback("Not quite. Read the artifact detail and try another tray. Nothing is lost.");
      return;
    }
    setSorted(current => ({...current, [item.id]: bin}));
    setSelected(null);
    setFeedback("Filed correctly: " + item.detail);
  }

  function finish() {
    try { window.localStorage.setItem(storageKey, "complete"); } catch {}
    setReady(true);
  }

  if (ready) return <><Link href={"/virtual-lab?mission=" + mission} className="virtual-lab-shortcut">▣ OPEN VIRTUAL WORKSTATION</Link>{children}</>;

  return <main className="room-entry-shell">
    <nav className="game-nav"><Link className="brand" href="/"><span className="brand-mark">B</span><span>BREACH<span className="brand-period">.</span></span></Link><span className="mission-nav-label">FIELD WORK / ROOM ENTRY</span><span className="topbar-status"><i/> SIMULATION ACTIVE</span></nav>
    <header className="room-entry-heading"><div className="room-entry-links"><Link href="/" className="back-link">← RETURN TO CITY GRID</Link><Link href={"/virtual-lab?mission=" + mission} className="virtual-lab-link">▣ OPEN VIRTUAL WORKSTATION ↗</Link></div><div className="eyebrow">LOCATION ACCESS / PRE-MISSION REINFORCEMENT</div><h1>{room.title}<span className="accent">.</span></h1><p>{room.subtitle}</p></header>
    <section className="room-entry-panel">
      <div className="room-entry-top"><div><span className="panel-kicker">INTERACTIVE WORKBENCH</span><h2>{room.task}</h2></div><strong>{Object.keys(sorted).length} / {room.items.length} FILED</strong></div>
      <div className="room-entry-progress"><i><span style={{width:(Object.keys(sorted).length / room.items.length * 100) + "%"}}/></i></div>
      <div className="room-entry-workspace">
        <section className="room-artifact-list"><div className="room-section-label">UNSORTED EVIDENCE / {remaining.length} REMAINING</div>{remaining.map(item=><button key={item.id} className={"room-artifact "+(selected===item.id?"room-artifact-selected":"")} onClick={()=>setSelected(item.id)}><span className="room-artifact-icon">▤</span><span><strong>{item.label}</strong><small>{item.detail}</small></span><b>{selected===item.id?"SELECTED":"PICK UP"}</b></button>)}</section>
        <section className="room-trays"><div className="room-section-label">EVIDENCE TRAYS / SELECT A DESTINATION</div>{room.bins.map(bin=><button key={bin.id} className="room-tray" onClick={()=>place(bin.id)}><span><strong>{bin.label}</strong><small>{bin.note}</small></span><b>FILE HERE ↘</b><div className="room-tray-items">{room.items.filter(item=>sorted[item.id]===bin.id).map(item=><span key={item.id}>{item.label}</span>)}</div></button>)}</section>
      </div>
      <div className="room-entry-feedback" aria-live="polite"><span>WORKBENCH STATUS</span><p>{feedback}</p></div>
      {complete&&<div className="room-entry-finish"><div><strong>ROOM WORK COMPLETE</strong><p>All artifacts are organized. You are ready to enter the full investigation.</p></div><button className="primary-button" onClick={finish}>ENTER THE MISSION ↗</button></div>}
    </section>
    <footer className="game-footer"><span>BREACH / FICTIONAL TRAINING ENVIRONMENT</span><span>HANDS-ON REINFORCEMENT · NO LIVE SYSTEMS</span></footer>
  </main>;
}
