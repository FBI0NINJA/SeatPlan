# مقاعد — SeatPlan

A classroom seating chart you can open in any browser. Paste the class list, choose the grid, and get a
seating plan you can shuffle, swap and print.

**إنشاء أحمد سيد**

![Seating chart](screenshots/screenshot-seats.png)

This is a **web app** (PWA). It runs in the browser and can be added to the home screen, but it is not a
native iOS app and it is not distributed through the App Store.

## What it does

- **Paste a class list** — one name per line, the count updates as you type.
- **Set the room** — rows and columns from 1 to 10 each; the grid adapts and keeps the students you already placed.
- **Tap two seats to swap** — handy when two students should not sit together.
- **Shuffle** — reorders the students while the empty seats stay empty.
- **Print** — a clean black and white seating chart, one page, ready for the desk.
- Arabic and English, right to left layout, everything saved in the browser between visits.

## Use it

Open <https://fbi0ninja.github.io/SeatPlan/>.

To install on a phone: open the link, then use **Add to Home Screen** (Safari: share menu; Chrome: menu).
After the first visit it works offline.

There is no account, no server and no tracking. The class list never leaves the device.

## Tests

`tests/test.html` checks the seating logic in a browser: name parsing, seat building, swapping (including
empty seats and out of range indexes), shuffling (same students, empty seats untouched, different orders),
resizing, and a full paste-arrange-swap-shuffle flow.

```
google-chrome --headless=new --dump-dom tests/test.html
```

## What was tested

- 21 logic checks pass in Chrome.
- The interface was rendered in Chrome at phone width and at desktop width, and the screenshots above come
  from that run.
- **It was not tested on a real iPhone or in Safari**, and the offline behaviour after installing was checked
  in Chrome only. Printing was not checked on a physical printer.

## Licence

MIT, see [LICENSE](LICENSE).

---

## بالعربية

**مقاعد** تطبيق ويب لتوزيع مقاعد الفصل: الصق أسماء الطلاب، اختر عدد الصفوف والأعمدة، ثم بدّل المقاعد
بالضغط على مقعدين، أو خلط المقاعد، أو اطبع الخريطة. يعمل على أي متصفح، ويُضاف إلى الشاشة الرئيسية،
ويعمل بدون إنترنت بعد أول زيارة. لا حساب ولا خادم ولا جمع بيانات.

الرابط: <https://fbi0ninja.github.io/SeatPlan/>

**إنشاء أحمد سيد**
