# EnderCut

Ein Video-Editor im Browser, gemacht für Minecraft-, Gaming- und Stream-Videos. Alles läuft lokal auf deinem PC: Schneiden, Effekte, Export, Untertitel und Hintergrund-Erkennung. Nichts wird hochgeladen.

## Download

Unter **[Releases](../../releases)** gibt es:

| Datei | Für wen |
|---|---|
| `EnderCut-Setup.exe` | Windows: installiert EnderCut mit Startmenü- und Desktop-Verknüpfung (ohne Admin-Rechte) |
| `EnderCut.exe` | Windows: läuft ohne Installation, z. B. vom USB-Stick |
| `EnderCut-Web.zip` | Windows, Mac, Linux: Browser-Version mit Startskripten |

Die Windows-Dateien sind nicht signiert. Beim ersten Start zeigt Windows deshalb eine SmartScreen-Warnung: „Weitere Informationen“ → „Trotzdem ausführen“.

## Funktionen

- **Timeline** mit Hauptspur, bis zu 4 Overlay-Spuren, Musikspur und 4 Audiospuren; Ziehen, Kürzen, Teilen, Snapping, Zoom, Übersichtsleiste, Bereiche markieren, Rückgängig/Wiederholen, Versionen
- **Medien** per Drag & Drop in die Timeline, mit Namen und Beschreibung für die KI
- **Effekte**: Filter, Effektvorlagen, Farbkorrektur (Lift/Gamma/Gain, Kurven, HSL, LUT), Green Screen, Masken, Keyframes, Übergänge, Texte und Sticker
- **Audio**: Lautstärke-Automation, Fades, Equalizer, Rauschunterdrückung (AudioWorklet), Ducking, Lautheit (LUFS)
- **KI, lokal**: automatische Untertitel (Whisper tiny), Hintergrund entfernen (MediaPipe), KI-Schnitt (Highlights finden, Pausen raus), Szenen- und Beat-Erkennung
- **KI-Assistent**: Wünsche eintippen. In der Claude-App bedient Claude den Editor selbst, sonst ein einfacher Befehls-Modus
- **Export**: MP4/WebM bis 4K, 30/60 fps, Bitrate und Tonqualität wählbar, einzelne Clips oder alle Clips einzeln, GIF

## Starten (Browser-Version)

| System | Start |
|---|---|
| Windows | `Start-Windows.bat` |
| Mac | Rechtsklick auf `Start-Mac.command` → Öffnen |
| Linux | `./Start-Linux.sh` |

Das öffnet `http://localhost:8765/index.html` (am besten Chrome oder Edge). Ein lokaler Server ist nötig, weil Browser Worker, AudioWorklets und WebAssembly nicht von `file://` laden. Er hört nur auf `127.0.0.1` und setzt COOP/COEP, damit die Spracherkennung mehrere CPU-Kerne nutzen kann. `index.html` direkt öffnen geht auch, dann ohne KI-Funktionen.

## Aufbau

```
index.html            App (enthält app.js eingebettet)
app.js                JavaScript-Quelltext – hier bearbeiten
denoise-worklet.js    Rauschunterdrückung (AudioWorklet)
serve.py              lokaler Server (Python 3)
start-windows.ps1     derselbe Server in PowerShell
Start-*.bat/.command/.sh
ml/asr/               Spracherkennung: Whisper tiny, Transformers.js, ONNX Runtime
ml/seg/               Personen-Erkennung: MediaPipe Selfie Segmentation
ml/LIZENZEN.txt       Lizenzen der KI-Komponenten
windows/              Windows-Starter (Go) und Installer (NSIS)
tools/                Build-Skripte
.github/workflows/    automatischer Build bei neuen Versionen
```

## Entwickeln

1. `app.js` bearbeiten.
2. `python3 tools/build-index.py` ausführen. Das setzt `app.js` in `index.html` ein.
3. Mit `python3 serve.py` testen.

### Windows-Dateien bauen

Unter Linux oder WSL:

```bash
sudo apt install golang-go nsis binutils-mingw-w64-x86-64
tools/build-windows.sh      # → dist/EnderCut.exe, dist/EnderCut-Setup.exe
tools/build-web-zip.sh      # → dist/EnderCut-Web.zip
```

`EnderCut.exe` enthält die komplette App, startet einen Server nur auf diesem PC und öffnet Edge (oder Chrome) im App-Modus mit eigenem Profil unter `%LOCALAPPDATA%\EnderCut\Browserdaten`. Ist das Fenster zu, beendet sich der Starter von selbst.

### Neue Version veröffentlichen

```bash
git tag v2.6.0
git push origin v2.6.0
```

GitHub Actions baut dann alle drei Dateien und hängt sie an ein neues Release an.

## Lizenzen

Die mitgelieferten KI-Komponenten haben eigene Lizenzen (MIT bzw. Apache-2.0), siehe [`ml/LIZENZEN.txt`](ml/LIZENZEN.txt):
Whisper tiny (OpenAI), Transformers.js (Hugging Face), ONNX Runtime Web (Microsoft), MediaPipe Selfie Segmentation (Google).
