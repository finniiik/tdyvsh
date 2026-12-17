import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import card from "@/assets/postcard_birthday.webp";

export const Route = createFileRoute("/hbandr3")({
  head: () => ({ meta: [{ title: "для Андрея" }, { name: "robots", content: "noindex, nofollow, noarchive" }] }),
  component: Page,
});

const WB_URL = "https://c--7cb7fba5-f148-4b15-b538-00202ef2d034-prod.lovable.cloud", WB_KEY = "sb_publishable_viKPMrsBTuk1IqaYHNgLoA_OjRUuNJv";
type Wish = { player_id: string; nick: string; wish: string };

const CSS = `
@keyframes hbfall { from { opacity: 0; transform: translateY(-60vh) rotate(calc(var(--r) * 6)) scale(.6); } to { opacity: 1; transform: rotate(var(--r)); } }
.hb-letter { animation: hbfall .9s cubic-bezier(.22,1,.36,1) both; background: #fdf0c4; color: #7a2323; border: 2.5px solid #cf3b3b; border-radius: 6px; box-shadow: 0 4px 0 #cf3b3b; padding: 14px 16px; break-inside: avoid; margin-bottom: 16px; }
.hb-letter p { background: repeating-linear-gradient(transparent 0 25px, rgba(207,59,59,.25) 25px 26px); line-height: 26px; white-space: pre-wrap; overflow-wrap: anywhere; }
.hb-card { width: min(16rem, 70vw); border-radius: 10px; transition: transform .3s; cursor: pointer; }
.hb-card:hover { transform: rotate(-2deg) scale(1.03); }
@keyframes hbwig { 0%,100% { rotate: -2deg; } 50% { rotate: 2deg; } }
.hb-wig { animation: hbwig 1.6s ease-in-out infinite; }
`;

function Page() {
  const [pass, setPass] = useState(""); const [rows, setRows] = useState<Wish[] | null>(null);
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false); const [open, setOpen] = useState(false);
  const enter = async () => {
    if (!pass || busy) return; setBusy(true); setMsg("");
    try {
      const r = await fetch(`${WB_URL}/rest/v1/rpc/list_birthday_wishes`, { method: "POST", headers: { apikey: WB_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_pass: pass.trim() }) });
      if (!r.ok) setMsg(r.status === 401 || r.status === 403 ? "неверный пароль" : "не получилось, попробуй ещё");
      else setRows(((await r.json()) as Wish[]).sort((a, b) => Number(b.player_id === "307345") - Number(a.player_id === "307345")));
    } catch { setMsg("нет связи, попробуй ещё"); }
    setBusy(false);
  };
  return (
    <main className="min-h-dvh p-4 flex flex-col items-center gap-5 text-foreground">
      <style>{CSS}</style>
      {!rows ? (
        <div className="pill p-5 m-auto w-full max-w-xs flex flex-col gap-3 text-center">
          <p className="text-lg">секретная папка</p>
          <input type="password" autoFocus placeholder="пароль" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") enter(); }}
            className="w-full min-w-0 rounded-md border-2 border-border bg-card px-2 py-1 text-card-foreground" />
          <button onClick={enter} disabled={busy} className="xpbtn px-4 py-1.5 text-primary-foreground">{busy ? "открываю..." : "войти"}</button>
          {msg && <p className="text-sm">{msg}</p>}
        </div>
      ) : (
        <>
          <div className="pill p-5 max-w-xl text-center text-lg leading-relaxed mt-4">
            Привет Андрей! С прошедшим уже тебя дней рождения, я тут попросил своих ребят, папищиков написать тебе пожелания. Ребята были счастливы такой возможности, поэтому советую прочитать каждое письмо!
          </div>
          <button type="button" onClick={() => setOpen(true)} aria-label="открыть открытку" className={open ? "" : "hb-wig"}>
            <img src={card} alt="Открытка Happy Birthday" className="hb-card" />
          </button>
          {!open ? <p className="text-sm opacity-80">нажми на открытку</p> : (
            <>
              <p className="text-sm opacity-80">писем: {rows.length}</p>
              <div className="w-full max-w-5xl columns-1 sm:columns-2 lg:columns-3 gap-4 pb-10">
                {rows.map((w, i) => (
                  <article key={w.player_id + i} className="hb-letter" style={{ ["--r" as string]: `${((i * 37) % 7) - 3}deg`, animationDelay: `${i * 70}ms` }}>
                    <p>{w.wish}</p>
                    <div className="mt-3 text-right text-sm" style={{ color: "#cf3b3b" }}>
                      <div>от кого: <b>{w.nick}</b></div>
                      {w.player_id === "307345" && <div className="mt-1">художница открытки, чиби-скинов и кликеров</div>}
                      <div>кому: <b>Андрею</b></div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </main>
  );
}
