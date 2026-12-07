// Sof hisob-kitob: platformaga ham, bazaga ham bog'liq emas.

//: Ommaviy yozuv zondi qatorlari shu soxta foydalanuvchi bilan belgilanadi.
export const BULK_USER = 999999;

export function spin(n: number) {
  let acc = 0;
  for (let i = 1; i <= n; i += 1) acc = (acc + i * 2654435761) % 4294967296;
  return acc;
}

/** `body`: `kalit=qiymat` qatorlari. */
export function parseTrace(body: string) {
  return Object.fromEntries(
    body
      .trim()
      .split("\n")
      .map((line) => line.split("=") as [string, string]),
  );
}

export function errorMessage(error: unknown) {
  return String(error && (error as { message?: string }).message);
}

/** `errorMessage` dan farqi: xabar bo'lmasa xatoning o'zini yozadi. */
export function errorText(error: unknown) {
  const { message } = (error || {}) as { message?: string };
  return String(error && message ? message : error);
}
