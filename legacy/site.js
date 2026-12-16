// tuanitz.com – script dùng chung: giao diện sáng/tối, menu mobile, phím tắt "/", gợi ý tìm kiếm.
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---- giao diện sáng/tối
  const theme = $('#theme');
  if (theme) theme.onclick = () => { const d = root.classList.toggle('dark'); localStorage.theme = d ? 'dark' : 'light'; };

  // ---- menu mobile
  const burger = $('#burger'), mnav = $('#mnav');
  if (burger && mnav) burger.onclick = () => { const open = mnav.classList.toggle('hidden'); burger.setAttribute('aria-expanded', !open); };

  // ---- gợi ý tìm kiếm (dữ liệu mẫu; thực tế thay bằng search index sinh khi build)
  const POSTS = [["Thiết kế REST API chuẩn: 10 nguyên tắc tôi ước mình biết sớm hơn", "Backend"], ["Docker Compose cho môi trường dev: cách mình dựng stack trong 10 phút", "DevOps"], ["Index trong PostgreSQL: khi nào giúp, khi nào hại?", "Database"], ["Monolith hay Microservices? Quyết định theo quy mô team", "Architecture"], ["Lộ trình từ Junior lên Senior: những kỹ năng không có trong JD", "Career"], ["Tailwind CSS: viết UI nhanh mà không rối class", "Frontend"], ["JWT vs Session: chọn cái nào cho hệ thống của bạn?", "Backend"], ["GitHub Actions: pipeline deploy tự động trong 15 phút", "DevOps"], ["Dùng AI agent trong dev workflow: nên giao việc gì, giữ việc gì", "AI"], ["Redis cache: 5 pattern hay dùng và những cái bẫy", "Database"], ["Rate limiting: bảo vệ API khỏi bị spam đúng cách", "Backend"], ["React Server Components: hiểu đúng trước khi dùng", "Frontend"], ["Kubernetes: pod, service, deployment qua một dự án thật", "DevOps"], ["Event-driven với Kafka: khi nào đáng dùng", "Architecture"], ["Viết CV dev: những dòng nhà tuyển dụng thực sự đọc", "Career"], ["RAG là gì? Xây chatbot hỏi đáp tài liệu nội bộ", "AI"], ["Idempotency: tránh trừ tiền hai lần khi retry", "Backend"], ["Migration không downtime với PostgreSQL", "Database"], ["Core Web Vitals: tối ưu LCP, CLS, INP", "Frontend"], ["Nginx reverse proxy và cache: cấu hình chuẩn", "DevOps"], ["CQRS: tách đọc và ghi có thật sự cần?", "Architecture"], ["Code review tốt: góp ý sao cho người nhận vui", "Career"], ["Queue và background job với BullMQ", "Backend"], ["Prompt cho coding agent: viết sao cho ít sửa lại", "AI"], ["Form lớn trong React: state, validation, performance", "Frontend"], ["Giám sát hệ thống với Prometheus và Grafana", "DevOps"], ["Chọn SQL hay NoSQL? Bảng quyết định thực tế", "Database"], ["Logging có cấu trúc: tìm lỗi trong 5 phút", "Backend"], ["Domain-Driven Design: phần mình thấy đáng dùng", "Architecture"], ["Ước lượng task: vì sao dev hay đoán sai", "Career"], ["Pagination: offset, cursor và keyset", "Backend"], ["Terraform cơ bản: dựng hạ tầng bằng code", "DevOps"], ["Fine-tune hay RAG? Chọn thế nào", "AI"], ["TypeScript generics dễ hiểu qua ví dụ", "Frontend"], ["Transaction và isolation level giải thích bằng hình", "Database"], ["gRPC vs REST: so sánh thực tế", "Backend"], ["Zero-downtime deploy với blue-green", "DevOps"], ["Làm gì khi AI viết được code?", "Career"], ["API Gateway: vai trò và cạm bẫy", "Architecture"], ["Bảo mật API: checklist OWASP rút gọn", "Backend"], ["Dark mode đúng cách với CSS variables", "Frontend"], ["Full-text search trong PostgreSQL", "Database"], ["Cloudflare cho blog cá nhân: cache, WAF, DNS", "DevOps"], ["Đánh giá chất lượng LLM trong sản phẩm thật", "AI"], ["Xây blog cá nhân để lên level sự nghiệp", "Career"], ["WebSocket scale ngang với Redis pub/sub", "Backend"], ["Chiến lược chọn tech stack cho dự án mới", "Architecture"], ["Animation mượt với CSS, không cần thư viện", "Frontend"], ["Backup và restore PostgreSQL tự động", "DevOps"]];      // [tiêu đề, chuyên mục]
  const TOPICS = ["Accessibility", "AI", "AI Agent", "Ansible", "AWS", "Azure", "Bash", "Caching", "Career", "CDN", "Cheatsheet", "CI/CD", "Clean Architecture", "Clean Code", "Cloudflare", "Code Review", "CORS", "CQRS", "CSS", "Data Engineering", "DDD", "Design Patterns", "Django", "Docker", "E2E", "Elasticsearch", "Estimation", "ETL", "Event Sourcing", "Express", "FastAPI", "Freelance", "GCP", "Git", "GitHub Actions", "GitLab CI", "Golang", "Grafana", "GraphQL", "gRPC", "Helm", "HTML", "HTTPS", "Indexing", "Interview", "Java", "JavaScript", "JWT", "Kafka", "Kubernetes", "Lambda", "Laravel", "Linux", "LLM", "Logging", "Machine Learning", "Message Queue", "Microservices", "Mindset", "MongoDB", "Monitoring", "Monolith", "MySQL", "NestJS", "Next.js", "Nginx", "Node.js", "OAuth", "Open Source", "Performance", "PHP", "PostgreSQL", "Productivity", "Prometheus", "Prompt Engineering", "Python", "RabbitMQ", "RAG", "React", "Redis", "Refactoring", "Remote Work", "Replication", "REST API", "Rust", "Security", "SEO", "Serverless", "Session", "Sharding", "SOLID", "Spring Boot", "SQL", "System Design", "Tailwind CSS", "TDD", "Terraform", "Testing", "Tips and tricks", "Transaction", "TypeScript", "Unit Test", "Vue", "WebSocket"];
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
  const DATA = POSTS.map(([t, c]) => ({ t, c, n: norm(t + ' ' + c) }));
  const TOPIC_DATA = TOPICS.map(t => ({ t, n: norm(t) }));

  $$('form[role=search]').forEach((form, fi) => {
    const input = $('input[type=search]', form);
    if (!input) return;
    form.classList.add('relative');
    const box = document.createElement('div');
    box.id = 'sugg-' + fi; box.hidden = true; box.setAttribute('role', 'listbox');
    box.className = 'absolute left-0 top-full z-50 mt-2 w-full min-w-[20rem] max-w-[92vw] md:w-[26rem] overflow-hidden rounded-xl border border-line bg-bg p-1 shadow-xl shadow-black/20';
    form.appendChild(box);
    input.setAttribute('aria-controls', box.id); input.setAttribute('aria-expanded', 'false'); input.setAttribute('autocomplete', 'off');
    let items = [], active = -1;

    const mk = (href, html, cls = '') => { const a = document.createElement('a'); a.href = href; a.setAttribute('role', 'option'); a.className = 'block rounded-lg px-3 py-2 text-sm hover:bg-card ' + cls; a.dataset.track = 'search_result'; a.innerHTML = html; return a; };
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const close = () => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; };
    const setActive = i => {
      items.forEach((a, k) => a.classList.toggle('bg-card', k === i));
      active = i; input.setAttribute('aria-activedescendant', i >= 0 ? items[i].id : '');
      if (i >= 0) items[i].scrollIntoView({ block: 'nearest' });
    };
    const render = () => {
      const raw = input.value.trim(), q = norm(raw);
      if (!q) return close();
      const posts = DATA.filter(d => d.n.includes(q)).slice(0, 5);
      const topics = TOPIC_DATA.filter(d => d.n.includes(q)).slice(0, 3);
      box.innerHTML = ''; items = [];
      const head = t => { const h = document.createElement('p'); h.className = 'px-3 pt-2 pb-1 font-mono text-xs font-bold uppercase tracking-wider text-muted'; h.textContent = t; box.appendChild(h); };
      const add = a => { a.id = `${box.id}-${items.length}`; items.push(a); box.appendChild(a); };
      if (posts.length) { head('Bài viết'); posts.forEach(p => add(mk('post.html', `<span class="block font-medium text-fg">${esc(p.t)}</span><span class="text-xs text-muted">${esc(p.c)}</span>`))); }
      if (topics.length) { head('Chủ đề'); topics.forEach(t => add(mk('topics.html?q=' + encodeURIComponent(t.t), `<span class="text-fg">${esc(t.t)}</span>`))); }
      if (!posts.length && !topics.length) { const p = document.createElement('p'); p.className = 'px-3 py-4 text-sm text-muted'; p.textContent = `Không tìm thấy kết quả cho “${raw}”. Thử từ khoá ngắn hơn.`; box.appendChild(p); }
      add(mk('topics.html?q=' + encodeURIComponent(raw), `Xem tất cả kết quả cho “${esc(raw)}” →`, 'mt-1 border-t border-line font-semibold text-accent'));
      box.hidden = false; input.setAttribute('aria-expanded', 'true'); active = -1;
    };
    input.addEventListener('input', render);
    input.addEventListener('focus', render);
    input.addEventListener('keydown', e => {
      if (box.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive((active + 1) % items.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((active - 1 + items.length) % items.length); }
      else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); location.href = items[active].href; }
      else if (e.key === 'Escape') { close(); }
    });
    document.addEventListener('click', e => { if (!form.contains(e.target)) close(); });
  });

  // ---- phím tắt "/" để tìm kiếm
  addEventListener('keydown', e => {
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      const s = $('#search'); if (s && s.offsetParent) { e.preventDefault(); s.focus(); }
    }
  });
})();

// ---- sự kiện (analytics): gửi tới Plausible/GA/GTM nếu trang có nhúng, không thì bỏ qua
(() => {
  const track = (name, props = {}) => { try { window.plausible && window.plausible(name, { props }); window.gtag && window.gtag('event', name, props); (window.dataLayer = window.dataLayer || []).push({ event: name, ...props }); } catch {} };
  window.track = track;
  document.addEventListener('click', e => { const t = e.target.closest('[data-track]'); if (t) track(t.dataset.track, { label: (t.getAttribute('aria-label') || t.textContent).trim().slice(0, 40) }); });
})();

// ---- form nhận bản tin: kiểm tra email, chống bot (honeypot), trạng thái đang gửi / thành công / lỗi
(() => {
  document.querySelectorAll('form[data-newsletter],form[data-form]').forEach(f => {
    const msg = f.querySelector('[data-msg]'), btn = f.querySelector('button'), email = f.querySelector('input[type=email]'), label = btn.textContent;
    const say = (t, ok) => { msg.textContent = t; msg.className = 'mt-3 text-sm ' + (ok ? 'text-accent' : 'text-red-500'); };
    f.setAttribute('novalidate', '');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (f.querySelector('[name=website]').value) return;               // honeypot: người thật không điền
      if ([...f.querySelectorAll('[required]')].some(x => !x.value.trim())) { say('Bạn điền giúp mình đủ các ô bắt buộc nhé.', false); return; }
      const v = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { email.setAttribute('aria-invalid', 'true'); say('Email chưa đúng định dạng, ví dụ: ban@email.com', false); email.focus(); return; }
      email.removeAttribute('aria-invalid'); btn.disabled = true; btn.textContent = 'Đang gửi…'; say('', true);
      try {
        await new Promise(r => setTimeout(r, 700));                      // giả lập mạng. Thực tế: const r = await fetch(f.action, {method:'POST', body:new FormData(f)}); if(!r.ok) throw 0;
        if (/fail/i.test(v)) throw 0;                                    // demo: email chứa "fail" để xem trạng thái lỗi
        say(f.dataset.ok || 'Gần xong rồi! Mở email và bấm xác nhận để hoàn tất đăng ký.', true); f.reset(); window.track && track(f.dataset.event || 'newsletter_subscribe');
      } catch { say('Chưa gửi được, bạn thử lại sau ít phút nhé.', false); }
      finally { btn.disabled = false; btn.textContent = label; }
    });
  });
})();

// ---- lưu bài đọc sau (localStorage, không cần đăng nhập)
(() => {
  const KEY = 'saved', get = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
  const paint = () => {
    const l = get(), c = document.getElementById('saved-count');
    if (c) { c.textContent = l.length; c.hidden = !l.length; }
    document.querySelectorAll('[data-save]').forEach(b => {
      const on = l.some(x => x.id === b.dataset.id); b.setAttribute('aria-pressed', on);
      const t = b.querySelector('[data-label]'); if (t) t.textContent = on ? 'Đã lưu' : 'Lưu đọc sau';
      b.classList.toggle('text-accent', on); b.classList.toggle('border-accent', on);
    });
  };
  document.querySelectorAll('[data-save]').forEach(b => b.onclick = () => {
    const l = get(), i = l.findIndex(x => x.id === b.dataset.id);
    if (i >= 0) l.splice(i, 1); else l.unshift({ id: b.dataset.id, title: b.dataset.title, url: b.dataset.url, cat: b.dataset.cat });
    localStorage.setItem(KEY, JSON.stringify(l)); paint();
    window.toast && toast(i >= 0 ? 'Đã bỏ khỏi danh sách đã lưu' : 'Đã lưu để đọc sau'); window.track && track(i >= 0 ? 'unsave' : 'save');
  });
  window.Saved = { get, set: l => { localStorage.setItem(KEY, JSON.stringify(l)); paint(); }, paint };
  paint();
})();
