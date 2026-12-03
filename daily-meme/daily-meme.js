// DAILY MEME // legge foto, audio e descrizione da una cartella pubblica di Google Drive
const CFG = window.DAILY_MEME_CONFIG || {};
const $ = (id) => document.getElementById(id);
const stage = $("dmStage"), player = $("dmPlayer"), audio = $("dmAudio"), playBtn = $("dmPlay"), prog = $("dmProg"), desc = $("dmDesc"), countEl = $("dmCount");
const API = "https://www.googleapis.com/drive/v3/files";
const CACHE_KEY = "daily_meme_cache_maro_v1", CACHE_MS = 10 * 60 * 1000;

let memes = [], idx = 0, offset = 0;

const baseName = (n) => n.replace(/\.[^.]+$/, "").trim().toLowerCase();
const media = (id) => `${API}/${id}?alt=media&key=${encodeURIComponent(CFG.API_KEY)}`;
const thumb = (id) => `https://drive.google.com/thumbnail?id=${id}&sz=w1200`;

function msg(html) { stage.innerHTML = `<p class="dm-msg">${html}</p>`; player.hidden = true; desc.textContent = ""; }

async function listFiles() {
  try {
    const c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
    if (c && Date.now() - c.t < CACHE_MS) return c.files;
  } catch {}
  const q = encodeURIComponent(`'${CFG.FOLDER_ID}' in parents and trashed=false`);
  let files = [], token = "";
  do {
    const url = `${API}?q=${q}&pageSize=1000&orderBy=name&fields=nextPageToken,files(id,name,mimeType,description)&key=${encodeURIComponent(CFG.API_KEY)}${token ? "&pageToken=" + token : ""}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error("Drive " + r.status);
    const j = await r.json();
    files = files.concat(j.files || []); token = j.nextPageToken || "";
  } while (token);
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), files })); } catch {}
  return files;
}

function group(files) {
  const map = {};
  files.forEach((f) => {
    const k = baseName(f.name); const m = (map[k] = map[k] || { key: k });
    if (f.mimeType.startsWith("image/")) m.img = f;
    else if (f.mimeType.startsWith("audio/") || /\.(mp3|m4a|wav|ogg|aac)$/i.test(f.name)) m.aud = f;
    else if (f.mimeType === "text/plain" || /\.txt$/i.test(f.name)) m.txt = f;
  });
  return Object.values(map).filter((m) => m.img).sort((a, b) => a.key.localeCompare(b.key, "it", { numeric: true }));
}

function dayNumber() { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000); }

async function show(i) {
  if (!memes.length) return;
  idx = ((i % memes.length) + memes.length) % memes.length;
  const m = memes[idx];
  audio.pause(); audio.removeAttribute("src"); playBtn.textContent = "▶ AUDIO"; prog.style.width = "0";
  stage.innerHTML = "";
  const img = new Image();
  img.alt = "daily meme";
  img.onerror = () => { img.onerror = null; img.src = media(m.img.id); };
  img.src = thumb(m.img.id);
  stage.appendChild(img);
  if (m.aud) { player.hidden = false; audio.src = media(m.aud.id); } else player.hidden = true;
  countEl.textContent = `meme ${idx + 1} di ${memes.length}`;
  desc.textContent = m.img.description || (m.aud && m.aud.description) || "";
  if (m.txt) {
    try { const r = await fetch(media(m.txt.id)); if (r.ok && memes[idx] === m) desc.textContent = (await r.text()).trim(); } catch {}
  }
}

const today = () => show(CFG.DAILY === false ? Math.floor(Math.random() * memes.length) : (dayNumber() + offset));

playBtn.addEventListener("click", () => {
  if (audio.paused) { audio.play().then(() => (playBtn.textContent = "❚❚ PAUSA")).catch(() => msg("audio non riproducibile")); }
  else { audio.pause(); playBtn.textContent = "▶ AUDIO"; }
});
audio.addEventListener("timeupdate", () => { if (audio.duration) prog.style.width = (audio.currentTime / audio.duration) * 100 + "%"; });
audio.addEventListener("ended", () => { playBtn.textContent = "▶ AUDIO"; prog.style.width = "0"; });
$("dmPrev").addEventListener("click", () => show(idx - 1));
$("dmNext").addEventListener("click", () => show(idx + 1));
$("dmRand").addEventListener("click", () => show(Math.floor(Math.random() * memes.length)));
$("dmToday").addEventListener("click", () => { offset = 0; today(); });

(async function init() {
  $("dmDate").textContent = new Date().toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" });
  if (!CFG.API_KEY || !CFG.FOLDER_ID) { msg("Drive non collegato.<br>Apri <b>daily-meme/config.js</b> e inserisci <b>API_KEY</b> e <b>FOLDER_ID</b>."); return; }
  try {
    memes = group(await listFiles());
    if (!memes.length) { msg("Nessun meme trovato nella cartella.<br>Serve almeno una <b>foto</b> (jpg/png/webp)."); return; }
    countEl.textContent = `${memes.length} meme in archivio`;
    today();
  } catch (e) {
    msg("Non riesco a leggere il Drive.<br>Controlla che la cartella sia condivisa con <b>chiunque abbia il link</b> e che la chiave API sia valida.");
  }
})();
