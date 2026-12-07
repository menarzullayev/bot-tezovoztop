// Sof hisob-kitob: platformaga ham, bazaga ham bog'liq emas.

//: Ommaviy yozuv zondi qatorlari shu soxta foydalanuvchi bilan belgilanadi.
export const BULK_USER = 999999;

/** @param {number} n */
export function spin(n) {
  let acc = 0;
  for (let i = 1; i <= n; i += 1) acc = (acc + i * 2654435761) % 4294967296;
  return acc;
}

/** @param {string} body `kalit=qiymat` qatorlari */
export function parseTrace(body) {
  return Object.fromEntries(
    body
      .trim()
      .split("\n")
      .map((line) => /** @type {[string, string]} */ (line.split("="))),
  );
}

/** @param {unknown} error */
export function errorMessage(error) {
  return String(error && /** @type {{ message?: string }} */ (error).message);
}

/**
 * `errorMessage` dan farqi: xabar bo'lmasa xatoning o'zini yozadi.
 *
 * @param {unknown} error
 */
export function errorText(error) {
  return String(
    error && /** @type {{ message?: string }} */ (error).message
      ? /** @type {{ message?: string }} */ (error).message
      : error,
  );
}
