/* Seznam her na úvodní stránce. Nová hra = nová složka + jeden záznam sem.
 *
 *   slozka   – název složky (malá písmena, pomlčky, bez diakritiky)
 *   nazev    – jak se hra jmenuje
 *   popis    – jedna věta, o čem hra je
 *   ikona    – emoji na kartičku
 *   barva    – barva kartičky (libovolná CSS barva)
 *   autori   – jen přezdívky nebo křestní jména, nikdy celá jména
 *   rok      – kdy hra vznikla
 *   rekordy  – tabulky, které hra plní přes Rekordy.uloz(); úvodní stránka
 *              u každé ukáže první tři. jednotka a desetin jen pro zobrazení.
 */
const SEZNAM_HER = [
  {
    slozka: 'kostickar',
    nazev: 'Kostičkář – Údolí cihel',
    popis: 'Posbírej cihly, postav si cestu k vlajce a umyj Velkého Bahňáka.',
    ikona: '🧱',
    barva: '#b5562b',
    autori: [], // doplnit přezdívky autorů
    rok: 2026,
    rekordy: [{ klic: 'kostickar/nejrychleji', nazev: 'Nejrychlejší k vlajce', jednotka: ' s', desetin: 1 }],
  },
  {
    slozka: 'kapitan-zvon',
    nazev: 'Kapitán Zvon – Útok záchodounů',
    popis: 'Se zvonem na záchod proti záchodounům: sbírej mince a kup si pomocníky.',
    ikona: '🪠',
    barva: '#6c4bd8',
    autori: [], // doplnit přezdívky autorů
    rok: 2026,
    rekordy: [{ klic: 'kapitan-zvon/mince', nazev: 'Nejvíc mincí', jednotka: ' 🪙' }],
  },
  {
    slozka: 'zabak-vs-stromek',
    nazev: 'Žabák vs. Stromek',
    popis: 'Žabák s mečem proti stromku s kanónem: 15 levelů a zlý dárek, který tě sežere.',
    ikona: '🐸',
    barva: '#1f6f43',
    autori: [], // doplnit přezdívky autorů
    rok: 2026,
    rekordy: [
      { klic: 'zabak-vs-stromek/nejdal', nazev: 'Nejdál – vyhraný level' },
      { klic: 'zabak-vs-stromek/level-1', nazev: 'Level 1 – nejrychlejší', jednotka: ' s', desetin: 1 },
      { klic: 'zabak-vs-stromek/level-15', nazev: 'Král Stromek – nejrychlejší', jednotka: ' s', desetin: 1 },
    ],
  },
  {
    slozka: 'kostkovana-hra',
    nazev: 'Kostkovaná hra',
    popis: 'Nakresli sebe i honiče, skákej po ostrůvcích nad lávou a sbírej hvězdičky.',
    ikona: '✏️',
    barva: '#2350c8',
    autori: [], // doplnit přezdívky autorů
    rok: 2026,
    rekordy: [{ klic: 'kostkovana-hra/hvezdicky', nazev: 'Nejvíc hvězdiček', jednotka: ' ★' }],
  },
];
