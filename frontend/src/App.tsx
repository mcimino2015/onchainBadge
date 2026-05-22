import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { arcTestnet } from "./wagmi";

const ADDR = (import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`) || "0x0000000000000000000000000000000000000000";
const ABI = [
  { name: "claimBadge", type: "function", stateMutability: "nonpayable", inputs: [{ name: "badgeId", type: "uint256" }], outputs: [] },
  { name: "getBadge", type: "function", stateMutability: "view", inputs: [{ name: "badgeId", type: "uint256" }],
    outputs: [{ name: "", type: "tuple", components: [{ name: "name", type: "string" }, { name: "description", type: "string" }, { name: "emoji", type: "string" }, { name: "totalClaimed", type: "uint256" }] }] },
  { name: "hasClaimed", type: "function", stateMutability: "view", inputs: [{ name: "", type: "uint256" }, { name: "", type: "address" }], outputs: [{ name: "", type: "bool" }] },
  { name: "totalBadges", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
] as const;

const BADGE_IDS = [0,1,2,3,4,5,6,7];

export default function App() {
  const { isConnected, address } = useAccount();
  const [claiming, setClaiming] = useState<number|null>(null);
  const [claimedLocal, setClaimedLocal] = useState<Record<number,boolean>>({});
  const { data: hash, isPending, writeContract, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const b0=useReadContract({address:ADDR,abi:ABI,functionName:"getBadge",args:[BigInt(0)]});
  const b1=useReadContract({address:ADDR,abi:ABI,functionName:"getBadge",args:[BigInt(1)]});
  const b2=useReadContract({address:ADDR,abi:ABI,functionName:"getBadge",args:[BigInt(2)]});
  const b3=useReadContract({address:ADDR,abi:ABI,functionName:"getBadge",args:[BigInt(3)]});
  const b4=useReadContract({address:ADDR,abi:ABI,functionName:"getBadge",args:[BigInt(4)]});
  const b5=useReadContract({address:ADDR,abi:ABI,functionName:"getBadge",args:[BigInt(5)]});
  const b6=useReadContract({address:ADDR,abi:ABI,functionName:"getBadge",args:[BigInt(6)]});
  const b7=useReadContract({address:ADDR,abi:ABI,functionName:"getBadge",args:[BigInt(7)]});
  const badges=[b0,b1,b2,b3,b4,b5,b6,b7].map(b=>b.data as any);
  const c0=useReadContract({address:ADDR,abi:ABI,functionName:"hasClaimed",args:[BigInt(0),address!],query:{enabled:!!address}});
  const c1=useReadContract({address:ADDR,abi:ABI,functionName:"hasClaimed",args:[BigInt(1),address!],query:{enabled:!!address}});
  const c2=useReadContract({address:ADDR,abi:ABI,functionName:"hasClaimed",args:[BigInt(2),address!],query:{enabled:!!address}});
  const c3=useReadContract({address:ADDR,abi:ABI,functionName:"hasClaimed",args:[BigInt(3),address!],query:{enabled:!!address}});
  const c4=useReadContract({address:ADDR,abi:ABI,functionName:"hasClaimed",args:[BigInt(4),address!],query:{enabled:!!address}});
  const c5=useReadContract({address:ADDR,abi:ABI,functionName:"hasClaimed",args:[BigInt(5),address!],query:{enabled:!!address}});
  const c6=useReadContract({address:ADDR,abi:ABI,functionName:"hasClaimed",args:[BigInt(6),address!],query:{enabled:!!address}});
  const c7=useReadContract({address:ADDR,abi:ABI,functionName:"hasClaimed",args:[BigInt(7),address!],query:{enabled:!!address}});
  const claimedStatus=[c0,c1,c2,c3,c4,c5,c6,c7].map(c=>c.data as boolean|undefined);
  const { data: total } = useReadContract({address:ADDR,abi:ABI,functionName:"totalBadges"});
  if(isSuccess&&claiming!==null){setClaimedLocal(cl=>({...cl,[claiming]:true}));setClaiming(null);}
  const isLoading=isPending||isConfirming;
  return (
    <div className="min-h-screen bg-[#080b14]">
      <div className="fixed inset-0 pointer-events-none overflow-hidden"><div className="absolute top-[-150px] left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-[#ef4444]/6 blur-[120px]" /></div>
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/10 sticky top-0 z-50 bg-[#080b14]/80 backdrop-blur-sm">
        <div className="flex items-center gap-2"><span className="text-2xl">🏅</span><span className="font-bold text-white text-lg">onchain<span className="text-[#ef4444]">Badge</span></span><span className="hidden sm:block text-xs text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded-full border border-slate-700">Arc Testnet</span></div>
        <ConnectButton showBalance={false} chainStatus="icon" accountStatus="avatar" />
      </header>
      <main className="relative z-10 max-w-xl mx-auto px-4 py-8">
        <div className="text-center mb-8"><div className="text-6xl mb-4">🏅</div><h1 className="text-4xl font-black text-white mb-3">Earn <span className="text-[#ef4444]">Badges</span></h1><p className="text-slate-400 text-sm">Claim on-chain achievement badges on Arc. Yours forever.</p></div>
        <div className="grid grid-cols-2 gap-3 mb-6">{[{label:"Total Badges",value:total?.toString()??"8",icon:"🏅"},{label:"Network",value:"Arc Testnet",icon:"⛓️"}].map(s=>(<div key={s.label} className="bg-slate-900/60 border border-white/8 rounded-xl px-4 py-3 text-center"><div className="text-lg mb-0.5">{s.icon}</div><div className="text-white font-bold text-lg">{s.value}</div><div className="text-slate-500 text-xs mt-0.5">{s.label}</div></div>))}</div>
        <div className="grid grid-cols-2 gap-3">
          {BADGE_IDS.map(id=>{
            const badge=badges[id]; const isClaimed=claimedLocal[id]||claimedStatus[id]===true;
            return(<div key={id} className={"bg-slate-900/70 border rounded-2xl p-4 flex flex-col items-center gap-2 transition-all "+(isClaimed?"border-[#ef4444]/40 bg-[#ef4444]/5":"border-white/8")}>
              <div className="text-4xl">{badge?.emoji||"🏅"}</div>
              <p className="text-white font-bold text-sm text-center">{badge?.name||("Badge #"+id)}</p>
              <p className="text-slate-500 text-xs text-center">{badge?.description||"—"}</p>
              <p className="text-slate-600 text-xs">{badge?(Number(badge.totalClaimed)+" claimed"):"—"}</p>
              {isClaimed?(<div className="w-full py-2 rounded-xl text-center text-xs font-bold text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/30">Claimed!</div>):
              (<button onClick={()=>{if(isConnected&&!isLoading){setClaiming(id);writeContract({address:ADDR,abi:ABI,functionName:"claimBadge",args:[BigInt(id)]});}}} disabled={!isConnected||isLoading} className="w-full py-2 rounded-xl text-xs font-bold bg-[#ef4444] text-white hover:bg-[#f87171] active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-1">{isLoading&&claiming===id?<><svg className="spinner w-3 h-3 border-2 border-current border-t-transparent rounded-full" viewBox="0 0 24 24" />Claiming...</>:"Claim Badge"}</button>)}
            </div>);
          })}
        </div>
        {error&&<p className="mt-4 text-red-400 text-xs text-center">{error.message?.includes("User rejected")?"Cancelled":error.message?.slice(0,80)}</p>}
        {!isConnected&&<p className="mt-4 text-slate-500 text-sm text-center">Connect wallet to claim badges</p>}
        <footer className="mt-12 text-center text-xs text-slate-600"><p>Built on <a href="https://arc.network" className="hover:text-slate-400">Arc Network</a> · Chain ID {arcTestnet.id}</p></footer>
      </main>
    </div>
  );
}
