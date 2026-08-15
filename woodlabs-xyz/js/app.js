/* ============================================================
   Woodlabs-xyz — App logic
   Vanilla JS SPA: hash-based view switching + component renderers.
   ============================================================ */

(() => {
  "use strict";

  const D = WL_DATA;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Platform monetization: a flat 2% fee on trades ("ape in") and on the
  // liquidity raised by a launch — same shape as standard launchpad fees
  // (pump.fun, Uniswap-style protocol fees, etc). Demo-only: it's computed
  // and disclosed in the UI, but no real treasury/contract collects it.
  // See README "Monetization" for where a real integration would hook in.
  const PLATFORM_FEE_RATE = 0.02;
  const feeBreakdown = (amountEth) => {
    const amount = Number(amountEth) || 0;
    const fee = amount * PLATFORM_FEE_RATE;
    return { amount, fee, net: amount - fee };
  };
  const fmtEthAmt = (n) => `${n.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")} ETH`;

  const fmtEth = (n) => `${n} ETH`;
  const fmtK = (n) => n >= 1000 ? `${(n / 1000).toFixed(1)}K` : `${n}`;
  const fmtMcap = (n) => `Ξ${n.toFixed(1)}K`;
  const fmtXp = (n) => n.toLocaleString("en-US");
  const timeAgo = (h) => h < 1 ? "just now" : h === 1 ? "1h ago" : h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;

  /* ---------------- View routing ---------------- */
  const views = $$(".view");
  const navLinks = () => $$("[data-nav]");

  function goTo(view, { closeOverlays = true } = {}) {
    if (!$(`.view[data-view="${view}"]`)) view = "home";
    views.forEach(v => v.hidden = v.dataset.view !== view);
    navLinks().forEach(el => {
      const active = el.dataset.nav === view;
      el.classList.toggle("is-active", active);
    });
    if (closeOverlays) closeAllOverlays();
    window.scrollTo(0, 0);
    if (location.hash !== `#${view}`) history.replaceState(null, "", `#${view}`);
    lazyRender(view);
  }

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-nav]");
    if (!el) return;
    e.preventDefault();
    goTo(el.dataset.nav);
  });

  window.addEventListener("hashchange", () => {
    const v = location.hash.replace("#", "") || "home";
    goTo(v, { closeOverlays: false });
  });

  /* ---------------- Overlays: drawer / search / auth / sheets ---------------- */
  function openOverlay(panelId, backdropId) {
    $(`#${panelId}`).hidden = false;
    $(`#${backdropId}`).hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeOverlay(panelId, backdropId) {
    $(`#${panelId}`).hidden = true;
    $(`#${backdropId}`).hidden = true;
    if (!anyOverlayOpen()) document.body.style.overflow = "";
  }
  function anyOverlayOpen() {
    return ["drawer", "searchSheet", "authModal", "detailSheet", "commentsSheet"]
      .some(id => !$(`#${id}`).hidden);
  }
  function closeAllOverlays() {
    closeOverlay("drawer", "drawerBackdrop");
    closeOverlay("searchSheet", "searchBackdrop");
    closeOverlay("authModal", "authBackdrop");
    closeOverlay("detailSheet", "detailBackdrop");
    closeOverlay("commentsSheet", "commentsBackdrop");
  }

  $("#hamburgerBtn").addEventListener("click", () => openOverlay("drawer", "drawerBackdrop"));
  $("#drawerCloseBtn").addEventListener("click", () => closeOverlay("drawer", "drawerBackdrop"));
  $("#drawerBackdrop").addEventListener("click", () => closeOverlay("drawer", "drawerBackdrop"));

  $("#searchBtn").addEventListener("click", () => { openOverlay("searchSheet", "searchBackdrop"); renderSearchTrending(); $("#searchInput").focus(); });
  $("#searchCloseBtn").addEventListener("click", () => closeOverlay("searchSheet", "searchBackdrop"));
  $("#searchBackdrop").addEventListener("click", () => closeOverlay("searchSheet", "searchBackdrop"));

  function openAuth() { openOverlay("authModal", "authBackdrop"); }
  $("#connectWalletBtn").addEventListener("click", openAuth);
  $("#drawerWalletBtn").addEventListener("click", () => { closeOverlay("drawer", "drawerBackdrop"); openAuth(); });
  $("#authCloseBtn").addEventListener("click", () => closeOverlay("authModal", "authBackdrop"));
  $("#authBackdrop").addEventListener("click", () => closeOverlay("authModal", "authBackdrop"));
  $$(".auth-option").forEach(btn => btn.addEventListener("click", () => {
    const provider = btn.dataset.provider;
    closeOverlay("authModal", "authBackdrop");
    toast(`Connected via ${provider === "google" ? "Google" : provider === "phantom" ? "Phantom" : "MetaMask"} (demo)`, "success");
  }));

  $("#detailCloseBtn").addEventListener("click", () => closeOverlay("detailSheet", "detailBackdrop"));
  $("#detailBackdrop").addEventListener("click", () => closeOverlay("detailSheet", "detailBackdrop"));
  $("#commentsCloseBtn").addEventListener("click", () => closeOverlay("commentsSheet", "commentsBackdrop"));
  $("#commentsBackdrop").addEventListener("click", () => closeOverlay("commentsSheet", "commentsBackdrop"));

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAllOverlays(); });

  /* ---------------- Toasts ---------------- */
  function toast(msg, kind = "default") {
    const region = $("#toast-region");
    const el = document.createElement("div");
    el.className = `toast ${kind}`;
    el.textContent = msg;
    region.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .25s"; setTimeout(() => el.remove(), 250); }, 2600);
  }

  /* ---------------- Search ---------------- */
  function renderSearchTrending() {
    const el = $("#searchTrending");
    el.innerHTML = D.tokens.slice(0, 5).map(t => `<button class="chip">${t.ticker}</button>`).join("");
  }

  /* ---------------- Hero stats + ticker ---------------- */
  function renderHeroStats() {
    $("#heroStats").innerHTML = D.heroStats.map(s => `
      <div class="hero-stat"><span class="val">${s.value}</span><span class="lbl">${s.label}</span></div>
    `).join("");
  }

  function renderTicker() {
    const items = D.tokens.map(t => `
      <span class="ticker-item">
        <b>${t.ticker}</b> ${fmtMcap(t.mcap)}
        <span class="${t.change >= 0 ? "ticker-up" : "ticker-down"}">${t.change >= 0 ? "▲" : "▼"} ${Math.abs(t.change)}%</span>
      </span>`).join("");
    $("#tickerTrack").innerHTML = items + items; // duplicate for seamless loop
  }

  /* ---------------- Token cards ---------------- */
  function tokenCardHTML(t) {
    return `
    <article class="token-card" data-token="${t.id}" tabindex="0" role="button" aria-label="View ${t.name}">
      ${t.status === "featured" ? '<span class="token-badge">Featured</span>' : ""}
      <img class="token-img" src="${t.img}" alt="" />
      <div class="token-main">
        <div class="token-top">
          <div><span class="token-name">${t.name}</span> <span class="token-ticker">${t.ticker}</span></div>
          <span class="token-change ${t.change >= 0 ? "up" : "down"}">${t.change >= 0 ? "+" : ""}${t.change}%</span>
        </div>
        <div class="token-meta-row">
          <span>MCap <b>${fmtMcap(t.mcap)}</b></span>
          <span>Holders <b>${fmtK(t.holders)}</b></span>
          <span>Vol 24h <b>${fmtMcap(t.volume24h)}</b></span>
          <span>💬 <b>${t.comments}</b></span>
        </div>
        <div class="token-progress"><i style="width:${t.progress}%"></i></div>
      </div>
    </article>`;
  }

  function renderTrendingLaunches() {
    const top = [...D.tokens].sort((a, b) => b.volume24h - a.volume24h).slice(0, 4);
    $("#trendingLaunches").innerHTML = top.map(tokenCardHTML).join("");
  }

  const launchFilterMap = {
    featured: (t) => t.status === "featured",
    trending: (t) => t.status === "trending",
    new: (t) => t.status === "new",
    ending: (t) => t.status === "ending",
    recent: (t) => t.status === "recent",
  };

  function renderTokenGrid(filter = "featured") {
    const grid = $("#tokenGrid");
    const list = D.tokens.filter(launchFilterMap[filter] || (() => true));
    if (!list.length) { grid.innerHTML = `<div class="empty-state">No launches in this category yet. Check back soon or be the first to launch one.</div>`; return; }
    grid.innerHTML = list.map(tokenCardHTML).join("");
  }

  $("#launchFilters").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    $$(".chip", $("#launchFilters")).forEach(c => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    renderTokenGrid(chip.dataset.filter);
  });

  $("#launchTokenBtn").addEventListener("click", () => {
    openLaunchSheet();
  });

  function openLaunchSheet() {
    const DEFAULT_RAISE = 1; // ETH
    $("#detailContent").innerHTML = `
      <h2 style="font-family:var(--font-display);font-size:20px;margin-bottom:6px;">Launch a token</h2>
      <p style="color:var(--text-soft);font-size:13.5px;margin-bottom:18px;">Demo flow — no transaction is broadcast.</p>
      <div style="display:flex;flex-direction:column;gap:12px;">
        <label style="font-size:12px;color:var(--text-faint);">Token name
          <input placeholder="e.g. Feral Otter" style="width:100%;margin-top:6px;padding:12px;border-radius:8px;border:1px solid var(--panel-border);background:var(--bg-elevated-2);color:var(--text);" />
        </label>
        <label style="font-size:12px;color:var(--text-faint);">Ticker
          <input placeholder="e.g. $FOTT" style="width:100%;margin-top:6px;padding:12px;border-radius:8px;border:1px solid var(--panel-border);background:var(--bg-elevated-2);color:var(--text);" />
        </label>
        <label style="font-size:12px;color:var(--text-faint);">Initial liquidity
          <input type="number" min="0" step="0.01" id="launchRaise" value="${DEFAULT_RAISE}" style="width:100%;margin-top:6px;padding:12px;border-radius:8px;border:1px solid var(--panel-border);background:var(--bg-elevated-2);color:var(--text);" />
        </label>
        <div id="launchFeeBox" class="fee-box"></div>
        <button class="btn btn-primary full" id="submitLaunch">Deploy to Woodlabs-xyz</button>
      </div>`;
    openOverlay("detailSheet", "detailBackdrop");

    const raiseInput = $("#launchRaise");
    const feeBox = $("#launchFeeBox");
    const renderFee = () => {
      const { amount, fee, net } = feeBreakdown(raiseInput.value);
      feeBox.innerHTML = `
        <div class="fee-row"><span>Liquidity added</span><span>${fmtEthAmt(net)}</span></div>
        <div class="fee-row"><span>Platform fee (2%)</span><span>${fmtEthAmt(fee)}</span></div>
        <div class="fee-row fee-total"><span>You provide</span><span>${fmtEthAmt(amount)}</span></div>`;
    };
    renderFee();
    raiseInput.addEventListener("input", renderFee);

    $("#submitLaunch").addEventListener("click", () => {
      const { fee } = feeBreakdown(raiseInput.value);
      closeOverlay("detailSheet", "detailBackdrop");
      toast(`Token queued for launch — ${fmtEthAmt(fee)} platform fee (demo)`, "success");
    });
  }

  document.addEventListener("click", (e) => {
    const card = e.target.closest(".token-card");
    if (!card) return;
    const token = D.tokens.find(t => t.id === card.dataset.token);
    if (token) openTokenDetail(token);
  });

  // Custom role="button" elements (token cards) don't get free Enter/Space
  // activation from the browser the way native <button>/<a> do — wire it up.
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest('.token-card[role="button"]');
    if (!card) return;
    e.preventDefault();
    card.click();
  });

  function openTokenDetail(t) {
    const DEFAULT_SPEND = t.eth * 10; // a round-ish default buy size, in ETH
    $("#detailContent").innerHTML = `
      <div style="display:flex;gap:14px;align-items:center;margin-bottom:16px;">
        <img src="${t.img}" alt="" style="width:56px;height:56px;border-radius:14px;border:1px solid var(--panel-border);" />
        <div>
          <h2 style="font-family:var(--font-display);font-size:19px;">${t.name} <span style="color:var(--text-faint);font-family:var(--font-mono);font-size:13px;">${t.ticker}</span></h2>
          <span class="token-change ${t.change >= 0 ? "up" : "down"}">${t.change >= 0 ? "+" : ""}${t.change}% · ${timeAgo(t.launchedHoursAgo)}</span>
        </div>
      </div>
      <div class="token-meta-row" style="margin-bottom:14px;">
        <span>MCap <b>${fmtMcap(t.mcap)}</b></span>
        <span>Holders <b>${fmtK(t.holders)}</b></span>
        <span>Vol 24h <b>${fmtMcap(t.volume24h)}</b></span>
        <span>Price <b>${t.eth} ETH</b></span>
      </div>
      <div class="token-progress" style="margin-bottom:16px;"><i style="width:${t.progress}%"></i></div>
      <p style="color:var(--text-soft);font-size:13px;margin-bottom:18px;">Created by <b style="color:var(--text);">${t.creator}</b> · ${t.comments} community comments</p>
      <label style="font-size:12px;color:var(--text-faint);display:block;margin-bottom:12px;">Amount to spend
        <input type="number" min="0" step="0.001" id="apeAmount" value="${DEFAULT_SPEND.toFixed(3)}" style="width:100%;margin-top:6px;padding:12px;border-radius:8px;border:1px solid var(--panel-border);background:var(--bg-elevated-2);color:var(--text);" />
      </label>
      <div id="apeFeeBox" class="fee-box" style="margin-bottom:16px;"></div>
      <div style="display:flex;gap:10px;">
        <button class="btn btn-primary full" id="apeBtn">Ape in</button>
        <button class="btn btn-ghost-gold full" id="shareBtn">Share</button>
      </div>`;
    openOverlay("detailSheet", "detailBackdrop");

    const amountInput = $("#apeAmount");
    const feeBox = $("#apeFeeBox");
    const renderFee = () => {
      const { amount, fee, net } = feeBreakdown(amountInput.value);
      feeBox.innerHTML = `
        <div class="fee-row"><span>Goes to ${t.ticker} pool</span><span>${fmtEthAmt(net)}</span></div>
        <div class="fee-row"><span>Platform fee (2%)</span><span>${fmtEthAmt(fee)}</span></div>
        <div class="fee-row fee-total"><span>Total</span><span>${fmtEthAmt(amount)}</span></div>`;
    };
    renderFee();
    amountInput.addEventListener("input", renderFee);

    $("#apeBtn").addEventListener("click", () => {
      const { fee } = feeBreakdown(amountInput.value);
      closeOverlay("detailSheet", "detailBackdrop");
      toast(`Order placed for ${t.ticker} — ${fmtEthAmt(fee)} platform fee (demo)`, "success");
    });
    $("#shareBtn").addEventListener("click", () => toast("Link copied", "success"));
  }

  /* ---------------- Leaderboard ---------------- */
  const lbSortMap = {
    xp: (a, b) => b.xp - a.xp,
    reputation: (a, b) => b.reputation - a.reputation,
    wins: (a, b) => b.wins - a.wins,
    cult: (a, b) => (b.contribution + b.reputation) - (a.contribution + a.reputation),
    contribution: (a, b) => b.contribution - a.contribution,
  };

  function renderLeaderboard(sortKey = "xp") {
    const sorted = [...D.users].sort(lbSortMap[sortKey] || lbSortMap.xp);

    $("#top3").innerHTML = sorted.slice(0, 3).map((u, i) => `
      <div class="top3-card">
        <span class="rank-badge">${i + 1}</span>
        <img src="${u.avatar}" alt="" />
        <div class="top3-info">
          <div class="name">${u.name}</div>
          <div class="sub">Lvl ${u.level} · ${u.cult}</div>
        </div>
        <div class="top3-xp">${fmtXp(u.xp)}<div style="font-size:10px;color:var(--text-faint);">XP</div></div>
      </div>`).join("");

    $("#lbTableBody").innerHTML = sorted.map((u, i) => `
      <tr>
        <td class="lb-mono">${i + 1}</td>
        <td><div class="lb-player-cell"><img src="${u.avatar}" alt="" />${u.name}</div></td>
        <td>${u.level}</td>
        <td class="lb-mono">${fmtXp(u.xp)}</td>
        <td class="lb-mono">${u.wins}</td>
        <td class="lb-mono">${fmtXp(u.reputation)}</td>
        <td class="lb-mono">${u.rewardsEth} Ξ</td>
      </tr>`).join("");

    $("#lbCards").innerHTML = sorted.map((u, i) => `
      <div class="lb-row-card">
        <span class="rank">${i + 1}</span>
        <img src="${u.avatar}" alt="" />
        <div class="lb-row-info"><div class="name">${u.name}</div><div class="sub">Lvl ${u.level} · ${u.cult}</div></div>
        <div class="lb-row-stat"><span class="val">${fmtXp(u.xp)}</span><span class="lbl">XP</span></div>
      </div>`).join("");
  }

  $("#lbFilters").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    $$(".chip", $("#lbFilters")).forEach(c => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    renderLeaderboard(chip.dataset.filter);
  });

  function renderHomeLeaderboard() {
    const sorted = [...D.users].sort(lbSortMap.xp).slice(0, 5);
    // Distinct class from the full leaderboard page's `.lb-cards` — that one is
    // deliberately hidden on desktop in favor of a table, but this is just a
    // homepage preview strip that should stay visible at every width.
    $("#homeLeaderboard").innerHTML = `<div class="lb-preview-cards">${sorted.map((u, i) => `
      <div class="lb-row-card">
        <span class="rank">${i + 1}</span>
        <img src="${u.avatar}" alt="" />
        <div class="lb-row-info"><div class="name">${u.name}</div><div class="sub">Lvl ${u.level} · ${u.cult}</div></div>
        <div class="lb-row-stat"><span class="val">${fmtXp(u.xp)}</span><span class="lbl">XP</span></div>
      </div>`).join("")}</div>`;
  }

  /* ---------------- Cult / PvP ---------------- */
  function battleCardHTML(b, live) {
    const total = live ? b.scoreA + b.scoreB : 1;
    const pctA = live ? Math.round((b.scoreA / total) * 100) : 50;
    return `
    <div class="battle-card ${live ? "" : "upcoming"}">
      <div class="battle-live"><span class="dot"></span>${live ? `LIVE · ends in ${b.endsInMin}m` : `Starts in ${Math.floor(b.startsInMin / 60)}h ${b.startsInMin % 60}m`}</div>
      <div class="battle-sides">
        <div class="battle-side"><div class="name">${b.a}</div>${live ? `<div class="score">${b.scoreA}</div>` : ""}</div>
        <div class="battle-vs">VS</div>
        <div class="battle-side"><div class="name">${b.b}</div>${live ? `<div class="score">${b.scoreB}</div>` : ""}</div>
      </div>
      ${live ? `<div class="battle-bar"><i class="a" style="width:${pctA}%"></i><i class="b" style="width:${100 - pctA}%"></i></div>
      <div class="battle-foot"><span>${b.viewers.toLocaleString()} watching</span><span>Cult PvP</span></div>` :
      `<button class="btn btn-ghost-gold">Set reminder</button>`}
    </div>`;
  }

  function renderBattles() {
    $("#homeBattles").innerHTML = D.activeBattles.map(b => battleCardHTML(b, true)).join("");
    $("#activeBattles").innerHTML = D.activeBattles.map(b => battleCardHTML(b, true)).join("") || `<div class="empty-state">No battles live right now. Check upcoming below.</div>`;
    $("#upcomingBattles").innerHTML = D.upcomingBattles.map(b => battleCardHTML(b, false)).join("");
  }

  function renderCultLeaderboard() {
    $("#cultLeaderboard").innerHTML = D.cults.map(c => `
      <div class="cult-row" style="background:${c.banner};">
        <span class="rank">#${c.rank}</span>
        <div class="cult-row-info">
          <div class="name">${c.name}</div>
          <div class="sub">${c.members} members · ${c.wins}W-${c.losses}L</div>
        </div>
        <div class="cult-row-stat">${fmtXp(c.power)}<div style="font-size:10px;color:var(--text-faint);text-transform:uppercase;">Power</div></div>
      </div>`).join("");
  }

  $("#joinCultBtn").addEventListener("click", () => toast("Cult roster opened (demo)", "success"));
  $("#createCultBtn").addEventListener("click", () => toast("Cult creation requires 500 rep (demo)"));

  /* ---------------- Forum ---------------- */
  function postCardHTML(p) {
    return `
    <article class="post-card" data-post="${p.id}">
      <div class="post-head">
        <img src="${p.avatar}" alt="" />
        <span class="post-author">${p.author}</span>
        <span class="post-rep">★ ${fmtXp(p.rep)}</span>
        <span class="post-time">${p.time}</span>
      </div>
      <h3 class="post-title">${p.title}</h3>
      <p class="post-preview">${p.preview}</p>
      <div class="post-tags">${p.tags.map(t => `<span class="post-tag">${t}</span>`).join("")}</div>
      <div class="post-actions">
        <div class="vote-group">
          <button class="vote-btn is-up" data-vote="up" aria-label="Upvote" aria-pressed="false">▲</button>
          <span class="vote-count">${p.upvotes}</span>
          <button class="vote-btn is-down" data-vote="down" aria-label="Downvote" aria-pressed="false">▼</button>
        </div>
        <button class="comment-btn" data-comments="${p.id}">💬 ${p.comments} comments</button>
      </div>
    </article>`;
  }

  function renderHomeForum() {
    $("#homeForum").innerHTML = D.posts.slice(0, 3).map(postCardHTML).join("");
  }

  function renderForum(cat = "all") {
    const list = cat === "all" ? D.posts : D.posts.filter(p => p.tags.includes(cat));
    $("#forumPosts").innerHTML = list.length ? list.map(postCardHTML).join("") : `<div class="empty-state">No posts in this category yet. Start the conversation.</div>`;
    $("#sideCommunities").innerHTML = D.communities.map(c => `<li><span>${c.name}</span><span>${fmtK(c.members)}</span></li>`).join("");
  }

  $("#forumCategories").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    $$(".chip", $("#forumCategories")).forEach(c => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    renderForum(chip.dataset.cat);
  });

  // Voting (event delegation, works for home + forum lists)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".vote-btn");
    if (!btn) return;
    const group = btn.closest(".vote-group");
    const countEl = $(".vote-count", group);
    const up = $(".is-up", group), down = $(".is-down", group);
    let count = parseInt(countEl.textContent, 10);
    // Capture prior state before mutating classes — checking after removal
    // always reads false, which under-counts a direct down->up (or up->down) flip.
    const wasUp = up.classList.contains("active");
    const wasDown = down.classList.contains("active");
    if (btn.dataset.vote === "up") {
      if (wasUp) { up.classList.remove("active"); count--; }
      else { up.classList.add("active"); down.classList.remove("active"); count += wasDown ? 2 : 1; }
    } else {
      if (wasDown) { down.classList.remove("active"); count++; }
      else { down.classList.add("active"); up.classList.remove("active"); count -= wasUp ? 2 : 1; }
    }
    countEl.textContent = count;
    up.setAttribute("aria-pressed", String(up.classList.contains("active")));
    down.setAttribute("aria-pressed", String(down.classList.contains("active")));
  });

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-comments]");
    if (!btn) return;
    const post = D.posts.find(p => p.id === btn.dataset.comments);
    if (post) openComments(post);
  });

  function openComments(post) {
    const list = D.comments[post.id] || [];
    $("#commentsContent").innerHTML = `
      <h3 style="font-family:var(--font-display);font-size:16px;margin-bottom:4px;">${post.title}</h3>
      <p style="color:var(--text-faint);font-size:12px;margin-bottom:16px;">${post.comments} comments</p>
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${list.length ? list.map(c => `
          <div style="display:flex;gap:10px;">
            <img src="${c.avatar}" alt="" style="width:30px;height:30px;border-radius:100px;flex-shrink:0;" />
            <div>
              <div style="font-size:13px;"><b>${c.author}</b> <span style="color:var(--text-faint);font-size:11px;">${c.time}</span></div>
              <p style="font-size:13.5px;color:var(--text-soft);margin-top:3px;line-height:1.45;">${c.body}</p>
              <span style="font-size:11px;color:var(--text-faint);font-family:var(--font-mono);">▲ ${c.upvotes}</span>
            </div>
          </div>`).join("") : `<div class="empty-state">No comments yet. Be the first to reply.</div>`}
      </div>`;
    openOverlay("commentsSheet", "commentsBackdrop");
  }

  /* ---------------- Featured creators ---------------- */
  function renderFeaturedCreators() {
    const top = [...D.users].sort((a, b) => b.reputation - a.reputation).slice(0, 6);
    $("#featuredCreators").innerHTML = top.map(u => `
      <div class="creator-chip">
        <img src="${u.avatar}" alt="" />
        <div class="name">${u.name}</div>
      </div>`).join("");
  }

  /* ---------------- Profile ---------------- */
  function renderProfile() {
    const p = D.profile;
    $("#profileName").textContent = p.name;
    $("#profileBio").textContent = p.bio;
    $("#profileSocials").innerHTML = `
      <a href="${p.socials.x}" target="_blank" rel="noopener" aria-label="X profile">𝕏</a>
      <a href="${p.socials.telegram}" target="_blank" rel="noopener" aria-label="Telegram profile">✈️</a>
      <a href="${p.socials.discord}" target="_blank" rel="noopener" aria-label="Discord profile">🎮</a>`;

    $("#profileStats").innerHTML = `
      <div class="pstat"><div class="val">${p.level}</div><div class="lbl">Level</div></div>
      <div class="pstat"><div class="val">${fmtXp(p.xp)}</div><div class="lbl">XP</div></div>
      <div class="pstat"><div class="val">${fmtXp(p.reputation)}</div><div class="lbl">Reputation</div></div>
      <div class="pstat"><div class="val">${p.joinedCult}</div><div class="lbl">Cult</div></div>`;

    const me = D.users[0];
    $("#profilePvp").innerHTML = `
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:14px;margin-bottom:10px;">
        <span class="text-lime">${me.wins}W</span><span style="color:var(--text-faint);">${me.losses}L</span>
        <span>${Math.round((me.wins / (me.wins + me.losses)) * 100)}% WR</span>
      </div>
      <p style="font-size:12.5px;color:var(--text-faint);">Wallet ${p.wallet} · ${p.joined}</p>`;

    $("#profileBadges").innerHTML = D.badges.map(b => `
      <div class="badge-item"><div class="ic">${b.icon}</div><div class="lbl">${b.label}</div></div>`).join("");

    $("#profileLaunches").innerHTML = p.launches.map(l => `
      <div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px dashed var(--panel-border);font-size:13px;">
        <span>${l.name} <span style="color:var(--text-faint);font-family:var(--font-mono);">${l.ticker}</span></span>
        <span style="color:${l.status === "Live" ? "var(--lime)" : "var(--text-faint)"};">${l.status}</span>
      </div>`).join("");

    $("#profileForumActivity").innerHTML = p.forumActivity.map(a => `
      <div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px dashed var(--panel-border);font-size:13px;">
        <span>${a.type}: ${a.title}</span>
        <span style="color:var(--text-faint);flex-shrink:0;">${a.time} · ▲${a.upvotes}</span>
      </div>`).join("");
  }

  /* ---------------- Lazy render per view (perf: render once, cache) ---------------- */
  const rendered = new Set();
  function lazyRender(view) {
    if (rendered.has(view)) return;
    rendered.add(view);
    if (view === "home") {
      renderHeroStats(); renderTicker(); renderTrendingLaunches(); renderBattles();
      renderHomeForum(); renderHomeLeaderboard(); renderFeaturedCreators();
    }
    if (view === "explore") renderTokenGrid("featured");
    if (view === "leaderboard") renderLeaderboard("xp");
    if (view === "cult") { renderBattles(); renderCultLeaderboard(); }
    if (view === "forum") renderForum("all");
    if (view === "profile") renderProfile();
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    const initial = location.hash.replace("#", "") || "home";
    goTo(initial, { closeOverlays: false });
    // simulate a little async freshness on first load
    setTimeout(() => toast("Welcome to Woodlabs-xyz — demo data loaded"), 700);
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
