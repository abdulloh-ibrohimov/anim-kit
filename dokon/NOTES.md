# «Do'kon» — serial, o'zbekcha (1-qism: «Nega savdo kam?»)
Holat: 1-qism tayyor (69 s, 1080×1920, 30 fps, CRF 24, ~37 MB). Tasdiqlangan ssenariy bo'yicha; davomi — 2-qism.

**Qahramonlar** (`CAST` = `A` obyekti, scene.js) va ElevenLabs ovozlari (eleven_v4):
- Saidakbar, hojayin, uzunroq soch — Mirzabek2 `GcnlXfqDudh5dSQpZVll`
- Saloh, 2-hojayin, sepkil — Pahlavon Mirzayev `BvU4zSojYIQElGEUzxTw`
- Aziz, mol tashiydi, ko'zoynak — Shahzod `Kz6UDyR5y4EIw63Wvtas`
- Hasan, videochi, eng uzun — Akmal `xYNr7ASOv9x4zO9QtMy8`
- Farida, kassir, ro'mol — yaratilgan ovoz `5rYpNK2WMBubh6wGKlSf`
- Guli, sotuvchi, ro'mol — Guli `Znb7CeSYbTJwksl1vVJz`
- Nodira opa, sotuvchi, ro'mol — Laylo `be8NaFhayAGetAu9Itv2`
- Shahzoda, sotuvchi, qizil soch — Dilzoda `dQR1p9Ft6NUixxE7xn1l`
- Abduloh, raqib do'kon hojayini, Saidakbarning ukasi (4-qismdan) — Farruh Ibragimov `9TwIsobDB8LwfbmaVTlt`
- Oyisi (Saidakbar va Abdulohning onasi, 5-qismdan) — yaratilgan ovoz «Do'kon - Oyisi» `GFNWAPJ97lIEo66GucKl`
- Tekshiruvchi (6-qismdan), kulrang kostyum, mo'ylov, papka — Abadjon `b63rH61Ny1LpEnqZDAql`

**Qanday ishlaydi:** har replika alohida mp3; `voice.py <dir>` ularni vaqt chizig'iga teradi va `words.js`, `lines.js` (lab harakati) yozadi. So'z vaqtlari ElevenLabs'dan.
Keyin `mix.py`, `cap.js` (GUIDE bo'yicha). Vaqtlar o'zgarsa, scene.js dagi `C2..C6, FALL, TURN, OUTS` ni ham moslang.
**Musiqa:** eleven_music_v2_5, 66 s, atempo 0.96.
**Egasining fikri:** hali yo'q.

## 2-qism
Papka `../dokon2/`. Umumiy xona, qahramonlar va yordamchilar endi `world.js` da (ikkala qism import qiladi): yangi qism = yangi papka + `voice.py` (replikalar) + `scene.js` (harakat, kameralar) + `mix.py`.

6-qismdan boshlab umumiy rekvizitlar (taxt, choy, supurgi, fartuk, telefon, qog'oz, pul, konfetti) — `props.js`.

**Mavsum rejasi (egasiga taklif qilingan, 10 qism):** 6 — Abduloh ishchilarni og'diradi; 7 — tekshiruv; 8 — Hasanning videosi mashhur; 9 — oyisi qaytadi, urushning asl sababi; 10 — do'konlar birlashadi.
