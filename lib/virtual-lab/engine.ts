export type LabMission = "mission-1" | "mission-2" | "mission-3" | "mission-4" | "mission-5";
export type LabFile = { name: string; content: string };
type Host = { hostname: string; user: string; prompt: string; files: Record<string, LabFile>; processes: string[]; connections: string[]; events: string[] };
const data: Record<LabMission, Record<string, LabFile>> = {
"mission-1":{
"C:/Users/Analyst/incident-notes.txt":{name:"incident-notes.txt",content:"BREACH INCIDENT 2026-0417\n08:42 - Unexpected payroll sign-in.\n08:47 - Employee opened an unexpected attachment.\n08:49 - Endpoint alert reported an unknown program.\n09:03 - Workstation contacted 198.51.100.24.\nInvestigator note: preserve evidence before cleanup."},
"C:/Users/Analyst/Downloads/suspicious-email.eml":{name:"suspicious-email.eml",content:"From: Payroll Services <payroll-update@district-payroll.example>\nReply-To: payroll-helpdesk@external-mail.example\nSubject: ACTION REQUIRED: Payroll account review\nAttachment: Payroll_Update.pdf.exe\nPlease verify your account before 3:00 PM.\nFictional training message. Do not open attachments."},
"C:/Users/Analyst/Downloads/endpoint-alert.txt":{name:"endpoint-alert.txt",content:"ENDPOINT ALERT / SIMULATED\nHost: WS-07\nTime: 08:49:16\nFile: Payroll_Update.pdf.exe\nParent process: explorer.exe\nAction: unknown executable launched\nOutbound destination: 198.51.100.24:443\nStatus: QUARANTINE RECOMMENDED"},
"C:/Users/Analyst/Evidence/known-good-hash.txt":{name:"known-good-hash.txt",content:"Evidence reference: incident-notes.txt\nSHA256: 6E8F2D4A91B7C0D3E5F619283A4B5C6D7E8F901234567890ABCDEF1234567890"}
},
"mission-2":{
"C:/Users/Analyst/Certificates/suspicious-site.txt":{name:"suspicious-site.txt",content:"HOST: roobank-login.example\nEXPECTED HOST: roobank.example\nCERTIFICATE SUBJECT: roobank-login.example\nISSUER: Northstar Intermediate CA 02\nCHAIN STATUS: VALID FOR THE PRESENTED HOST\nA valid certificate does not prove the site belongs to RooBank."},
"C:/Users/Analyst/Certificates/trust-chain.txt":{name:"trust-chain.txt",content:"Leaf: login.roobank.example\n Issued by: Northstar Intermediate CA 02\nIntermediate: Northstar Intermediate CA 02\n Issued by: Northstar Root CA\nRoot: Northstar Root CA\n Trust store: NOT PRESENT on this workstation\nResult: chain cannot be anchored to a trusted root."}
},
"mission-3":{
"C:/Users/Analyst/Evidence/file-report.txt":{name:"file-report.txt",content:"FILE: archive-photo.png\nTYPE: PNG image\nSIZE: 248 KB\nCREATED: 2026-04-17 08:51\nMETADATA COMMENT: check the old archive index\nSHA256: 2F3A5C7D9E1029384756AABBCCDDEEFF00112233445566778899AABBCCDDEEFF"},
"C:/Users/Analyst/Evidence/recovered-note.txt":{name:"recovered-note.txt",content:"01001000 01001001 01000100 01000100 01000101 01001110\n\nHint: each group is an 8-bit character. Convert binary to text."}
},
"mission-4":{
"C:/Users/Analyst/Network/firewall-events.txt":{name:"firewall-events.txt",content:"08:51 WS-07 -> 198.51.100.24:443 ALLOW\n08:56 WS-07 -> FILE-02:445 ALLOW\n08:58 FILE-02 -> DC-01:3389 ALLOW\n09:01 WS-07 -> PRINT-04:9100 ALLOW\n09:03 FILE-02 -> 203.0.113.77:443 DENY"},
"C:/Users/Analyst/Network/net-summary.txt":{name:"net-summary.txt",content:"Known devices: WS-07, FILE-02, DC-01, PRINT-04\nExpected: WS-07 may reach print service.\nUnexpected: WS-07 initiated SMB to FILE-02 after the suspicious attachment.\nReview: privileged remote access from FILE-02 to DC-01."}
},
"mission-5":{
"C:/Users/Analyst/Response/response-plan.txt":{name:"response-plan.txt",content:"1. Identify affected systems and accounts.\n2. Contain affected hosts and disable compromised access.\n3. Preserve evidence and record actions.\n4. Remove malicious files and persistence.\n5. Restore from verified clean backups.\n6. Monitor and document lessons learned."},
"C:/Users/Analyst/Response/affected-systems.txt":{name:"affected-systems.txt",content:"CONFIRMED: WS-07\nPOSSIBLE: FILE-02\nUNDER REVIEW: DC-01\nDo not restore until scope and persistence checks are complete."}
}};
const folders:Record<LabMission,string[]> = {
"mission-1":["C:/Users/Analyst","C:/Users/Analyst/Downloads","C:/Users/Analyst/Documents","C:/Users/Analyst/Evidence"],
"mission-2":["C:/Users/Analyst","C:/Users/Analyst/Certificates","C:/Users/Analyst/Documents"],
"mission-3":["C:/Users/Analyst","C:/Users/Analyst/Evidence","C:/Users/Analyst/Images","C:/Users/Analyst/Documents"],
"mission-4":["C:/Users/Analyst","C:/Users/Analyst/Network","C:/Users/Analyst/Logs","C:/Users/Analyst/Documents"],
"mission-5":["C:/Users/Analyst","C:/Users/Analyst/Response","C:/Users/Analyst/Evidence","C:/Users/Analyst/Documents"]};
export function createHost(mission:LabMission):Host{return {hostname:mission==="mission-4"?"NOC-WS-04":mission==="mission-5"?"IR-LEAD-01":"WS-07",user:"Analyst",prompt:"C:/Users/Analyst",files:data[mission],processes:["explorer.exe","powershell.exe","Teams.exe","MsMpEng.exe","Payroll_Update.pdf.exe"],connections:["10.0.4.27:49722 -> 198.51.100.24:443 ESTABLISHED","10.0.4.27:49730 -> 10.0.4.12:445 ESTABLISHED","10.0.4.27:49740 -> 10.0.4.8:3389 TIME_WAIT"],events:["08:42:03 Security 4624 Successful logon - payroll.user","08:44:51 Security 4625 Failed logon - payroll.user","08:49:16 Defender 1116 Suspicious file detected","08:51:02 System 7045 Unexpected service installation (simulated)"]};}
export function executeCommand(raw:string,host:Host):{output:string;cwd?:string}{
const input=raw.trim();if(!input)return {output:""};const [first,...rest]=input.split(/\s+/);const cmd=first.toLowerCase();const arg=rest.join(" ").replace(/^["']|["']$/g,"");
const norm=(p:string)=>{let s=p.startsWith("C:/")?p:p.startsWith("/")?"C:"+p:host.prompt+"/"+p;s=s.replace(/\\/g,"/");const parts:string[]=[];s.split("/").forEach(x=>{if(x==="..")parts.pop();else if(x&&x!==".")parts.push(x);});return parts.join("/");};
if(["help","get-help"].includes(cmd))return {output:"BREACH PowerShell Training Shell\nGet-ChildItem (dir, ls)   List files\nGet-Location (pwd)       Show current folder\nSet-Location (cd)        Change folder\nGet-Content (cat, type)  Read a text file\nGet-Process              View running processes\nGet-NetTCPConnection     View simulated connections\nGet-FileHash             Calculate an illustrative training hash\nipconfig                 Show simulated network settings\nnetstat -ano             Show active connections\nGet-WinEvent             Review simulated event records\nClear-Host (cls)         Clear the terminal\nhelp                     Show this command list\n\nCommands run only in this browser simulation."};
if(["clear-host","cls","clear"].includes(cmd))return {output:"__CLEAR__"};
if(["get-location","pwd"].includes(cmd))return {output:"Path\n----\n"+host.prompt};
if(cmd==="whoami")return {output:"breach\\"+host.user};
if(cmd==="hostname")return {output:host.hostname};
if(["get-childitem","dir","ls"].includes(cmd)){const target=arg?norm(arg):host.prompt;const names=new Set<string>();(Object.keys(folders).map(k=>folders[k as LabMission]).flat().filter(d=>d.startsWith(target+"/")).map(d=>d.slice(target.length+1).split("/")[0])).forEach(n=>names.add(n));Object.entries(host.files).filter(([p])=>p.slice(0,p.lastIndexOf("/"))===target).forEach(([,f])=>names.add(f.name));if(!names.size)return {output:"Get-ChildItem : Cannot find path '"+target+"'."};return {output:"\n    Directory: "+target+"\n\nMode                 Name\n----                 ----\n"+[...names].sort().map(n=>((folders as any)[n]?"d----":"-a---")+"                "+n).join("\n")};}
if(["set-location","cd"].includes(cmd)){if(!arg)return {output:"Set-Location : A path is required."};const target=norm(arg);const known=Object.values(folders).flat().includes(target);if(!known)return {output:"Set-Location : Cannot find path '"+target+"'."};return {output:"",cwd:target};}
if(["get-content","cat","type"].includes(cmd)){if(!arg)return {output:"Get-Content : Please provide a file name."};const file=host.files[norm(arg)];return {output:file?file.content:"Get-Content : Cannot find path '"+norm(arg)+"'."};}
if(cmd==="get-process")return {output:"Handles  NPM(K)    PM(M)      CPU(s)     Id  ProcessName\n-------  ------    -----      ------     --  -----------\n"+host.processes.map((p,i)=>"  412      24       86.2       12.4    "+(2100+i)+"  "+p.replace(".exe","")).join("\n")};
if(["get-nettcpconnection","netstat"].includes(cmd))return {output:"LocalAddress:Port       RemoteAddress:Port      State\n-----------------       ------------------      -----\n"+host.connections.join("\n")};
if(cmd==="ipconfig")return {output:"Windows IP Configuration\n\nEthernet adapter Training-LAN:\n   IPv4 Address . . . . . . . . . : 10.0.4.27\n   Subnet Mask  . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . : 10.0.4.1\n\nSIMULATION: no real network exists."};
if(cmd==="ping")return {output:"Pinging "+(arg||"host")+" with 32 bytes of data:\nReply from 10.0.4.1: bytes=32 time<1ms TTL=64\nTraining simulation only. No packets were sent."};
if(["get-winevent","wevtutil"].includes(cmd))return {output:"TimeCreated          Provider       Event\n-----------          --------       -----\n"+host.events.join("\n")};
if(cmd==="get-filehash"){const file=host.files[norm(arg)];if(!file)return {output:"Get-FileHash : File not found. Use Get-ChildItem to locate a file."};let hash=2166136261;for(let i=0;i<file.content.length;i++)hash=Math.imul(hash^file.content.charCodeAt(i),16777619);const hex=(hash>>>0).toString(16).toUpperCase().padStart(8,"0").repeat(8);return {output:"Algorithm  Hash                                                                  Path\n---------  ----                                                                  ----\nSHA256     "+hex+"  "+norm(arg)+"\n\nIllustrative training hash, not a production SHA-256 calculation."};}
return {output:"'"+first+"' is not recognized in this BREACH training shell. Type 'help' for supported commands."};
}