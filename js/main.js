(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const config = window.SSR_CONFIG || { tracks: [] };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const audio = $("#local-audio");
  const fileInput = $("#audio-file-input");
  const playButton = $("#play-toggle");
  const playIcon = $("#play-icon");
  const playerTitle = $("#player-title");
  const playerSubtitle = $("#player-subtitle");
  const playerStatus = $("#player-status");
  const progress = $("#track-progress");
  const currentTime = $("#time-current");
  const durationTime = $("#time-duration");
  const heroCanvas = $("#hero-visualizer");
  const playerCanvas = $("#player-visualizer");
  const canvases = [heroCanvas, playerCanvas].filter(Boolean);

  let audioContext = null;
  let analyser = null;
  let sourceNode = null;
  let frequencyData = null;
  let activeObjectUrl = null;
  let animationFrame = 0;
  let lastBeatAt = 0;
  let beatStrength = 0;
  let isLoaded = false;

  const setText = (selector, value) => {
    const element = $(selector);
    if (element) element.textContent = value;
  };

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
    return minutes + ":" + remainder;
  };

  function resizeCanvas(canvas) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  function drawSpectrum(canvas, time) {
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const width = canvas.width;
    const height = canvas.height;
    if (!width || !height) return;

    context.clearRect(0, 0, width, height);
    const count = Math.min(64, Math.max(24, Math.floor(width / (width > 500 ? 8 : 5))));
    const gap = width > 500 ? 4 : 3;
    const barWidth = (width - gap * (count - 1)) / count;
    const idle = !analyser || audio.paused;
    let lowBand = 0;

    if (analyser && frequencyData) {
      analyser.getByteFrequencyData(frequencyData);
      const lowCount = Math.min(9, frequencyData.length);
      for (let i = 0; i < lowCount; i += 1) lowBand += frequencyData[i];
      lowBand /= Math.max(1, lowCount);
      if (lowBand > 148 && time - lastBeatAt > 170) {
        lastBeatAt = time;
        beatStrength = Math.min(1, lowBand / 220);
      }
    } else {
      lowBand = 75 + (Math.sin(time * .003) + 1) * 20;
    }

    beatStrength *= .9;
    const glow = Math.max(.08, beatStrength);
    const gradient = context.createLinearGradient(0, height, 0, 0);
    gradient.addColorStop(0, "rgba(118, 240, 219, .28)");
    gradient.addColorStop(.58, "rgba(118, 240, 219, .92)");
    gradient.addColorStop(1, "rgba(161, 139, 255, .95)");

    for (let i = 0; i < count; i += 1) {
      let value;
      if (!idle && frequencyData) {
        const index = Math.floor(Math.pow(i / count, 1.7) * (frequencyData.length - 1));
        value = frequencyData[index] / 255;
      } else {
        const waveA = Math.sin(time * .0018 + i * .38);
        const waveB = Math.sin(time * .0009 - i * .17);
        value = .13 + Math.pow(Math.max(0, (waveA + 1) / 2), 2) * .35 + ((waveB + 1) / 2) * .15;
      }
      const envelope = .35 + .65 * Math.sin((i / count) * Math.PI);
      const barHeight = Math.max(2, value * height * .82 * envelope + beatStrength * height * .13);
      const x = i * (barWidth + gap);
      const y = height - barHeight;
      context.globalAlpha = .48 + value * .52;
      context.fillStyle = gradient;
      context.shadowColor = "rgba(118, 240, 219, " + glow + ")";
      context.shadowBlur = 5 * (window.devicePixelRatio || 1);
      const radius = Math.min(barWidth / 2, 5);
      context.beginPath();
      context.roundRect(x, y, barWidth, barHeight, radius);
      context.fill();
    }
    context.globalAlpha = 1;
    context.shadowBlur = 0;

    const shell = $("#player-shell");
    if (shell) shell.style.setProperty("--beat-energy", String(.04 + beatStrength * .16));
  }

  function frame(time) {
    canvases.forEach((canvas) => drawSpectrum(canvas, time));
    animationFrame = window.requestAnimationFrame(frame);
  }

  function startVisualizer() {
    if (animationFrame) return;
    canvases.forEach(resizeCanvas);
    animationFrame = window.requestAnimationFrame(frame);
  }

  function initAudioGraph() {
    if (audioContext) return audioContext;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setText("#player-status", "WEB AUDIO NOT SUPPORTED");
      return null;
    }

    audioContext = new AudioContextClass();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = .82;
    frequencyData = new Uint8Array(analyser.frequencyBinCount);
    sourceNode = audioContext.createMediaElementSource(audio);
    sourceNode.connect(analyser);
    analyser.connect(audioContext.destination);
    return audioContext;
  }

  async function playAudio() {
    if (!isLoaded) {
      fileInput.click();
      return;
    }
    try {
      const context = initAudioGraph();
      if (context && context.state === "suspended") await context.resume();
      await audio.play();
      setText("#player-status", "PLAYING / LIVE ANALYSIS");
      setText("#visualizer-mode", "LIVE FREQUENCIES");
      playIcon.textContent = "Ⅱ";
      playButton.setAttribute("aria-label", "Pause audio");
      $("#player-shell")?.classList.add("is-playing");
    } catch (error) {
      setText("#player-status", "TAP PLAY TO START");
      setText("#player-subtitle", "Playback was blocked by the browser. Tap play again.");
    }
  }

  function pauseAudio() {
    audio.pause();
    playIcon.textContent = "▶";
    playButton.setAttribute("aria-label", "Play audio");
    setText("#player-status", "PAUSED");
    $("#player-shell")?.classList.remove("is-playing");
  }

  function loadLocalFile(file) {
    if (!file || !file.type.startsWith("audio/")) {
      setText("#player-status", "AUDIO FILE REQUIRED");
      setText("#player-subtitle", "Choose an audio file such as MP3, WAV, M4A or OGG.");
      return;
    }
    if (activeObjectUrl) URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = URL.createObjectURL(file);
    audio.pause();
    audio.src = activeObjectUrl;
    audio.load();
    isLoaded = true;
    playButton.disabled = false;
    playIcon.textContent = "▶";
    playButton.setAttribute("aria-label", "Play audio");
    playerTitle.textContent = file.name.replace(/\.[^/.]+$/, "");
    playerSubtitle.textContent = "Local file · live frequency analysis ready";
    setText("#player-status", "TRACK LOADED");
    setText("#visualizer-mode", "READY TO ANALYSE");
    progress.value = "0";
    currentTime.textContent = "0:00";
    durationTime.textContent = "0:00";
    $("#player-shell")?.classList.remove("is-playing");
  }

  function renderReleases() {
    const grid = $("#release-grid");
    const tracks = Array.isArray(config.tracks) ? config.tracks.filter((track) => track && track.title && track.youtubeUrl) : [];
    if (!grid) return;
    setText("#release-count", tracks.length + (tracks.length === 1 ? " RELEASE ADDED" : " RELEASES ADDED"));

    if (tracks.length === 0) return;
    grid.replaceChildren();

    tracks.forEach((track, index) => {
      const card = document.createElement("article");
      card.className = "release-card";

      const cover = document.createElement("div");
      cover.className = "release-cover release-cover--" + (["violet", "rose", "blue"].includes(track.accent) ? track.accent : "violet");
      cover.setAttribute("aria-hidden", "true");

      const indexLine = document.createElement("div");
      indexLine.className = "release-index";
      const number = document.createElement("span");
      number.textContent = "SSR / " + String(index + 1).padStart(2, "0");
      const category = document.createElement("span");
      category.textContent = track.category || "PUNJABI SOUND";
      indexLine.append(number, category);

      const heading = document.createElement("h3");
      heading.textContent = track.title;
      const artist = document.createElement("p");
      artist.textContent = track.artist || "Featured artist";

      const link = document.createElement("a");
      link.className = "release-link";
      link.href = track.youtubeUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", "Open " + track.title + " on YouTube");

      card.append(cover, indexLine, heading, artist, link);
      grid.append(card);
    });
  }

  function initNavigation() {
    const toggle = $("#menu-toggle");
    const nav = $("#primary-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
    }));
  }

  function initLinks() {
    const channelLink = $("#channel-link");
    if (config.channelUrl && channelLink) {
      channelLink.href = config.channelUrl;
      channelLink.target = "_blank";
      channelLink.rel = "noopener noreferrer";
    }
    const socials = config.socials || {};
    [["#footer-youtube", socials.youtube], ["#footer-instagram", socials.instagram]].forEach(([selector, url]) => {
      const link = $(selector);
      if (link && url) {
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
    });
  }

  function initMotion() {
    if (!window.gsap || reducedMotion) return;
    if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);
    const gsap = window.gsap;
    gsap.from(".hero-copy > *", { y: 22, opacity: 0, duration: .8, stagger: .1, ease: "power3.out", delay: .12 });
    gsap.from(".hero-art", { y: 28, opacity: 0, scale: .97, duration: 1.1, ease: "power3.out", delay: .28 });
    if (window.ScrollTrigger) {
      gsap.utils.toArray(".section-heading, .player-shell, .release-card, .release-empty, .manifesto-copy, .manifesto-stamp").forEach((element) => {
        gsap.from(element, {
          y: 25,
          opacity: 0,
          duration: .75,
          ease: "power2.out",
          scrollTrigger: { trigger: element, start: "top 88%", once: true }
        });
      });
    }
  }

  $("#choose-audio")?.addEventListener("click", () => fileInput.click());
  $("#hero-load-audio")?.addEventListener("click", () => fileInput.click());
  fileInput?.addEventListener("change", (event) => loadLocalFile(event.target.files && event.target.files[0]));
  playButton?.addEventListener("click", () => audio.paused ? playAudio() : pauseAudio());
  audio?.addEventListener("loadedmetadata", () => {
    durationTime.textContent = formatTime(audio.duration);
    progress.max = String(Math.floor(audio.duration || 0));
  });
  audio?.addEventListener("timeupdate", () => {
    currentTime.textContent = formatTime(audio.currentTime);
    progress.value = String(Math.floor(audio.currentTime || 0));
  });
  audio?.addEventListener("ended", () => {
    pauseAudio();
    setText("#player-status", "TRACK COMPLETE");
  });
  audio?.addEventListener("error", () => {
    setText("#player-status", "COULD NOT LOAD TRACK");
    setText("#player-subtitle", "Try a different audio file format.");
  });
  progress?.addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number(progress.value);
  });

  window.addEventListener("resize", () => canvases.forEach(resizeCanvas), { passive: true });
  window.addEventListener("pagehide", () => {
    if (activeObjectUrl) URL.revokeObjectURL(activeObjectUrl);
    if (audioContext && audioContext.state !== "closed") audioContext.close();
  });

  setText("#current-year", String(new Date().getFullYear()));
  renderReleases();
  initNavigation();
  initLinks();
  initMotion();
  startVisualizer();
})();
