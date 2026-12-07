import { t, type Locale } from "lib/i18n/index";

// Xabar matni va tugmalar — bitta manba, ikkala handler ham shundan oladi.

//: Zond nomlari. `callback_data` va yorliq kaliti shundan quriladi.
export const PROBES = ["db", "api", "fetch", "error", "cpu", "summary"] as const;

export function menu(locale: Locale) {
  const rows = [];
  for (let i = 0; i < PROBES.length; i += 2) {
    rows.push(
      PROBES.slice(i, i + 2).map((key) => ({
        text: t(locale, `probe-${key}`, {}),
        callback_data: `p:${key}`,
      })),
    );
  }
  return { inline_keyboard: rows };
}

//: HTML rejimida yuborilgani uchun manba matni ekranlanadi. Zond natijasi
//: tashqaridan keladi (Cloudflare javobi, Telegram xato matni), ya'ni
//: ishonchsiz.
export function esc(value: unknown) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function renderResult(result: ProbeResult) {
  const mark = result.ok ? "✅" : "❌";
  const lines = [`${mark} <b>${esc(result.kind)}</b> — <code>${result.ms} ms</code>`, ""];
  for (const [key, value] of Object.entries(result.detail ?? {})) {
    const shown = typeof value === "object" ? JSON.stringify(value) : String(value);
    lines.push(`• ${esc(key)}: <code>${esc(shown)}</code>`);
  }
  return lines.join("\n");
}
