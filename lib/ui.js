// Xabar matni va tugmalar — bitta manba, ikkala handler ham shundan oladi.

//: Zond nomlari va tugma yorliqlari. `callback_data` shu kalitdan quriladi.
export const PROBES = [
  ["db", "🗄 Baza"],
  ["api", "🤖 Bot API"],
  ["fetch", "🌐 Tashqi HTTP"],
  ["error", "💥 Xato yo'li"],
  ["cpu", "⚙️ Protsessor"],
  ["summary", "📊 Hisobot"],
];

export function menu() {
  const rows = [];
  for (let i = 0; i < PROBES.length; i += 2) {
    rows.push(
      PROBES.slice(i, i + 2).map(([key, label]) => ({ text: label, callback_data: `p:${key}` })),
    );
  }
  return { inline_keyboard: rows };
}

//: HTML rejimida yuborilgani uchun manba matni ekranlanadi. Zond natijasi
//: tashqaridan keladi (Cloudflare javobi, Telegram xato matni), ya'ni
//: ishonchsiz.
/** @param {unknown} value */
export function esc(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** @param {ProbeResult} result */
export function renderResult(result) {
  const mark = result.ok ? "✅" : "❌";
  const lines = [`${mark} <b>${esc(result.kind)}</b> — <code>${result.ms} ms</code>`, ""];
  for (const [key, value] of Object.entries(result.detail ?? {})) {
    const shown = typeof value === "object" ? JSON.stringify(value) : String(value);
    lines.push(`• ${esc(key)}: <code>${esc(shown)}</code>`);
  }
  return lines.join("\n");
}

export const WELCOME = [
  "<b>Serverless zond</b>",
  "",
  "Bu bot Telegram Serverless platformasini o'lchaydi: baza, Bot API,",
  "tashqi HTTP, xato yo'li va protsessor. Har bosish natijani bazaga",
  "yozadi — <b>Hisobot</b> ularni jamlab ko'rsatadi.",
  "",
  "Tugmani bosing:",
].join("\n");
