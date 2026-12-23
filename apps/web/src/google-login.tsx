import { useEffect, useRef } from "react";
import type { Lang } from "./i18n";

type Google = {
  accounts: {
    id: {
      initialize(options: {
        client_id: string;
        callback: (answer: { credential?: string }) => void;
        ux_mode?: "popup";
      }): void;
      renderButton(place: HTMLElement, options: Record<string, unknown>): void;
    };
  };
};
declare global {
  interface Window {
    google?: Google;
  }
}

const GOOGLE_LANG: Record<Lang, string> = {
  en: "en",
  zh: "zh_CN",
  ms: "ms",
  ta: "ta",
  de: "de",
  hu: "hu",
  es: "es",
};

let script: Promise<void> | null = null;
/** Google's own script, loaded only when the button is shown. */
function loadGoogle(lang: Lang): Promise<void> {
  script ??= new Promise<void>((done, failed) => {
    const tag = document.createElement("script");
    tag.src = `https://accounts.google.com/gsi/client?hl=${GOOGLE_LANG[lang]}`;
    tag.async = true;
    tag.onload = () => done();
    tag.onerror = () => {
      script = null;
      tag.remove();
      failed(new Error("Google could not be loaded"));
    };
    document.head.appendChild(tag);
  });
  return script;
}

/** "Continue with Google", drawn by Google as its rules ask. */
export function GoogleButton({
  clientId,
  lang,
  dark,
  onToken,
}: {
  clientId: string;
  lang: Lang;
  dark: boolean;
  onToken: (idToken: string) => void;
}) {
  const place = useRef<HTMLDivElement>(null);
  const send = useRef(onToken);
  send.current = onToken;

  useEffect(() => {
    let gone = false;
    loadGoogle(lang)
      .then(() => {
        const box = place.current;
        if (gone || !box || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          ux_mode: "popup",
          callback: ({ credential }) => {
            if (credential) send.current(credential);
          },
        });
        box.replaceChildren();
        window.google.accounts.id.renderButton(box, {
          type: "standard",
          text: "continue_with",
          theme: dark ? "filled_black" : "outline",
          size: "large",
          width: Math.min(400, Math.max(200, box.clientWidth)),
          locale: GOOGLE_LANG[lang],
        });
      })
      // Without Google the form for email and password still works.
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [clientId, lang, dark]);

  return (
    <div
      ref={place}
      className='flex justify-center'
      style={{ minHeight: 44, colorScheme: "light" }}
    />
  );
}
