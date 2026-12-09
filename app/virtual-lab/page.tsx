import VirtualLab from "./virtual-lab";
import type {LabMission} from "@/lib/virtual-lab/engine";
export const metadata={title:"BREACH Virtual Lab | PowerShell Training Workstation",description:"A safe, browser-based PowerShell-style training workstation."};
const allowed:LabMission[]=["mission-1","mission-2","mission-3","mission-4","mission-5"];
export default async function VirtualLabPage({searchParams}:{searchParams:Promise<{mission?:string}>}){const params=await searchParams;const mission=allowed.includes(params.mission as LabMission)?params.mission as LabMission:"mission-1";return <VirtualLab mission={mission}/>}