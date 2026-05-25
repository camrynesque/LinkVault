import { useState, useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { formatDistanceToNow, shortAddr } from "./utils";

const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ABI = [
  { name: "save", type: "function", stateMutability: "nonpayable", inputs: [{ name: "url", type: "string" }, { name: "title", type: "string" }, { name: "note", type: "string" }, { name: "tag", type: "string" }, { name: "isPublic", type: "bool" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "getMyLinks", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256[]" }] },
  { name: "getLink", type: "function", stateMutability: "view", inputs: [{ name: "id", type: "uint256" }], outputs: [{ name: "", type: "tuple", components: [{ name: "saver", type: "address" }, { name: "url", type: "string" }, { name: "title", type: "string" }, { name: "note", type: "string" }, { name: "tag", type: "string" }, { name: "isPublic", type: "bool" }, { name: "savedAt", type: "uint256" }] }] },
  { name: "getPublicRecent", type: "function", stateMutability: "view", inputs: [{ name: "count", type: "uint256" }], outputs: [{ name: "", type: "tuple[]", components: [{ name: "saver", type: "address" }, { name: "url", type: "string" }, { name: "title", type: "string" }, { name: "note", type: "string" }, { name: "tag", type: "string" }, { name: "isPublic", type: "bool" }, { name: "savedAt", type: "uint256" }] }] },
  { name: "totalLinks", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
] as const;

const ACCENT = "#c084fc";
const TAGS = ["🔖 Bookmark", "📰 Article", "🛠️ Tool", "🎥 Video", "📚 Resource", "🔬 Research", "💡 Idea", "🌐 Other"];
const TAG_COLORS: Record<string, string> = { "🔖 Bookmark": "#c084fc", "📰 Article": "#60a5fa", "🛠️ Tool": "#4ade80", "🎥 Video": "#f472b6", "📚 Resource": "#fbbf24", "🔬 Research": "#38bdf8", "💡 Idea": "#fb923c", "🌐 Other": "#94a3b8" };

function LinkCard({ link, isOwn }: { link: any; isOwn?: boolean }) {
  return (
    <div style={{ background: "#1e293b", borderRadius: 10, padding: "14px 16px", marginBottom: 8, borderLeft: `3px solid ${TAG_COLORS[link.tag] ?? ACCENT}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: TAG_COLORS[link.tag] ?? ACCENT, fontWeight: 700 }}>{link.tag}</span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {!link.isPublic && <span style={{ fontSize: 10, color: "#64748b" }}>🔒 Private</span>}
          <span style={{ fontSize: 11, color: "#475569" }}>{formatDistanceToNow(Number(link.savedAt))}</span>
        </div>
      </div>
      <a href={link.url} target="_blank" rel="noopener noreferrer" style={{ color: ACCENT, fontWeight: 700, fontSize: 14, textDecoration: "none", display: "block", marginBottom: 2 }}>
        {link.title || link.url}
      </a>
      <div style={{ fontSize: 11, color: "#475569", marginBottom: 4, wordBreak: "break-all" }}>{link.url.length > 60 ? link.url.slice(0, 60) + "..." : link.url}</div>
      {link.note && <div style={{ color: "#94a3b8", fontSize: 12, fontStyle: "italic" }}>{link.note}</div>}
      {!isOwn && <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>by {shortAddr(link.saver)}</div>}
    </div>
  );
}

export default function App() {
  const { address } = useAccount();
  const [tab, setTab] = useState<"public" | "mine" | "save">("public");
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [tag, setTag] = useState(TAGS[0]);
  const [isPublic, setIsPublic] = useState(true);
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { writeContract, isPending } = useWriteContract();
  const { isSuccess } = useWaitForTransactionReceipt({ hash: txHash });
  const { data: total, refetch } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalLinks" });
  const { data: publicLinks, refetch: refetchPublic } = useReadContract({ address: ADDR, abi: ABI, functionName: "getPublicRecent", args: [BigInt(20)] });
  const { data: myIds, refetch: refetchMy } = useReadContract({ address: ADDR, abi: ABI, functionName: "getMyLinks", query: { enabled: !!address } });

  useEffect(() => { if (isSuccess) { refetch(); refetchPublic(); refetchMy(); setUrl(""); setTitle(""); setNote(""); setTxHash(undefined); setTab(isPublic ? "public" : "mine"); } }, [isSuccess]);

  const links = (publicLinks as any[]) ?? [];
  const ids = (myIds as bigint[]) ?? [];

  return (
    <div style={{ minHeight: "100vh", background: "#080b14" }}>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: ACCENT }}>🔗 LinkVault</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>{total?.toString() ?? "0"} links saved on-chain</div>
          </div>
          <ConnectButton />
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
          {(["public", "mine", "save"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: 8, borderRadius: 8, border: "none", cursor: "pointer", background: tab === t ? ACCENT : "#1e293b", color: "#fff", fontWeight: 600, fontSize: 12 }}>
              {t === "public" ? "🌐 Public" : t === "mine" ? "🔒 Mine" : "+ Save"}
            </button>
          ))}
        </div>

        {tab === "public" && (
          links.length === 0 ? <div style={{ textAlign: "center", color: "#64748b", padding: 40 }}>No public links yet.</div> :
            links.map((l: any, i: number) => <LinkCard key={i} link={l} />)
        )}

        {tab === "mine" && (
          !address ? <div style={{ textAlign: "center", color: "#64748b", padding: 40 }}>Connect wallet first</div> :
            ids.length === 0 ? <div style={{ textAlign: "center", color: "#64748b", padding: 40 }}>No saved links. Save your first link!</div> : (
              ids.map(id => <LinkDetail key={id.toString()} id={id} />)
            )
        )}

        {tab === "save" && (
          <div style={{ background: "#1e293b", borderRadius: 12, padding: 20 }}>
            {!address ? <div style={{ textAlign: "center", color: "#64748b", padding: 24 }}>Connect wallet first</div> : (
              <>
                <input value={url} onChange={e => setUrl(e.target.value)} placeholder="URL (https://...)..." style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 13, boxSizing: "border-box", marginBottom: 10 }} />
                <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title (optional)..." style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 13, boxSizing: "border-box", marginBottom: 10 }} />
                <input value={note} onChange={e => setNote(e.target.value)} placeholder="Note (optional)..." style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 13, boxSizing: "border-box", marginBottom: 10 }} />
                <div style={{ marginBottom: 10 }}>
                  <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 6 }}>Tag</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {TAGS.map(t => (
                      <button key={t} onClick={() => setTag(t)} style={{ padding: "4px 8px", background: tag === t ? ACCENT : "#0f172a", color: tag === t ? "#fff" : "#94a3b8", border: `1px solid ${tag === t ? ACCENT : "#334155"}`, borderRadius: 6, cursor: "pointer", fontSize: 11 }}>{t}</button>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                  <button onClick={() => setIsPublic(!isPublic)} style={{ padding: "6px 14px", background: isPublic ? ACCENT : "#334155", color: isPublic ? "#fff" : "#94a3b8", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
                    {isPublic ? "🌐 Public" : "🔒 Private"}
                  </button>
                  <span style={{ fontSize: 12, color: "#64748b" }}>{isPublic ? "Visible to everyone" : "Only you can see"}</span>
                </div>
                <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "save", args: [url, title, note, tag, isPublic] }, { onSuccess: h => setTxHash(h) })} disabled={!url || isPending} style={{ width: "100%", padding: 12, background: url ? ACCENT : "#334155", color: "#fff", border: "none", borderRadius: 8, cursor: url ? "pointer" : "not-allowed", fontWeight: 700, fontSize: 15 }}>
                  {isPending ? "Saving..." : isSuccess ? "✅ Saved!" : "🔗 Save Link"}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function LinkDetail({ id }: { id: bigint }) {
  const { data: link } = useReadContract({ address: ADDR, abi: ABI, functionName: "getLink", args: [id] });
  if (!link) return null;
  return <LinkCard link={link as any} isOwn />;
}
