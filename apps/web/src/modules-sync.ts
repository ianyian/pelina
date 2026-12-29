import { useCallback, useEffect, useRef, useState } from "react";
import { cleanAddress, DOCS, startOf, type Board, type Modules } from "./modules";

// The modules belong to the account. This browser keeps a copy, so they open at
// once and can be changed without a connection. `base` is what the account had
// when the two last agreed: the difference with it is what still has to be sent.

type Kept = { mine: Modules; base: Modules | null };
type Call = <T>(path: string, init?: RequestInit) => Promise<T>;
type Row = { id: string; kind: string; name: string; config: { url?: unknown }; color: number; opensFirst: boolean };

const NONE: Modules = { start: DOCS, boards: [] };
const keyOf = (userId: string) => `ymca_modules:${userId}`;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const sameBoard = (a: Board | undefined, b: Board) => !!a && a.name === b.name && a.url === b.url && a.color === b.color;

function tidy(raw: Partial<Modules> | null | undefined): Modules {
  const boards = (Array.isArray(raw?.boards) ? raw.boards : [])
    .filter((b) => typeof b?.id === "string" && typeof b.name === "string" && typeof b.url === "string" && cleanAddress(b.url) !== null)
    .map(({ id, name, url, color }) => ({ id, name, url, color: Number.isInteger(color) ? color : 0 }));
  return { start: startOf({ start: String(raw?.start), boards }), boards };
}

export function readKept(userId: string): Kept | null {
  try {
    const raw = JSON.parse(localStorage.getItem(keyOf(userId)) ?? "null") as (Partial<Modules> & { base?: Partial<Modules> }) | null;
    return raw && { mine: tidy(raw), base: raw.base ? tidy(raw.base) : null };
  } catch {
    return null;
  }
}

function keep(userId: string, { mine, base }: Kept) {
  try {
    localStorage.setItem(keyOf(userId), JSON.stringify(base ? { ...mine, base } : mine));
  } catch {
    /* storage is full or closed: the account still has them */
  }
}

/** Puts what changed between `base` and `mine` on top of `theirs`. */
export function rebase(base: Modules, mine: Modules, theirs: Modules): Modules {
  const was = new Map(base.boards.map((b) => [b.id, b]));
  const own = new Map(mine.boards.map((b) => [b.id, b]));
  const there = new Set(theirs.boards.map((b) => b.id));
  const boards = theirs.boards
    .filter((b) => own.has(b.id) || !was.has(b.id))
    .map((b) => {
      const o = own.get(b.id);
      return o && !sameBoard(was.get(b.id), o) ? o : b;
    });
  // New here, or changed here after another device removed it.
  boards.push(...mine.boards.filter((b) => !there.has(b.id) && !sameBoard(was.get(b.id), b)));
  const order = (m: Modules, other: Map<string, Board>) => m.boards.map((b) => b.id).filter((id) => other.has(id));
  if (!same(order(mine, was), order(base, own))) {
    const place = new Map(mine.boards.map((b, i) => [b.id, i]));
    boards.sort((a, b) => (place.get(a.id) ?? Infinity) - (place.get(b.id) ?? Infinity) || 0);
  }
  return { start: startOf({ start: mine.start !== base.start ? mine.start : theirs.start, boards }), boards };
}

/** The first time, boards for an address the account has already are not added again. */
function withoutDoubles(mine: Modules, theirs: Modules): Modules {
  const twin = (b: Board) => theirs.boards.find((t) => t.id !== b.id && t.url === b.url);
  const first = mine.boards.find((b) => b.id === mine.start);
  return { start: (first && twin(first)?.id) ?? mine.start, boards: mine.boards.filter((b) => !twin(b)) };
}

async function fetchTheirs(call: Call): Promise<Modules> {
  const { modules } = await call<{ modules: Row[] }>("/me/modules");
  return tidy({
    start: modules.find((m) => m.opensFirst)?.id,
    boards: modules
      .filter((m) => m.kind === "website")
      .map((m) => ({ id: m.id, name: m.name, url: String(m.config.url), color: m.color })),
  });
}

async function send(call: Call, from: Modules, to: Modules) {
  const path = (id: string) => `/me/modules/${encodeURIComponent(id)}`;
  const had = new Map(from.boards.map((b) => [b.id, b]));
  for (const b of to.boards) {
    if (sameBoard(had.get(b.id), b)) continue;
    const body = JSON.stringify({ kind: "website", name: b.name.slice(0, 80), config: { url: b.url }, color: b.color });
    await call(path(b.id), { method: "PUT", body });
  }
  for (const b of from.boards) {
    if (!to.boards.some((x) => x.id === b.id)) await call(path(b.id), { method: "DELETE" });
  }
  const ids = (m: Modules) => m.boards.map((b) => b.id);
  if (from.start !== to.start || !same(ids(from), ids(to))) {
    await call("/me/modules", { method: "PUT", body: JSON.stringify({ order: [DOCS, ...ids(to)], opensFirst: to.start }) });
  }
}

/** The modules of the person who is signed in, and whether the account has them all. */
export function useModules(userId: string | null, call: Call) {
  const [modules, setModules] = useState<Modules>(NONE);
  const [saved, setSaved] = useState(false);
  const callRef = useRef(call);
  callRef.current = call;
  const who = useRef<string | null>(null);
  const kept = useRef<Kept>({ mine: NONE, base: null });
  const busy = useRef(false);

  const put = useCallback((next: Kept) => {
    if (!same(kept.current.mine, next.mine)) setModules(next.mine);
    kept.current = next;
    if (who.current) keep(who.current, next);
  }, []);

  const sync = useCallback(async () => {
    const id = who.current;
    if (!id || busy.current) return;
    busy.current = true;
    try {
      for (;;) {
        const theirs = await fetchTheirs(callRef.current);
        if (who.current !== id) break;
        const { base } = kept.current;
        const seen = kept.current.mine;
        const want = rebase(base ?? NONE, base ? seen : withoutDoubles(seen, theirs), theirs);
        await send(callRef.current, theirs, want);
        if (who.current !== id) break;
        // Something may have changed while it was being sent.
        put({ mine: rebase(seen, kept.current.mine, want), base: want });
        if (same(kept.current.mine, want)) {
          setSaved(true);
          break;
        }
      }
    } catch {
      // Not reachable: the changes are kept here and sent at the next try.
      if (who.current === id && !same(kept.current.mine, kept.current.base)) setSaved(false);
    } finally {
      busy.current = false;
      if (who.current && who.current !== id) void sync();
    }
  }, [put]);

  /** Shows this browser's copy at once. Tells whether there was one. */
  const open = useCallback((id: string): Modules | null => {
    const found = readKept(id);
    who.current = id;
    kept.current = found ?? { mine: NONE, base: null };
    setModules(kept.current.mine);
    setSaved(!!found?.base && same(found.mine, found.base));
    return found?.mine ?? null;
  }, []);

  const change = useCallback((next: Modules) => {
    setSaved(false);
    put({ ...kept.current, mine: next });
    void sync();
  }, [put, sync]);

  useEffect(() => {
    if (!userId) {
      who.current = null;
      return;
    }
    void sync();
    const back = () => {
      if (document.visibilityState !== "hidden") void sync();
    };
    // Another tab of this browser wrote its copy.
    const other = (e: StorageEvent) => {
      if (e.key === keyOf(userId)) back();
    };
    const timer = setInterval(() => {
      if (!same(kept.current.mine, kept.current.base)) back();
    }, 15_000);
    window.addEventListener("online", back);
    window.addEventListener("focus", back);
    window.addEventListener("storage", other);
    document.addEventListener("visibilitychange", back);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", back);
      window.removeEventListener("focus", back);
      window.removeEventListener("storage", other);
      document.removeEventListener("visibilitychange", back);
    };
  }, [userId, sync]);

  return { modules, saved, open, change };
}
