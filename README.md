# Pratik Chouhan — Portfolio

Plain HTML, CSS aur JavaScript. Koi framework nahi, koi build step nahi,
koi dependency nahi. Seedha GitHub Pages pe chal jaati hai.

**Live:** https://pratik2507.github.io

## Features

- **Dark mode** — header ke toggle se, ya `Shift + D`. Choice browser me
  save hoti hai; pehli baar aapke OS ki setting follow karta hai.
- **Command palette** — `⌘K` (Mac) / `Ctrl + K` (Windows). Kisi bhi section,
  project ya action pe jump karo, email copy karo, theme badlo.
- **Live dashboard** — The Lab section me asli interactive SVG chart.
  Metric (rides / revenue / rating) aur vehicle type switch karo, chart
  browser me redraw hota hai. Koi chart library nahi.
- Scroll progress bar, stat counters, hero letter animation, drag carousel
- Fully responsive, keyboard accessible, `prefers-reduced-motion` respected
- Indore local time footer me live chalti hai

---

## 1. Files kya kya hain

```
.
├── index.html                     # main single-page site (8 sections)
├── styles.css                     # saara design yahan hai
├── script.js                      # carousel, nav, scroll reveal
├── now.html                       # "What I'm doing now" page
├── projects/
│   ├── ola-analytics.html         # case study 1
│   ├── youtube-pipeline.html      # case study 2
│   └── flight-price.html          # case study 3
├── lab/
│   ├── validating-a-tracker.html
│   ├── bronze-silver-gold.html
│   └── kpi-that-matter.html
├── assets/
│   ├── Pratik_Chouhan_Resume.pdf  # aapka resume (already added)
│   ├── favicon.svg
│   ├── og-image.png               # WhatsApp/LinkedIn share preview
│   └── portrait.jpg               # ⚠️ ye aapko daalni hai
└── .nojekyll                      # GitHub Pages ko Jekyll skip karne ko kehta hai
```

---

## 2. GitHub pe daalne ka tarika

### Tarika A — browser se, bina command (sabse easy)

1. [github.com/new](https://github.com/new) kholo
2. Repository name: **`pratikchouhan.github.io`**
   (apna GitHub username use karo — `USERNAME.github.io`)
3. **Public** select karo → **Create repository**
4. **"uploading an existing file"** pe click karo
5. Is folder ke **saare** files/folders drag-drop karo → **Commit changes**
6. **Settings → Pages** → Source: `Deploy from a branch`, Branch: `main` / `(root)` → **Save**
7. 1–2 minute wait. Site live:
   **`https://USERNAME.github.io`**

> ⚠️ `.nojekyll` file hidden hai. Drag-drop me chhut sakti hai — upload ke baad
> GitHub pe check kar lo, na ho to "Add file → Create new file" se naam
> `.nojekyll` daal ke khaali commit kar do.

### Tarika B — terminal se

```bash
cd portfolio

git init
git add -A
git commit -m "Portfolio site"
git branch -M main

# USERNAME apna GitHub username daalo
git remote add origin https://github.com/USERNAME/USERNAME.github.io.git
git push -u origin main
```

Phir **Settings → Pages** me branch `main` / `(root)` select karo.

### Repo ka naam `USERNAME.github.io` na rakhna ho to

Koi bhi naam (jaise `portfolio`) chalega — bas URL aisa hoga:
`https://USERNAME.github.io/portfolio/`

---

## 3. Site live hone ke baad ye 4 cheezein badlo

Ye abhi placeholder hain. `index.html` me `Ctrl+F` karke dhundho:

| Dhundho | Kya karna hai |
|---|---|
| `ipratikchouhan` | ✅ LinkedIn set hai (`index.html` me 2 jagah, `script.js` me 1 jagah) |
| `assets/portrait.jpg` | ✅ Already added. Badalni ho to usi naam se replace kar do (JPEG, 900px wide kaafi hai) |
| `Business Analyst at YRI Science · Indore, India` | Hero banner. Job dhoondh rahe ho to `Open to business analyst roles · Indore / remote` kar lo |
| Phone number | Site pe **nahi** hai (resume PDF me hai). Public page pe number daalne se spam calls aate hain. Chahiye to contact section me khud add kar lo |

### Case study pages

Teeno project pages me asli results, code snippets aur GitHub links hain. Charts `assets/projects/` me hain.

### Lab pages

`lab/` ke 3 pages pe ek yellow **"Note"** box hai. Content maine aapke resume
ke base pe draft kiya hai — real screenshots, actual numbers aur GitHub repo
links daal ke wo note box delete kar dena.

Note box ka code aisa dikhta hai, poora `<div>` hata do:

```html
<div class="callout"><p><strong>Note:</strong> this page is a starting draft...</p></div>
```

---

## 4. Design badalna ho to

Saare colour aur font `styles.css` ke top pe ek jagah hain:

```css
:root{
  --bg:      #eeede8;   /* background — warm off-white */
  --ink:     #15140f;   /* main text */
  --accent:  #9b3d1f;   /* rust — section numbers, hover */
  --line:    #d6d2c6;   /* borders */
}
```

Sirf `--accent` badal ke poori site ka mood badal jaata hai. Try karo:
`#1f4d3d` (green), `#2b4a7d` (blue), `#6b3f8c` (purple).

---

## 5. Custom domain (optional)

Domain khareeda ho (jaise `pratikchouhan.com`):

1. Repo me `CNAME` naam ki file banao, andar sirf: `pratikchouhan.com`
2. Domain provider pe DNS A records:
   `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
3. **Settings → Pages → Custom domain** me domain daalo, **Enforce HTTPS** tick karo

---

## 6. Local me test karna

```bash
cd portfolio
python3 -m http.server 8000
```

Browser me `http://localhost:8000` kholo.

---

## Credits

Layout aur structure [cesartortolero.com](https://cesartortolero.com) se inspired
hai (editorial/Swiss style, numbered sections, drag carousel). Code, copy aur
design tokens original hain.
