# Bootsschule One

Web-App zum Lernen für die Bootsführerscheine und Funkzeugnisse: <https://thomaspohl.github.io/sbf/>

- **Lernen:** Falsch beantwortete und neue Fragen kommen am häufigsten. Eine Frage gilt nach drei richtigen Antworten in Folge als gelernt.
- **Prüfung:** Fragen, Zeit und Bestehensgrenzen wie in der theoretischen Prüfung (`src/app/exam-rules.ts`). Wenn vorhanden, wird ein amtlicher Fragebogen verwendet, sonst eine zufällige Auswahl.
- **Statistik:** Je Prüfung der Lernstand nach Themengebiet, die Trefferquote, die letzten Prüfungsergebnisse und die Fragen, die zuletzt falsch waren.

Der Lernstand liegt nur im Browser (`localStorage`). Die Fragen kommen aus [elwis-json](https://github.com/ThomasPohl/elwis-json).

## Entwicklung

Benötigt Node.js 22 (ab 22.22.3) oder 24 (ab 24.15).

```sh
npm ci
npm start                    # http://localhost:4200/
npm test -- --watch=false    # Tests
npm run build-prod           # Build nach dist/sbf/browser
```

Jeder Push auf `main` wird getestet, gebaut und auf GitHub Pages veröffentlicht.
