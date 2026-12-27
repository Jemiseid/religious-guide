# Firebase ዝግጅት — ደረጃ በደረጃ መመሪያ (ለባለቤቱ · ಸುಮಾರು 10 ደቂቃ)

> **አሁን ያለው ሁኔታ፦** ጣቢያው ያለ መለያ (እንግዳ) ሙሉ በሙሉ ይሰራል፤ ንባብ፣ ምልክቶች እና
> የፈተና ውጤቶች በመሣሪያው ላይ ብቻ ይቀመጣሉ። ከታች ያሉትን ደረጃዎች **አንድ ጊዜ** ካከናወኑ በኋላ
> መግቢያው ይሰራል፤ የንባብ ሂደትዎ በእያንዳንዱ መሣሪያ ላይ ወደ ደመና ይመሳሰላል።
>
> **አስፈላጊ፦** ይህ ጣቢያ build-አልባ (static) ስለሆነ በ Vercel ውስጥ
> Environment Variables ብቻ ማስቀመጥ **በቂ አይደለም**፤ ግንኙነቱ በደረጃ 5 ላይ
> በ `index.html` ውስጥ በሚጨመረው **አንድ script** ብቻ ይከናወናል።

---

## ደረጃ 1 — የ Firebase ፕሮጀክት ፍጠር

1. ወደ <https://console.firebase.google.com> ይሂዱ፤ በ Google መለያዎ ይግቡ።
2. **Add project** (አዲስ ፕሮጀክት) → ስም ያስገቡ (ለምሳሌ፦ `makan-zuhur`) → **Continue**።
3. Google Analytics ን **አይፈልጉም** ከሆነ ያጥፉት → **Create project** → እስኪጠናቀቅ ይጠብቁ → **Continue**።

## ደረጃ 2 — Email/Password መግቢያን ንቃ

1. በግራ በኩል ባለው መምሪያ ውስጥ፦ **Build → Authentication** → **Get started**።
2. **Sign-in method** ትር → **Email/Password** → መቀየሪያውን **Enable** ያድርጉ → **Save**።

> 🔴 ይህንን ካላነቁት ተጠቃሚዎች ሲመዝገቡ «ይህ የማረጋገጫ ዘዴ አልተነቃም» የሚል ስህተት ያገኛሉ።

## ደረጃ 3 — Firestore Database ፍጠር እና ሕግጋቱን አስቀምጥ

1. **Build → Firestore Database** → **Create database** → **Production mode** ይምረጡ → ቦታ ይምረጡ (ለምሳሌ፦ `eur3` ወይም `nam5`) → **Enable**።
2. **Rules** ትርን ክፈቱ → ያለውን ጽሑፍ **ሙሉ በሙሉ** ይወስዱት፤ በዚህ repository ውስጥ ካለው [`firestore.rules`](firestore.rules) ይዘት ይለጥፉ → **Publish**።

> 🔴 ሕግጋቱን ካልለጠፉት Firestore መጀመሪያ ላይ «deny all» ስለሆነ ምንም ነገር ወደ ደመና አይመዘገብም፤
> ለውጦቹ በsync queue ውስጥ ይቆያሉ።

## ደረጃ 4 — የድር app ምዝገባ እና የቁልፎቹን ቅጂ

1. **Project Overview** → ⚙️ (⚙ gear) → **Project settings** → **General** → **Your apps** → **</>** (Web) ይምረጡ።
2. App nickname ያስገቡ (ለምሳሌ፦ `መካነ ዙሁር`) → **Firebase Hosting checkbox ን አይፈልጉም** → **Register app**።
3. የሚታየውን የ `firebaseConfig` ዕቃ ይቅዱት፤ እሴቶቹ እነዚህ ናቸው፦
   `apiKey` · `authDomain` · `projectId` · `storageBucket` · `messagingSenderId` · `appId`

## ደረጃ 5 — ቁልፎቹን **በአንድ ቦታ** አስቀምጥ (ይህ ነው ግንኙነቱ)

`index.html` ፋይሉን ከወራምህ፦ ከ `src/js/app.js` script በ**ላይ**፣ አስተያየት ባለው ቦታ ላይ
ይህንን አንድ መስመር ይጨምሩ (እሴቶቹን ከደረጃ 4 ይავსሉ፦)፦

```html
<script>window.__FIREBASE_CONFIG__ = { apiKey: "AIza...", authDomain: "YOUR-PROJECT.firebaseapp.com", projectId: "YOUR-PROJECT", storageBucket: "YOUR-PROJECT.appspot.com", messagingSenderId: "1234567890", appId: "1:1234567890:web:abc123" };</script>
```

- `src/js/firebase-config.js` ን **አትቀይሩ፤** እሱ `window.__FIREBASE_CONFIG__` ን ብቻ ያነባል።
- እነዚህ እሴቶች በአሳሽ ውስጥ የሚታዩ መሆናቸው **ተፈጥሮአዊ ነው**፤ ምስጢራዊ የይለፍ ቃል አይደሉም። ጥበቃው የሚከናወነው በ`firestore.rules` (እያንዳንዱ ሰው የራሱን `users/{uid}` ሰነድ ብቻ መንካት ይችላል) እና በAuthentication ድንበሮች ነው። **የአገልግሎት መለያ (service account) JSON / private key ፈጽሞ በ git ላይ አትቀምጡ።**
- ቁልፎቹን **ለማንም አትላኩ፤** (እኔም ጭምር) — በራስዎ ፋይል ውስጥ ብቻ ያስቀምጧቸው።

## ደረጃ 6 — GitHub ላይ አስቀምጥ → Vercel በራሱ ያሰማራል

1. ለውጡን commit ያድርጉ (ለምሳሌ፦ `chore: Firebase config`)።
2. ወደ `main` ያዋህዱ/ይግፉ፤ ከ ~1–2 ደቂቃ በኋላ Vercel አዲሱን ስሪት live ያደርገዋል (**Deployments** ትር → **Ready** ይሆንበትን ይጠብቁ)።

## ደረጃ 7 — አረጋግጥ (test account ይፍጠሩ)

- [ ] ጣቢያውን ከባድ-አድስ ያድርጉ (**Ctrl + Shift + R**)፤ **ግባ / ተመዝገብ** ቁልፍን ይጫኑ
- [ ] **ተመዝገብ** ትር → የሙከራ ኢሜል + የይለፍ ቃል (ቢያንስ 6 ቁምፊ) → **ተመዝገብ** → ቅጹ ይዘጋል; ኢሜልዎ በራስላይ ይታያል
- [ ] Firebase Console → **Authentication → Users** ውስጥ የሙከራ ተጠቃሚዎን ይመልከቱ
- [ ] ምልክት ያድርጉ ወይም ፈተና ይጨርሱ → **Firestore Database → Data** ውስጥ `users → {uid}` ሰነድ ከ `bookmarks`/`quizResults` ጋር ይፈጠራል
- [ ] **ውጣ** → እንደገና **ግባ** — ዳግም ይገባሉ
- [ ] (ከፈለጉ) **Authentication → Settings → Authorized domains** ውስጥ የምርት ጣቢያዎን ይጨምሩ፦ `religious-guide.vercel.app`

---

## መላ-ፈልጋ፦ common ስህተቶች

| ምልክት | መንገዱ |
|---|---|
| «ይህ የማረጋገጫ ዘዴ አልተነቃም» | ደረጃ 2 አልተነቃም፤ Email/Password **Enable → Save** ያድርጉ |
| «የ Firebase ውቅሩ ትክክል አይደለም» | ደረጃ 5፦ እሴት ተቆርጧል/ተቀይሯል፤ ከ Console እንደገና ይቅዱ |
| ቅጹ «አልተዋቀረም» ይላል | script ከ `app.js` በታች ተቀምጧል ወይም deployment ገና አልጨረሰም፤ **ከላይ** ያስቀምጡ + hard refresh |
| ለውጦቹ በመጠባበቅ ላይ ብቻ (badge) | login ያልተደረገ ወይም ደረጃ 3 ሕግጋት አልተለጠፉም፤ **Rules → Publish** ያረጋግጡ |
