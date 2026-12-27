import { useEffect, useRef, useState } from "react";
import { Extension } from "@tiptap/react";
import type { Node } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { T, type Lang } from "./i18n";

/** A line that stands for a file, as the phone app writes it. */
export const CLIP = "📎 ";
/** The phone cannot play the webm that some browsers record, so only this will do. */
const RECORD_AS = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4"];
/** An hour stays under the 25 MB limit for one file. */
const LONGEST = 3600;

export const clockText = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function stamp(d: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}.${two(d.getMinutes())}.${two(d.getSeconds())}`;
}

export const MicIcon = () => (
  <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden>
    <rect x='9' y='3' width='6' height='11' rx='3' />
    <path d='M5 11a7 7 0 0 0 14 0M12 18v3' />
  </svg>
);

type State = "idle" | "asking" | "recording" | "sending" | "failed";

/** Records into the page it was opened on. Leaving that page ends the recording and keeps it. */
export function VoiceButton({
  lang,
  save,
  onProblem,
  now,
  onStarted,
  onBusy,
  onCancel,
}: {
  lang: Lang;
  /** Stores the file and puts its line into the page. */
  save: (file: File) => Promise<void>;
  onProblem: (text: string) => void;
  /** Record without another click. */
  now: boolean;
  onStarted: () => void;
  /** While it is true, no other recording can start. */
  onBusy: (busy: boolean) => void;
  /** `started` is true when this page was opened to record at once. */
  onCancel: (started: boolean) => void;
}) {
  const t = T[lang];
  const [state, setState] = useState<State>("idle");
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const waiting = useRef<File | null>(null);
  const keep = useRef(true);
  const gone = useRef(false);
  const byItself = useRef(false);

  async function send(file: File) {
    waiting.current = file;
    setState("sending");
    try {
      await save(file);
      waiting.current = null;
      setState("idle");
    } catch (e) {
      // The recording stays here, so it can be sent again.
      setState("failed");
      onProblem(e instanceof Error ? e.message : t.voiceFail);
    }
  }

  async function start() {
    const mimeType =
      "MediaRecorder" in window
        ? RECORD_AS.find((m) => MediaRecorder.isTypeSupported(m))
        : undefined;
    if (!mimeType || !navigator.mediaDevices) {
      byItself.current = false;
      return onProblem(t.voiceOldBrowser);
    }
    setState("asking");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      setState("idle");
      byItself.current = false;
      const denied = e instanceof DOMException && e.name === "NotAllowedError";
      return onProblem(denied ? t.voiceNoMic : t.voiceFail);
    }
    const release = () => stream.getTracks().forEach((track) => track.stop());
    if (gone.current) return release();
    const parts: Blob[] = [];
    const name = `${t.voiceNote} ${stamp(new Date())}.m4a`;
    const now = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 48_000 });
    now.ondataavailable = (e) => {
      if (e.data.size > 0) parts.push(e.data);
    };
    now.onstop = () => {
      release();
      recorder.current = null;
      if (keep.current && parts.length > 0) {
        void send(new File(parts, name, { type: "audio/mp4" }));
      } else {
        setState("idle");
        if (!keep.current) onCancel(byItself.current);
      }
      byItself.current = false;
    };
    keep.current = true;
    recorder.current = now;
    now.start();
    setSeconds(0);
    setState("recording");
  }

  function stop(keepIt: boolean) {
    keep.current = keepIt;
    if (recorder.current?.state === "recording") recorder.current.stop();
  }

  useEffect(() => {
    if (state !== "recording") return;
    const began = Date.now();
    const timer = setInterval(() => {
      const passed = (Date.now() - began) / 1000;
      setSeconds(passed);
      if (passed >= LONGEST) stop(true);
    }, 250);
    return () => clearInterval(timer);
  }, [state]);

  // Closing the tab would lose what is not stored yet.
  useEffect(() => {
    if (state === "idle" || state === "asking") return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [state]);

  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      stop(true);
    };
  }, []);

  useEffect(() => onBusy(state !== "idle"), [state]);

  useEffect(() => {
    if (!now || byItself.current) return;
    byItself.current = true;
    onStarted();
    void start();
  }, [now]);

  if (state === "recording") {
    return (
      <div className='voice-bar' role='group' aria-label={t.voiceRecording}>
        <span className='voice-dot' aria-hidden />
        <span className='voice-time'>{clockText(seconds)}</span>
        <button className='voice-quiet' onClick={() => stop(false)}>
          {t.cancel}
        </button>
        <button className='voice-main' onClick={() => stop(true)}>
          {t.voiceStop}
        </button>
      </div>
    );
  }
  if (state === "failed") {
    return (
      <div className='voice-bar'>
        <span>{t.voiceNotSaved}</span>
        <button
          className='voice-main'
          onClick={() => waiting.current && void send(waiting.current)}
        >
          {t.voiceAgain}
        </button>
      </div>
    );
  }
  return (
    <button className='voice-main' disabled={state !== "idle"} onClick={() => void start()}>
      <MicIcon />
      {state === "sending" ? t.saving2 : t.voiceRecord}
    </button>
  );
}

// ── Players inside the page ─────────────────────────────────

export type VoiceFile = { id: string; originalName: string; mimetype: string };
/** What the page tells the lines: which recordings it has, and whether one is being made. */
export type VoiceNews = { files?: VoiceFile[]; busy?: boolean };
type Shown = { files: VoiceFile[]; busy: boolean; shown: DecorationSet };
export const voiceLinesKey = new PluginKey<Shown>("voiceLines");

const MIC =
  "<svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><rect x='9' y='3' width='6' height='11' rx='3'/><path d='M5 11a7 7 0 0 0 14 0M12 18v3'/></svg>";

/** Stands before an empty line, not in it, so that it never disturbs what is being typed. */
function lineStart(hint: string, label: string, record: () => void): HTMLElement {
  const box = document.createElement("div");
  box.className = "line-start";
  box.contentEditable = "false";
  const inner = document.createElement("span");
  const button = document.createElement("button");
  button.type = "button";
  button.title = label;
  button.setAttribute("aria-label", label);
  button.innerHTML = MIC;
  button.onclick = (e) => {
    e.stopPropagation();
    record();
  };
  inner.append(hint, button);
  box.append(inner);
  return box;
}

/** A play button first. The sound is only fetched once somebody wants to hear it. */
function player(url: string, label: string, kind: "audio" | "video"): HTMLElement {
  const box = document.createElement("span");
  box.className = "voice-player";
  box.contentEditable = "false";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "voice-play";
  button.textContent = "▶";
  button.setAttribute("aria-label", label);
  button.onclick = async (e) => {
    e.stopPropagation();
    button.disabled = true;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const audio = document.createElement(kind);
      if (audio instanceof HTMLVideoElement) audio.playsInline = true;
      audio.controls = true;
      audio.src = URL.createObjectURL(new Blob([await res.blob()], { type: `${kind}/mp4` }));
      box.replaceChildren(audio);
      // Some browsers want a second tap here. The controls are there for it.
      void audio.play().catch(() => {});
    } catch {
      button.disabled = false;
      button.textContent = "↻";
    }
  };
  box.append(button);
  return box;
}

type Options = {
  api: string;
  words: () => { hint: string; record: string; /** Shown on an empty page. */ write: string };
  /** `line` is the id of the empty line. */
  onRecord: (line: string | null) => void;
};

/**
 * Shows a player under each line that stands for a recording or a video, and a record button on each empty line.
 * The page itself is not changed.
 */
export const VoiceLines = Extension.create<Options>({
  name: "voiceLines",
  addOptions: () => ({ api: "", words: () => ({ hint: "", record: "", write: "" }), onRecord: () => {} }),
  addProseMirrorPlugins() {
    const { api, words, onRecord } = this.options;
    const draw = (doc: Node, files: VoiceFile[], busy: boolean) => {
      const out: Decoration[] = [];
      const { hint, record, write } = words();
      const isEmpty = (node: Node) => node.type.name === "paragraph" && node.content.size === 0;
      // A page with nothing on it has the big button instead.
      let blank = true;
      doc.forEach((node) => {
        if (!isEmpty(node)) blank = false;
      });
      doc.forEach((node, pos) => {
        if (isEmpty(node)) {
          // Says where to write as long as the page is empty.
          if (blank && pos === 0) {
            out.push(Decoration.node(0, node.nodeSize, { class: "is-empty", "data-placeholder": write }));
          }
          if (busy || blank) return;
          const id = (node.attrs.id as string | null) ?? null;
          out.push(
            Decoration.widget(pos, () => lineStart(hint, record, () => onRecord(id)), {
              key: `start ${id} ${hint}`,
              side: -1,
              ignoreSelection: true,
              stopEvent: () => true,
            }),
          );
          return;
        }
        if (node.type.name !== "paragraph" || !node.textContent.startsWith(CLIP)) return;
        const file = files.find((f) => CLIP + f.originalName === node.textContent);
        if (!file) return;
        out.push(
          Decoration.widget(
            pos + node.nodeSize - 1,
            () =>
              player(
                `${api}/attachments/${file.id}/inline`,
                file.originalName,
                file.mimetype.startsWith("video/") ? "video" : "audio",
              ),
            { key: file.id, side: 1, ignoreSelection: true, stopEvent: () => true },
          ),
        );
      });
      return DecorationSet.create(doc, out);
    };
    return [
      new Plugin<Shown>({
        key: voiceLinesKey,
        state: {
          init: (_, state) => ({ files: [], busy: false, shown: draw(state.doc, [], false) }),
          apply(tr, old) {
            const news = tr.getMeta(voiceLinesKey) as VoiceNews | undefined;
            if (!news && !tr.docChanged) return old;
            const { files = old.files, busy = old.busy } = news ?? {};
            return { files, busy, shown: draw(tr.doc, files, busy) };
          },
        },
        props: { decorations: (state) => voiceLinesKey.getState(state)?.shown },
      }),
    ];
  },
});
