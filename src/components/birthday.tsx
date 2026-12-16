import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import bd0 from "@/assets/chibi_birthday_0.webp";
import bd1 from "@/assets/chibi_birthday_1.webp";
import bd2 from "@/assets/chibi_birthday_2.webp";
import cake from "@/assets/cake.webp";
import card from "@/assets/postcard_birthday.webp";

export const BD_FRAMES = [bd0, bd1, bd2];
export function birthdayPose(value: unknown): number {
  const pose = Number(value);
  return Number.isInteger(pose) && pose >= 0 && pose < BD_FRAMES.length ? pose : 0;
}
/** Пожелания принимаются до 17 декабря 12:00 по Москве. */
export const WISH_DEADLINE = Date.UTC(2026, 11, 17, 9, 0);
export const wishesOpen = (now: number) => now < WISH_DEADLINE;

// Пожелания лежат в отдельной базе этого проекта, а не в базе игроков.
const WB_URL = "https://c--7cb7fba5-f148-4b15-b538-00202ef2d034-prod.lovable.cloud", WB_KEY = "sb_publishable_viKPMrsBTuk1IqaYHNgLoA_OjRUuNJv";
async function wrpc(fn: string, args: Record<string, unknown>): Promise<{ data: any; error: unknown }> {
  try { const r = await fetch(`${WB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: WB_KEY, "Content-Type": "application/json" }, body: JSON.stringify(args) }); if (!r.ok) return { data: null, error: r.status }; return { data: await r.json(), error: null }; } catch (e) { return { data: null, error: e }; }
}

type Wish = { player_id: string; nick: string; wish: string; updated_at: string };

const loadImg = (src: string) => new Promise<HTMLImageElement | null>((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

/** Обратная сторона открытки с пожеланием — картинка того же размера, что и лицевая. */
export async function wishPng(w: Wish): Promise<Blob | null> {
  const W = 900, H = 1269, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); if (!x) return null;
  try { await document.fonts.load("40px Zaychik"); } catch {}
  const red = "#cf3b3b", paper = "#fdf0c4", ink = "#7a2323";
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H);
  x.fillStyle = red; x.fillRect(30, 26, W - 60, H - 52);
  x.fillStyle = "#ffffff";
  for (let px = 30; px <= W - 30; px += 84) for (const py of [26, H - 26]) { x.beginPath(); x.arc(px, py, 24, 0, Math.PI * 2); x.fill(); }
  for (let py = 26 + 87; py < H - 60; py += 87) for (const px of [30, W - 30]) { x.beginPath(); x.arc(px, py, 24, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = paper; x.fillRect(72, 92, W - 144, H - 184);
  const L = 120, R = W - 120;
  const img = await loadImg(cake);
  if (img) { const cw = 190, ch = cw * img.height / img.width; x.save(); x.translate(R - cw / 2, 130 + ch / 2); x.rotate(0.1); x.drawImage(img, -cw / 2, -ch / 2, cw, ch); x.restore(); }
  x.fillStyle = red; x.textAlign = "left"; x.textBaseline = "alphabetic";
  x.font = "70px Zaychik, sans-serif"; x.fillText("Андрею", L, 205);
  x.font = "38px Zaychik, sans-serif"; x.fillText("с днём рождения!", L, 262);
  const top = 340, bottom = H - 250, maxW = R - L;
  const lines = (size: number) => { x.font = `${size}px Zaychik, sans-serif`; const out: string[] = [];
    for (const para of w.wish.split(/\n+/)) { let line = "";
      for (let word of para.split(/\s+/).filter(Boolean)) {
        while (x.measureText(word).width > maxW) { let n = word.length; while (n > 1 && x.measureText(word.slice(0, n)).width > maxW) n--; if (line) { out.push(line); line = ""; } out.push(word.slice(0, n)); word = word.slice(n); }
        const t = line ? `${line} ${word}` : word; if (x.measureText(t).width > maxW && line) { out.push(line); line = word; } else line = t; }
      if (line) out.push(line); }
    return out; };
  let size = 66, ls = lines(size);
  while (size > 24 && ls.length * size * 1.35 > bottom - top) { size -= 3; ls = lines(size); }
  const lh = size * 1.35;
  x.strokeStyle = "rgba(207,59,59,.28)"; x.lineWidth = 2;
  for (let y = top + lh * 0.25; y <= bottom + 4; y += lh) { x.beginPath(); x.moveTo(L, y); x.lineTo(R, y); x.stroke(); }
  x.fillStyle = ink; x.font = `${size}px Zaychik, sans-serif`;
  ls.forEach((l, i) => x.fillText(l, L, top + lh * i));
  x.fillStyle = red; x.textAlign = "right"; x.font = "44px Zaychik, sans-serif"; x.fillText(`от: ${w.nick}`, R, H - 190);
  x.font = "28px Zaychik, sans-serif"; x.fillText(`#${w.player_id}`, R, H - 150);
  x.textAlign = "center"; x.font = "24px Zaychik, sans-serif"; x.fillStyle = "rgba(207,59,59,.7)"; x.fillText("by circleofffortune", W / 2, H - 112);
  return new Promise((res) => c.toBlob(res, "image/png"));
}

let crcT: Uint32Array | null = null;
function crc32(b: Uint8Array) {
  if (!crcT) { crcT = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; } }
  let c = ~0; for (let i = 0; i < b.length; i++) c = (crcT[(c ^ (b[i] ?? 0)) & 255] ?? 0) ^ (c >>> 8); return ~c >>> 0;
}
/** Архив без сжатия: все открытки и текст одним файлом. */
export function makeZip(files: { name: string; data: Uint8Array }[]) {
  const enc = new TextEncoder(), parts: Uint8Array[] = [], cd: Uint8Array[] = []; let off = 0, cdSize = 0;
  for (const f of files) {
    const n = enc.encode(f.name), crc = crc32(f.data), len = f.data.length;
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, len, true); h.setUint32(22, len, true); h.setUint16(26, n.length, true);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, len, true); c.setUint32(24, len, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
    parts.push(new Uint8Array(h.buffer), n, f.data); cd.push(new Uint8Array(c.buffer), n); off += 30 + n.length + len; cdSize += 46 + n.length;
  }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cd, new Uint8Array(e.buffer)] as BlobPart[], { type: "application/zip" });
}
const download = (blob: Blob, name: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const safe = (s: string) => s.replace(/[\\/:*?"<>|\s]+/g, "_").slice(0, 30) || "игрок";
const when = (s: string) => new Date(s).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
export const wishesText = (rows: Wish[]) => rows.map((w, i) => `${i + 1}. ${w.nick} (#${w.player_id}), ${when(w.updated_at)}\n${w.wish}`).join("\n\n");

function Admin() {
  const [pass, setPass] = useState(""); const [rows, setRows] = useState<Wish[] | null>(null); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const open = async (p = pass) => {
    if (!p) return; setBusy(true); const { data, error } = await wrpc("list_birthday_wishes", { p_pass: p }); setBusy(false);
    if (error || !Array.isArray(data)) { setRows(null); return setMsg(error === 403 || error === 401 ? "неверный пароль" : "не получилось загрузить"); }
    localStorage.setItem("chibi_wish_admin", p); setRows(data as Wish[]); setMsg("");
  };
  useEffect(() => { const p = localStorage.getItem("chibi_wish_admin") || ""; if (p) { setPass(p); open(p); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const one = async (w: Wish) => { const b = await wishPng(w); if (b) download(b, `пожелание-${safe(w.nick)}.png`); };
  const all = async () => {
    if (!rows?.length) return; setBusy(true); setMsg("собираю открытки...");
    const files: { name: string; data: Uint8Array }[] = [{ name: "пожелания.txt", data: new TextEncoder().encode("\uFEFF" + wishesText(rows)) }];
    for (const [i, w] of rows.entries()) { const b = await wishPng(w); if (b) files.push({ name: `${String(i + 1).padStart(3, "0")}-${safe(w.nick)}.png`, data: new Uint8Array(await b.arrayBuffer()) }); }
    download(makeZip(files), "пожелания-андрею.zip"); setBusy(false); setMsg("");
  };
  const inp = "w-full min-w-0 rounded-md border-2 border-border bg-card px-2 py-1 text-card-foreground";
  if (!rows) return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"><input className={inp} type="password" placeholder="пароль организатора" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") open(); }} />
        <button disabled={busy} onClick={() => open()} className="xpbtn px-3 py-1 text-primary-foreground">войти</button></div>
      {msg && <p className="text-sm text-center">{msg}</p>}
    </div>);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-sm"><b>пожеланий: {rows.length}</b>
        <button onClick={() => open()} disabled={busy} className="xpbtn px-2 py-0.5 text-xs text-primary-foreground">обновить</button>
        <button onClick={all} disabled={busy || !rows.length} className="xpbtn px-2 py-0.5 text-xs text-primary-foreground">скачать все png (zip)</button>
        <button onClick={() => download(new Blob(["\uFEFF" + wishesText(rows)], { type: "text/plain;charset=utf-8" }), "пожелания-андрею.txt")} disabled={!rows.length} className="xpbtn px-2 py-0.5 text-xs text-primary-foreground">текстом</button>
        <button onClick={() => { localStorage.removeItem("chibi_wish_admin"); setRows(null); setPass(""); }} className="text-xs underline ml-auto">выйти</button></div>
      {msg && <p className="text-sm text-center">{msg}</p>}
      {rows.length === 0 && <p className="text-xs opacity-70">пока пусто</p>}
      {rows.map((w) => (
        <div key={w.player_id + w.updated_at} className="pill p-2 text-sm">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-center"><span className="truncate"><b>{w.nick}</b> <span className="opacity-70">#{w.player_id} · {when(w.updated_at)}</span></span>
            <button onClick={() => one(w)} className="xpbtn px-2 py-0.5 text-xs text-primary-foreground shrink-0">png</button></div>
          <p className="whitespace-pre-wrap break-words mt-1">{w.wish}</p>
        </div>))}
    </div>);
}

function Reveal({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0); const [i, setI] = useState(0);
  useEffect(() => { const t = setTimeout(() => setStep(1), 1800); const f = setInterval(() => setI((v) => (v + 1) % 3), 450); return () => { clearTimeout(t); clearInterval(f); }; }, []);
  return createPortal(
    <div className="reveal" onClick={() => (step < 1 ? setStep(1) : onDone())}>
      {step === 0 && <div key="c" className="reveal3d flex flex-col items-center gap-2"><img src={cake} alt="тортик" className="w-48 h-48 object-contain" /><p className="text-primary-foreground">тортик для тебя!</p></div>}
      {step === 1 && <div key="k" className="reveal3d flex flex-col items-center"><img src={BD_FRAMES[i]} alt="Именинник Андрей" className="w-56 h-64 object-contain" /><p className="text-primary-foreground">новый скин: Именинник Андрей</p><p className="text-xs text-primary-foreground opacity-70">нажми, чтобы закрыть</p></div>}
    </div>, document.body);
}

export function Birthday({ onSkin }: { onSkin: () => void }) {
  const [nick, setNick] = useState(""); const [wish, setWish] = useState(""); const [sent, setSent] = useState(false);
  const [flip, setFlip] = useState(false); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState(false); const [admin, setAdmin] = useState(false); const [open, setOpen] = useState(true);
  useEffect(() => {
    setNick(localStorage.getItem("chibi_nick") || ""); const w = localStorage.getItem("chibi_bday_wish") || ""; setWish(w); setSent(!!w); setOpen(wishesOpen(Date.now()));
    if (localStorage.getItem("chibi_wish_admin")) setAdmin(true);
  }, []);
  const send = async () => {
    const n = nick.trim(), w = wish.trim();
    if (!n) return setMsg("введи свой ник");
    if (w.length < 3) { setFlip(true); return setMsg("напиши пожелание на обороте открытки"); }
    let id = localStorage.getItem("chibi_id"); if (!id) { id = String(Math.floor(100000 + Math.random() * 900000)); localStorage.setItem("chibi_id", id); }
    let sec = localStorage.getItem("chibi_secret"); if (!sec) { sec = crypto.randomUUID(); localStorage.setItem("chibi_secret", sec); }
    setBusy(true); const { data, error } = await wrpc("send_birthday_wish", { p_id: id, p_secret: sec, p_nick: n, p_wish: w }); setBusy(false);
    if (error) return setMsg("нет связи, попробуй ещё");
    if (data === "rude") { setFlip(true); return setMsg("давай без грубостей — перепиши пожелание"); }
    if (data === "closed") { setOpen(false); return setMsg("сбор пожеланий уже закрыт"); }
    if (data !== "ok") return setMsg("не получилось: ник до 20 символов, пожелание от 3 до 300");
    if (!localStorage.getItem("chibi_nick")) localStorage.setItem("chibi_nick", n);
    localStorage.setItem("chibi_bday_wish", w); setMsg(sent ? "пожелание обновлено" : "пожелание отправлено!"); setFlip(false); onSkin();
    if (!sent) setReveal(true); setSent(true);
  };
  const inp = "w-full min-w-0 rounded-md border-2 border-border bg-card px-2 py-1 text-card-foreground";
  return (
    <div className="p-4 flex flex-col gap-3 text-card-foreground max-h-[75vh] overflow-auto">
      {reveal && <Reveal onDone={() => setReveal(false)} />}
      <p className="text-sm text-center">у Андрея день рождения! напиши пожелание на обороте открытки — получишь скин «Именинник Андрей» и тортик</p>
      <input className={inp} placeholder="твой ник" value={nick} maxLength={20} onChange={(e) => setNick(e.target.value)} />
      <div className="postcard bday" data-flip={flip || undefined}>
        <div className="postcard-in">
          <button type="button" className="postcard-face" onClick={() => setFlip(true)} aria-label="перевернуть открытку"><img src={card} alt="Открытка Happy Birthday" /></button>
          <div className="postcard-face postcard-back">
            <textarea className="postcard-wish" placeholder="пожелание для Андрея..." maxLength={300} value={wish} onChange={(e) => setWish(e.target.value)} />
            <div className="flex justify-between text-xs"><span className="opacity-70">{wish.length}/300</span><button type="button" onClick={() => setFlip(false)} className="underline">перевернуть</button></div>
          </div>
        </div>
      </div>
      {!flip && <p className="text-xs text-center opacity-70">нажми на открытку, чтобы написать пожелание</p>}
      <button disabled={busy || !open} onClick={send} className="xpbtn px-4 py-1.5 text-primary-foreground disabled:opacity-60">{!open ? "сбор пожеланий закрыт" : busy ? "отправка..." : sent ? "изменить пожелание" : "отправить пожелание Андрею"}</button>
      {msg && <p className="text-sm text-center">{msg}</p>}
      {sent && <div className="pill p-2 grid grid-cols-[auto_minmax(0,1fr)] gap-3 items-center text-sm"><img src={cake} alt="тортик" className="w-14 h-14 object-contain" /><span>тортик и скин «Именинник Андрей» твои — он лежит в коллекции</span></div>}
      <p className="text-xs opacity-70 text-center">пожелания принимаются до 17 декабря, 12:00 мск · одно на игрока · без мата</p>
      {admin && <Admin />}
    </div>
  );
}
