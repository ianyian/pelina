import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import qrcode from "qrcode-generator";
import { T, type Lang } from "./i18n";

type Post = <R>(path: string, body?: object) => Promise<R>;
type Claim<S> =
  | { status: "waiting" | "scanned" | "declined" | "expired" }
  | ({ status: "approved" } & S);

/** Must match the phone app. */
const PREFIX = "pelina:login:";
const POLL_MS = 2500;

function QrImage({ text, quiet = 0 }: { text: string; quiet?: number }) {
  const { path, size } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    let path = "";
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        if (qr.isDark(y, x)) path += `M${x + quiet} ${y + quiet}h1v1h-1z`;
    return { path, size: n + quiet * 2 };
  }, [text, quiet]);
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className='block w-full h-full'
      shapeRendering='crispEdges'
      aria-hidden='true'
    >
      <path d={path} fill='currentColor' />
    </svg>
  );
}

/** The top-right corner of the sign-in card, folded over to show a code. */
export function QrCorner({
  open,
  lang,
  onToggle,
}: {
  open: boolean;
  lang: Lang;
  onToggle: () => void;
}) {
  const label = open ? T[lang].qrUsePassword : T[lang].qrTitle;
  return (
    <button
      type='button'
      className='qr-corner'
      onClick={onToggle}
      aria-label={label}
      title={label}
    >
      <span className='qr-corner-under'>
        {open ? (
          <svg
            className='qr-corner-icon'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.8'
            strokeLinecap='round'
            aria-hidden='true'
          >
            <rect x='2' y='4' width='20' height='13' rx='2' />
            <path d='M12 17v3M8 20.5h8' />
          </svg>
        ) : (
          <QrImage text='pelina' />
        )}
      </span>
      <span className='qr-corner-flap' />
    </button>
  );
}

/** Shows a code and waits until the phone answers. */
export function QrPanel<S>({
  lang,
  post,
  onSignedIn,
  onUsePassword,
}: {
  lang: Lang;
  post: Post;
  onSignedIn: (session: S) => void;
  onUsePassword: () => void;
}) {
  const [login, setLogin] = useState<{ code: string; secret: string } | null>(
    null,
  );
  const [state, setState] = useState<
    "loading" | "waiting" | "scanned" | "declined" | "expired" | "error"
  >("loading");
  const [error, setError] = useState("");
  const done = useRef(onSignedIn);
  done.current = onSignedIn;
  const send = useRef(post);
  send.current = post;
  // Only the newest request may change what is shown.
  const turn = useRef(0);

  const start = useCallback(async () => {
    const mine = ++turn.current;
    setLogin(null);
    setState("loading");
    try {
      const next = await send.current<{ code: string; secret: string }>(
        "/auth/qr",
      );
      if (mine !== turn.current) return;
      setLogin(next);
      setState("waiting");
    } catch (e) {
      if (mine !== turn.current) return;
      setError(e instanceof Error ? e.message : "Failed");
      setState("error");
    }
  }, []);

  useEffect(() => {
    void start();
    return () => {
      turn.current++;
    };
  }, [start]);

  useEffect(() => {
    if (!login) return;
    let stopped = false;
    let timer = 0;
    const ask = async () => {
      try {
        const r = await send.current<Claim<S>>("/auth/qr/claim", {
          secret: login.secret,
        });
        // The session exists now, so it is used even if the panel just closed.
        if (r.status === "approved") return done.current(r);
        if (stopped) return;
        setState(r.status);
        if (r.status === "declined" || r.status === "expired") return;
      } catch {
        /* a dropped connection: the next try may work */
      }
      if (!stopped) timer = window.setTimeout(ask, POLL_MS);
    };
    timer = window.setTimeout(ask, POLL_MS);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [login]);

  const over = state === "declined" || state === "expired" || state === "error";
  return (
    <div className='text-center'>
      <h2
        className='text-base font-semibold px-10'
        style={{ color: "var(--text-primary)" }}
      >
        {T[lang].qrTitle}
      </h2>
      <div className='qr-paper'>
        {login ? (
          <div className={state === "waiting" ? "" : "opacity-10"}>
            <QrImage text={PREFIX + login.code} quiet={2} />
          </div>
        ) : null}
        {state !== "waiting" && (
          <div className='qr-over'>
            {state === "scanned" && <span className='qr-tick'>✓</span>}
            <span role='status'>
              {state === "loading"
                ? T[lang].pleaseWait
                : state === "scanned"
                  ? T[lang].qrScanned
                  : state === "declined"
                    ? T[lang].qrDeclined
                    : state === "expired"
                      ? T[lang].qrExpired
                      : error}
            </span>
            {over && (
              <button
                type='button'
                onClick={() => void start()}
                className='rounded-[12px] px-4 py-2 text-sm font-medium text-[var(--on-accent)]'
                style={{ background: "var(--accent-color)" }}
              >
                {T[lang].qrNew}
              </button>
            )}
          </div>
        )}
      </div>
      <p
        className='text-sm [text-wrap:balance]'
        style={{ color: "var(--text-muted)" }}
      >
        {T[lang].qrHint}
      </p>
      <button
        type='button'
        onClick={onUsePassword}
        className='text-[12px] underline underline-offset-2 mt-4'
        style={{ color: "var(--text-muted)" }}
      >
        {T[lang].qrUsePassword}
      </button>
    </div>
  );
}
