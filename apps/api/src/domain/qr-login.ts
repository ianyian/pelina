import { generateSecureToken } from "../auth/token.js";

/** How long a code on the screen can be scanned and approved. */
export const QR_TTL_MS = 2 * 60 * 1000;
const MAX_OPEN = 5000;

export type QrDevice = { browser: string; os: string };
type QrLogin = {
  code: string;
  expiresAt: number;
  device: QrDevice;
  /** The account that looked at the code first. Nobody else can answer it. */
  scannedBy?: string;
  approved?: boolean;
  declined?: boolean;
};
export type QrClaim =
  | { status: "waiting" | "scanned" | "declined" | "expired" }
  | { status: "approved"; userId: string };

/** Names a browser from fixed words only: the header is written by the sender. */
export function describeDevice(userAgent = ""): QrDevice {
  const pick = (list: [RegExp, string][]) =>
    list.find(([pattern]) => pattern.test(userAgent))?.[1] ?? "";
  return {
    browser: pick([
      [/Edg(A|iOS)?\//, "Edge"],
      [/OPR\//, "Opera"],
      [/SamsungBrowser\//, "Samsung Internet"],
      [/Firefox\/|FxiOS\//, "Firefox"],
      [/Chrome\/|CriOS\//, "Chrome"],
      [/Safari\//, "Safari"],
    ]),
    os: pick([
      [/iPhone/, "iPhone"],
      [/iPad/, "iPad"],
      [/Android/, "Android"],
      [/Windows/, "Windows"],
      [/CrOS/, "ChromeOS"],
      [/Mac OS X|Macintosh/, "Mac"],
      [/Linux/, "Linux"],
    ]),
  };
}

/**
 * Website sign-ins that wait for a phone. The browser keeps `secret` to itself
 * and shows only `code`, so a photo of the screen cannot collect the session.
 *
 * Kept in memory on purpose: they live two minutes, and the API runs as one
 * instance. After a restart the browser simply asks for a new code. With more
 * than one instance this needs a shared store.
 */
export class QrLogins {
  private bySecret = new Map<string, QrLogin>();
  private secretByCode = new Map<string, string>();
  constructor(private now: () => number = Date.now) {}

  open(device: QrDevice) {
    this.sweep();
    if (this.bySecret.size >= MAX_OPEN) return null;
    const secret = generateSecureToken();
    const code = generateSecureToken(24);
    this.bySecret.set(secret, {
      code,
      device,
      expiresAt: this.now() + QR_TTL_MS,
    });
    this.secretByCode.set(code, secret);
    return { secret, code, expiresIn: QR_TTL_MS / 1000 };
  }

  /** The phone read the code. Returns what to ask the person about. */
  scan(code: string, userId: string): QrDevice | null {
    const login = this.answerable(code, userId);
    if (!login) return null;
    login.scannedBy = userId;
    return login.device;
  }

  answer(code: string, userId: string, approve: boolean): boolean {
    const login = this.answerable(code, userId);
    if (!login?.scannedBy) return false;
    if (approve) login.approved = true;
    else login.declined = true;
    return true;
  }

  /** Asked by the waiting browser. An approval can be collected once. */
  claim(secret: string): QrClaim {
    const login = this.bySecret.get(secret);
    if (!login || login.expiresAt <= this.now()) {
      if (login) this.drop(secret, login);
      return { status: "expired" };
    }
    if (login.declined) {
      this.drop(secret, login);
      return { status: "declined" };
    }
    if (login.approved && login.scannedBy) {
      this.drop(secret, login);
      return { status: "approved", userId: login.scannedBy };
    }
    return { status: login.scannedBy ? "scanned" : "waiting" };
  }

  private answerable(code: string, userId: string): QrLogin | null {
    const login = this.bySecret.get(this.secretByCode.get(code) ?? "");
    if (!login || login.expiresAt <= this.now()) return null;
    if (login.approved || login.declined) return null;
    if (login.scannedBy && login.scannedBy !== userId) return null;
    return login;
  }

  private drop(secret: string, login: QrLogin) {
    this.bySecret.delete(secret);
    this.secretByCode.delete(login.code);
  }

  private sweep() {
    for (const [secret, login] of this.bySecret)
      if (login.expiresAt <= this.now()) this.drop(secret, login);
  }
}
