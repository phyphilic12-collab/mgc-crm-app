# MGC CRM — Mobile App (PWA) Setup — Step by Step

Tum bilkul naye ho, koi baat nahi — ek-ek step follow karo, kahin atko to wahin
ruk jao. Total time lagega lagbhag 30-40 minute.

App ab **PWA** (Progressive Web App) hai — matlab phone pe browser se khol ke
"home screen pe add" karoge, aur uske baad ek normal app jaisa icon ban jayega,
full-screen khulega (koi browser address bar nahi dikhega).

---

## PART A — Apne computer pe app ko taiyaar karna

### Step 1: Node.js install karo
1. Browser mein jao: https://nodejs.org
2. Jo bada green button dikhega "LTS" wala, usko download karo (apne
   Windows/Mac ke hisaab se).
3. Download hui file kholo aur "Next, Next, Install" karke install kar do.
4. Ab apne computer pe **Terminal** (Mac) ya **Command Prompt / PowerShell**
   (Windows) kholo aur ye type karo:
   ```
   node -v
   ```
   Agar koi version number dikhe (jaise `v22.x.x`) — install ho gaya. ✅

### Step 2: Project folder extract karo
1. Jo `mgc-crm-app.zip` file maine di hai, usko download karo.
2. Usko right-click karke **"Extract All"** (Windows) ya double-click
   (Mac) karke ek folder bana lo. Folder ka naam hoga `mgc-crm-app`.

### Step 3: Terminal ko us folder mein le jao
1. Us `mgc-crm-app` folder ko kholo.
2. **Windows**: folder ke andar khaali jagah pe Shift+Right-click karo →
   "Open PowerShell window here".
   **Mac**: Terminal kholo aur type karo `cd ` (cd aur ek space), fir folder
   ko terminal window mein drag-drop karo, fir Enter dabao.

### Step 4: Dependencies install karo
Terminal mein type karo:
```
npm install
```
Ye 1-2 minute lega, internet se zaroori cheezein download hongi. Jab terminal
wapas se type karne layak ho jaye (cursor blink kare), matlab ho gaya. ✅

---

## PART B — Supabase (backend/database) setup

### Step 5: Supabase account aur project banao
1. Jao: https://supabase.com aur **"Start your project"** pe click karke
   free account banao (GitHub ya email se).
2. **"New Project"** banao — koi bhi naam do (jaise `mgc-crm`), ek strong
   database password set karo (isse yaad rakho/save kar lo), region
   "Mumbai/South Asia" choose karo agar available ho, aur **Create
   Project** dabao. 1-2 minute lagega project ready hone mein.

### Step 6: Database tables banao
1. Left sidebar mein **"SQL Editor"** pe click karo.
2. **"New query"** dabao.
3. `mgc-crm-app` folder ke andar jo `supabase_schema.sql` file hai, usko
   kisi text editor (Notepad/TextEdit) mein kholo, poora content copy karo.
4. Supabase ke SQL Editor mein paste karo aur **"Run"** (ya RUN ▶ button)
   dabao.
5. Niche "Success. No rows returned" jaisa message dikhega — matlab tables
   ban gaye. ✅

### Step 7: API keys copy karo
1. Left sidebar mein **gear icon (Project Settings)** → **"API"** pe jao.
2. Yahan do cheezein copy karo:
   - **Project URL** (kuch aisa: `https://xxxxx.supabase.co`)
   - **anon public key** (lambi si string)

### Step 8: `.env` file banao
1. `mgc-crm-app` folder ke andar `.env.example` naam ki file hai. Usko
   copy-paste karke duplicate banao aur naya naam do: `.env` (bas itna hi,
   ".example" hata do).
2. `.env` file ko Notepad/TextEdit mein kholo, aur values apni wali daal do:
   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=lambi-wali-key-yahan-paste-karo
   ```
3. Save kar do.

---

## PART C — Local test karo

### Step 9: App chalao
Terminal mein (wahi `mgc-crm-app` folder wala):
```
npm run dev
```
Ek link dikhega jaise `http://localhost:5173` — usko Ctrl+Click (ya copy
karke browser mein paste) karo. App khul jani chahiye.

### Step 10: Pehla user banao
1. App ke sign-up screen se apna account banao (naam, email, password).
2. Supabase dashboard mein wapas jao → left sidebar **"Table Editor"** →
   `profiles` table kholo.
3. Apni email wali row dhundo, uske `role` column pe click karke
   `field` ko `admin` kar do, aur save karo.
4. Ab app mein wapas jao, refresh/login karo — ab tum **admin** ho aur
   baaki team members ko app ke andar se hi add kar paoge.

Agar yahan tak sab sahi chala, app local computer pe kaam kar rahi hai. 🎉

---

## PART D — Live URL banao (taki phone pe khule)

PWA ko phone pe install karne ke liye usko ek **live internet link
(HTTPS)** chahiye — sirf computer pe localhost se phone pe nahi khulega.
Sabse aasaan free tareeka **Netlify Drop** hai — koi GitHub/coding
knowledge nahi chahiye.

### Step 11: Production build banao
Terminal mein:
```
npm run build
```
Isse ek naya folder banega: `dist`. Ye folder hi live website hai.

### Step 12: Netlify pe deploy karo
1. Browser mein jao: https://app.netlify.com/drop
2. Apne `mgc-crm-app` folder ke andar wala **`dist`** folder ko seedha is
   webpage pe drag-and-drop kar do.
3. 10-20 second mein ek live link milega, jaisa:
   `https://random-name-12345.netlify.app`
4. (Recommended) Free Netlify account bana ke is site ko **"Claim"** kar lo,
   warna ye link kuch time baad expire ho sakta hai.

---

## PART E — Phone pe "app" jaisa install karo

### Step 13: Android (Chrome)
1. Apne phone ke Chrome browser mein wo Netlify link kholo.
2. Upar-right **3-dot menu** pe tap karo.
3. **"Add to Home screen"** ya **"Install app"** option dikhega — tap karo.
4. Confirm karo. Ab home screen pe app ka icon aa jayega — tap karke kholo,
   ye bilkul real app jaisa full-screen khulega. ✅

### Step 14: iPhone (Safari)
1. Apne iPhone ke **Safari** browser mein (Chrome nahi, Safari hi zaroori
   hai) wo Netlify link kholo.
2. Niche **Share button** (box se upar arrow wala icon) pe tap karo.
3. Neeche scroll karke **"Add to Home Screen"** pe tap karo.
4. **"Add"** confirm karo. Home screen pe icon aa jayega. ✅

---

## Aage update kaise karoge?
Jab bhi code mein kuch change karo:
1. `npm run build` chalao (naya `dist` banega)
2. Netlify dashboard mein apni site kholo → naya `dist` folder phir se
   drag-drop kar do (ya "Deploys" tab mein drag karo)
3. Phone pe app dobara khologe to apne aap latest version load ho jayega
   (PWA auto-update karta hai).

---

## Kahin atak jao to
Jo bhi error/screenshot aaye, mujhe bhejo — main exact wahi step se aage
guide kar dunga.
