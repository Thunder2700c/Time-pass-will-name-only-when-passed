# SINGH STUDIO RECORDS

A responsive, single-page music discovery site built with **HTML5, CSS3, and vanilla JavaScript (ES6+)**. The visual direction blends liquid/aurora gradients with soft neumorphic surfaces.

## What's included

- Responsive landing page with an aurora-inspired visual identity.
- GSAP entrance and scroll-reveal animations (with a reduced-motion fallback).
- Two canvas spectrum displays.
- A real Web Audio API analyser for audio files selected from the visitor's device.
- A release shelf populated from `js/config.js`.
- Mobile navigation, accessible controls, and static hosting support.

## Run it

Open `index.html` in a local web server, or deploy the repository as a static site on Vercel / GitHub Pages. No build step, package installation, backend, or API key is required.

## Add releases

Edit `js/config.js` and add objects to the `tracks` array:

```js
{
  title: "Track title",
  artist: "Karan Aujla",
  category: "Punjabi / On repeat",
  youtubeUrl: "https://www.youtube.com/watch?v=VIDEO_ID",
  accent: "violet"
}
```

Use official artist, label, or platform URLs. This site links out to the original video; it does not download or re-host copyrighted music. The page is an independent fan-curated project and is not affiliated with Karan Aujla, any artist, or any record label.

## About the visualizer

The **local audio player** connects an HTML audio element to the Web Audio API's `AnalyserNode`. Frequency-bin data drives the bar spectrum and low-frequency energy adds a beat pulse. Audio files are read locally in the browser and are never uploaded by this site.

A third-party YouTube embed cannot be connected to this page's analyser because the browser's cross-origin security model does not let this page read the embedded player's decoded audio stream. For that reason, releases open the original YouTube URL, while the local player provides real frequency-reactive visualisation.

## Customize

- Brand copy and links: `js/config.js`
- Layout, colors, and responsive rules: `css/styles.css`
- Interactions and audio analysis: `js/main.js`
- Site structure and section text: `index.html`

## Hosting

The root-level `index.html` makes this a static site. Import the repository into Vercel with no build command and no output directory, or enable GitHub Pages using the repository's Actions workflow.
