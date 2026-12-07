/* Kdo hraje? — společné pro všechny hry.
 *
 * Vložení do hry (v <head>, před skriptem hry):
 *   <script src="../spolecne/hrac.js"></script>
 *
 * Jméno se pamatuje v prohlížeči. Všechny hry leží na stejné adrese,
 * takže jméno zadané v jedné hře znají i ostatní.
 *
 *   Hrac.jmeno()        → "Edík" nebo null
 *   await Hrac.zajisti()→ vrátí jméno; když žádné není, zeptá se
 *   await Hrac.zeptej() → vždy otevře okno "Kdo hraje?"
 *   Hrac.hraci()        → jména, která už na tomhle počítači hrála
 *   addEventListener('hrac-zmena', e => e.detail.jmeno)
 *
 * Odznak "← Všechny hry · Hraje: Edík · změnit" se ukáže sám:
 *   - v prvku s atributem data-hrac-odznak, pokud ho stránka má,
 *   - jinak plovoucí dole uprostřed. Jinam: <script … data-odznak="nahore">,
 *     vypnout: data-odznak="zadny".
 * Okno se samo otevře při první návštěvě; vypnout: data-zeptat="ne".
 *
 * Světlý / tmavý vzhled si volí každý hráč sám (tlačítko 🌓 ☀️ 🌙 v odznaku).
 * Tlačítko se ukáže jen ve hře, která umí obojí: má na :root
 * color-scheme: light dark v <style> PŘED tímto skriptem. Vzhled se nastaví
 * na <html> jako style.colorScheme (pro light-dark()) a data-theme="light|dark";
 * "automaticky" obojí smaže a platí nastavení počítače.
 *   Hrac.motiv()            → 'auto' | 'svetly' | 'tmavy'
 *   Hrac.nastavMotiv(motiv)
 */
(() => {
  const KLIC = 'hry:hrac';
  const KLIC_HRACI = 'hry:hraci';
  const MAX_DELKA = 20;
  const MAX_HRACU = 12;
  const skript = document.currentScript;
  const nastaveni = {
    odznak: skript?.dataset.odznak ?? 'dole',
    zeptat: skript?.dataset.zeptat !== 'ne',
  };
  // Úvodní stránka = složka nad spolecne/. Ve hře odznak nabídne cestu zpět.
  const domu = skript ? new URL('../', skript.src) : null;
  const jsmeDoma = !domu || new URL('./', location.href).href === domu.href;

  const cti = (klic, vychozi) => {
    try {
      return JSON.parse(localStorage.getItem(klic)) ?? vychozi;
    } catch {
      return vychozi;
    }
  };
  const zapis = (klic, hodnota) => {
    try {
      localStorage.setItem(klic, JSON.stringify(hodnota));
    } catch {
      /* soukromé okno nebo plné úložiště: hra jede dál bez paměti */
    }
  };
  const ocisti = (text) =>
    String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_DELKA);

  const Hrac = {
    jmeno() {
      const j = ocisti(cti(KLIC, ''));
      return j || null;
    },
    hraci() {
      const seznam = cti(KLIC_HRACI, []);
      return Array.isArray(seznam) ? seznam.map(ocisti).filter(Boolean) : [];
    },
    nastav(jmeno) {
      const j = ocisti(jmeno);
      if (!j) return null;
      zapis(KLIC, j);
      const ostatni = Hrac.hraci().filter((h) => h.toLowerCase() !== j.toLowerCase());
      zapis(KLIC_HRACI, [j, ...ostatni].slice(0, MAX_HRACU));
      dispatchEvent(new CustomEvent('hrac-zmena', { detail: { jmeno: j } }));
      return j;
    },
    zapomen(jmeno) {
      const j = ocisti(jmeno).toLowerCase();
      zapis(KLIC_HRACI, Hrac.hraci().filter((h) => h.toLowerCase() !== j));
      if (Hrac.jmeno()?.toLowerCase() === j) {
        localStorage.removeItem(KLIC);
        dispatchEvent(new CustomEvent('hrac-zmena', { detail: { jmeno: null } }));
      }
    },
    zeptej: () => otevriOkno(),
    async zajisti() {
      return Hrac.jmeno() ?? (await otevriOkno());
    },
    motiv() {
      const m = cti(KLIC_MOTIVY, {})[klicMotivu()];
      return MOTIVY.includes(m) ? m : 'auto';
    },
    nastavMotiv(motiv) {
      const vse = cti(KLIC_MOTIVY, {});
      if (motiv === 'auto' || !MOTIVY.includes(motiv)) delete vse[klicMotivu()];
      else vse[klicMotivu()] = motiv;
      zapis(KLIC_MOTIVY, vse);
      pouzijMotiv();
    },
  };

  /* ---------- světlý / tmavý vzhled, pro každého hráče zvlášť ---------- */
  const KLIC_MOTIVY = 'hry:motivy';
  const MOTIVY = ['auto', 'svetly', 'tmavy'];
  const klicMotivu = () => Hrac.jmeno()?.toLowerCase() ?? '*';
  // Umí stránka oba vzhledy? Styly nad tímto skriptem už jsou načtené.
  const koren = document.documentElement;
  const umiMotiv = (() => {
    try {
      const cs = getComputedStyle(koren).colorScheme;
      return cs.includes('light') && cs.includes('dark');
    } catch {
      return false;
    }
  })();
  function pouzijMotiv() {
    if (!umiMotiv) return;
    const m = Hrac.motiv();
    if (m === 'auto') {
      koren.style.removeProperty('color-scheme');
      delete koren.dataset.theme;
    } else {
      const s = m === 'tmavy' ? 'dark' : 'light';
      koren.style.colorScheme = s;
      koren.dataset.theme = s;
    }
    dispatchEvent(new CustomEvent('motiv-zmena', { detail: { motiv: m } }));
  }
  pouzijMotiv(); // hned v <head>, ať stránka neblikne špatnými barvami
  addEventListener('hrac-zmena', pouzijMotiv);

  /* ---------- vzhled (vrstva "spolecne": styly hry ji vždy přebijí) ---------- */
  const CSS = `
@layer spolecne {
  .hrac-okno {
    color-scheme: light dark;
    font: 18px/1.4 ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif;
    color: light-dark(#1b2a4a, #eef2ff);
    background: light-dark(#fffdf6, #17213d);
    border: 3px solid #f6c945;
    border-radius: 22px;
    padding: 22px 24px;
    inline-size: min(420px, calc(100vw - 32px));
    box-shadow: 0 18px 50px rgb(0 0 0 / .35);
    &::backdrop { background: rgb(8 16 45 / .55); backdrop-filter: blur(3px); }
    & h2 { margin: 0 0 4px; font-size: 30px; text-wrap: balance; }
    & p { margin: 0 0 14px; opacity: .8; font-size: 16px; }
    & form { display: grid; gap: 14px; }
    & .hrac-znami { display: flex; flex-wrap: wrap; gap: 8px; }
    & .hrac-znami:empty { display: none; }
    & .hrac-radek { display: flex; gap: 8px; }
    & input {
      flex: 1; font: inherit; padding-block: 10px; padding-inline: 14px;
      border: 2px solid light-dark(#9fbfe9, #36507f); border-radius: 12px;
      background: light-dark(#fff, #0f1830); color: inherit;
    }
    & button {
      font: inherit; font-weight: 700; cursor: pointer; border: 0;
      border-radius: 12px; padding-block: 10px; padding-inline: 16px;
    }
    & .hrac-znami button {
      background: light-dark(#e6eefc, #26375c); color: inherit;
      &:hover { outline: 2px solid #f6c945; }
    }
    & .hrac-hrat { background: #2a9d4b; color: #fff; }
    & :focus-visible { outline: 3px solid #f6c945; outline-offset: 2px; }
  }
  .hrac-odznak {
    font: 600 15px/1 ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif;
    display: inline-flex; align-items: center; gap: 8px;
    color: #fff; background: rgb(8 16 45 / .78);
    padding-block: 6px; padding-inline: 12px 6px; border-radius: 999px;
    backdrop-filter: blur(4px);
    & b { color: #ffe082; }
    & a {
      color: inherit; text-decoration: none; padding-inline-end: 8px;
      border-inline-end: 1px solid rgb(255 255 255 / .3);
      &:hover { text-decoration: underline; }
      &:focus-visible { outline: 2px solid #ffe082; border-radius: 4px; }
    }
    & button {
      font: inherit; cursor: pointer; border: 0; color: inherit;
      background: rgb(255 255 255 / .16); border-radius: 999px;
      padding-block: 5px; padding-inline: 10px;
      &:hover { background: rgb(255 255 255 / .3); }
      &:focus-visible { outline: 2px solid #ffe082; }
    }
  }
  .hrac-odznak.plovouci {
    position: fixed; z-index: 2147483000; inset-inline: 0; margin-inline: auto;
    inline-size: max-content;
  }
  .hrac-odznak.dole { inset-block-end: 10px; }
  .hrac-odznak.nahore { inset-block-start: 10px; }
}`;

  /* ---------- okno "Kdo hraje?" ---------- */
  let okno = null;
  let cekajici = [];

  const vytvorOkno = () => {
    const styl = document.createElement('style');
    styl.textContent = CSS;
    document.head.prepend(styl);

    okno = document.createElement('dialog');
    okno.className = 'hrac-okno';
    okno.setAttribute('aria-labelledby', 'hrac-nadpis');
    okno.innerHTML = `
      <form method="dialog">
        <div>
          <h2 id="hrac-nadpis">Kdo hraje?</h2>
          <p>Napiš svou přezdívku. Rekordy se ukládají pod ní.</p>
        </div>
        <div class="hrac-znami" role="group" aria-label="Už tu hráli"></div>
        <div class="hrac-radek">
          <label for="hrac-pole" hidden>Přezdívka</label>
          <input id="hrac-pole" name="jmeno" maxlength="${MAX_DELKA}"
                 autocomplete="off" placeholder="Přezdívka" required autofocus>
          <button class="hrac-hrat" value="ok">Hrát</button>
        </div>
      </form>`;
    // Klávesy psané do okna nesmí dojít ke hře (mezerník by spustil hru).
    for (const typ of ['keydown', 'keyup', 'keypress']) {
      okno.addEventListener(typ, (e) => e.stopPropagation());
    }
    okno.querySelector('.hrac-znami').addEventListener('click', (e) => {
      const tlacitko = e.target.closest('button[data-jmeno]');
      if (!tlacitko) return;
      okno.querySelector('input').value = tlacitko.dataset.jmeno;
      okno.close('ok');
    });
    okno.addEventListener('close', () => {
      const jmeno =
        okno.returnValue === 'ok' ? Hrac.nastav(okno.querySelector('input').value) : null;
      const vysledek = jmeno ?? Hrac.jmeno();
      for (const hotovo of cekajici) hotovo(vysledek);
      cekajici = [];
    });
    document.body.append(okno);
  };

  function otevriOkno() {
    return new Promise((hotovo) => {
      const ukaz = () => {
        if (!okno) vytvorOkno();
        cekajici.push(hotovo);
        if (okno.open) return;
        const znami = okno.querySelector('.hrac-znami');
        znami.replaceChildren(
          ...Hrac.hraci().map((h) => {
            const b = document.createElement('button');
            // type=button: Enter v poli musí odeslat napsané jméno, ne první známé.
            b.type = 'button';
            b.dataset.jmeno = h;
            b.textContent = h;
            return b;
          }),
        );
        const pole = okno.querySelector('input');
        pole.value = Hrac.jmeno() ?? '';
        okno.returnValue = '';
        okno.showModal();
        pole.focus();
        pole.select();
      };
      if (document.body) ukaz();
      else addEventListener('DOMContentLoaded', ukaz, { once: true });
    });
  }

  /* ---------- odznak "Hraje: …" ---------- */
  const vykresliOdznak = (misto) => {
    const jmeno = Hrac.jmeno();
    const b = document.createElement('b');
    b.textContent = jmeno ?? 'nikdo';
    const zmenit = document.createElement('button');
    zmenit.type = 'button';
    zmenit.textContent = jmeno ? 'změnit' : 'kdo hraje?';
    zmenit.addEventListener('click', () => {
      zmenit.blur();
      Hrac.zeptej();
    });
    const casti = ['Hraje: ', b, zmenit];
    if (umiMotiv) {
      const POPIS = { auto: ['🌓', 'automaticky'], svetly: ['☀️', 'světlý'], tmavy: ['🌙', 'tmavý'] };
      const [ikona, slovo] = POPIS[Hrac.motiv()];
      const motiv = document.createElement('button');
      motiv.type = 'button';
      motiv.className = 'hrac-motiv';
      motiv.textContent = ikona;
      motiv.title = `Vzhled: ${slovo} (klikni pro změnu)`;
      motiv.setAttribute('aria-label', `Vzhled: ${slovo}`);
      motiv.addEventListener('click', () => {
        motiv.blur();
        Hrac.nastavMotiv(MOTIVY[(MOTIVY.indexOf(Hrac.motiv()) + 1) % MOTIVY.length]);
        vykresliOdznak(misto);
        misto.querySelector('.hrac-motiv')?.focus({ focusVisible: false });
      });
      casti.push(motiv);
    }
    if (!jsmeDoma) {
      const zpet = document.createElement('a');
      zpet.href = domu.href;
      zpet.textContent = '← Všechny hry';
      casti.unshift(zpet);
    }
    misto.replaceChildren(...casti);
  };

  const pripravOdznak = () => {
    let misto = document.querySelector('[data-hrac-odznak]');
    if (!misto && nastaveni.odznak === 'zadny') return;
    if (!misto) {
      misto = document.createElement('div');
      misto.classList.add('plovouci', nastaveni.odznak === 'nahore' ? 'nahore' : 'dole');
      document.body.append(misto);
    }
    misto.classList.add('hrac-odznak');
    if (!okno) vytvorOkno();
    vykresliOdznak(misto);
    addEventListener('hrac-zmena', () => vykresliOdznak(misto));
  };

  const poNacteni = () => {
    pripravOdznak();
    if (nastaveni.zeptat && !Hrac.jmeno()) Hrac.zeptej();
  };
  if (document.readyState === 'loading') {
    addEventListener('DOMContentLoaded', poNacteni, { once: true });
  } else {
    poNacteni();
  }

  window.Hrac = Hrac;
})();
