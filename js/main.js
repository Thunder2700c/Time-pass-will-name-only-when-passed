(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const config = window.SSR_CONFIG || { tracks: [] };
  const audio = $("#local-audio");
  const fileInput = $("#audio-file-input");
  const playButton = $("#play-toggle");
  const canvas = $("#player-visualizer");
  const progress = $("#track-progress");
  let context = null, analyser = null, source = null, data = null;
  let objectUrl = null, raf = 0;

  const setText = (selector, value) => { const node = $(selector); if (node) node.textContent = value; };
  const timeLabel = (value) => {
    if (!Number.isFinite(value)) return "0:00";
    return Math.floor(value / 60) + ":" + String(Math.floor(value % 60)).padStart(2, "0");
  };
  function videoId(url) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes("youtu.be")) return parsed.pathname.slice(1);
      if (parsed.hostname.includes("youtube.com")) return parsed.searchParams.get("v") || parsed.pathname.split("/").filter(Boolean).pop();
    } catch (_) {}
    return "";
  }
  function renderTracks() {
    const grid = $("#release-grid");
    const tracks = Array.isArray(config.tracks) ? config.tracks.filter((track) => track && track.title && track.youtubeUrl) : [];
    if (!grid || !tracks.length) return;
    grid.replaceChildren();
    tracks.forEach((track, index) => {
      const id = videoId(track.youtubeUrl);
      const card = document.createElement("article");
      card.className = "track-card";
      const link = document.createElement("a");
      link.className = "track-cover";
      link.href = track.youtubeUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", "Play " + track.title + " on YouTube");
      if (id) {
        const image = document.createElement("img");
        image.src = "https://img.youtube.com/vi/" + encodeURIComponent(id) + "/hqdefault.jpg";
        image.alt = "";
        image.loading = "lazy";
        image.onerror = () => { image.remove(); };
        link.append(image);
      }
      const play = document.createElement("span");
      play.className = "track-play";
      play.textContent = "▶";
      link.append(play);
      const info = document.createElement("div");
      info.className = "track-info";
      const details = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = track.title;
      const artist = document.createElement("p");
      artist.textContent = track.artist || "Punjabi music";
      details.append(title, artist);
      const number = document.createElement("span");
      number.className = "track-index";
      number.textContent = String(index + 1).padStart(2, "0");
      info.append(details, number);
      card.append(link, info);
      grid.append(card);
    });
  }
  function draw() {
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(bounds.width * ratio));
    const height = Math.max(1, Math.floor(bounds.height * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const mid = height * .55;
    ctx.strokeStyle = "#c9c3b7";
    ctx.lineWidth = ratio;
    ctx.beginPath();
    ctx.moveTo(0, mid);
    ctx.lineTo(width, mid);
    ctx.stroke();
    if (analyser && data && !audio.paused) {
      analyser.getByteTimeDomainData(data);
      ctx.strokeStyle = "#c3482d";
      ctx.lineWidth = 1.7 * ratio;
      ctx.beginPath();
      data.forEach((value, index) => {
        const x = index / (data.length - 1) * width;
        const y = mid + ((value - 128) / 128) * height * .43;
        if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      raf = requestAnimationFrame(draw);
    }
  }
  function startGraph() {
    if (context) return context;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setText("#player-status", "AUDIO ANALYSIS UNAVAILABLE");
      return null;
    }
    context = new AudioContextClass();
    analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = .82;
    data = new Uint8Array(analyser.frequencyBinCount);
    source = context.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(context.destination);
    return context;
  }
  async function togglePlayback() {
    if (!audio.src) return;
    if (!audio.paused) {
      audio.pause();
      playButton.textContent = "▶";
      playButton.setAttribute("aria-label", "Play audio");
      setText("#player-status", "PAUSED");
      cancelAnimationFrame(raf);
      draw();
      return;
    }
    try {
      const audioContext = startGraph();
      if (audioContext && audioContext.state === "suspended") await audioContext.resume();
      await audio.play();
      playButton.textContent = "Ⅱ";
      playButton.setAttribute("aria-label", "Pause audio");
      setText("#player-status", "PLAYING");
      cancelAnimationFrame(raf);
      draw();
    } catch (_) {
      setText("#player-status", "TAP PLAY TO START");
    }
  }
  function loadFile(file) {
    if (!file || !file.type.startsWith("audio/")) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    audio.pause();
    audio.src = objectUrl;
    audio.load();
    playButton.disabled = false;
    playButton.textContent = "▶";
    setText("#player-title", file.name.replace(/\.[^/.]+$/, ""));
    setText("#player-subtitle", "Local file · ready to play");
    setText("#player-status", "TRACK LOADED");
    progress.value = "0";
    setText("#time-current", "0:00");
    setText("#time-duration", "0:00");
    cancelAnimationFrame(raf);
    draw();
  }
  $("#choose-audio")?.addEventListener("click", () => fileInput.click());
  fileInput?.addEventListener("change", (event) => loadFile(event.target.files && event.target.files[0]));
  playButton?.addEventListener("click", togglePlayback);
  audio?.addEventListener("loadedmetadata", () => {
    setText("#time-duration", timeLabel(audio.duration));
    progress.max = String(Math.floor(audio.duration || 0));
  });
  audio?.addEventListener("timeupdate", () => {
    setText("#time-current", timeLabel(audio.currentTime));
    progress.value = String(Math.floor(audio.currentTime || 0));
  });
  audio?.addEventListener("ended", () => {
    playButton.textContent = "▶";
    playButton.setAttribute("aria-label", "Play audio");
    setText("#player-status", "FINISHED");
    cancelAnimationFrame(raf);
    draw();
  });
  progress?.addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number(progress.value);
  });
  window.addEventListener("resize", () => { cancelAnimationFrame(raf); draw(); });
  window.addEventListener("pagehide", () => {
    cancelAnimationFrame(raf);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    if (context && context.state !== "closed") context.close();
  });
  setText("#current-year", String(new Date().getFullYear()));
  renderTracks();
  draw();
})();