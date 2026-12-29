(function () {
  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
  }

  // Copy helper
  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(okMsg),
        () => fallbackCopy(text, okMsg)
      );
    } else {
      fallbackCopy(text, okMsg);
    }
  }
  function fallbackCopy(text, okMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    showToast(ok ? okMsg : "텍스트를 길게 눌러 복사해 주세요");
  }

  // Music toggle
  const bgm = document.getElementById("bgm");
  const musicBtn = document.getElementById("musicBtn");
  const musicLabel = document.getElementById("musicLabel");
  function updateMusicUI(playing) {
    musicBtn.classList.toggle("playing", playing);
    musicLabel.textContent = playing ? "Playing" : "Music";
  }
  musicBtn.addEventListener("click", () => {
    if (bgm.paused) {
      bgm.play().then(
        () => updateMusicUI(true),
        () => showToast("한 번 더 눌러 음악을 재생해 주세요")
      );
    } else {
      bgm.pause();
      updateMusicUI(false);
    }
  });
  bgm.addEventListener("play", () => updateMusicUI(true));
  bgm.addEventListener("pause", () => updateMusicUI(false));

  // January 2027 Calendar (Jan 1 = Friday)
  const calGrid = document.getElementById("calGrid");
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  days.forEach((d, idx) => {
    const el = document.createElement("div");
    el.className = "cal-head" + (idx === 0 ? " sun" : idx === 6 ? " sat" : "");
    el.textContent = d;
    calGrid.appendChild(el);
  });
  const startDow = 5;
  for (let i = 0; i < startDow; i++) {
    const empty = document.createElement("div");
    empty.className = "cal-cell";
    calGrid.appendChild(empty);
  }
  for (let day = 1; day <= 31; day++) {
    const dow = (startDow + day - 1) % 7;
    const cell = document.createElement("div");
    let cls = "cal-cell";
    if (day === 30) {
      cls += " d-day";
    } else if (day === 1 || dow === 0) {
      cls += " sun";
    } else if (dow === 6) {
      cls += " sat";
    }
    cell.className = cls;
    const span = document.createElement("span");
    span.textContent = String(day);
    cell.appendChild(span);
    calGrid.appendChild(cell);
  }

  // Countdown to 2027-01-30 12:10:00 KST
  const targetMs = new Date("2027-01-30T12:10:00+09:00").getTime();
  const cdDay = document.getElementById("cdDay");
  const cdHour = document.getElementById("cdHour");
  const cdMin = document.getElementById("cdMin");
  const cdSec = document.getElementById("cdSec");
  const ddayCaption = document.getElementById("ddayCaption");
  const pad = (n) => String(n).padStart(2, "0");

  function tickCountdown() {
    const now = Date.now();
    const diff = targetMs - now;
    const abs = Math.abs(diff);
    const d = Math.floor(abs / 86400000);
    const h = Math.floor((abs % 86400000) / 3600000);
    const m = Math.floor((abs % 3600000) / 60000);
    const s = Math.floor((abs % 60000) / 1000);
    cdDay.textContent = String(d);
    cdHour.textContent = pad(h);
    cdMin.textContent = pad(m);
    cdSec.textContent = pad(s);

    const dayDiff = Math.ceil(
      (new Date("2027-01-30T00:00:00+09:00").getTime() - new Date(new Date().toDateString()).getTime()) / 86400000
    );
    if (diff > 0) {
      const remain = Math.max(0, Math.ceil(diff / 86400000));
      ddayCaption.innerHTML = `고현승 ♥ 박지원의 결혼식이 <strong>${remain}일</strong> 남았습니다.`;
    } else if (dayDiff === 0) {
      ddayCaption.innerHTML = `오늘은 <strong>고현승 ♥ 박지원</strong>의 결혼식 날입니다.`;
    } else {
      ddayCaption.innerHTML = `고현승 ♥ 박지원의 결혼식으로부터 <strong>${d}일</strong>이 지났습니다.`;
    }
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  // Gallery (18 photos)
  const totalPhotos = 18;
  const photos = Array.from({ length: totalPhotos }, (_, i) => `assets/gallery-${String(i + 1).padStart(2, "0")}.webp`);
  const galleryGrid = document.getElementById("galleryGrid");
  photos.forEach((src, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gallery-item";
    btn.setAttribute("aria-label", `웨딩 사진 ${i + 1} 크게 보기`);
    const img = document.createElement("img");
    img.src = src;
    img.alt = `Photo ${i + 1}`;
    img.loading = i < 6 ? "eager" : "lazy";
    btn.appendChild(img);
    btn.addEventListener("click", () => openLightbox(i));
    galleryGrid.appendChild(btn);
  });

  // Lightbox
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCounter = document.getElementById("lbCounter");
  let currentIndex = 0;

  function showSlide(idx) {
    currentIndex = (idx + totalPhotos) % totalPhotos;
    lbImg.src = photos[currentIndex];
    lbCounter.textContent = `${currentIndex + 1} / ${totalPhotos}`;
  }
  function openLightbox(idx) {
    showSlide(idx);
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }
  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("lbPrev").addEventListener("click", (e) => { e.stopPropagation(); showSlide(currentIndex - 1); });
  document.getElementById("lbNext").addEventListener("click", (e) => { e.stopPropagation(); showSlide(currentIndex + 1); });
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.id === "lbStage") closeLightbox();
  });
  let touchStartX = null;
  document.getElementById("lbStage").addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  document.getElementById("lbStage").addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) showSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
    touchStartX = null;
  }, { passive: true });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showSlide(currentIndex - 1);
    if (e.key === "ArrowRight") showSlide(currentIndex + 1);
  });

  // Address copy & T MAP
  document.getElementById("copyAddrBtn").addEventListener("click", () => {
    copyText("경기 수원시 권선구 세화로 218", "주소가 복사되었습니다");
  });
  document.getElementById("tmapBtn").addEventListener("click", () => {
    copyText("경기 수원시 권선구 세화로 218 파티웨딩유", "티맵 검색용 주소가 복사되었습니다");
  });

  // Account accordions
  const groups = [
    {
      title: "신랑 측",
      accounts: [
        { relation: "신랑", holder: "고현승", bank: "토스뱅크", number: "1000-4519-4314", masked: "****-****-****" },
        { relation: "아버지", holder: "고태준", bank: "우리은행", number: "030-233291-12-201", masked: "***-******-**-***" },
        { relation: "어머니", holder: "강영순", bank: "NH농협", number: "527019-52-214755", masked: "******-**-******" }
      ]
    },
    {
      title: "신부 측",
      accounts: [
        { relation: "신부", holder: "박지원", bank: "우리은행", number: "1002-566-425196", masked: "****-***-******" },
        { relation: "아버지", holder: "박병설", bank: "신한은행", number: "110-219-793999", masked: "***-***-******" },
        { relation: "어머니", holder: "김주란", bank: "국민은행", number: "674302-94-100953", masked: "******-**-******" }
      ]
    }
  ];

  const accordionWrap = document.getElementById("accordionWrap");
  groups.forEach((group) => {
    const item = document.createElement("div");
    item.className = "acc-item";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "acc-trigger";
    trigger.innerHTML = `<span>${group.title}</span><span class="chevron">▼</span>`;
    trigger.addEventListener("click", () => item.classList.toggle("open"));

    const body = document.createElement("div");
    body.className = "acc-body";

    group.accounts.forEach((acc) => {
      let revealed = false;
      const row = document.createElement("div");
      row.className = "acc-row";

      const info = document.createElement("div");
      info.className = "acc-info";
      info.innerHTML = `<div class="rel">${acc.relation}</div><div class="holder">${acc.holder}</div>`;
      const numEl = document.createElement("div");
      numEl.className = "num";
      numEl.textContent = `${acc.bank} ${acc.masked}`;
      info.appendChild(numEl);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "acc-btn";
      btn.textContent = "계좌 보기";
      btn.addEventListener("click", () => {
        if (!revealed) {
          revealed = true;
          numEl.textContent = `${acc.bank} ${acc.number}`;
          btn.textContent = "복사";
        } else {
          copyText(`${acc.bank} ${acc.number}`, `${acc.holder}님 계좌번호가 복사되었습니다`);
        }
      });

      row.appendChild(info);
      row.appendChild(btn);
      body.appendChild(row);
    });

    item.appendChild(trigger);
    item.appendChild(body);
    accordionWrap.appendChild(item);
  });

  // Snow particle animation
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width || window.innerWidth;
    h = rect.height || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const flakes = Array.from({ length: 28 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1.5 + Math.random() * 2.3,
    vy: 0.35 + Math.random() * 0.55,
    vx: (Math.random() - 0.5) * 0.35,
    a: 0.38 + Math.random() * 0.45
  }));

  function animateSnow() {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.y * 0.015) * 0.15;
      if (f.y > h + 6) {
        f.y = -6;
        f.x = Math.random() * w;
      }
      if (f.x > w + 6) f.x = -6;
      if (f.x < -6) f.x = w + 6;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.a})`;
      ctx.fill();
    }
    requestAnimationFrame(animateSnow);
  }
  animateSnow();
})();
