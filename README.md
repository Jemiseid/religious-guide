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

## የአረጋግጥ ደረጃ

`npm run validate` የሚያረጋግጠው፡

1. ሁሉም `data/*.json` ፋይል የሚሰረት (0 ስህተት)።
2. ሁሉም `src/**/*.js` ፋይል የ `node --check` ውጤት (0 ስህተት)።
3. ምንም የ Netlify ፋይል/ግንኙነት የለም።
4. `vercel.json` SPA rewrite አለው።

## ፍቃᅵ

MIT — የንባብና የምርምር አላማ ብቻ።
