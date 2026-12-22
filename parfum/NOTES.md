# «Best Parfum» — аниме-реклама магазина (узбекский, 61 с)
- Сюжет: Adolat (покупатель) → магазин → Saidakbar (продавец) → «100+ brend» → нюхает → «Gap yo'q!» → косметика (4 манга-панели) → оплата → пакет → «Men xohlaganimni topdim!» → финальная плашка.
- `art.js`: один риг `person(ADO|SAI, поза, t)` (IK рук, моргание, губы по громкости), флаконы, косметика, фоны. `scene.js`: планы и монтаж от времени слов.
- Голос: `tts.py` (edge-tts, uz-UZ Madina/Sardor; ElevenLabs в тот день отвечал ошибкой сервера). `build.py <dir>` → voice.wav + words.js. `mix.py <dir> out.wav` → своя синтезированная музыка + SFX.
- Телефон и Instagram: `contact.js` (в .gitignore), `window.CONTACT={phone,insta}`; без файла плашки не рисуются.
- Урок: canvas не хранит текущий путь в save()/restore(); после clip-теней контур надо строить заново (`clipDo` это делает).
- Урок: куски из cap.js уже в tv-диапазоне bt601; при сборке НЕ ставить in_range=pc, иначе цвета сереют.
