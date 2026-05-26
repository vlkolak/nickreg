import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ABI = [
  { name: "register", type: "function", stateMutability: "nonpayable", inputs: [{ name: "name", type: "string" }, { name: "data", type: "string" }], outputs: [{ type: "uint256" }] },
  { name: "getEntry", type: "function", stateMutability: "view", inputs: [{ name: "id", type: "uint256" }], outputs: [{ name: "owner", type: "address" }, { name: "name", type: "string" }, { name: "data", type: "string" }, { name: "createdAt", type: "uint256" }] },
  { name: "getMyEntries", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256[]" }] },
  { name: "totalEntries", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;
const s: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#080b14", color: "#e2e8f0", fontFamily: "Inter,sans-serif", padding: "24px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 },
  title: { fontSize: 24, fontWeight: 700, color: "#a78bfa" },
  tabs: { display: "flex", gap: 8, marginBottom: 24 },
  tab: (a: boolean) => ({ padding: "8px 20px", borderRadius: 8, border: "none", cursor: "pointer", background: a ? "#a78bfa" : "#1e2533", color: a ? "#000" : "#94a3b8", fontWeight: 600 }),
  card: { background: "#111827", borderRadius: 12, padding: 20, marginBottom: 16, border: "1px solid #1e2533" },
  label: { display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 },
  input: { width: "100%", background: "#1e2533", border: "1px solid #374151", borderRadius: 8, padding: "10px 14px", color: "#e2e8f0", fontSize: 14, boxSizing: "border-box" as const, marginBottom: 14 },
  btn: { background: "#a78bfa", color: "#000", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 14, marginRight: 8 },
};
function EntryCard({ id }: { id: bigint }) {
  const { data } = useReadContract({ address: ADDR, abi: ABI, functionName: "getEntry", args: [id] });
  if (!data) return null;
  const [owner, name, entryData, createdAt] = data as [string, string, string, bigint];
  return (
    <div style={s.card}>
      <div style={{ fontWeight: 700 }}>📋 {name}</div>
      <div style={{ fontSize: 13, color: "#94a3b8", margin: "6px 0" }}>{entryData}</div>
      <div style={{ fontSize: 11, color: "#64748b" }}>{owner.slice(0, 12)}... • {new Date(Number(createdAt) * 1000).toLocaleDateString()}</div>
    </div>
  );
}
export default function App() {
  const { isConnected } = useAccount();
  const [tab, setTab] = useState<"browse" | "mine" | "register">("browse");
  const [form, setForm] = useState({ name: "", data: "" });
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: confirming } = useWaitForTransactionReceipt({ hash });
  const { data: myEntries } = useReadContract({ address: ADDR, abi: ABI, functionName: "getMyEntries" });
  const { data: total } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalEntries" });
  const allIds = total ? Array.from({ length: Number(total) }, (_, i) => BigInt(i)) : [];
  return (
    <div style={s.page}>
      <div style={s.header}>
        <div><div style={s.title}>📋 NickReg</div><div style={{ fontSize: 13, color: "#64748b" }}>On-chain registry • {total?.toString() ?? 0} entries</div></div>
        <ConnectButton />
      </div>
      {!isConnected ? <div style={{ textAlign: "center", padding: 60, color: "#64748b" }}>Connect wallet to browse or register</div> : (
        <>
          <div style={s.tabs}>
            <button style={s.tab(tab === "browse")} onClick={() => setTab("browse")}>Browse</button>
            <button style={s.tab(tab === "mine")} onClick={() => setTab("mine")}>Mine</button>
            <button style={s.tab(tab === "register")} onClick={() => setTab("register")}>Register</button>
          </div>
          {tab === "browse" && <div>{allIds.length ? [...allIds].reverse().map(id => <EntryCard key={id.toString()} id={id} />) : <div style={{ color: "#64748b", padding: 20 }}>No entries yet</div>}</div>}
          {tab === "mine" && <div>{(myEntries as bigint[])?.length ? (myEntries as bigint[]).map(id => <EntryCard key={id.toString()} id={id} />) : <div style={{ color: "#64748b", padding: 20 }}>No entries yet</div>}</div>}
          {tab === "register" && (
            <div style={s.card}>
              <div style={{ fontWeight: 700, marginBottom: 16 }}>Register Entry</div>
              <label style={s.label}>Name</label>
              <input style={s.input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="My name or handle..." />
              <label style={s.label}>Data</label>
              <input style={s.input} value={form.data} onChange={e => setForm({ ...form, data: e.target.value })} placeholder="Website, description, etc..." />
              <button style={{ ...s.btn, opacity: isPending || confirming ? 0.6 : 1 }} onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "register", args: [form.name, form.data] })} disabled={isPending || confirming}>{isPending || confirming ? "Registering..." : "Register 📋"}</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
