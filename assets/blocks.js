/* Note blocks — a note is a stack of these (Figma: NOTE page, 42 cards). One renderer for the reader and the editor.
   Widths follow the space the note sits in (container queries in pages.css), not the window: 900+ desktop · 600–899 tablet · below mobile. */
window.BIP_BLOCKS = ({ esc, clean, embedHTML, webUrl, picUrl }) => {
  /* k: layout family · f: text fields in order · n: pictures [min, max] · r: picture ratio · v: a video link · h: when to use it */
  const T = {
    'Z-1': { g: 'z', name: '대표 사진', k: 'hero', f: [], n: [0, 1], r: '가로로 긴' },
    'Z-2': { g: 'z', name: '글 소개', k: 'over', f: ['title', 'sum', 'en', 'team', 'body'] },
    'A-1': { g: 't', name: '부제목', k: 't l', f: ['sub'], h: '부제목을 왼쪽에 놓아요' },
    'A-2': { g: 't', name: '라벨+부제목+본문', k: 't l', f: ['cap', 'sub', 'body'], h: '영문 라벨, 부제목, 본문을 왼쪽에 놓아요' },
    'A-3': { g: 't', name: '본문', k: 't l', f: ['body'], h: '본문을 왼쪽에 놓아요' },
    'A-4': { g: 't', name: '본문+버튼', k: 't l', f: ['body', 'btn'], h: '본문과 링크 버튼을 왼쪽에 놓아요' },
    'A-5': { g: 't', name: '버튼', k: 't l', f: ['btn'], h: '링크 버튼만 왼쪽에 놓아요' },
    'B-1': { g: 't', name: '부제목 가운데', k: 't c', f: ['sub'], h: '부제목을 가운데에 놓아요' },
    'B-2': { g: 't', name: '라벨+부제목+본문', k: 't c', f: ['cap', 'sub', 'body'], h: '영문 라벨, 부제목, 본문을 가운데에 놓아요' },
    'B-3': { g: 't', name: '본문 가운데', k: 't c', f: ['body'], h: '본문을 가운데에 놓아요' },
    'B-4': { g: 't', name: '본문+버튼', k: 't c', f: ['body', 'btn'], h: '본문과 링크 버튼을 가운데에 놓아요' },
    'B-5': { g: 't', name: '버튼 가운데', k: 't c', f: ['btn'], h: '링크 버튼만 가운데에 놓아요' },
    'C-1': { g: 't', name: '본문 2단', k: 'c', f: ['body', 'body2'], h: '본문을 두 단으로 나눠요' },
    'C-2': { g: 't', name: '부제목+본문 2단', k: 'c', f: ['sub', 'body', 'body2'], h: '부제목 하나 아래 본문을 두 단으로 나눠요' },
    'C-3': { g: 't', name: '부제목·본문 2단', k: 'c', f: ['sub', 'body', 'sub2', 'body2'], h: '두 단에 각각 부제목과 본문을 넣어요' },
    'C-4': { g: 't', name: '본문 | 버튼', k: 'c', f: ['body', 'btn'], h: '왼쪽에 본문, 오른쪽에 링크 버튼을 놓아요' },
    'C-5': { g: 't', name: '오른쪽 본문', k: 'c', f: ['body'], h: '본문을 오른쪽 한 단에만 놓아요' },
    'D-1': { g: 'm', name: '사진 위 왼쪽 글', k: 'd l', f: ['cap', 'sub', 'body'], n: [1, 1], r: '16:9', h: '사진 속 왼쪽에 글을 얹어요. 태블릿과 휴대폰에서는 사진 아래로 글이 내려가요' },
    'D-2': { g: 'm', name: '사진 위 오른쪽 글', k: 'd r', f: ['cap', 'sub', 'body'], n: [1, 1], r: '16:9', h: '사진 속 오른쪽에 글을 얹어요. 태블릿과 휴대폰에서는 사진 아래로 글이 내려가요' },
    'D-3': { g: 'm', name: '사진 위 가운데 글', k: 'd c', f: ['cap', 'sub', 'body'], n: [1, 1], r: '16:9', h: '사진 한가운데에 글을 얹어요' },
    'D-4': { g: 'm', name: '긴 사진 위 글', k: 'd c band', f: ['cap', 'sub', 'body'], n: [1, 1], r: '가로로 긴', h: '낮고 긴 사진 가운데에 짧은 글을 얹어요' },
    'D-5': { g: 'm', name: '긴 사진 위 부제목', k: 'd c band', f: ['sub'], n: [1, 1], r: '가로로 긴', h: '낮고 긴 사진 가운데에 부제목만 얹어요' },
    'E-1': { g: 'm', name: '왼쪽 큰 사진', k: 'e sq', f: ['cap', 'sub', 'body'], n: [1, 1], r: '1:1', h: '왼쪽에 큰 정사각 사진, 오른쪽에 글' },
    'E-2': { g: 'm', name: '오른쪽 큰 사진', k: 'e sq rev', f: ['cap', 'sub', 'body'], n: [1, 1], r: '1:1', h: '오른쪽에 큰 정사각 사진, 왼쪽에 글' },
    'E-3': { g: 'm', name: '왼쪽 사진', k: 'e', f: ['cap', 'sub', 'body'], n: [1, 1], r: '16:9', h: '왼쪽에 사진, 오른쪽에 글. 화면이 커지면 사진도 커져요' },
    'E-4': { g: 'm', name: '오른쪽 사진', k: 'e rev', f: ['cap', 'sub', 'body'], n: [1, 1], r: '16:9', h: '오른쪽에 사진, 왼쪽에 글. 화면이 커지면 사진도 커져요' },
    'E-5': { g: 'm', name: '왼쪽 사진 700', k: 'e cap', f: ['cap', 'sub', 'body'], n: [1, 1], r: '16:9', h: '왼쪽에 사진, 오른쪽에 글. 사진은 700까지만 커져요' },
    'E-6': { g: 'm', name: '오른쪽 사진 700', k: 'e cap rev', f: ['cap', 'sub', 'body'], n: [1, 1], r: '16:9', h: '오른쪽에 사진, 왼쪽에 글. 사진은 700까지만 커져요' },
    'F-1': { g: 'm', name: '왼쪽 영상', k: 'e', f: ['cap', 'sub', 'body'], v: 1, h: '왼쪽에 영상, 오른쪽에 글' },
    'F-2': { g: 'm', name: '오른쪽 영상', k: 'e rev', f: ['cap', 'sub', 'body'], v: 1, h: '오른쪽에 영상, 왼쪽에 글' },
    'G-1': { g: 'p', name: '큰 사진 4:3', k: 'g g43', f: [], n: [1, 1], r: '4:3', h: '화면을 크게 채우는 사진. 태블릿과 휴대폰에서는 3:4로 세워져요' },
    'G-2': { g: 'p', name: '사진 16:9', k: 'g g169', f: [], n: [1, 1], r: '16:9', h: '어느 화면에서나 비율이 그대로인 사진' },
    'G-3': { g: 'p', name: '긴 사진 21:9', k: 'g g219', f: [], n: [1, 1], r: '21:9', h: '짧은 호흡으로 넣는 낮은 사진' },
    'H-1': { g: 'p', name: '사진 2장', k: 'h', f: [], n: [2, 2], r: '4:3', h: '사진 두 장. 휴대폰에서도 나란히 있어요' },
    'H-2': { g: 'p', name: '사진 2장 (세로로)', k: 'h st', f: [], n: [2, 2], r: '4:3', h: '사진 두 장. 휴대폰에서는 위아래로 쌓여요' },
    'H-3': { g: 'p', name: '사진 3장', k: 'h h3 st', f: [], n: [3, 3], r: '3:4', h: '세로 사진 세 장. 휴대폰에서는 1:1로 쌓여요' },
    'I-1': { g: 'p', name: '넘겨 보기', k: 'i i1', f: [], n: [2, 5], r: '16:9', h: '한 번에 한 장씩 크게 넘겨 봐요 (2~5장)' },
    'I-2': { g: 'p', name: '넘겨 보기 (앞뒤 보임)', k: 'i i2', f: [], n: [2, 5], r: '16:9', h: '앞뒤 사진이 조금씩 보여요 (2~5장)' },
    'J-1': { g: 'p', name: '영상 16:9', k: 'j', f: [], v: 1, h: 'YouTube, Vimeo 영상을 크게 넣어요' },
    'X-1': { g: 'x', name: '넓게', k: 'x x1', f: [], h: '세로로 100 띄워요 (태블릿 80, 휴대폰 56)' },
    'X-2': { g: 'x', name: '보통', k: 'x x2', f: [], h: '세로로 80 띄워요 (태블릿 64, 휴대폰 40)' },
    'X-3': { g: 'x', name: '좁게', k: 'x x3', f: [], h: '세로로 40 띄워요 (태블릿 32, 휴대폰 20)' }
  };
  const GROUPS = [['t', '텍스트'], ['m', '사진·영상 + 텍스트'], ['p', '사진·영상'], ['x', '띄어쓰기']];
  const RICH = { body: 1, body2: 1 };
  const PH = { title: '제목', sum: '한 줄 요약 (목록에도 보여요)', en: 'English summary (선택)', team: '함께한 사람 (선택)', cap: 'English label (선택)', sub: '부제목', sub2: '부제목', body: '본문을 입력하세요', body2: '본문을 입력하세요', btn: '버튼 이름 (예: 링크 바로가기)' };
  const NAME = { ...PH, en: '영문 요약', team: '함께한 사람', cap: '영문 라벨', body: '본문', body2: '본문', btn: '버튼 이름', sum: '한 줄 요약' };
  const plain = h => { const d = new DOMParser().parseFromString(String(h || '').replace(/<\/(p|li|blockquote|h2|h3)>|<br>/g, '$& '), 'text/html'); return d.body.textContent.replace(/\u00a0/g, ' ').trim(); };
  const has = (b, f) => !!(RICH[f] ? plain(b[f]) : String(b[f] || '').trim());
  const video = u => { const w = webUrl(u || ''); if (!w) return ''; const h = embedHTML(w); return h.includes('<iframe') ? h : ''; };
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="currentColor"/><path d="M7 17 16.5 7.5M8.5 7H17v8.5" fill="none" stroke="var(--bg)" stroke-width="2.4"/></svg>';
  const PLAINTEXT = (() => { const d = document.createElement('div'); try { d.contentEditable = 'plaintext-only'; return d.contentEditable === 'plaintext-only' ? 'plaintext-only' : 'true'; } catch (e) { return 'true'; } })();

  /* ---------- one block → HTML. ed: the editor's version, with every field and slot open ---------- */
  function html(b, ed) {
    const t = T[b.t]; if (!t) return '';
    const fld = (f, tag = 'p', cls = f.replace(/2$/, '')) => {
      if (ed) return `<div class="b-${cls}" data-f="${f}" contenteditable="${RICH[f] ? 'true' : PLAINTEXT}" role="textbox"${RICH[f] ? ' aria-multiline="true"' : ''} aria-label="${NAME[f]}" data-ph="${PH[f]}">${RICH[f] ? clean(b[f] || '') : esc(b[f] || '')}</div>`;
      if (!has(b, f)) return '';
      return RICH[f] ? `<div class="b-${cls}">${clean(b[f])}</div>` : `<${tag} class="b-${cls}">${esc(b[f])}</${tag}>`;
    };
    const btn = () => {
      if (ed) return `<div class="b-btnw"><span class="b-btn">${fld('btn', 'span', 'btl')}${ICON}</span><input class="b-url" data-u type="url" value="${esc(b.url || '')}" placeholder="https:// 연결할 주소" aria-label="버튼이 연결될 주소"></div>`;
      const u = webUrl(b.url || ''); return u && has(b, 'btn') ? `<div class="b-btnw"><a class="b-btn" href="${esc(u)}" target="_blank" rel="noopener"><span class="b-btl">${esc(b.btn)}</span>${ICON}</a></div>` : '';
    };
    const im = (b.img || []);
    const pic = (k, cls = '') => {
      const p = im[k], u = p && picUrl(p);
      const i = u ? `<img src="${esc(u)}" alt="${esc(p.alt || '')}"${p.w ? ` width="${p.w}" height="${p.h}"` : ''}${ed || b.t === 'Z-1' ? '' : ' loading="lazy"'} decoding="async">` : '';
      if (!ed) return i ? `<figure class="b-img ${cls}">${i}</figure>` : '';
      return `<figure class="b-img ${cls}${u ? ' has' : ''}" data-s="${k}">${i}${u
        ? `<div class="b-ed"><button type="button" data-pick="${k}">바꾸기</button><button type="button" data-unpic="${k}" aria-label="사진 지우기">✕</button></div><input class="b-alt" data-alt="${k}" value="${esc(p.alt || '')}" placeholder="사진 설명 (보이지 않아요, 선택)" aria-label="사진 설명">`
        : `<button type="button" class="b-add" data-pick="${k}"><b>+ 사진</b><span>${t.r}</span></button>`}</figure>`;
    };
    const vid = () => {
      const v = video(b.url);
      if (!ed) return v ? `<div class="b-vid">${v}</div>` : '';
      return `<div class="b-vid${v ? ' has' : ''}">${v}${v ? '<div class="b-ed"><button type="button" data-unvid>바꾸기</button></div>' : `<div class="b-ask"><input data-v type="url" value="${esc(b.url || '')}" placeholder="YouTube, Vimeo 주소" aria-label="영상 주소"><button type="button" class="btn w sm" data-vok>넣기</button></div>`}</div>`;
    };
    const text = fs => fs.map(f => f === 'btn' ? btn() : fld(f, /^sub/.test(f) ? 'h2' : 'p')).join('');
    const K = t.k.split(' ')[0], set = new Set(t.f);
    let x = '';
    if (K === 'hero') { x = pic(0); if (!x) return ''; }
    else if (K === 'over') x = `${fld('title', 'h1')}<div class="b-2"><div class="b-lead"><div class="b-sums">${fld('sum')}${fld('en')}</div>${fld('team')}</div>${fld('body')}</div>`;
    else if (K === 't') x = (set.has('cap') ? `<div class="b-hd">${text(['cap', 'sub'])}</div>` : text(t.f.filter(f => f === 'sub'))) + text(t.f.filter(f => f !== 'cap' && f !== 'sub'));
    else if (K === 'c') {
      const col = fs => `<div class="b-col">${text(fs)}</div>`;
      x = b.t === 'C-3' ? col(['sub', 'body']) + col(['sub2', 'body2']) : b.t === 'C-4' ? col(['body']) + col(['btn']) : b.t === 'C-5' ? '<div class="b-col b-none"></div>' + col(['body']) : col(['body']) + col(['body2']);
      x = (set.has('sub') && !set.has('sub2') ? text(['sub']) : '') + `<div class="b-2">${x}</div>`;
    }
    else if (K === 'd' || K === 'e') { const s = text(t.f.filter(f => f !== 'body')); x = (t.v ? vid() : pic(0)) + `<div class="b-tx">${s ? `<div class="b-hd">${s}</div>` : ''}${set.has('body') ? fld('body') : ''}</div>`; }
    else if (K === 'g') x = pic(0);
    else if (K === 'h') x = Array.from({ length: t.n[1] }, (_, k) => pic(k)).join('');
    else if (K === 'i') {
      const n = ed ? Math.min(t.n[1], Math.max(t.n[0], im.length + 1)) : im.length;
      x = `<div class="b-car"><button type="button" class="b-ar" data-car="-1" aria-label="이전 사진"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4 7.5 12l8 8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button><div class="b-track" tabindex="0" role="group" aria-label="사진 ${n}장">${Array.from({ length: n }, (_, k) => pic(k)).join('')}</div><button type="button" class="b-ar" data-car="1" aria-label="다음 사진"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8.5 4 8 8-8 8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></div><div class="b-dots">${Array.from({ length: n }, (_, k) => `<button type="button" data-dot="${k}" class="${k ? '' : 'on'}" aria-label="${k + 1}번째 사진"></button>`).join('')}</div>`;
    }
    else if (K === 'j') x = vid();
    return `<section class="b b-${t.k.split(' ').map((c, i) => i ? 'is-' + c : c).join(' ')}${b.light ? ' is-light' : ''}" data-t="${b.t}"${K === 'x' && !ed ? ' aria-hidden="true"' : ''}>${x}</section>`;
  }
  /* what stops a block from being published: '' when it is fine, 'empty' when there is nothing in it */
  function check(b) {
    const t = T[b.t], im = (b.img || []).filter(Boolean).length, words = t.f.some(f => has(b, f)), url = String(b.url || '').trim();
    if (t.g === 'x' || t.g === 'z') return '';
    if (!words && !im && !url) return 'empty';
    if (t.n && im < t.n[0]) return t.n[0] > 1 ? `사진이 ${t.n[0]}장 필요해요` : '사진이 비어 있어요';
    if (t.v && !video(url)) return '영상 주소를 넣어 주세요';
    if (t.f.includes('btn') && (has(b, 'btn') || url) && !(has(b, 'btn') && webUrl(url))) return '버튼 이름과 주소를 모두 넣어 주세요';
    return '';
  }
  /* only what this type shows, cleaned — what gets saved with the note */
  function pack(b) {
    const t = T[b.t], o = { t: b.t };
    t.f.forEach(f => { if (has(b, f)) o[f] = RICH[f] ? clean(b[f]).replace(/<p>(<br>)?<\/p>/g, '') : String(b[f]).trim(); });
    if ((t.v || t.f.includes('btn')) && webUrl(b.url || '')) o.url = webUrl(b.url);
    if (t.n) o.img = (b.img || []).filter(Boolean).slice(0, t.n[1]).map(({ id, src, alt, w, h }) => ({ ...(src ? { src } : { id }), alt: (alt || '').trim(), w, h }));
    if (b.light && t.k[0] === 'd') o.light = true;
    return o;
  }
  /* a note written before blocks (one long HTML text) → blocks */
  function fromHTML(h) {
    const out = [], body = new DOMParser().parseFromString('<body>' + (h || ''), 'text/html').body; let run = '';
    const flush = () => { if (plain(run)) out.push({ t: 'A-3', body: run }); run = ''; };
    [...body.childNodes].forEach(n => {
      if (n.nodeType !== 1) { if (n.data && n.data.trim()) run += `<p>${esc(n.data)}</p>`; return; }
      const i = n.querySelector('img');
      if (/^H[1-3]$/.test(n.nodeName)) { flush(); if (n.textContent.trim()) out.push({ t: n.classList.contains('center') ? 'B-1' : 'A-1', sub: n.textContent.trim() }); }
      else if (n.nodeName === 'HR') { flush(); out.push({ t: 'X-3' }); }
      else if (n.nodeName === 'FIGURE' && n.dataset.url) { flush(); const u = n.dataset.url; out.push(video(u) ? { t: 'J-1', url: u } : { t: 'A-5', btn: '링크 바로가기', url: u }); }
      else if (n.nodeName === 'FIGURE' && i) {
        flush(); const c = n.querySelector('figcaption'), cap = c ? c.textContent.trim() : '';
        out.push({ t: 'G-2', img: [{ ...(i.dataset.id ? { id: i.dataset.id } : { src: i.getAttribute('src') }), alt: i.alt || cap, w: +i.getAttribute('width') || 0, h: +i.getAttribute('height') || 0 }] });
        if (cap) out.push({ t: 'B-3', body: `<p>${esc(cap)}</p>` });
      }
      else run += n.outerHTML;
    });
    flush(); return out;
  }
  /* ---------- small drawings for the block list ---------- */
  function thumb(id) {
    const W = 96, H = 54, k = T[id].k.split(' '), K = k[0], is = c => k.includes(c), p = [];
    const R = (x, y, w, h, o) => p.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor" opacity="${o}"/>`);
    const I = (x, y, w, h) => R(x, y, w, h, .2);
    const V = (x, y, w, h) => { I(x, y, w, h); const a = x + w / 2, c = y + h / 2; p.push(`<path d="M${a - 4} ${c - 5}l9 5-9 5z" fill="currentColor"/>`); };
    /* c label · s heading · b body · u button */
    const L = (x, w, seq, mid, cy = H / 2) => {
      const hs = { c: 2, s: 5, b: 2, u: 5 }, gap = 3.5, tot = [...seq].reduce((a, c) => a + hs[c], 0) + gap * (seq.length - 1); let y = cy - tot / 2;
      [...seq].forEach((c, i) => { const last = c === 'b' && seq[i + 1] !== 'b', wd = w * ({ c: .3, s: .5, b: last ? .7 : 1, u: .4 }[c]), a = mid ? x + (w - wd) / 2 : x; R(a, y, wd, hs[c], c === 'c' ? .4 : c === 'b' ? .45 : 1); if (c === 'u') R(a + wd + 2, y, 5, 5, 1); y += hs[c] + gap; });
    };
    const seq = T[id].f.map(f => ({ cap: 'c', sub: 's', body: 'bbb', btn: 'u' }[f] || '')).join('');
    if (K === 't') L(16, 64, seq, is('c'));
    else if (K === 'c') {
      if (id === 'C-2') { L(12, 72, 's', false, 15); L(12, 33, 'bbb', false, 33); L(51, 33, 'bbb', false, 33); }
      else if (id === 'C-3') { L(12, 33, 'sbbb'); L(51, 33, 'sbbb'); }
      else { if (id !== 'C-5') L(12, 33, 'bbbb'); L(51, 33, id === 'C-4' ? 'u' : 'bbbb', false, id === 'C-4' ? 18 : 27); }
    }
    else if (K === 'd') { const b = is('band'); I(0, b ? 13 : 0, W, b ? 28 : H); L(is('c') ? 18 : is('r') ? 52 : 10, is('c') ? 60 : 34, b ? seq.replace('bbb', 'b') : seq, is('c')); }
    else if (K === 'e') { const sq = is('sq'), iw = is('cap') ? 38 : 46, ih = sq ? 46 : iw * .5625, x = is('rev') ? W - iw : 0, y = (H - ih) / 2; (T[id].v ? V : I)(x, y, iw, ih); L(is('rev') ? 8 : iw + 6, W - iw - 14, seq); }
    else if (K === 'g') { const h = id === 'G-1' ? 54 : id === 'G-2' ? 42 : 30, w = id === 'G-1' ? 72 : W; I((W - w) / 2, (H - h) / 2, w, h); }
    else if (K === 'h') { if (is('h3')) [6, 35, 64].forEach(x => I(x, 9, 26, 36)); else if (id === 'H-2') { I(4, 11, 43, 32); I(49, 11, 43, 32); p.push('<path d="M48 45v6m-3-3 3 3 3-3" stroke="currentColor" fill="none"/>'); } else { I(4, 11, 43, 32); I(49, 11, 43, 32); } }
    else if (K === 'i') { if (is('i1')) { I(14, 6, 68, 38); p.push('<path d="M8 21l-4 4 4 4M88 21l4 4-4 4" stroke="currentColor" fill="none" stroke-width="1.5"/>'); } else { I(16, 7, 64, 36); I(0, 7, 13, 36); I(83, 7, 13, 36); } [0, 1, 2].forEach(i => p.push(`<circle cx="${42 + i * 6}" cy="50" r="1.5" fill="currentColor" opacity="${i ? .35 : 1}"/>`)); }
    else if (K === 'j') V(4, 4, 88, 46);
    else if (K === 'x') { const h = { x1: 40, x2: 28, x3: 14 }[k[1]], y = (H - h) / 2; p.push(`<path d="M20 ${y}h56M20 ${y + h}h56" stroke="currentColor"/><path d="M48 ${y + 3}v${h - 6}" stroke="currentColor" stroke-dasharray="2 2"/>`); }
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${p.join('')}</svg>`;
  }
  /* carousels, wherever a note is shown */
  const at = tr => { const s = [...tr.children], c = tr.scrollLeft + tr.clientWidth / 2; let k = 0, d = 1e9; s.forEach((e, i) => { const x = Math.abs(e.offsetLeft - tr.offsetLeft + e.offsetWidth / 2 - c); if (x < d) { d = x; k = i; } }); return k; };
  const go = (sec, k) => { const tr = sec.querySelector('.b-track'), n = tr.children.length, e = tr.children[Math.min(n - 1, Math.max(0, k))]; tr.scrollTo({ left: e.offsetLeft - tr.offsetLeft - (tr.clientWidth - e.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-car],[data-dot]'); if (!a) return;
    const sec = a.closest('.b-i'); go(sec, a.dataset.dot ? +a.dataset.dot : at(sec.querySelector('.b-track')) + +a.dataset.car);
  });
  const mark = sec => { const tr = sec.querySelector('.b-track'), k = at(tr), n = tr.children.length; sec.querySelectorAll('[data-dot]').forEach((d, i) => d.classList.toggle('on', i === k)); sec.querySelectorAll('[data-car]').forEach(x => { x.disabled = x.dataset.car < 0 ? k === 0 : k === n - 1; }); };
  document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('b-track')) mark(e.target.closest('.b-i')); }, true);
  const ready = root => root.querySelectorAll('.b-i').forEach(mark);

  return { T, GROUPS, RICH, html, check, pack, fromHTML, thumb, plain, has, video, go, ready };
};
