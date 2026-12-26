/* 盡頭的安可：捲到最右端停留片刻，演出一段她唱過的曲目，淡去後留下「D.C. al Fine」，點擊即捲回開頭。
   每次回到盡頭換下一段，全部演過才會重複。樣式見 kosakuhonoka.css 的 10

   在網址後加上 # 與名稱（如 /KosakuHonoka#Tais，大小寫不拘），會跳過開場直接到盡頭，
   而且每次都演那一段，點擊「D.C. al Fine」後恢復隨機：

   #Papagena  《魔笛》Pa-pa-pa 二重唱：兩人左右對唱，越來越急
   #Lucy      《Telephone》「連絡先」變色並像電話鈴那樣抖動：響五次，之後不時再響，直到離開
   #Musetta   《ラ・ボエーム》ムゼッタ的圓舞曲：歌詞隨三拍子逐字出現，左右搖擺
   #Amina     《夢遊病の女》花飾、年份下的花與演出連結一起褪色，再從花開始恢復
   #Tais      《タイス》歌詞映出鏡中的倒影，去背的人像再次出現
   #Lola      《カヴァレリア・ルスティカーナ》歌詞從畫面右側之外飄進來
   #Cosi      《コジ・ファン・トゥッテ》歌詞隨波起伏，花飾的藤蔓隨風擺動
   #Susanna   《フィガロの結婚》歌詞像寫信那樣逐字寫出，寫到「剩下的他自會明白」就停筆
   #Conto     《ラ・ボエーム》ムゼッタ留下的帳單：列出頁面上寫過的角色與演出次數

   點擊演出中的文字，會捲到對應的演出並高亮標題，日期在 SHOWS 裡（#Lucy 沒有文字，不能點） */
(() => {
  const OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
  const SINE = 'cubic-bezier(0.37, 0, 0.63, 1)';
  const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

  const WAIT = 2400;   /* 捲到盡頭後多久開演（毫秒） */
  const LINGER = 5000; /* 每段演完後，文字多停留多久才淡去（毫秒） */

  /* 帳單上的西文角色名。表裡沒有的角色照頁面上的日文顯示 */
  const ROLES = {
    パミーナ: 'Pamina',
    パパゲーナ: 'Papagena',
    ムゼッタ: 'Musetta',
    ルーシー: 'Lucy',
    スザンナ: 'Susanna',
    ノリーナ: 'Norina',
    アミーナ: 'Amina',
    ローラ: 'Lola',
    タイス: 'Thaïs',
    クネゴンデ: 'Cunegonde',
    フローラ: 'Flora',
    アンニーナ: 'Annina',
  };

  const scroller = document.querySelector('.hcol-scroll');
  const column = scroller.querySelector('.hcol-column:last-child');
  const fine = column.querySelector('.hcol-body > p:has(> em:only-child)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const create = (tag, className, text = '') => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  };

  const encore = create('div', 'encore');
  const stage = create('div', 'encore-stage');
  const dacapo = create('a', 'encore-dacapo', 'D.C. al Fine');
  stage.ariaHidden = 'true';
  dacapo.href = '#';
  dacapo.ariaLabel = 'D.C. al Fine（先頭に戻る）';
  encore.append(stage, dacapo);
  column.append(encore);


  /* ── 工具 ── */

  let playing = [];
  let ringing = 0;

  const play = (element, frames, options) => {
    const animation = element.animate(frames, { fill: 'both', ...options });
    playing.push(animation);
    return animation;
  };

  /* 花飾與照片在舞台之外，結束後要回到原樣；中途離開時快轉到結尾，才不會突然跳回 */
  const playOutside = (element, pseudoElement, frames, options) => {
    play(element, frames, { fill: 'none', pseudoElement, ...options }).outside = true;
  };

  /* 逐字母拆開會失去連字，所以最細只拆到單字 */
  const write = (lang, ...lines) => lines.flatMap(line => {
    const p = create('p', '');
    p.lang = lang;
    const words = line.split(' ').map(word => create('span', '', word));
    p.append(...words.flatMap(word => [word, ' ']));
    stage.append(p);
    return words;
  });

  const rise = (element, delay, duration = 1200) =>
    play(element, { opacity: [0, 1], translate: ['0 0.33em', '0 0'] }, { delay, duration, easing: OUT });


  /* ── 曲目：名稱可以寫在網址的 # 之後，各自回傳演出的長度（毫秒）── */

  /* 點擊演出中的彩蛋時，前往哪一天的演出 */
  const SHOWS = {
    papagena: '2026-08-09',
    musetta: '2027-02-23',
    amina: '2025-07-12',
    tais: '2025-02-26',
    lola: '2025-02-26',
    cosi: '2025-04-03',
    susanna: '2025-07-12',
    conto: '2026-06-20',
  };

  const pieces = {

    /* 魔笛：パパゲーノ與パパゲーナ左右對唱，越來越急 */
    papagena: () => {
      const calls = [
        ['Pa–', 0, 800], ['Pa–', 0, 800],
        ['Pa– pa–', 300, 420], ['Pa– pa–', 300, 420],
        ['Pa– pa– pa– pa–', 190, 200], ['Pa– pa– pa– pa–', 190, 200],
        ['Pa– pa– pa– Papagena!', 150, 420], ['Pa– pa– pa– Papageno!', 150, 0],
      ];
      let time = 0;
      calls.forEach(([call, beat, rest], i) => {
        const p = create('p', i % 2 ? 'encore-answer' : 'encore-call');
        call.split(' ').forEach(syllable => {
          const span = create('span', '', syllable);
          p.append(span);
          play(span, { opacity: [0, 1] }, { delay: time, duration: 200, easing: 'ease-out' });
          play(span, { scale: [0.72, 1], translate: ['0 0.2em', '0 0'] }, { delay: time, duration: 480, easing: SPRING });
          time += beat;
        });
        time += rest;
        stage.append(p);
      });
      return time + 2400;
    },

    /* Telephone：「連絡先」像電話鈴那樣響五次，之後仍不時響一下，直到離開 */
    lucy: () => {
      const link = scroller.querySelector('.hcol-label > a[href="#連絡先"]');
      const swings = 20;
      const shake = Array.from({ length: swings + 1 }, (_, k) => ({
        rotate: `${(k % 2 ? 1 : -1) * 5 * Math.sin(Math.PI * k / swings)}deg`,
        transformOrigin: '50% 0',
        easing: 'ease-in-out',
      }));
      const ring = times => {
        play(link, shake, { fill: 'none', duration: 1100 });
        play(link, [
          { color: 'var(--honoka-blue-inverted)', offset: 0.2 },
          { color: 'var(--honoka-blue-inverted)', offset: 0.7 },
        ], { fill: 'none', duration: 1700, easing: 'ease-in-out' });
        ringing = setTimeout(ring, times < 5 ? 2100 : 7000 + Math.random() * 6000, times + 1);
      };
      ring(1);
      return 10400;
    },

    /* ラ・ボエーム：ムゼッタ的圓舞曲，單字落在三拍子上，每小節左右搖擺一次 */
    musetta: () => {
      const beat = 380;
      const beats = [0, 2, 3, 6, 8, 8.5, 9, 12, 12.5, 15, 17, 18];
      write('it', 'Quando me’n vo', 'soletta per la via,', 'la gente sosta e mira…')
        .forEach((word, i) => rise(word, beats[i] * beat, 900));
      stage.querySelectorAll('p').forEach(p =>
        play(p, { translate: ['-0.2em 0', '0.2em 0'] },
          { duration: 3 * beat, iterations: Infinity, direction: 'alternate', easing: SINE }));
      return 25 * beat;
    },

    /* 夢遊病の女：花飾與連線一起褪色，唱完後從花開始恢復 */
    amina: () => {
      const wither = (element, pseudoElement, color) => playOutside(element, pseudoElement, [
        { easing: 'ease-in-out' },
        { color, offset: 0.4 },
        { color, offset: 0.78, easing: 'ease-out' },
        {},
      ], { duration: 11000 });
      write('it', 'Ah! non credea mirarti', 'sì presto estinto, o fiore.')
        .forEach((word, i) => rise(word, 1200 + i * 420, 1800));
      wither(fine, null, 'rgb(138 126 118 / 0.27)');
      wither(column.previousElementSibling.firstElementChild, '::after', 'rgb(113 123 134 / 0.4)'); /* 年份下的花，以 difference 混色，所以是反轉後的顏色 */
      scroller.querySelectorAll('.archive-post-entry--lead > a').forEach(link => {
        if (link.getBoundingClientRect().right > 0) wither(link, null, 'rgb(138 126 118 / 0.67)');
      });
      playOutside(fine.firstElementChild, '::before', [
        { easing: 'ease-in-out' },
        { color: 'rgb(138 126 118 / 0.27)', scale: '-0.9 0.9', rotate: '-5deg', offset: 0.3 },
        { color: 'rgb(138 126 118 / 0.27)', scale: '-0.9 0.9', rotate: '-5deg', offset: 0.72, easing: SPRING },
        { rotate: '0deg', scale: '-1 1', offset: 0.86 },
        {},
      ], { duration: 11000 });
      return 11000;
    },

    /* タイス：對著鏡子唱，去背的人像再次出現 */
    tais: () => {
      const words = write('fr', 'Dis-moi que je suis belle');
      const mirror = words[0].parentElement.cloneNode(true);
      mirror.className = 'encore-mirror';
      stage.append(mirror);
      [...words, ...mirror.children].forEach((word, i) =>
        rise(word, (i % words.length) * 300 + (i < words.length ? 0 : 500), 1600));
      playOutside(scroller.firstElementChild, '::after', [
        { easing: SINE },
        { '--honoka-cutout': 1, offset: 0.2 },
        { '--honoka-cutout': 1, offset: 0.8, easing: SINE },
        {},
      ], { delay: 1800, duration: 6800 + LINGER });
      return 7600;
    },

    /* カヴァレリア・ルスティカーナ：ローラ人未到、歌聲先到，從畫面外飄進來 */
    lola: () => {
      const distance = `${stage.clientWidth}px 0`;
      write('it', 'Fior di giaggiolo,', 'gli angeli belli', 'stanno a mille in cielo…')
        .forEach((word, i) => {
          play(word, { translate: [distance, '0 0'] }, { delay: i * 300, duration: 2800, easing: OUT });
          play(word, { opacity: [0, 1] }, { delay: i * 300, duration: 2400, easing: 'ease-out' });
        });
      return 8200;
    },

    /* コジ・ファン・トゥッテ：文字隨波起伏，風沿著藤蔓吹過 */
    cosi: () => {
      const duration = 10000 + LINGER;
      write('it', 'Soave sia il vento,', 'tranquilla sia l’onda').forEach((word, i) => {
        rise(word, i * 360, 2000);
        play(word, { translate: ['0 -0.07em', '0 0.07em'] },
          { delay: i * -260, duration: 1600, iterations: Infinity, direction: 'alternate', easing: SINE, composite: 'add' });
      });

      /* 花飾的藤蔓是一整串文字，無法彎曲，所以暫時換成逐節的複本。
         花固定不動，越往末端擺幅越大，每一節再順著曲線的斜率轉動 */
      const vines = create('div', 'encore-vines');
      const { width, height } = fine.getBoundingClientRect();
      const length = (height - fine.firstElementChild.getBoundingClientRect().height) / 2;
      vines.style.width = `${width}px`;
      vines.style.height = `${height}px`;
      vines.style.setProperty('--length', `${length}px`);
      vines.append(create('div', 'encore-vine', '2'), create('div', 'encore-vine', '2'.repeat(11)));
      fine.before(vines);
      const [one, eleven] = [...vines.children].map(vine => {
        const range = document.createRange();
        range.selectNodeContents(vine);
        return range.getBoundingClientRect().height;
      });
      const pitch = (eleven - one) / 10;

      const smooth = x => { const t = Math.min(Math.max(x, 0), 1); return t * t * (3 - 2 * t); };
      const bend = (s, time) => smooth(time / 2500) * smooth((duration - time) / 2500) * (
        s ** 1.5 * (15 + 11 * Math.sin(time / 900 - 1.2 * s)) + s * 6 * Math.sin(time / 380 - 5 * s));
      const steps = duration / 125;
      [...vines.children].forEach(vine => {
        vine.replaceChildren(...Array.from({ length: Math.ceil(length / pitch) }, (_, k) => {
          const segment = create('span', '', '2');
          segment.style.top = `${k * pitch}px`;
          const s = (k + 0.5) * pitch / length;
          playOutside(segment, null, Array.from({ length: steps + 1 }, (_, i) => {
            const time = i * 125;
            const slope = (bend(s + 0.02, time) - bend(Math.max(s - 0.02, 0), time)) / (0.04 * length);
            return { translate: `${bend(s, time)}px 0`, rotate: `${-Math.atan(slope)}rad` };
          }), { duration });
          return segment;
        }));
      });
      /* 複本與原本可能差 1px，用淡入淡出銜接 */
      const offset = [0, 0.03, 0.97, 1];
      ['::before', '::after'].forEach(pseudo => playOutside(fine, pseudo, { opacity: [1, 0, 0, 1], offset }, { duration }));
      playOutside(vines, null, { opacity: [0, 1, 1, 0], offset }, { duration });
      playing.at(-1).onfinish = () => vines.remove();
      return duration - LINGER - 1000;
    },

    /* フィガロの結婚：信寫到「剩下的他自會明白」就停筆，後面真的什麼都沒有 */
    susanna: () => {
      let time = 0;
      write('it', 'Ei già il resto capirà').forEach(word => {
        const duration = 260 + word.offsetWidth * 5;
        play(word, { clipPath: ['inset(-40% 110% -40% -10%)', 'inset(-40% -10% -40% -10%)'] },
          { delay: time, duration, easing: IN_OUT });
        time += duration + 60;
      });
      return time + 4200;
    },

    /* ラ・ボエーム：ムゼッタ留給老情人的帳單，品項是頁面上寫過的角色與次數 */
    conto: () => {
      const roles = new Map();
      document.querySelectorAll('.archive-post-entry .archive-role').forEach(({ textContent }) => {
        if (!textContent.includes('役')) return;
        textContent.replace(/《.*?》/g, '').split(/[、／]/).forEach(name => {
          const role = name.replace('役', '').trim();
          roles.set(role, (roles.get(role) ?? 0) + 1);
        });
      });
      const bill = create('div', 'encore-bill');
      const total = create('p', 'encore-bill-total', 'Paga il signor che stava qui con me!');
      bill.append(
        create('p', 'encore-bill-title', 'Il conto'),
        ...[...roles].sort((a, b) => b[1] - a[1]).map(([role, count]) => {
          const row = create('p', 'encore-bill-row');
          row.append(create('span', '', ROLES[role] ?? role), create('i', ''), create('span', '', count));
          return row;
        }),
        total,
      );
      stage.append(bill);
      [...bill.children].forEach((row, i) => rise(row, i * 170, 900));
      const signed = bill.children.length * 170 + 500;
      play(total, { clipPath: ['inset(-40% 110% -40% -10%)', 'inset(-40% -10% -40% -10%)'] },
        { delay: signed, duration: 1900, easing: IN_OUT });
      return signed + 5200;
    },
  };


  /* ── 流程 ── */

  let queue = [];
  let current = '';
  let timer = 0;
  let fading = null;

  /* 網址帶有曲目名稱（如 #Tais）時，固定演這一段 */
  const requested = () => Object.keys(pieces).find(name => name === location.hash.slice(1).toLowerCase());

  const clear = () => {
    playing.filter(animation => !animation.outside).forEach(animation => animation.cancel());
    playing = [];
    stage.replaceChildren();
    fading?.cancel();
    fading = null;
  };

  const fade = duration => {
    fading = stage.animate({ opacity: 0 }, { duration, easing: 'ease-in-out', fill: 'forwards' });
    fading.onfinish = clear;
  };

  const finish = () => encore.classList.add('encore--over');

  const begin = () => {
    if (encore.clientWidth < 260) return; /* 內容超過一個螢幕時，右側沒有空間 */
    if (reduced.matches) return finish();
    clear();
    if (!queue.length) queue = Object.keys(pieces).map(name => [Math.random(), name]).sort((a, b) => a[0] - b[0]).map(([, name]) => name);
    current = requested() ?? queue.pop();
    const length = pieces[current]();
    timer = setTimeout(() => {
      fade(1000);
      timer = setTimeout(finish, 1300);
    }, length + (stage.firstChild ? LINGER : 0)); /* 電話那段舞台上沒有文字，不必停留 */
  };

  const leave = () => {
    clearTimeout(timer);
    clearTimeout(ringing);
    encore.classList.remove('encore--over');
    playing.filter(animation => animation.outside).forEach(animation => animation.updatePlaybackRate(6));
    if (stage.firstChild || playing.length) fade(330);
  };

  /* 舞台右緣就是頁面盡頭，完整露出即代表捲到底 */
  new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < 0.95) return leave();
    clearTimeout(timer);
    timer = setTimeout(begin, WAIT);
  }, { threshold: 0.95 }).observe(stage);

  const untilInput = () => {
    const stop = new AbortController();
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type =>
      addEventListener(type, () => stop.abort(), { passive: true, signal: stop.signal }));
    return stop;
  };

  const jump = () => scroller.scrollTo({ left: scroller.scrollWidth, behavior: 'instant' });

  if (requested()) {
    jump();
    /* 圖片與字型載入時頁面會變寬，所以在使用者操作之前都對齊盡頭 */
    const widening = new ResizeObserver(() => requested() && jump());
    [...scroller.children].forEach(child => widening.observe(child));
    untilInput().signal.addEventListener('abort', () => widening.disconnect());
  }

  addEventListener('hashchange', () => {
    if (!requested()) return;
    leave();
    jump();
    timer = setTimeout(begin, WAIT);
  });

  /* 使用者一操作就停下 */
  const glide = (to, duration, arrive) => {
    const from = scroller.scrollLeft;
    const stop = untilInput();
    let start;
    const step = now => {
      if (stop.signal.aborted) return;
      start ??= now;
      const t = Math.min((now - start) / duration, 1);
      scroller.scrollLeft = from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3);
      if (t < 1) return requestAnimationFrame(step);
      stop.abort();
      arrive?.();
    };
    requestAnimationFrame(step);
  };

  /* 捲到對應的演出，再用 focus 高亮標題（與 hover 同樣式） */
  const visit = () => {
    const show = scroller.querySelector(`time[datetime^="${SHOWS[current]}"]`)?.closest('.archive-post-entry, .upcoming');
    if (!show) return;
    const { left, width } = show.getBoundingClientRect();
    glide(scroller.scrollLeft + left + (width - scroller.clientWidth) / 2, 670, () =>
      show.querySelector(':scope > a, .upcoming-title a')?.focus({ preventScroll: true }));
  };

  stage.addEventListener('click', visit);

  dacapo.addEventListener('click', event => {
    event.preventDefault();
    history.replaceState(null, '', location.pathname + location.search);
    if (reduced.matches) return scroller.scrollTo({ left: 0, behavior: 'instant' });
    glide(0, 3200);
  });
})();
