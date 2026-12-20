/* YSAL 하위 페이지 공통 스크립트 */
(() => {
    // links.json에서 지원폼/SNS 링크 불러오기
    fetch('/links.json')
        .then(r => r.json())
        .then(data => {
            document.querySelectorAll('.dynamic-apply-link').forEach(a => a.href = data.applyForm);
            const insta = document.getElementById('icon-insta'); if (insta && data.instagram) insta.href = data.instagram;
            const gh = document.getElementById('icon-github'); if (gh && data.github) gh.href = data.github;
        })
        .catch(err => console.error('링크 데이터를 불러오는데 실패했습니다:', err));

    // 헤더 배경 / 모바일 메뉴
    const header = document.getElementById('header');
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    const burger = document.getElementById('burger');
    burger.addEventListener('click', () => burger.setAttribute('aria-expanded', document.body.classList.toggle('nav-open')));

    // 스크롤 등장
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));

    // 프로젝트 아카이브: 학기 · 종목 · 검색 필터
    const list = document.getElementById('archive');
    if (!list) return;
    const items = [...list.querySelectorAll('.arc-item')];
    const semBtns = [...document.querySelectorAll('[data-sem]')];
    const spBtns = [...document.querySelectorAll('[data-sport]')];
    const q = document.getElementById('arcSearch');
    const countEl = document.getElementById('arcCount');
    const empty = document.getElementById('arcEmpty');
    const state = { sem: list.dataset.initialSem || 'all', sport: 'all', q: '' };

    const apply = () => {
        let n = 0;
        items.forEach(it => {
            const ok = (state.sem === 'all' || it.dataset.sem === state.sem)
                && (state.sport === 'all' || it.dataset.sport === state.sport)
                && (!state.q || it.dataset.text.includes(state.q));
            it.hidden = !ok; if (ok) n++;
        });
        semBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.sem === state.sem));
        spBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.sport === state.sport));
        countEl.textContent = n;
        empty.hidden = n > 0;
        // 학기별 구분선: 보이는 항목이 없는 학기 머리글은 숨김
        list.querySelectorAll('.arc-sem').forEach(h => {
            h.hidden = !items.some(it => !it.hidden && it.dataset.sem === h.dataset.semHead);
        });
    };
    semBtns.forEach(b => b.addEventListener('click', e => {
        e.preventDefault(); state.sem = b.dataset.sem; apply();
        history.replaceState(null, '', state.sem === 'all' ? '/projects/' : '/projects/' + state.sem);
    }));
    spBtns.forEach(b => b.addEventListener('click', () => { state.sport = b.dataset.sport; apply(); }));
    q.addEventListener('input', () => { state.q = q.value.trim().toLowerCase(); apply(); });
    const qs = new URLSearchParams(location.search).get('sport');
    if (qs && spBtns.some(b => b.dataset.sport === qs)) state.sport = qs;
    apply();
})();
