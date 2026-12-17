# Pratik Chouhan, portfolio

Live: https://pratik2507.github.io

Plain HTML, CSS aur JavaScript. Koi framework, library ya build step nahi. `main` branch par push karte hi GitHub Pages site update kar deta hai (1 se 2 minute).

## Live demos

| Demo | Data |
|---|---|
| **Ride dashboard**: vehicle, day aur hour filter, SQL, data cleaning aur CSV download | `assets/data/rides.json`, [ola-ride-analytics](https://github.com/pratik2507/ola-ride-analytics) se |
| **AWS pipeline**: har step par click karke dekho | `index.html` me hi, [youtube-trending-pipeline-aws](https://github.com/pratik2507/youtube-trending-pipeline-aws) se |
| **Flight price**: trained model ki predictions | `assets/data/fares-*.json`, [flight-price-prediction](https://github.com/pratik2507/flight-price-prediction) se |

Dashboard jo SQL dikhata hai, wo project ke SQLite database (`v_rides` view) par seedha chalta hai.

## Files

```
index.html        home page
styles.css        poora design; colours sabse upar :root me hain
script.js         har page par: theme, menu, search (Ctrl K), copy email
home.js           sirf home page ke demos
projects/         3 case studies
lab/              3 notes
now.html          "What I'm doing now"
assets/           resume, photo, font, charts, demo data
```

## Kuch badalna ho to

| Kya | Kahan |
|---|---|
| Resume | `assets/Pratik_Chouhan_Resume.pdf` ko usi naam se replace karo |
| Photo | `assets/portrait.webp` (760px) aur `assets/portrait-420.webp` (420px) |
| Job ya experience | `index.html` me `id="experience"` |
| Project ka brief | `index.html` me `id="ola"`, `id="youtube"`, `id="flight"` |
| Colours | `styles.css` ki shuru ki lines (light aur dark dono) |

CSS ya JS badlo to HTML files me `?v=20261217b` ko naya kar do, taaki visitors ko purana version na dikhe.

## Rang ka matlab

| Variable | Rang | Kahan |
|---|---|---|
| `--blue` | Royal blue | Bookings, buttons, links |
| `--c2` | Green | Paisa: revenue aur fare |
| `--c3` | Red | Nuksaan: lost bookings aur galti |

Site sabke liye light me khulti hai. Visitor upar ke icon se dark kar sakta hai, aur uski pasand yaad rehti hai.

## Site ko fast rakhne ke niyam

- Koi auto-animation ya timer nahi. Kuch tabhi badalta hai jab visitor click kare.
- Photo `.webp` me, aur jitni badi dikhti hai utni hi badi.
- Demo ka data tabhi load hota hai jab visitor us section ke paas pahunche.

Font: [Geist](https://github.com/vercel/geist-font), SIL Open Font License (`assets/fonts/OFL.txt`).
