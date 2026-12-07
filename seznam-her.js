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
    slozka: 'zabak-vs-stromek',
    nazev: 'Žabák vs. Stromek',
    popis: 'Vánoční kvákaná: skákej po sněhu a kuňkáním poraz zlobivý stromek.',
    ikona: '🐸',
    barva: '#1f6f43',
    autori: [], // doplnit přezdívky autorů
    rok: 2026,
    rekordy: [
      { klic: 'zabak-vs-stromek/level-1', nazev: 'Level 1 – nejrychlejší', jednotka: ' s', desetin: 1 },
      { klic: 'zabak-vs-stromek/level-2', nazev: 'Level 2 – nejrychlejší', jednotka: ' s', desetin: 1 },
    ],
  },
  {
    slozka: 'kostkovana-hra',
    nazev: 'Kostkovaná hra',
    popis: 'Nakresli postavičku do čtverečků a sbírej s ní hvězdičky po sešitě.',
    ikona: '✏️',
    barva: '#2350c8',
    autori: [], // doplnit přezdívky autorů
    rok: 2026,
    rekordy: [{ klic: 'kostkovana-hra/hvezdicky', nazev: 'Nejvíc hvězdiček', jednotka: ' ★' }],
  },
];
