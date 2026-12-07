// Service worker di MARO'S: tutta la logica e' in extras/sw-core.js (uguale per tutti i siti).
// Quando aggiorni il sito alza "version": i telefoni scaricano i file nuovi.
importScripts("extras/sw-core.js");
SS_SW({
  id: "maro",
  version: 6,
  core: [
  "./",
  "index.html",
  "index_maro.html",
  "style_maro.css",
  "app_maro.js",
  "diario-foto.js",
  "suonerie_maro.js",
  "manifest_maro.json",
  "config.js",
  "site-config.js?v=3",
  "extras/extras.js?v=3",
  "extras/extras.css?v=3",
  "readme/readme.js?v=3",
  "readme/readme_maro.css?v=3",
  "games/index.html",
  "games/galaga.html",
  "games/peggle.html",
  "games/block-blaster.html",
  "daily-meme/daily-meme.html",
  "daily-meme/daily-meme.css",
  "daily-meme/daily-meme.js",
  "daily-meme/config.js",
  "daily-meme/bottone.js",
  "tamagochi/pou_maro.html",
  "tamagochi/pou_maro.css",
  "tamagochi/pou_maro.js"
]
});
