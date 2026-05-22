import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { arcTestnet } from "./wagmi";
import { useState } from "react";

const ADDR = (import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`) || "0x0000000000000000000000000000000000000000";
const ABI = [
  { name: "claimBadge", type: "function", stateMutability: "nonpayable", inputs: [{ name: "badgeId", type: "uint256" }], outputs: [] },
  { name: "getAllBadges", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "tuple[]", components: [
    { name: "id", type: "uint256" }, { name: "name", type: "string" }, { name: "description", type: "string" }, { name: "emoji", type: "string" }, { name: "totalClaimed", type: "uint256" }
  ]}] },
  { name: "hasClaimed", type: "function", stateMutability: "view", inputs: [{ name: "", type: "address" }, { name: "", type: "uint256" }], outputs: [{ name: "", type: "bool" }] },
  { name: "getMyBadges", type: "function", stateMutability: "view", inputs: [{ name: "user", type: "address" }], outputs: [{ name: "", type: "uint256[]" }] },
  { name: "totalClaims", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
] as const;

export default function App() {
  const { isConnected, address } = useAccount();
  const [claimingId, setClaimingId] = useState<number | null>(null);
  const { data: hash, isPending, writeContract, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const { data: badges, refetch } = useReadContract({ address: ADDR, abi: ABI, functionName: "getAllBadges", query: { refetchInterval: 15000 } });
  const { data: myBadges, refetch: refetchMy } = useReadContract({ address: ADDR, abi: ABI, functionName: "getMyBadges", args: [address!], query: { enabled: !!address, refetchInterval: 15000 } });
  const { data: total } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalClaims" });

  if (isSuccess) { refetch(); refetchMy(); setClaimingId(null); }

  const badgeList = (badges as any[] | undefined) ?? [];
  const myBadgeIds = (myBadges as bigint[] | undefined)?.map(b => Number(b)) ?? [];

  return (
    <div className="min-h-screen bg-[#080b14]">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-150px] left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-[#ef4444]/6 blur-[120px]" />
      </div>
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/10 sticky top-0 z-50 bg-[#080b14]/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏅</span>
          <span className="font-bold text-white text-lg">onchain<span className="text-[#ef4444]">Badge</span></span>
          <span className="hidden sm:block text-xs text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded-full border border-slate-700">Arc Testnet</span>
        </div>
        <ConnectButton showBalance={false} chainStatus="icon" accountStatus="avatar" />
      </header>
      <main className="relative z-10 max-w-xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🏅</div>
          <h1 className="text-4xl font-black text-white mb-3">Claim <span className="text-[#ef4444]">Badges</span></h1>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">Earn on-chain achievement badges on Arc. Show off your crypto journey.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[{ label: "Total Claims", value: total?.toString() ?? "—", icon: "🏅" }, { label: "Your Badges", value: isConnected ? myBadgeIds.length.toString() : "—", icon: "✨" }].map(s => (
            <div key={s.label} className="bg-slate-900/60 border border-white/8 rounded-xl px-4 py-3 text-center">
              <div className="text-lg mb-0.5">{s.icon}</div>
              <div className="text-white font-bold text-lg">{s.value}</div>
              <div className="text-slate-500 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3">
          {badgeList.map((badge: any, i: number) => {
            const claimed = myBadgeIds.includes(i);
            const isMyClaiming = claimingId === i && (isPending || isConfirming);
            return (
              <div key={i} className={`bg-slate-900/70 border rounded-xl p-4 flex items-center gap-4 transition-all ${claimed ? "border-[#ef4444]/40 bg-[#ef4444]/5" : "border-white/8 hover:border-white/20"}`}>
                <span className="text-3xl">{badge.emoji}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-bold text-sm">{badge.name}</span>
                    {claimed && <span className="text-xs bg-[#ef4444]/20 text-[#ef4444] px-2 py-0.5 rounded-full">Claimed ✓</span>}
                  </div>
                  <p className="text-slate-400 text-xs mt-0.5">{badge.description}</p>
                  <p className="text-slate-600 text-xs mt-0.5">{badge.totalClaimed.toString()} claimed</p>
                </div>
                {!claimed && isConnected && (
                  <button onClick={() => { setClaimingId(i); writeContract({ address: ADDR, abi: ABI, functionName: "claimBadge", args: [BigInt(i)] }); }}
                    disabled={isMyClaiming}
                    className="px-3 py-1.5 rounded-lg bg-[#ef4444] text-white text-xs font-bold hover:bg-[#f87171] disabled:opacity-50 transition-all flex items-center gap-1">
                    {isMyClaiming ? <svg className="spinner w-3 h-3 border-2 border-current border-t-transparent rounded-full" viewBox="0 0 24 24" /> : "Claim"}
                  </button>
                )}
                {!isConnected && <span className="text-slate-600 text-xs">Connect wallet</span>}
              </div>
            );
          })}
          {badgeList.length === 0 && <div className="text-center py-12 text-slate-500"><p>Loading badges...</p></div>}
        </div>
        {error && <p className="mt-3 text-red-400 text-xs text-center">{error.message?.includes("User rejected") ? "Cancelled" : error.message?.slice(0, 80)}</p>}
        <footer className="mt-12 text-center text-xs text-slate-600">
          <p>Built on <a href="https://arc.network" className="hover:text-slate-400">Arc Network</a> · Chain ID {arcTestnet.id}</p>
        </footer>
      </main>
    </div>
  );
}
