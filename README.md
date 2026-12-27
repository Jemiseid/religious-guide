# መካነ ዙሁር — የሃይማኖት፣ ፍልስፍናና ስነ-መለኮት ጥናት መምሪያ

> **ንጹህና ነጻ የሆነ ፕሮጀክት** — ይህ ሥራ ከሌሎች ፕሮጀክቶች (ለምሳሌ የትምህርት ፕሮጀክቶች) ጋር ምንም ዓይነት ግንኙነት የለውም።
> ማስጀርባው በ **GitHub + Vercel** ብቻ ነው፤ ምንም የ **Netlify** ፋይል፣ ስክሪፕት፣ ፕሌገኒን ወይም `NETLIFY_*` ማሓዛ የለም።

ይህ ዌብሳይት ሦስት ትልልቅ የሃይማኖትና የስነ-መለኮት አስተሳሳቢዎች ላይ የተመሰረተ ጥልቅና በማጣቀሻ የተደገፈ የአማርኛ ጥናት መምሪያ ነው፡

1. **ነቪል ጎዳርድ** — የእምነት ሕግ፣ የስሜት ሚስጥር፣ የህሊና ማንቃት፤ በ `At Your Command`፣ `Freedom for All`፣ `Feeling Is the Secret`፣ `The Power of Awareness`፣ `Your Faith Is Your Fortune`፣ `Awakened Imagination`፣ `Out of This World`፣ `The Law and the Promise` እና ሌሎች ሥራዎቹ ላይ።
2. **ሸይኽ አብዱልቃድር ጀይላኒ** — በ `Futuh al-Ghayb`፣ `al-Ghunya li-Talibi Tariq al-Haqq`፣ `Sirr al-Asrar`፣ `Malfuzat` እና ሌሎች ሥራዎች ላይ፤ የተረጋገጡና የማረጋገጫ ጥያቄ ያለባቸውን በግልጽ ለይቶ።
3. **ሙህዲኣዲን ኢብኑ አረቢ** — በ `Futuhat al-Makkiyya`፣ `Fusus al-Hikam`፣ `Tarjuman al-Ashwaq` እና ሌሎች ሥራዎች ላይ።

ለእያንዳንዱ ሰው ሦስቱ ጥያቄዎች በዝርዝር ተመለሱለት፡

- **ችግሩ ምንድን ነው?** — የስቃይ፣ የድህነት፣ የድንቁርና፣ የባርነት እና የጉድለት መነሻ፤ «ችግር» እና «መካነ ዙሁር / መገለጫ ቦታ» እንዴት እንደሚለዩ።
- **መፍትሄው ምንድን ነው?** — የመጨረሻው ነጻ መውጣት፣ ንቃተ ህሊና፣ ፈና፣ ወህደቱል ውጁድ፤ በፈጣሪ፣ በንቃተ ህሊና እና በፍጡር መካከል ያለው ትክክለኛ ድንበር።
- **እንዴት ይሠራል?** — ደረጃ በደረጃ የአሠራር ሥርዓት፣ የዕለታዊ ልምምድ መርሆዎች፣ ውስጣዊ ሁኔታዎች፣ ውጭ ምክንያቶች፣ ጸሎት፣ ዚክር ወይም SATS።

በመጨረሻም **«ምንም ግራ መጋባት አይቀርም»** በሚል ርዕስ የተሟላ ማጠቃለያ፡ የሦስቱ ነጥቦች እና የማይጣሱ ድንበሮች፣ በማኅበራዊ ሚዲያ የሚበላሹ አተረጓጎሞች እና መልሶ ማስተካከያዎቹ።

## መዋቅር

```
religious-guide/
├── index.html              # ዋና ገጽ (SPA)
├── vercel.json             # የ Vercel ዝግጅት + SPA routing
├── package.json            # ማረጋገጫ እና አስተዳደራዊ ስክሪፕቶች
├── README.md
├── assets/favicon.svg
├── data/                   # ሙሉ ይዘት JSON ውስጥ
│   ├── site.json           # መነሻ ገጽ + የጥናት ዘዴ
│   ├── neville-goddard.json  # ነቪል ጎዳርድ
│   ├── abdul-qadir-jilani.json # ሸይኽ አብዱልቃድር ጀይላኒ
│   ├── ibn-arabi.json      # ኢብኑ አረቢ
│   └── synthesis.json      # ማጠቃለያ
├── scripts/validate.js     # JSON/JS/የ Netlify-አሰሳ ማረጋገጫ
└── src/
    ├── css/styles.css      # ቀን/ሌሊት ገጽታ፣ responsive
    └── js/                 # router, theme, progress, app
```

## የአንጻር ልምድ

```bash
npm run dev       # በ http://localhost:4173 ላይ (python3 http server)
npm run validate  # JSON ማረጋገጫ + node --check + የ Netlify አሰሳ
npm run smoke     # jsdom ሙከራ — ሁሉንም መንገድ ያረጋግጣል (የሚያስፈልገው jsdom ነው)
```

## የአቀራረብ ሕግ

- ሠንጠረዥ የለም፤ በግልጽ ክፍሎች፣ በደማቅ ጥያቄዎችና በቡለቶች፣ በጥያቄ → መልስ ቅደም ተከተል፤ 100% አማርኛ።
- እያንዳንዱ ሀሳብ በመጀመሪያ በግልጽ ምሳሌ ይታያል፤ ከዚያ በጥያቄና መልስ ውስጥ ወደ ጥልቅ ምርምርና የመጻሕፍት ማጣቀሻ ይገባል።
- የአጻጻፍ ዘይቤ ወይም የሜታ-መግቢያ ቃላት አይጠቀሙም።

## Firebase መግቢያ እና የደመና ማመሳሰል (Auth + Firestore)

- **እውነተኛ Firebase Email/Password**፦ Sign Up (ተመዝገብ)፣ Log In (ግባ) እና Logout (ውጣ) በራስላይ ባለው ቅጽ፤ የአማርኛ ስህተት መልዕክቶች እና የይለፍ ቃል አሳይ/ደብቅ (👁 eye toggle) አሉት።
- **localStorage auth የለም**፦ የይለፍ ቃል ወይም ቶከን በ localStorage አይቀመጥም፤ የማረጋገጫው ስርዓት በ Firebase Auth ላይ ብቻ ነው።
- **Firestore cloud sync**፦ የንባብ ሂደት (በየክፍሉ ያየኋቸው ክፍሎች %)፣ መጽሐፍ ምልክቶች (🔖) እና የፈተና ውጤቶች በ `users/{uid}` ሰነድ ይቀመጣሉ። የደኅነት ሕግጋት በ `firestore.rules` ውስጥ ናቸው።
- ውቅሩ ካልተሟላ መተግበሪያው እንደ «እንግዳ» ይሰራል፦ ንባብ፣ ምልክቶች እና ውጤቶች በአካባቢዎ ብቻ ይቀመጣሉ።

> ⭐ **ለባለቤቱ፦ ደረጃ በደረጃ መመሪያው በ [`FIREBASE-SETUP.md`](FIREBASE-SETUP.md) ውስጥ ነው (~10 ደቂቃ)**፦ ፕሮጀክት ፍጠር → Email/Password ንቃ → Firestore + `firestore.rules` → የቁልፎቹን አንድ መስመር በ `index.html` ውስጥ (`window.__FIREBASE_CONFIG__`፤ በ Vercel Environment Variables ብቻ በቂ አይደለም — ጣቢያው build-አልባ ነው) → commit/push → Vercel በራሱ ያሰማራል → የሙከራ መለያ ይፈትሹ። የቁልፎች ስሞች በ `.env.example` ውስጥ ናቸው።

## Offline-First PWA

- `manifest.webmanifest` + አይኮኖች (192/512) እና root ላይ `sw.js` Service Worker አሉ።
- Service Worker የ app shell (HTML/CSS/JS)፣ የጥናት ይዘቱን (ነቪል ጎዳርድ፣ ጀይላኒ፣ ኢብኑ አረቢ፣ «ምንም ግራ መጋባት አይቀርም»፣ site/method) እና የአማርኛና የዓረብኛ ቅርጸ-ቁምፊዎችን (Google Fonts runtime cache) offline እንዲከፈቱ ያደርጋል።
- በመስመር ውጭ ጊዜ የገጽታ ታች በኩል **Offline ምልክት** ይታያል፤ በዚያ ጊዜ የተደረጉ ለውጦች (ምልክት/ሂደት/ውጤት) ወደ **online sync queue** ይገባሉ፤ መስመር ሲመለስ በራስ ሰር ወደ Firestore ይመሳሰላሉ።

## የአረጋግጥ ደረጃ

`npm run validate` የሚያረጋግጠው፡

1. ሁሉም `data/*.json` ፋይል የሚሰረት (0 ስህተት)።
2. ሁሉም `src/**/*.js` ፋይል እና `sw.js` የ `node --check` ውጤት (0 ስህተት)።
3. ምንም የ Netlify ፋይል/ግንኙነት የለም።
4. `vercel.json` SPA rewrite አለው፤ `sw.js`/`manifest`/`data`/`src` አይቀመጥም (rewrite አይያዝም)።
5. PWA፦ `manifest.webmanifest` + አይኮኖች + የ `sw.js` precache (የጥናት ይዘት + ቅርጸ-ቁምፊዎች)።
6. Firebase፦ `.env.example` መመሪያ አለ፤ `auth.js` እውነተኛ Sign Up/Log In/Logout አለው፤ በ localStorage የይለፍ ቃል/ቶከን auth የለም።

## ፍቃᅵ

MIT — የንባብና የምርምር አላማ ብቻ።
