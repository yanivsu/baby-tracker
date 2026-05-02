# 🍼 Baby Tracker

מעקב האכלות ושינה לתינוק — frontend-only, ללא backend.

## Tech Stack
- React 18 + TypeScript (strict)
- Vite
- SCSS Modules
- localStorage — אין DB, אין backend
- PWA-ready (ניתן להתקין כאפליקציה בנייד)

## Development

```bash
npm install
npm run dev
```

## Deploy — Vercel (הכי פשוט)

```bash
npm run build
# גרור את תיקיית dist ל־vercel.com/new
# או:
npx vercel --prod
```

## Deploy — GitHub Pages

```bash
npm install --save-dev gh-pages
```

ב־`package.json` הוסף:
```json
"homepage": "https://<username>.github.io/<repo>",
"scripts": {
  "deploy": "gh-pages -d dist"
}
```

```bash
npm run build && npm run deploy
```

## Features
- ✅ רישום האכלות עם שעה, כמות (מ"ל) והערה
- ✅ רישום שינה עם שעת התחלה וסיום + חישוב משך
- ✅ Timer חי לשינה פעילה
- ✅ סטטיסטיקות יומיות (האכלות, מ"ל, שינה)
- ✅ היסטוריה מלאה עם סינון לפי סוג ותאריך
- ✅ דוח טקסטואלי עם העתקה
- ✅ ייצוא CSV
- ✅ Dark mode אוטומטי
- ✅ PWA — ניתן להתקין מהדפדפן לנייד
- ✅ כל הנתונים נשמרים ב-localStorage
