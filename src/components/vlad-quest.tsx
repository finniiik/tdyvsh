import { useState } from "react";
import { ArrowLeft, FileText, Folder, Phone, PhoneOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export const VENUE_PHONE = "700161295";
type Node = { name: string; kids?: Node[]; txt?: boolean };
const TREE: Node = { name: "концерт.zip", kids: [
  { name: "репетиции", kids: [{ name: "пусто", kids: [] }] },
  { name: "райдер", kids: [{ name: "старое", kids: [{ name: "очень старое", kids: [] }] }] },
  { name: "документы", kids: [{ name: "аренда", kids: [{ name: "не открывать", kids: [{ name: "площадка.txt", txt: true }] }] }, { name: "сетлист", kids: [] }] },
  { name: "фото с афиши", kids: [] },
] };
const DATES = ["20 декабря", "27 декабря", "29 декабря", "31 декабря"];

export function VladQuest({ onClose, onDone, done }: { onClose: () => void; onDone: () => void; done: boolean }) {
  const [path, setPath] = useState<Node[]>([TREE]);
  const [dial, setDial] = useState(false);
  const [num, setNum] = useState("");
  const [call, setCall] = useState<"ring" | "talk" | "ok" | "busy" | null>(null);
  const cur = path.at(-1) ?? TREE;
  const ring = () => {
    if (num.replace(/\D/g, "") !== VENUE_PHONE) { setCall("busy"); return; }
    setCall("ring"); setTimeout(() => setCall(c => c === "ring" ? "talk" : c), 2200);
  };
  return <div className="secret-overlay" onClick={onClose}>
    <section className="pill secret-window winopen" aria-label="концерт" onClick={e => e.stopPropagation()}>
      <div className="titlebar secret-title"><span>{cur.name}</span><Button variant="osIcon" size="icon" aria-label="закрыть" onClick={onClose}><X /></Button></div>
      <div className="secret-toolbar">
        <Button variant="osIcon" size="icon" aria-label="назад" disabled={path.length === 1} onClick={() => setPath(p => p.slice(0, -1))}><ArrowLeft /></Button>
        <span className="secret-address">{path.map(p => p.name).join(" / ")}</span>
        <Button variant="osIcon" size="icon" title="телефон" aria-label="телефон" onClick={() => setDial(true)}><Phone /></Button>
      </div>
      <div className="secret-content">
        {cur.txt ? <div className="p-3 text-sm leading-relaxed select-text">
          <p>площадка для новогоднего концерта андрея</p><p>звонить администратору:</p><p className="text-2xl my-2">{VENUE_PHONE}</p>
          <p className="text-muted-foreground">владислав просил договориться об аренде на декабрь</p>
          <Button variant="os" className="mt-3" onClick={() => { setNum(""); setDial(true); }}>открыть телефон</Button>
        </div> : <div className="secret-files">{cur.kids?.length ? cur.kids.map(n => <Button key={n.name} variant="osFile" onClick={() => setPath(p => [...p, n])}>{n.txt ? <FileText /> : <Folder />}<span>{n.name}</span></Button>) : <div className="text-xs text-muted-foreground p-3">папка пуста</div>}</div>}
      </div>
      <div className="statusbar">{done ? "квест выполнен" : "найди площадка.txt"}</div>
    </section>
    {dial && <div className="secret-lock-overlay" onClick={e => e.stopPropagation()}><section className="pill secret-lock" role="dialog" aria-label="телефон">
      <div className="titlebar secret-title"><span>телефон.exe</span><Button variant="osIcon" size="icon" aria-label="закрыть телефон" onClick={() => { setDial(false); setCall(null); }}><X /></Button></div>
      <div className="secret-form text-center">
        {!call && <>
          <input aria-label="номер" inputMode="numeric" value={num} maxLength={12} onChange={e => setNum(e.target.value.replace(/\D/g, ""))} className="text-center text-xl tracking-widest" />
          <div className="grid grid-cols-3 gap-1">{["1","2","3","4","5","6","7","8","9","←","0","C"].map(k => <Button key={k} variant="os" type="button" onClick={() => setNum(n => k === "C" ? "" : k === "←" ? n.slice(0, -1) : (n + k).slice(0, 12))}>{k}</Button>)}</div>
          <Button variant="os" type="button" disabled={!num} onClick={ring}><Phone className="size-4" /> позвонить</Button>
        </>}
        {call === "busy" && <><p>абонент не отвечает. может, номер не тот?</p><Button variant="os" type="button" onClick={() => setCall(null)}>назад</Button></>}
        {call === "ring" && <><Phone className="secret-lock-symbol mx-auto animate-pulse" /><p>звоним {VENUE_PHONE}...</p><p className="text-xs text-muted-foreground">гудки</p></>}
        {call === "talk" && <><p>площадка: алло, слушаю</p><p>ты: здравствуйте, я от владислава беседина. хотим арендовать зал под новогодний концерт андрея. какие даты свободны в декабре?</p><p>площадка: выбирайте</p>
          <div className="grid grid-cols-2 gap-1">{DATES.map(d => <Button key={d} variant="os" type="button" onClick={() => { setCall("ok"); onDone(); }}>{d}</Button>)}</div></>}
        {call === "ok" && <><p>площадка: договорились, зал ваш. ждём андрея!</p><p>владислав доволен. скин чиби владислав беседин можно открыть в коллекции</p><Button variant="os" type="button" onClick={() => { setDial(false); setCall(null); }}><PhoneOff className="size-4" /> положить трубку</Button></>}
      </div>
    </section></div>}
  </div>;
}
