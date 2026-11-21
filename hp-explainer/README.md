# Elder Wand-ын нууц: Harry Potter explainer (fan-made)

Босоо (1080×1920, 30fps, ~55 сек) YouTube Shorts загварын тайлбар анимаци.
Бүх дүрс кодоор (React + SVG, [Remotion](https://www.remotion.dev)) зурагдсан,
дуу хоолой нь нээлттэй монгол TTS загвараар үүссэн.

## Бүтэц

```
script.json            ← өгүүлбэр бүрийн текст (энийг засаад сэдвээ солино)
tools/make_audio.py    ← дуу хоолой, эффект, хөгжим, цагийн хуваарь (src/timeline.json) үүсгэнэ
src/scenes.tsx         ← 7 үзэгдлийн анимаци (S1..S7)
src/lib.tsx            ← дүрүүд (Harry, Voldemort, ...), саваа, шившлэг, титэм
src/backgrounds.tsx    ← арын зургууд
src/Main.tsx           ← хадмал, "ЭЗЭН" самбар, гарчиг, аудио холболт
public/audio/          ← үүссэн аудио файлууд
```

## Ажиллуулах

```bash
npm install
npm run dev        # Remotion Studio: browser дээр урьдчилан харах
npm run build      # рендерлээд дууны түвшинг YouTube-д тааруулна (-14 LUFS) → elder-wand.mp4
```

## Текст эсвэл дуу хоолой солих

1. `script.json` дахь `show` (дэлгэц дээрх хадмал) болон хэрэгтэй бол `say`
   (TTS-д зориулсан бичлэг, жишээ нь "Elder Wand" → "Элдер Ванд") талбарыг засна.
2. Аудиог дахин үүсгэнэ:
   ```bash
   python -m venv .venv && .venv/bin/pip install torch --index-url https://download.pytorch.org/whl/cpu
   .venv/bin/pip install transformers numpy scipy soundfile
   .venv/bin/python tools/make_audio.py .
   ```
3. **Өөрийн хоолойгоор:** `public/audio/line_01.wav` … `line_15.wav` файлуудыг
   өөрийн бичлэгээр солиод `python tools/make_audio.py . --keep-voice` ажиллуулна.
   Хадмал болон анимацийн цаг таны бичлэгийн урттай автоматаар тааруулагдана.

## Лицензийн анхааруулга

- **Дуу хоолой:** `facebook/mms-tts-mon` загвар нь **CC-BY-NC 4.0** (арилжааны бус).
  Мөнгө олох суваг дээр нийтлэх бол өөрийн хоолой эсвэл арилжааны TTS ашиглаарай.
- **Remotion:** хувь хүн болон 3 хүртэлх ажилтантай компанид үнэгүй, түүнээс
  том байгууллагад лиценз шаардлагатай.
- **Harry Potter** © J.K. Rowling / Warner Bros. Энэ бол fan-made тайлбар бичлэг.
  Киноны клип, хөгжим, албан ёсны зураг ашиглаагүй (бүх дүрс, хөгжим нь эх).
