# Telegram Serverless — o'lchangan raqamlar

Sana: 2026-09-11 · bot: `@TezOvozTopBot` (`app8657236001`) · CLI `@tgcloud/cli@0.1.2`

Barcha raqamlar **bulut ichida** bajarilgan (`npx tgcloud run`), lokal
emulyatsiya emas.

## Ishlaydi

| Zond | Vaqt | Natija |
|---|---|---|
| Baza (upsert + select + count) | **18–20 ms** | `onConflictDoUpdate`, `$count`, JSON/boolean/timestamp turlari |
| Bot API (`getMe`) | **11–24 ms** | envelope ochilgan holda keladi |
| Tashqi HTTP (270 bayt) | **19–41 ms** | 200 OK |
| Xato yo'li | 35–81 ms | `BotApiError.code = 400`, `description` bilan |
| 5 mln iteratsiya | **81–82 ms** | juda barqaror — sekundiga ~60 mln |
| Hisobot (group by + order) | **4–5 ms** | |
| **Oltitasi birga** | **274 ms** | |

Deploy: **6 modul — 0.1 s**. Migratsiya: 2 jadval bir zumda.

## Chegaralar — o'lchangan, taxmin emas

| Chegara | Qiymat | Qanday topildi |
|---|---|---|
| **Protsessor vaqti** | **~3 soniya** | `Terminated: CPU timer exceeded 3004ms` |
| **`fetch` javobi** | **30 MB** | 30 MB o'tdi (708 ms), 50 MB → `response body too large` |
| **Bitta INSERT** | **4096 bog'lanish** | 819 qator × 5 ustun = 4095 ✅ · 820 × 5 = 4100 ❌ |
| **Taymerlar** | **YO'Q** | `setTimeout is not defined` |
| Foreign key | yo'q | e'lon paytida xato beradi (hujjatda) |

`fetch` o'tkazuvchanligi: 30 MB / 708 ms ≈ **42 MB/s**.

## Kod qayerda ishlaydi

`https://www.cloudflare.com/cdn-cgi/trace` javobi:

```
ip=149.154.162.108   colo=AMS   loc=NL
```

Chiqish IP'si **Telegram'ning o'z diapazonidan** (149.154.160.0/20),
ma'lumot markazi — **Amsterdam**. Webhook manzili
`https://cloud.telegram.org/app<id>/webhook`.

Ikkita amaliy xulosa:

1. Kod **O'zbekiston tarmog'idan tashqarida** ishlaydi — ya'ni bu yerdan
   bloklangan manbalar Serverless uchun ochiq.
2. Chiqish IP'si Telegram'niki, ya'ni tashqi xizmatlar uni **umumiy**
   (shared) IP sifatida ko'radi: tezlik chegaralari boshqa botlar bilan
   birga hisoblanishi mumkin.

## Nimaga yaramaydi

`setTimeout` yo'qligi va 3 soniyalik CPU chegarasi ikkita naqshni
butunlay yopadi: **kechikish bilan qayta urinish** (backoff) va
**uzoq hisob**. Fon ishi ham yo'q — hamma narsa update'ga javob.

## Takrorlash

```bash
cd ~/Telegram/tezovoztop
TGCLOUD_TOKEN="$(cat ~/.tgcloud-tezovoz)" npx tgcloud run shipping_query
TGCLOUD_TOKEN="$(cat ~/.tgcloud-tezovoz)" npx tgcloud run pre_checkout_query "{ probe: 'cpu' }"
TGCLOUD_TOKEN="$(cat ~/.tgcloud-tezovoz)" npx tgcloud run pre_checkout_query "{ probe: 'fetch' }"
TGCLOUD_TOKEN="$(cat ~/.tgcloud-tezovoz)" npx tgcloud run pre_checkout_query "{ probe: 'bulk', arg: [819, 820] }"
```

`shipping_query` va `pre_checkout_query` ataylab tanlangan: bu botda
to'lov yo'q, ya'ni ular o'z-o'zidan hech qachon ishga tushmaydi.
