import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import type { Lang } from "./i18n";
import "./modules.css";

/** A website that fills the whole page. The address is kept without "https://". */
export type Board = { id: string; name: string; url: string; color: number };
/** `start` is the module Pelina opens with: "docs" or the id of a board. */
export type Modules = { start: string; boards: Board[] };

export const HOME = "home";
export const DOCS = "docs";

const COLORS = ["#2f5fb0", "#b52b27", "#7a4bb0", "#2b7a6d", "#a63f78", "#5d5955"];

type Words = {
  myModules: string; arrange: string; done: string; arrangeHint: string;
  addBoard: string; templates: string; website: string; websiteHint: string;
  newBoard: string; address: string; name: string; nameHint: string; put: string; close: string;
  noAddress: string; badAddress: string; boardName: string; pages: string;
  startsHere: string; makeStart: string; startChanged: string; removed: string; undo: string;
  earlier: string; later: string; remove: string; edit: string; editBoard: string; save: string; newWindow: string; blank: string;
  refused: string; refusedWhy: string; modules: string;
};

const W: Record<Lang, Words> = {
  en: {
    myModules: "My modules", arrange: "Arrange", done: "Done", arrangeHint: "Tap a star to choose the module Pelina opens with.",
    addBoard: "Add a board", templates: "Templates", website: "Website", websiteHint: "Enter an address and it becomes a board",
    newBoard: "New website board", address: "Address", name: "Name", nameHint: "Leave empty to use the website's name", put: "Add to home", close: "Close",
    noAddress: "Enter an address first", badAddress: "This address looks incomplete. Example: www.cnn.com", boardName: "{n} board", pages: "{n} pages",
    startsHere: "Opens first", makeStart: "Open {n} first", startChanged: "Pelina now opens with {n}", removed: "{n} was removed", undo: "Undo",
    earlier: "Move {n} earlier", later: "Move {n} later", remove: "Remove {n}", edit: "Edit {n}", editBoard: "Edit board", save: "Save", newWindow: "New window", blank: "Nothing to see? Use New window",
    refused: "{n} cannot be shown here", refusedWhy: "This website does not allow other websites to show it. It opens in a new window.", modules: "Modules",
  },
  zh: {
    myModules: "我的模块", arrange: "整理", done: "完成", arrangeHint: "点星星选默认模块，一打开 Pelina 就直接进去。",
    addBoard: "新增看板", templates: "模板", website: "网站", websiteHint: "填一个网址，就变成一个看板",
    newBoard: "新增网站看板", address: "网址", name: "名字", nameHint: "不填就用网站的名字", put: "放上首页", close: "关闭",
    noAddress: "先填一个网址", badAddress: "这个网址好像不完整，例如 www.cnn.com", boardName: "{n} 看板", pages: "{n} 个页面",
    startsHere: "默认模块", makeStart: "把 {n} 设成默认", startChanged: "以后一打开就进「{n}」", removed: "已移除「{n}」", undo: "撤销",
    earlier: "把 {n} 往前移", later: "把 {n} 往后移", remove: "移除 {n}", edit: "修改 {n}", editBoard: "修改看板", save: "储存", newWindow: "新窗口", blank: "看不到画面？请按“新窗口”",
    refused: "{n} 不能在这里显示", refusedWhy: "这个网站不允许别的网站显示它，只能用新窗口打开。", modules: "模块",
  },
  ms: {
    myModules: "Modul saya", arrange: "Susun", done: "Selesai", arrangeHint: "Tekan bintang untuk memilih modul yang dibuka dahulu.",
    addBoard: "Tambah papan", templates: "Templat", website: "Laman web", websiteHint: "Masukkan alamat dan ia menjadi papan",
    newBoard: "Papan laman web baharu", address: "Alamat", name: "Nama", nameHint: "Biarkan kosong untuk guna nama laman web", put: "Letak di laman utama", close: "Tutup",
    noAddress: "Masukkan alamat dahulu", badAddress: "Alamat ini nampak tidak lengkap. Contoh: www.cnn.com", boardName: "Papan {n}", pages: "{n} halaman",
    startsHere: "Dibuka dahulu", makeStart: "Buka {n} dahulu", startChanged: "Pelina kini bermula dengan {n}", removed: "{n} telah dibuang", undo: "Buat asal",
    earlier: "Alih {n} ke depan", later: "Alih {n} ke belakang", remove: "Buang {n}", edit: "Ubah {n}", editBoard: "Ubah papan", save: "Simpan", newWindow: "Tetingkap baharu", blank: "Tiada paparan? Guna Tetingkap baharu",
    refused: "{n} tidak dapat dipaparkan di sini", refusedWhy: "Laman ini tidak membenarkan laman lain memaparkannya. Ia dibuka dalam tetingkap baharu.", modules: "Modul",
  },
  ta: {
    myModules: "என் தொகுதிகள்", arrange: "ஒழுங்குபடுத்து", done: "முடிந்தது", arrangeHint: "முதலில் திறக்கும் தொகுதியைத் தேர்ந்தெடுக்க நட்சத்திரத்தைத் தட்டவும்.",
    addBoard: "பலகையைச் சேர்", templates: "வார்ப்புருக்கள்", website: "இணையதளம்", websiteHint: "முகவரியை உள்ளிட்டால் அது பலகையாக மாறும்",
    newBoard: "புதிய இணையதளப் பலகை", address: "முகவரி", name: "பெயர்", nameHint: "காலியாக விட்டால் இணையதளத்தின் பெயர்", put: "முகப்பில் சேர்", close: "மூடு",
    noAddress: "முதலில் முகவரியை உள்ளிடவும்", badAddress: "முகவரி முழுமையாக இல்லை. உதாரணம்: www.cnn.com", boardName: "{n} பலகை", pages: "{n} பக்கங்கள்",
    startsHere: "முதலில் திறக்கும்", makeStart: "{n} முதலில் திறக்கட்டும்", startChanged: "Pelina இனி {n} உடன் திறக்கும்", removed: "{n} நீக்கப்பட்டது", undo: "செயல்தவிர்",
    earlier: "{n} முன்னால் நகர்த்து", later: "{n} பின்னால் நகர்த்து", remove: "{n} நீக்கு", edit: "{n} திருத்து", editBoard: "பலகையைத் திருத்து", save: "சேமி", newWindow: "புதிய சாளரம்", blank: "எதுவும் தெரியவில்லையா? புதிய சாளரம்",
    refused: "{n} இங்கே காட்ட முடியாது", refusedWhy: "மற்ற தளங்கள் காட்டுவதை இந்த இணையதளம் அனுமதிக்காது. இது புதிய சாளரத்தில் திறக்கும்.", modules: "தொகுதிகள்",
  },
  de: {
    myModules: "Meine Module", arrange: "Anordnen", done: "Fertig", arrangeHint: "Tippe auf einen Stern, um das Startmodul zu wählen.",
    addBoard: "Board hinzufügen", templates: "Vorlagen", website: "Website", websiteHint: "Adresse eingeben, schon ist es ein Board",
    newBoard: "Neues Website-Board", address: "Adresse", name: "Name", nameHint: "Leer lassen für den Namen der Website", put: "Zur Startseite", close: "Schließen",
    noAddress: "Bitte zuerst eine Adresse eingeben", badAddress: "Diese Adresse wirkt unvollständig. Beispiel: www.cnn.com", boardName: "{n}-Board", pages: "{n} Seiten",
    startsHere: "Startmodul", makeStart: "{n} zuerst öffnen", startChanged: "Pelina startet jetzt mit {n}", removed: "{n} wurde entfernt", undo: "Rückgängig",
    earlier: "{n} nach vorne", later: "{n} nach hinten", remove: "{n} entfernen", edit: "{n} bearbeiten", editBoard: "Board bearbeiten", save: "Speichern", newWindow: "Neues Fenster", blank: "Nichts zu sehen? Neues Fenster nutzen",
    refused: "{n} kann hier nicht gezeigt werden", refusedWhy: "Diese Website erlaubt anderen Websites nicht, sie anzuzeigen. Sie öffnet sich in einem neuen Fenster.", modules: "Module",
  },
  hu: {
    myModules: "Moduljaim", arrange: "Rendezés", done: "Kész", arrangeHint: "Koppints egy csillagra a kezdő modul kiválasztásához.",
    addBoard: "Tábla hozzáadása", templates: "Sablonok", website: "Webhely", websiteHint: "Adj meg egy címet, és tábla lesz belőle",
    newBoard: "Új webhelytábla", address: "Cím", name: "Név", nameHint: "Üresen hagyva a webhely neve lesz", put: "A kezdőlapra", close: "Bezárás",
    noAddress: "Előbb adj meg egy címet", badAddress: "Ez a cím hiányosnak tűnik. Példa: www.cnn.com", boardName: "{n} tábla", pages: "{n} oldal",
    startsHere: "Kezdő modul", makeStart: "Legyen {n} az első", startChanged: "A Pelina mostantól ezzel nyílik: {n}", removed: "Eltávolítva: {n}", undo: "Visszavonás",
    earlier: "{n} előrébb", later: "{n} hátrébb", remove: "{n} eltávolítása", edit: "{n} szerkesztése", editBoard: "Tábla szerkesztése", save: "Mentés", newWindow: "Új ablak", blank: "Nem látszik semmi? Új ablak",
    refused: "{n} itt nem jeleníthető meg", refusedWhy: "Ez a webhely nem engedi, hogy más webhelyek megjelenítsék. Új ablakban nyílik meg.", modules: "Modulok",
  },
  es: {
    myModules: "Mis módulos", arrange: "Ordenar", done: "Listo", arrangeHint: "Toca una estrella para elegir el módulo inicial.",
    addBoard: "Añadir panel", templates: "Plantillas", website: "Sitio web", websiteHint: "Escribe una dirección y será un panel",
    newBoard: "Nuevo panel web", address: "Dirección", name: "Nombre", nameHint: "Vacío: se usa el nombre del sitio", put: "Poner en inicio", close: "Cerrar",
    noAddress: "Escribe primero una dirección", badAddress: "La dirección parece incompleta. Ejemplo: www.cnn.com", boardName: "Panel {n}", pages: "{n} páginas",
    startsHere: "Se abre primero", makeStart: "Abrir {n} primero", startChanged: "Pelina ahora se abre con {n}", removed: "Se quitó {n}", undo: "Deshacer",
    earlier: "Mover {n} antes", later: "Mover {n} después", remove: "Quitar {n}", edit: "Editar {n}", editBoard: "Editar panel", save: "Guardar", newWindow: "Ventana nueva", blank: "¿No se ve nada? Usa Ventana nueva",
    refused: "{n} no se puede mostrar aquí", refusedWhy: "Este sitio no permite que otros sitios lo muestren. Se abre en una ventana nueva.", modules: "Módulos",
  },
};
const say = (text: string, n: string | number) => text.replace("{n}", () => String(n));

// ── What is kept, for each person, in this browser ──

const keyOf = (userId: string) => `ymca_modules:${userId}`;

export function loadModules(userId: string): Modules {
  try {
    const raw = JSON.parse(localStorage.getItem(keyOf(userId)) ?? "null") as Partial<Modules> | null;
    const boards = (Array.isArray(raw?.boards) ? raw.boards : []).filter(
      (b) => typeof b?.id === "string" && typeof b.name === "string" && typeof b.url === "string" && cleanAddress(b.url) !== null,
    );
    return { start: startOf({ start: String(raw?.start), boards }), boards };
  } catch {
    return { start: DOCS, boards: [] };
  }
}

export function saveModules(userId: string, modules: Modules) {
  try {
    localStorage.setItem(keyOf(userId), JSON.stringify(modules));
  } catch {
    /* storage is full or closed: the change lasts until the page is closed */
  }
}

/** The module to open with. A board that is gone gives way to the documents. */
export const startOf = ({ start, boards }: Modules) => (boards.some((b) => b.id === start) ? start : DOCS);

/** "https://www.cnn.com/" and "www。cnn。com" become "www.cnn.com". Null when it is no address. */
export function cleanAddress(text: string): string | null {
  const bare = text.trim().replace(/[。．]/g, ".").replace(/\s+/g, "").replace(/^https?:\/\//i, "");
  try {
    const url = new URL(`https://${bare}`);
    if (!/^(?!www\.[^.]+$)[^.]+(\.[^.]+)+$/.test(url.hostname) || url.username || url.password) return null;
    return (url.host + url.pathname + url.search + url.hash).replace(/\/$/, "");
  } catch {
    return null;
  }
}

/**
 * Websites that refuse to be shown inside another one (seen on 2026-12-29). The
 * browser does not tell a page about a refusal, so the known ones are listed and
 * get a clear message in place of the browser's grey error.
 */
const REFUSE = new Set(
  ("cnn.com edition.cnn.com nba.com bbc.com bbc.co.uk espn.com youtube.com google.com calendar.google.com github.com " +
    "apple.com nytimes.com reuters.com theguardian.com aljazeera.com msn.com finance.yahoo.com skysports.com " +
    "zaobao.com.sg sinchew.com.my thestar.com.my channelnewsasia.com tradingview.com windy.com openstreetmap.org " +
    "news.ycombinator.com").split(" "),
);
const refuses = (address: string) => REFUSE.has(new URL(`https://${address}`).hostname.replace(/^www\./, ""));

// ── Pictures ──

const PATHS = {
  plus: "M12 5v14M5 12h14",
  star: "m12 4 2.5 5.2 5.5.8-4 4 1 5.6-5-2.7-5 2.7 1-5.6-4-4 5.5-.8z",
  web: "M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18",
  bin: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  pen: "m4 20 1-4L16 5l3 3L8 19zM14 7l3 3",
  left: "m14 6-6 6 6 6",
  right: "m10 6 6 6-6 6",
  out: "M8 6h10v10M18 6 6 18",
  close: "M6 6l12 12M18 6 6 18",
};
function Icon({ name, size = 18 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
      <path d={PATHS[name]} />
    </svg>
  );
}

const colored = (color: string) => ({ "--c": color }) as CSSProperties;

// ── The row at the top, the same on every page ──

export function ModuleBar({
  lang, modules, view, logo, letter, meLabel, homeLabel, docsLabel, meOpen, onGo, onMe,
}: {
  lang: Lang; modules: Modules; view: string | null; logo: string; letter: string;
  meLabel: string; homeLabel: string; docsLabel: string; meOpen: boolean;
  onGo: (view: string) => void; onMe: () => void;
}) {
  const w = W[lang];
  const row = useRef<HTMLElement>(null);
  // On a phone the open module may be further along the row.
  useEffect(() => {
    row.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [view, modules]);
  const tab = (id: string, name: string, color: string) => (
    <button key={id} type='button' style={colored(color)} aria-current={view === id ? "page" : undefined} onClick={() => onGo(id)}>
      <span className='mod-dot' />
      {name}
      {modules.start === id && (
        <span className='mod-mark' role='img' aria-label={w.startsHere} title={w.startsHere}>
          <Icon name='star' size={14} />
        </span>
      )}
    </button>
  );
  return (
    <header className='mod-bar' data-analytics-zone='modules'>
      <button type='button' className='mod-home' aria-label={homeLabel} title={homeLabel} aria-current={view === HOME ? "page" : undefined} onClick={() => onGo(HOME)}>
        <img src={logo} alt='' width={32} height={32} />
        <span>{homeLabel}</span>
      </button>
      <nav ref={row} aria-label={w.modules}>
        {tab(DOCS, docsLabel, "var(--accent-color)")}
        {modules.boards.map((b) => tab(b.id, b.name, COLORS[b.color % COLORS.length]!))}
      </nav>
      <button type='button' className='mod-me' aria-label={meLabel} title={meLabel} aria-current={meOpen ? "page" : undefined} onClick={onMe}>
        <span>{letter}</span>
      </button>
    </header>
  );
}

// ── Home: a square for each module, and the templates below a line ──

export function ModuleHome({
  lang, modules, docsLabel, pageCount, onChange, onGo,
}: {
  lang: Lang; modules: Modules; docsLabel: string; pageCount: number;
  onChange: (modules: Modules) => void; onGo: (view: string) => void;
}) {
  const w = W[lang];
  const { boards, start } = modules;
  const [arranging, setArranging] = useState(false);
  // The board in the form, or "new".
  const [form, setForm] = useState<Board | "new" | null>(null);
  const [note, setNote] = useState<{ text: string; back: Modules } | null>(null);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), 7000);
    return () => clearTimeout(timer);
  }, [note]);

  function change(next: Modules, text?: string) {
    // An older note would undo more than its own change.
    setNote(text ? { text, back: modules } : null);
    onChange(next);
  }
  function move(at: number, by: number) {
    const next = [...boards];
    const [moved] = next.splice(at, 1);
    next.splice(at + by, 0, moved!);
    change({ start, boards: next });
  }
  function remove(b: Board) {
    const left = { start, boards: boards.filter((x) => x !== b) };
    change({ ...left, start: startOf(left) }, say(w.removed, b.name));
  }
  function store(url: string, typed: string) {
    const site = url.replace(/^www\./, "").split(/[./:]/)[0]!.toUpperCase();
    const name = typed || say(w.boardName, site);
    setForm(null);
    if (form && form !== "new") {
      return change({ start, boards: boards.map((b) => (b.id === form.id ? { ...b, name, url } : b)) });
    }
    const used = boards.map((b) => b.color);
    const free = COLORS.findIndex((_, i) => !used.includes(i));
    const board: Board = {
      id: `b-${Date.now().toString(36)}`,
      name,
      url,
      color: free < 0 ? boards.length % COLORS.length : free,
    };
    change({ start, boards: [...boards, board] });
  }

  const star = (id: string, name: string) =>
    start === id ? (
      <span className='mod-star on' role='img' aria-label={w.startsHere} title={w.startsHere}>
        <Icon name='star' size={20} />
      </span>
    ) : arranging ? (
      <button type='button' className='mod-star' aria-label={say(w.makeStart, name)} title={say(w.makeStart, name)} onClick={() => change({ start: id, boards }, say(w.startChanged, name))}>
        <Icon name='star' size={20} />
      </button>
    ) : null;
  const square = (id: string, name: string, under: string, color: string, tools?: ReactNode) => (
    <div className='mod-tile' key={id} style={colored(color)}>
      <button type='button' className='mod-face' onClick={() => onGo(id)}>
        <b>{name}</b>
        <span className='mod-under'>{under}</span>
      </button>
      {star(id, name)}
      {tools}
    </div>
  );

  return (
    <div className='mod-page' data-analytics-zone='module-home'>
      <div className='mod-title'>
        <h1>{w.myModules}</h1>
        <button type='button' className='mod-button' aria-pressed={arranging} onClick={() => setArranging(!arranging)}>
          {arranging ? w.done : w.arrange}
        </button>
      </div>
      {arranging && <p className='mod-quiet'>{w.arrangeHint}</p>}
      <div className='mod-tiles'>
        {square(DOCS, docsLabel, say(w.pages, pageCount), "var(--accent-fill)")}
        {boards.map((b, i) =>
          square(
            b.id,
            b.name,
            b.url,
            COLORS[b.color % COLORS.length]!,
            <div className={arranging ? "mod-tools" : "mod-tools quiet"}>
              {arranging ? (
                <>
                  <button type='button' disabled={i === 0} aria-label={say(w.earlier, b.name)} onClick={() => move(i, -1)}>
                    <Icon name='left' />
                  </button>
                  <button type='button' disabled={i === boards.length - 1} aria-label={say(w.later, b.name)} onClick={() => move(i, 1)}>
                    <Icon name='right' />
                  </button>
                </>
              ) : (
                <button type='button' aria-label={say(w.edit, b.name)} title={say(w.edit, b.name)} onClick={() => setForm(b)}>
                  <Icon name='pen' />
                </button>
              )}
              <button type='button' aria-label={say(w.remove, b.name)} title={say(w.remove, b.name)} onClick={() => remove(b)}>
                <Icon name='bin' />
              </button>
            </div>,
          ),
        )}
        <div className='mod-tile'>
          <button type='button' className='mod-face mod-add' onClick={() => setForm("new")}>
            <span className='mod-plus'>
              <Icon name='plus' size={24} />
            </span>
            <strong>{w.addBoard}</strong>
          </button>
        </div>
      </div>
      <hr />
      <h2>{w.templates}</h2>
      <button type='button' className='mod-template' onClick={() => setForm("new")}>
        <Icon name='web' size={24} />
        <span>
          <strong>{w.website}</strong>
          <span className='mod-quiet'>{w.websiteHint}</span>
        </span>
      </button>
      {form && <BoardForm w={w} board={form === "new" ? null : form} onStore={store} onClose={() => setForm(null)} />}
      <div role='status'>
        {note && (
          <div className='mod-note'>
            <span>{note.text}</span>
            <button
              type='button'
              onClick={() => {
                onChange(note.back);
                setNote(null);
              }}
            >
              {w.undo}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function BoardForm({ w, board, onStore, onClose }: {
  w: Words; board: Board | null; onStore: (url: string, name: string) => void; onClose: () => void;
}) {
  const title = board ? w.editBoard : w.newBoard;
  const box = useRef<HTMLDialogElement>(null);
  const [address, setAddress] = useState(board?.url ?? "");
  const [name, setName] = useState(board?.name ?? "");
  const [problem, setProblem] = useState("");
  useEffect(() => box.current?.showModal(), []);
  function submit(e: FormEvent) {
    e.preventDefault();
    const url = cleanAddress(address);
    if (url) onStore(url, name.trim());
    else setProblem(address.trim() ? w.badAddress : w.noAddress);
  }
  return (
    <dialog ref={box} className='mod-dialog' aria-label={title} onClose={onClose} onClick={(e) => e.target === box.current && onClose()}>
      <form onSubmit={submit} noValidate>
        <div className='mod-title'>
          <h2>{title}</h2>
          <button type='button' className='mod-close' aria-label={w.close} onClick={onClose}>
            <Icon name='close' />
          </button>
        </div>
        <label>
          {w.address}
          <input
            autoFocus
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              setProblem("");
            }}
            placeholder='www.cnn.com'
            inputMode='url'
            autoCapitalize='off'
            autoComplete='off'
            spellCheck={false}
          />
        </label>
        <label>
          {w.name}
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder={w.nameHint} autoComplete='off' />
        </label>
        <p className='mod-problem' role='alert'>
          {problem}
        </p>
        <button className='mod-button main'>{board ? w.save : w.put}</button>
      </form>
    </dialog>
  );
}

// ── A board: one website, as large as the page ──

export function BoardView({ lang, board }: { lang: Lang; board: Board }) {
  const w = W[lang];
  const href = `https://${board.url}`;
  const link = (className: string) => (
    <a className={className} href={href} target='_blank' rel='noopener noreferrer'>
      {w.newWindow}
      <Icon name='out' size={16} />
    </a>
  );
  const refused = refuses(board.url);
  return (
    <div className='mod-board' data-analytics-zone='module-board'>
      <div className='mod-address'>
        <Icon name='web' size={16} />
        <b>{board.url}</b>
        {!refused && <span className='mod-quiet'>{w.blank}</span>}
        {link("mod-open")}
      </div>
      {refused ? (
        <div className='mod-refused'>
          <h2>{say(w.refused, board.url)}</h2>
          <p className='mod-quiet'>{w.refusedWhy}</p>
          {link("mod-button main")}
        </div>
      ) : (
        // It may run and sign in, but never lead Pelina itself to another address.
        <iframe
          src={href}
          title={board.name}
          sandbox='allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads'
          allow='fullscreen'
        />
      )}
    </div>
  );
}
