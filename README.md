# Naše hry

Hry, které si děti vymyslely a spolu s Claudem naprogramovaly.
Hrát se dají v prohlížeči, nic se neinstaluje.

## Jak to je poskládané

```
index.html          úvodní stránka – seznam her a síň slávy
seznam-her.js       co se na úvodní stránce ukáže (jedna hra = jeden záznam)
spolecne/
  hrac.js           „Kdo hraje?“ – zeptá se jednou, pamatuje si přezdívku
  rekordy.js        rekordy pro všechny hry (Rekordy.uloz / top / tabulka)
_sablona/           malá ukázková hra, ze které se dá začít
zabak-vs-stromek/   jedna hra = jedna složka s index.html
kostkovana-hra/
nastroje/
  kontrola.py       zkontroluje, že je každá hra správně zapojená
```

## Nová hra

1. Zkopíruj `_sablona/` pod novým jménem (malá písmena, pomlčky, bez diakritiky).
2. Napiš hru do `index.html`. Nech v `<head>` oba společné skripty.
3. Na konci hry zavolej `Rekordy.uloz('<složka>/<co se měří>', hodnota)`;
   když vyhrává menší číslo (čas), přidej `{ mensi: true }`.
4. Přidej hru do `seznam-her.js`.
5. `python3 nastroje/kontrola.py` – musí skončit ✓.

## Vyzkoušení na vlastním počítači

```
python3 -m http.server 8770
```

a otevři <http://localhost:8770/>.

## Zveřejnění

Stránky běží na GitHub Pages z větve `main`, ze složky `/` (Settings → Pages).
Co se pushne do `main`, je za minutu venku.

## Soukromí

Repozitář je veřejný. Do her ani do `seznam-her.js` nepatří celá jména,
fotky ani nic, podle čeho by šlo dítě najít – jen přezdívky.
Rekordy se zatím ukládají jen v prohlížeči (localStorage), nikam se neposílají.
