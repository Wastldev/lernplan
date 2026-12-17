# Prüfungs-Lernplan (WiSe 26/27)

Minimalistische, ablenkungsfreie Lernplan-Web-App (reines HTML, CSS & Vanilla JavaScript – ohne Build-Step, direkt lauffähig auf **GitHub Pages**).

## Features
- **3 Prüfungs-Countdowns** mit Live-Fortschrittsbalken für **Mathematik (MG1 · 16.01.2027)**, **Programmieren (GP1 · 18.01.2027)** und **Informatik (INF1 · 28.01.2027)**
- **Alle 32 Lerneinheiten** streng chronologisch verteilt ab **17.12.2026 (Tag 1)**
- **Full-Focus-Phasen** vor jeder Prüfung (MG1: 13.–15.01., GP1: 17.01., INF1: 25.–27.01.)
- **Tage sperren & `originalDate`-Wiederherstellung**: Gesperrte Tage verschieben offene Einheiten automatisch chronologisch nach hinten und markieren sie als *Nachholen (vom TT.MM.)*; beim Entsperren kehren Themen exakt auf ihren Ursprungstag zurück
- **Smarte Feiertage**: 24.12., 25.12., 26.12., 31.12.2026 & 01.01.2027 standardmäßig vorgesperrt (mit 1 Klick entsperrbar)
- **Persistenz**: Vollständige Speicherung im `localStorage`

## Deployment auf GitHub Pages (`wastldev`)

```powershell
cd C:\Users\smotz\lernplan
gh repo create wastldev/lernplan --public --source=. --remote=origin --push
gh api -X POST repos/wastldev/lernplan/pages -f source[branch]=main -f source[path]=/
```

Danach erreichbar unter: `https://wastldev.github.io/lernplan/`
