import { useEffect, useRef, useState } from "react";
import { T, type Lang } from "./i18n";
import { clockText, stamp } from "./voice";

/** Every device plays H.264 in an mp4. Browsers that cannot write it cannot add videos. */
const WRITE_AS = [
  "video/mp4;codecs=avc1.64001f,mp4a.40.2",
  "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
  "video/mp4;codecs=avc1,mp4a.40.2",
];
const LONGEST = 120;
const RATES = { videoBitsPerSecond: 1_150_000, audioBitsPerSecond: 64_000 };
const LONG_SIDE = 960;
/** Already small enough to send as it is: 2 Mbit a second. */
const SMALL = 250_000;

const VideoIcon = () => (
  <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden>
    <rect x='3' y='6' width='12' height='12' rx='3' />
    <path d='M15 11l6-3.5v9L15 13' />
  </svg>
);

const writeAs = () =>
  "MediaRecorder" in window
    ? WRITE_AS.find((m) => MediaRecorder.isTypeSupported(m))
    : undefined;

type Shrunk = { blob: Blob; cut: boolean };

/** Plays the video once, unseen, and records it small. Takes as long as the video. */
async function shrink(
  file: File,
  mimeType: string,
  tell: (part: number) => void,
  stop: AbortSignal,
): Promise<Shrunk> {
  const video = document.createElement("video");
  const url = URL.createObjectURL(file);
  let sound: AudioContext | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  try {
    video.playsInline = true;
    video.preload = "auto";
    video.src = url;
    await new Promise<void>((ok, no) => {
      video.onloadeddata = () => ok();
      video.onerror = () => no(new Error("unreadable"));
    });
    const whole = video.duration;
    const length = Math.min(whole, LONGEST);
    if (!(length > 0) || !Number.isFinite(whole) || !video.videoWidth) throw new Error("unreadable");
    if (file.type === "video/mp4" && whole <= LONGEST + 1 && file.size <= Math.min(whole * SMALL, 24e6)) {
      return { blob: file, cut: false };
    }
    const scale = Math.min(1, LONG_SIDE / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(2, Math.round((video.videoWidth * scale) / 2) * 2);
    canvas.height = Math.max(2, Math.round((video.videoHeight * scale) / 2) * 2);
    const pen = canvas.getContext("2d")!;
    const draw = () => pen.drawImage(video, 0, 0, canvas.width, canvas.height);
    draw();
    const stream = canvas.captureStream(30);
    sound = new AudioContext();
    await sound.resume();
    // Into the recording only, not to the loudspeaker.
    const out = sound.createMediaStreamDestination();
    sound.createMediaElementSource(video).connect(out);
    out.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
    const parts: Blob[] = [];
    const recorder = new MediaRecorder(stream, { mimeType, ...RATES });
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) parts.push(e.data);
    };
    const ended = new Promise<void>((ok, no) => {
      recorder.onstop = () => ok();
      recorder.onerror = () => no(new Error("recorder"));
    });
    recorder.start();
    await video.play();
    await new Promise<void>((ok, no) => {
      video.onended = () => ok();
      video.onerror = () => no(new Error("unreadable"));
      stop.addEventListener("abort", () => no(new DOMException("", "AbortError")));
      // A timer keeps going, slower, when the tab is in the background.
      timer = setInterval(() => {
        draw();
        tell(Math.min(1, video.currentTime / length));
        if (video.currentTime >= length) ok();
      }, 33);
    });
    video.pause();
    recorder.stop();
    await ended;
    return { blob: new Blob(parts, { type: "video/mp4" }), cut: whole > LONGEST + 1 };
  } finally {
    clearInterval(timer);
    video.pause();
    video.removeAttribute("src");
    URL.revokeObjectURL(url);
    void sound?.close();
  }
}

type State = "idle" | "asking" | "filming" | "shrinking" | "sending" | "failed";

/** Films into the page it was opened on, or adds a video that is there already. */
export function VideoButtons({
  lang,
  save,
  onProblem,
}: {
  lang: Lang;
  /** Stores the file and puts its line into the page. */
  save: (file: File) => Promise<void>;
  onProblem: (text: string) => void;
}) {
  const t = T[lang];
  const [state, setState] = useState<State>("idle");
  const [seconds, setSeconds] = useState(0);
  const [part, setPart] = useState(0);
  const picker = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLVideoElement>(null);
  const live = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const waiting = useRef<File | null>(null);
  const keep = useRef(true);
  const gone = useRef(false);
  const abort = useRef<AbortController | null>(null);

  async function send(blob: Blob, cut = false) {
    const file =
      blob instanceof File && blob === waiting.current
        ? blob
        : new File([blob], `${t.videoNote} ${stamp(new Date())}.mp4`, { type: "video/mp4" });
    waiting.current = file;
    setState("sending");
    try {
      await save(file);
      waiting.current = null;
      setState("idle");
      if (cut) onProblem(t.videoCut);
    } catch (e) {
      setState("failed");
      onProblem(e instanceof Error ? e.message : t.videoFail);
    }
  }

  async function film() {
    const mimeType = writeAs();
    if (!mimeType || !navigator.mediaDevices) return onProblem(t.voiceOldBrowser);
    setState("asking");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: { width: { ideal: 960 }, height: { ideal: 540 }, frameRate: { ideal: 30, max: 30 }, facingMode: "environment" },
      });
    } catch (e) {
      setState("idle");
      const denied = e instanceof DOMException && e.name === "NotAllowedError";
      return onProblem(denied ? t.videoNoCamera : t.videoFail);
    }
    const release = () => stream.getTracks().forEach((track) => track.stop());
    if (gone.current) return release();
    const parts: Blob[] = [];
    const now = new MediaRecorder(stream, { mimeType, ...RATES });
    now.ondataavailable = (e) => {
      if (e.data.size > 0) parts.push(e.data);
    };
    now.onstop = () => {
      release();
      recorder.current = null;
      live.current = null;
      if (keep.current && parts.length > 0) void send(new Blob(parts, { type: "video/mp4" }));
      else setState("idle");
    };
    keep.current = true;
    recorder.current = now;
    live.current = stream;
    now.start();
    setSeconds(0);
    setState("filming");
  }

  async function pick(file: File) {
    const mimeType = writeAs();
    if (!mimeType) return onProblem(t.voiceOldBrowser);
    setPart(0);
    setState("shrinking");
    abort.current = new AbortController();
    try {
      const { blob, cut } = await shrink(file, mimeType, setPart, abort.current.signal);
      await send(blob, cut);
    } catch (e) {
      setState("idle");
      if (!(e instanceof DOMException && e.name === "AbortError")) onProblem(t.videoFail);
    }
  }

  function stop(keepIt: boolean) {
    keep.current = keepIt;
    if (recorder.current?.state === "recording") recorder.current.stop();
  }

  useEffect(() => {
    if (state !== "filming") return;
    if (screen.current) screen.current.srcObject = live.current;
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

  // Leaving the page keeps what was filmed. A chosen video goes on being made small.
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      stop(true);
    };
  }, []);

  if (state === "filming") {
    return (
      <div className='video-live' role='group' aria-label={t.videoFilm}>
        <video ref={screen} autoPlay muted playsInline />
        <div className='voice-bar'>
          <span className='voice-dot' aria-hidden />
          <span className='voice-time'>{clockText(seconds)} / 2:00</span>
          <button className='voice-quiet' onClick={() => stop(false)}>
            {t.cancel}
          </button>
          <button className='voice-main' onClick={() => stop(true)}>
            {t.voiceStop}
          </button>
        </div>
      </div>
    );
  }
  if (state === "shrinking") {
    return (
      <div className='voice-bar'>
        <span>
          {t.videoWork} {Math.round(part * 100)}%
        </span>
        <button className='voice-quiet' onClick={() => abort.current?.abort()}>
          {t.cancel}
        </button>
      </div>
    );
  }
  if (state === "failed") {
    return (
      <div className='voice-bar'>
        <span>{t.videoNotSaved}</span>
        <button className='voice-main' onClick={() => waiting.current && void send(waiting.current)}>
          {t.voiceAgain}
        </button>
      </div>
    );
  }
  return (
    <>
      <button className='voice-main video-soft' disabled={state !== "idle"} onClick={() => void film()}>
        <VideoIcon />
        {state === "sending" ? t.saving2 : t.videoFilm}
      </button>
      <button className='voice-quiet' disabled={state !== "idle"} onClick={() => picker.current?.click()}>
        {t.videoPick}
      </button>
      <input
        ref={picker}
        type='file'
        accept='video/*'
        className='hidden'
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void pick(file);
        }}
      />
    </>
  );
}
