# rafay.dev — Portfolio

Personal portfolio of **Mehr Muhammad Rafay** — Software Engineer specializing in AI automation, RAG chatbots, computer vision and full-stack development.

Built with plain **HTML, CSS and JavaScript** — no frameworks, no build step, no dependencies.

![Portfolio preview](assets/preview.png)

## ✨ Features

- **Light / dark theme** — toggle in the navbar, remembers your choice, follows the OS preference by default, no flash on load
- **Live node-graph hero** — an animated canvas of the tech stack as a workflow pipeline; nodes drift, react to the cursor, and recolor with the theme
- **Interactive terminal** — the About section types out shell commands (`whoami`, `cat philosophy.txt`, …) as you scroll to it
- **Scroll-drawn timeline** — the Experience line grows with scroll, lighting up each role and cascading its bullet points in
- **Alive micro-interactions** — spotlight glow that follows the cursor across cards, 3D-tilt avatar with holographic scan effect, magnetic buttons, animated counters, typed hero prompt, scrolling tech ticker
- **Accessible & responsive** — semantic markup, keyboard focus states, `prefers-reduced-motion` support, mobile menu, works down to small phones

## 📁 Structure

```
├── index.html          # all content & markup
├── css/
│   └── style.css       # design system — theme tokens at the top
├── js/
│   └── main.js         # all interactivity, one module per feature
└── assets/
    ├── avatar.jpg      # profile picture
    ├── rafay-cv.pdf    # downloadable CV
    └── preview.png     # README preview image
```

## 🚀 Run locally

No tooling needed — just open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## 🌐 Deploy to GitHub Pages

1. Push this folder to a GitHub repository
2. Go to **Settings → Pages**
3. Under *Build and deployment*, choose **Deploy from a branch**, select `main` and `/ (root)`
4. The site goes live at `https://<username>.github.io/<repo>/`

## 🛠 Updating content

| What | Where |
|------|-------|
| Text, projects, links, certifications | `index.html` |
| Colors & theme tokens | `:root` / `[data-theme]` blocks at the top of `css/style.css` |
| Hero canvas labels, typed commands | `LABELS` and `lines` arrays in `js/main.js` |
| CV | replace `assets/rafay-cv.pdf` |

## 📬 Contact

- **Email:** [muhammadrafay9900@gmail.com](mailto:muhammadrafay9900@gmail.com)
- **LinkedIn:** [mehr-muhammad-rafay](https://www.linkedin.com/in/mehr-muhammad-rafay-00b689274)
- **GitHub:** [mehrmuhammadrafay](https://github.com/mehrmuhammadrafay)
