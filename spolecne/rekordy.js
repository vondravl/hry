/* Rekordy — společná síň slávy pro všechny hry.
 *
 * Vložení do hry (za hrac.js):
 *   <script src="../spolecne/hrac.js"></script>
 *   <script src="../spolecne/rekordy.js"></script>
 *
 * Klíč tabulky je "<složka hry>/<co se měří>", např. "zabak-vs-stromek/level-1".
 * Každý hráč má v tabulce jen svůj nejlepší výsledek.
 *
 *   await Rekordy.uloz('zabak-vs-stromek/level-1', 12.4, { mensi: true })
 *        → { novyOsobni, predchozi, poradi }      (mensi: vyhrává menší číslo, např. čas)
 *   await Rekordy.top('zabak-vs-stromek/level-1', 5)
 *        → [{ jmeno, hodnota, kdy }, …]           (seřazeno od nejlepšího)
 *   await Rekordy.osobni('zabak-vs-stromek/level-1')
 *        → { jmeno, hodnota, kdy } nebo null      (aktuální hráč)
 *   await Rekordy.tabulka('…', element, { pocet: 5, jednotka: ' s', desetin: 1 })
 *        → vykreslí <ol> s pořadím do elementu
 *
 * Všechno je async schválně: teď se rekordy ukládají jen v tomto prohlížeči,
 * ale až bude společná tabulka pro celou školu, vymění se jen ÚLOŽIŠTĚ dole
 * (Rekordy.pouzij(…)) a hry zůstanou beze změny.
 */
(() => {
  const PREDPONA = 'hry:rekordy:';
  const MAX_ZAZNAMU = 50;

  const lepsi = (a, b, mensi) => (mensi ? a < b : a > b);
  const serad = (zaznamy, mensi) =>
    [...zaznamy].sort((a, b) => (mensi ? a.hodnota - b.hodnota : b.hodnota - a.hodnota) || a.kdy - b.kdy);
  const stejne = (a, b) => a.toLowerCase() === b.toLowerCase();

  /* Úložiště = dvě funkce: nacti(hra) a pridej(hra, zaznam, mensi).
   * Server později dodá stejné dvě; "přidej, jen když je lepší" pak hlídá on. */
  const nactiMistne = (hra) => {
    try {
      const data = JSON.parse(localStorage.getItem(PREDPONA + hra));
      if (data && Array.isArray(data.zaznamy)) return data;
    } catch {
      /* poškozená data: začneme od nuly */
    }
    return { mensi: false, zaznamy: [] };
  };
  const mistni = {
    async nacti(hra) {
      return nactiMistne(hra);
    },
    async pridej(hra, zaznam, mensi) {
      const data = nactiMistne(hra);
      const muj = data.zaznamy.find((z) => stejne(z.jmeno, zaznam.jmeno));
      if (muj && !lepsi(zaznam.hodnota, muj.hodnota, mensi)) return;
      const zaznamy = data.zaznamy.filter((z) => !stejne(z.jmeno, zaznam.jmeno));
      const nova = { mensi, zaznamy: serad([...zaznamy, zaznam], mensi).slice(0, MAX_ZAZNAMU) };
      try {
        localStorage.setItem(PREDPONA + hra, JSON.stringify(nova));
      } catch {
        /* soukromé okno nebo plné úložiště */
      }
    },
  };
  let uloziste = mistni;

  const kdoHraje = () => window.Hrac?.jmeno() ?? 'Host';

  /* Výchozí vzhled tabulky (vrstva "spolecne": styly hry ho vždy přebijí). */
  let maStyl = false;
  const pridejStyl = () => {
    if (maStyl) return;
    maStyl = true;
    const styl = document.createElement('style');
    styl.textContent = `
@layer spolecne {
  ol.rekordy {
    margin: 0; padding: 0; list-style: none; counter-reset: poradi;
    display: grid; gap: 4px; font-variant-numeric: tabular-nums;
    & li {
      counter-increment: poradi; display: grid;
      grid-template-columns: 2.2em 1fr auto; gap: 8px; align-items: baseline;
      padding-block: 3px; padding-inline: 8px; border-radius: 8px;
      &::before { content: counter(poradi) "."; opacity: .7; }
      &:nth-child(1)::before { content: "🥇"; opacity: 1; }
      &:nth-child(2)::before { content: "🥈"; opacity: 1; }
      &:nth-child(3)::before { content: "🥉"; opacity: 1; }
      & span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    }
    & li.ja { background: color-mix(in oklch, #f6c945 35%, transparent); font-weight: 700; }
  }
  .rekordy-prazdne { margin: 0; opacity: .7; }
}`;
    document.head.prepend(styl);
  };

  const Rekordy = {
    async uloz(hra, hodnota, { mensi = false, jmeno = kdoHraje() } = {}) {
      if (!Number.isFinite(hodnota)) throw new TypeError(`Rekord musí být číslo, ne ${hodnota}`);
      const predchozi = (await Rekordy.osobni(hra, { jmeno }))?.hodnota ?? null;
      const novyOsobni = predchozi === null || lepsi(hodnota, predchozi, mensi);
      if (novyOsobni) await uloziste.pridej(hra, { jmeno, hodnota, kdy: Date.now() }, mensi);
      const seznam = await Rekordy.top(hra, MAX_ZAZNAMU);
      const poradi = seznam.findIndex((z) => stejne(z.jmeno, jmeno)) + 1 || null;
      return { novyOsobni, predchozi, poradi };
    },

    async top(hra, pocet = 10) {
      const data = await uloziste.nacti(hra);
      return serad(data.zaznamy, data.mensi).slice(0, pocet);
    },

    async osobni(hra, { jmeno = kdoHraje() } = {}) {
      const data = await uloziste.nacti(hra);
      return data.zaznamy.find((z) => stejne(z.jmeno, jmeno)) ?? null;
    },

    async tabulka(hra, element, { pocet = 5, jednotka = '', desetin = 0, prazdna = 'Zatím žádný rekord.' } = {}) {
      pridejStyl();
      const seznam = await Rekordy.top(hra, pocet);
      const ja = window.Hrac?.jmeno();
      if (!seznam.length) {
        const p = document.createElement('p');
        p.className = 'rekordy-prazdne';
        p.textContent = prazdna;
        element.replaceChildren(p);
        return;
      }
      const ol = document.createElement('ol');
      ol.className = 'rekordy';
      for (const z of seznam) {
        const li = document.createElement('li');
        if (ja && stejne(z.jmeno, ja)) li.className = 'ja';
        const kdo = document.createElement('span');
        kdo.textContent = z.jmeno;
        const kolik = document.createElement('b');
        kolik.textContent = z.hodnota.toLocaleString('cs', {
          minimumFractionDigits: desetin,
          maximumFractionDigits: desetin,
        }) + jednotka;
        li.append(kdo, kolik);
        ol.append(li);
      }
      element.replaceChildren(ol);
    },

    /* Výměna úložiště: Rekordy.pouzij({ nacti: async hra => ({ mensi, zaznamy }),
     *                                  pridej: async (hra, zaznam, mensi) => {} }) */
    pouzij(noveUloziste) {
      uloziste = noveUloziste ?? mistni;
    },
  };

  window.Rekordy = Rekordy;
})();
