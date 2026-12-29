"use strict";

document.addEventListener("DOMContentLoaded", () => {
  let gift = window.loadGiftData();
  let enteredPin = "";
  let timerInterval = null;

  // 1. Фоновый снег на бархате
  const snowCvs = document.querySelector("[data-snow-canvas]");
  if (snowCvs) {
    const sCtx = snowCvs.getContext("2d");
    const resizeSnow = () => { snowCvs.width = window.innerWidth; snowCvs.height = window.innerHeight; };
    resizeSnow();
    window.addEventListener("resize", resizeSnow);
    const flakes = Array.from({ length: 48 }, () => ({
      x: Math.random() * snowCvs.width,
      y: Math.random() * snowCvs.height,
      r: 1 + Math.random() * 2.2,
      s: 0.35 + Math.random() * 0.75,
      d: Math.random() * Math.PI * 2
    }));
    const drawSnow = () => {
      sCtx.clearRect(0, 0, snowCvs.width, snowCvs.height);
      sCtx.fillStyle = "rgba(247, 227, 181, 0.42)";
      flakes.forEach((f) => {
        f.y += f.s;
        f.x += Math.sin(f.d) * 0.35;
        f.d += 0.015;
        if (f.y > snowCvs.height) { f.y = -6; f.x = Math.random() * snowCvs.width; }
        sCtx.beginPath();
        sCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        sCtx.fill();
      });
      requestAnimationFrame(drawSnow);
    };
    drawSnow();
  }

  // 2. 3D-параллакс при наклоне iPhone
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma === null || e.beta === null) return;
    const rx = Math.max(-8, Math.min(8, (e.beta - 45) * 0.18));
    const ry = Math.max(-8, Math.min(8, e.gamma * 0.18));
    document.querySelectorAll("[data-tilt-card]").forEach((el) => {
      el.style.transform = `perspective(900px) rotateX(${-rx}deg) rotateY(${ry}deg)`;
    });
  });

  // 3. Кодовый замок сейфа (0607)
  const dots = Array.from(document.querySelectorAll("[data-pin-dots] span"));
  const pinErr = document.querySelector("[data-pin-error]");

  const updateDots = () => {
    dots.forEach((d, idx) => d.classList.toggle("is-filled", idx < enteredPin.length));
  };

  const unlockVault = () => {
    if (navigator.vibrate) navigator.vibrate([40, 30, 80]);
    document.querySelector("[data-safe-gate]").hidden = true;
    document.querySelector("[data-vault-content]").hidden = false;
    document.querySelector("[data-lock-badge]").textContent = "🔓 Открыто";
    renderVault();
  };

  document.querySelectorAll("[data-digit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (enteredPin.length >= 4) return;
      if (navigator.vibrate) navigator.vibrate(15);
      pinErr.hidden = true;
      enteredPin += btn.dataset.digit;
      updateDots();
      if (enteredPin.length === 4) {
        if (enteredPin === String(gift.pin)) {
          setTimeout(unlockVault, 220);
        } else {
          if (navigator.vibrate) navigator.vibrate([80, 50, 80]);
          pinErr.hidden = false;
          setTimeout(() => { enteredPin = ""; updateDots(); }, 450);
        }
      }
    });
  });

  document.querySelector("[data-key-clear]")?.addEventListener("click", () => { enteredPin = ""; pinErr.hidden = true; updateDots(); });
  document.querySelector("[data-key-back]")?.addEventListener("click", () => { enteredPin = enteredPin.slice(0, -1); pinErr.hidden = true; updateDots(); });

  const syncNames = () => {
    document.querySelectorAll("[data-recipient-name]").forEach((el) => { el.textContent = gift.recipient || "Пипа"; });
    const h = document.querySelector("[data-hero-headline]");
    if (h) h.textContent = gift.headline;
  };
  syncNames();
  function renderVault() {
    syncNames();

    // 4. Живой таймер любви
    const updateTimer = () => {
      const start = new Date(`${gift.startDate || "2026-07-06"}T00:00:00`).getTime();
      const diff = Math.max(0, Date.now() - start);
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      document.querySelector("[data-t-days]").textContent = String(days);
      document.querySelector("[data-t-hours]").textContent = String(hours).padStart(2, "0");
      document.querySelector("[data-t-mins]").textContent = String(mins).padStart(2, "0");
      document.querySelector("[data-t-secs]").textContent = String(secs).padStart(2, "0");
    };
    updateTimer();
    clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);

    // 5. Двусторонние 3D-полароиды
    const pGrid = document.querySelector("[data-polaroid-grid]");
    pGrid.replaceChildren();
    (gift.photos || []).forEach((item) => {
      const card = document.createElement("div");
      card.className = "polaroid-card";
      card.addEventListener("click", () => card.classList.toggle("is-flipped"));

      const inner = document.createElement("div");
      inner.className = "polaroid-inner";

      const front = document.createElement("div");
      front.className = "polaroid-front";
      const photoBox = document.createElement("div");
      photoBox.className = "polaroid-photo";
      if (item.src) {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.title || "Наше фото";
        photoBox.appendChild(img);
      } else {
        photoBox.textContent = "📸";
        photoBox.style.fontSize = "44px";
      }
      const cap = document.createElement("div");
      cap.className = "polaroid-caption";
      const tSpan = document.createElement("span");
      tSpan.textContent = item.title || "Наш момент";
      const dSpan = document.createElement("span");
      dSpan.className = "polaroid-date";
      dSpan.textContent = item.date || "2026";
      cap.append(tSpan, dSpan);
      front.append(photoBox, cap);

      const back = document.createElement("div");
      back.className = "polaroid-back";
      const noteP = document.createElement("p");
      noteP.textContent = item.note || "Секретная записка к этому дню ✨";
      const hintS = document.createElement("small");
      hintS.textContent = "Нажми, чтобы вернуть фото";
      back.append(noteP, hintS);

      inner.append(front, back);
      card.appendChild(inner);
      pGrid.appendChild(card);
    });

    // 6. Бокал шампанского — Загадай желание на 2027
    const holdBtn = document.querySelector("[data-hold-wish]");
    const wishInput = document.querySelector("[data-wish-input]");
    const wishSealed = document.querySelector("[data-wish-sealed]");
    const liquid = document.querySelector("[data-liquid-level]");
    const bubblesBox = document.querySelector("[data-bubbles-layer]");

    const savedWish = localStorage.getItem("newyear_wish_2027");
    if (savedWish && wishSealed) {
      wishSealed.textContent = `🥂 Запечатано в 2027 год: «${savedWish}»`;
      wishSealed.hidden = false;
    }

    let holdTimer = null;
    let level = 35;
    const startHold = () => {
      holdTimer = setInterval(() => {
        level = Math.min(92, level + 4);
        if (liquid) liquid.style.height = `${level}%`;
        const b = document.createElement("span");
        b.className = "bubble-dot";
        b.style.left = `${10 + Math.random() * 32}px`;
        bubblesBox?.appendChild(b);
        setTimeout(() => b.remove(), 1200);
        if (level >= 92) {
          clearInterval(holdTimer);
          const txt = wishInput?.value.trim() || "Счастья, любви и наших путешествий в 2027 году!";
          localStorage.setItem("newyear_wish_2027", txt);
          if (wishSealed) {
            wishSealed.textContent = `🥂 Запечатано в 2027 год: «${txt}»`;
            wishSealed.hidden = false;
          }
          if (navigator.vibrate) navigator.vibrate([40, 40, 100]);
        }
      }, 80);
    };
    const stopHold = () => { clearInterval(holdTimer); };
    holdBtn?.addEventListener("pointerdown", startHold);
    holdBtn?.addEventListener("pointerup", stopHold);
    holdBtn?.addEventListener("pointerleave", stopHold);

    // 7. Стираемые пальцем золотые купоны (Canvas Scratch)
    const cGrid = document.querySelector("[data-coupons-grid]");
    cGrid.replaceChildren();
    (gift.coupons || []).forEach((text, idx) => {
      const card = document.createElement("div");
      card.className = "coupon-card";
      const tag = document.createElement("span");
      tag.className = "coupon-tag";
      tag.textContent = `Золотой билет №${idx + 1}`;
      const body = document.createElement("div");
      body.className = "coupon-text";
      body.textContent = text;

      const cvs = document.createElement("canvas");
      cvs.className = "scratch-canvas";
      cvs.width = 300;
      cvs.height = 140;
      const ctx = cvs.getContext("2d");
      const grad = ctx.createLinearGradient(0, 0, 300, 140);
      grad.addColorStop(0, "#f3dca6");
      grad.addColorStop(0.5, "#cfa552");
      grad.addColorStop(1, "#e8cb88");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 300, 140);
      ctx.fillStyle = "#1b1812";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("✨ Потри пальцем, чтобы открыть ✨", 150, 75);

      let scratching = false;
      const scratchAt = (e) => {
        if (!scratching) return;
        const rect = cvs.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 300;
        const y = ((e.clientY - rect.top) / rect.height) * 140;
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.fill();
      };
      cvs.addEventListener("pointerdown", (e) => { scratching = true; scratchAt(e); });
      cvs.addEventListener("pointermove", scratchAt);
      window.addEventListener("pointerup", () => { scratching = false; });

      card.append(tag, body, cvs);
      cGrid.appendChild(card);
    });

    // 8. Конверт с сургучной печатью
    const letterEl = document.querySelector("[data-letter-body]");
    if (letterEl) letterEl.textContent = gift.letter || "";
  }
  // 9. Сургучная печать и золотой салют
  const waxBtn = document.querySelector("[data-wax-seal]");
  const letterSheet = document.querySelector("[data-letter-sheet]");
  const fwCvs = document.querySelector("[data-fireworks-canvas]");

  const launchFireworks = () => {
    if (!fwCvs) return;
    fwCvs.width = window.innerWidth;
    fwCvs.height = window.innerHeight;
    const fCtx = fwCvs.getContext("2d");
    const particles = [];
    const colors = ["#f7e3b5", "#e5c687", "#fbbf24", "#ffffff", "#fda4af"];

    for (let burst = 0; burst < 5; burst++) {
      const cx = fwCvs.width * (0.2 + Math.random() * 0.6);
      const cy = fwCvs.height * (0.18 + Math.random() * 0.35);
      for (let i = 0; i < 42; i++) {
        const ang = (Math.PI * 2 * i) / 42;
        const spd = 1.5 + Math.random() * 4.5;
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          alpha: 1,
          col: colors[i % colors.length]
        });
      }
    }

    const animFw = () => {
      fCtx.clearRect(0, 0, fwCvs.width, fwCvs.height);
      let alive = false;
      particles.forEach((p) => {
        if (p.alpha <= 0.02) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.alpha -= 0.014;
        fCtx.globalAlpha = Math.max(0, p.alpha);
        fCtx.fillStyle = p.col;
        fCtx.beginPath();
        fCtx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
        fCtx.fill();
      });
      fCtx.globalAlpha = 1;
      if (alive) requestAnimationFrame(animFw);
      else fCtx.clearRect(0, 0, fwCvs.width, fwCvs.height);
    };
    animFw();
  };

  waxBtn?.addEventListener("click", () => {
    if (navigator.vibrate) navigator.vibrate([50, 30, 120]);
    waxBtn.hidden = true;
    if (letterSheet) letterSheet.hidden = false;
    launchFireworks();
  });

  // 10. Скрытая мобильная админ-панель (7 тапов по ❄ + пароль pompeo2027)
  let adminSecret = null;
  let tapCount = 0;
  let tapTimer = null;

  const adminModal = document.querySelector("[data-admin-modal]");
  const adminBackdrop = document.querySelector("[data-admin-backdrop]");
  const loginForm = document.querySelector("[data-admin-login-form]");
  const adminMount = document.querySelector("[data-admin-mount]");
  const adminTpl = document.querySelector("[data-admin-template]");
  const logoutBtn = document.querySelector("[data-admin-logout]");
  const adminErr = document.querySelector("[data-admin-error]");
  const adminPass = document.querySelector("[data-admin-pass]");

  const sha256Hex = async (str) => {
    const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  const compressPhoto = (file) => new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 900 / Math.max(img.width, img.height));
        const cvs = document.createElement("canvas");
        cvs.width = Math.round(img.width * scale);
        cvs.height = Math.round(img.height * scale);
        cvs.getContext("2d").drawImage(img, 0, 0, cvs.width, cvs.height);
        resolve(cvs.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => resolve("");
      img.src = e.target.result;
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });

  const closeAdmin = () => {
    adminModal.hidden = true;
    adminBackdrop.hidden = true;
  };

  const destroyAdminDom = () => {
    adminSecret = null;
    adminMount.replaceChildren();
    loginForm.hidden = false;
    logoutBtn.hidden = true;
  };

  document.querySelector("[data-secret-trigger]")?.addEventListener("click", () => {
    tapCount += 1;
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => { tapCount = 0; }, 3000);
    if (tapCount >= 7) {
      tapCount = 0;
      adminModal.hidden = false;
      adminBackdrop.hidden = false;
      if (!adminSecret) destroyAdminDom();
    }
  });

  document.querySelector("[data-close-admin]")?.addEventListener("click", closeAdmin);
  adminBackdrop?.addEventListener("click", closeAdmin);
  logoutBtn?.addEventListener("click", destroyAdminDom);
  const renderAdminWorkspace = () => {
    adminMount.replaceChildren(adminTpl.content.cloneNode(true));
    loginForm.hidden = true;
    logoutBtn.hidden = false;

    const photoList = adminMount.querySelector("[data-admin-photo-list]");
    const renderPhotoRows = () => {
      photoList.replaceChildren();
      (gift.photos || []).forEach((p, idx) => {
        const row = document.createElement("div");
        row.className = "admin-photo-item";

        const top = document.createElement("div");
        top.className = "admin-photo-top";
        if (p.src) {
          const im = document.createElement("img");
          im.src = p.src;
          top.appendChild(im);
        }
        const tInp = document.createElement("input");
        tInp.className = "velvet-input";
        tInp.value = p.title || "";
        tInp.placeholder = "Название момента";
        tInp.addEventListener("change", () => { p.title = tInp.value.trim(); window.saveGiftData(gift); renderVault(); });

        const delB = document.createElement("button");
        delB.type = "button";
        delB.className = "btn-outline btn-warn";
        delB.textContent = "✕";
        delB.addEventListener("click", () => {
          gift.photos.splice(idx, 1);
          window.saveGiftData(gift);
          renderPhotoRows();
          renderVault();
        });
        top.append(tInp, delB);

        const dInp = document.createElement("input");
        dInp.className = "velvet-input";
        dInp.value = p.date || "";
        dInp.placeholder = "Дата (напр. 14.08.2026)";
        dInp.addEventListener("change", () => { p.date = dInp.value.trim(); window.saveGiftData(gift); renderVault(); });

        const nInp = document.createElement("input");
        nInp.className = "velvet-input";
        nInp.value = p.note || "";
        nInp.placeholder = "Секретная записка на обороте фото";
        nInp.addEventListener("change", () => { p.note = nInp.value.trim(); window.saveGiftData(gift); renderVault(); });

        row.append(top, dInp, nInp);
        photoList.appendChild(row);
      });
    };
    renderPhotoRows();

    adminMount.querySelector("[data-upload-photos]")?.addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length || !adminSecret) return;
      const statusEl = adminMount.querySelector("[data-upload-status]");
      statusEl.textContent = `Сжимаем фото (${files.length} шт.)...`;
      for (const file of files) {
        const src = await compressPhoto(file);
        if (src) {
          gift.photos.unshift({
            id: "ph-" + Date.now() + Math.random().toString(16).slice(2, 6),
            title: "Наш момент",
            date: "2026",
            note: "Нажми на кнопку ниже, чтобы поменять подпись ✨",
            src
          });
        }
      }
      window.saveGiftData(gift);
      statusEl.textContent = `Готово! Загружено фото: ${files.length} шт.`;
      renderPhotoRows();
      if (!document.querySelector("[data-vault-content]").hidden) renderVault();
    });

    const sForm = adminMount.querySelector("[data-settings-form]");
    sForm.elements.recipient.value = gift.recipient || "Пипа";
    sForm.elements.pin.value = gift.pin || "0607";
    sForm.elements.startDate.value = gift.startDate || "2026-07-06";
    sForm.elements.headline.value = gift.headline || "";
    sForm.elements.coupons.value = (gift.coupons || []).join("\n");
    sForm.elements.letter.value = gift.letter || "";

    sForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!adminSecret) return;
      const fd = new FormData(sForm);
      gift.recipient = String(fd.get("recipient") || "Пипа").trim();
      gift.pin = String(fd.get("pin") || "0607").trim();
      gift.startDate = String(fd.get("startDate") || "2026-07-06");
      gift.headline = String(fd.get("headline") || "").trim();
      gift.coupons = String(fd.get("coupons") || "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 5);
      gift.letter = String(fd.get("letter") || "").trim();
      window.saveGiftData(gift);
      syncNames();
      if (!document.querySelector("[data-vault-content]").hidden) renderVault();
      alert("Настройки подарка сохранены!");
    });

    adminMount.querySelector("[data-export-js]")?.addEventListener("click", () => {
      if (!adminSecret) return;
      const content = `"use strict";\n\nwindow.DEFAULT_GIFT_DATA = ${JSON.stringify(gift, null, 2)};\n\nwindow.loadGiftData = () => structuredClone(window.DEFAULT_GIFT_DATA);\nwindow.saveGiftData = () => {};\n`;
      const blob = new Blob([content], { type: "application/javascript" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "gift-data.js";
      a.click();
    });

    adminMount.querySelector("[data-reset-gift]")?.addEventListener("click", () => {
      if (!adminSecret || !confirm("Сбросить фото и тексты к исходным?")) return;
      localStorage.removeItem("newyear_safe_v1");
      localStorage.removeItem("newyear_wish_2027");
      gift = window.loadGiftData();
      renderAdminWorkspace();
      if (!document.querySelector("[data-vault-content]").hidden) renderVault();
    });
  };

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const lockUntil = Number(sessionStorage.getItem("ny_lock_until") || 0);
    if (Date.now() < lockUntil) {
      adminErr.textContent = `Подожди ${Math.ceil((lockUntil - Date.now()) / 1000)} сек.`;
      adminErr.hidden = false;
      return;
    }
    const h = await sha256Hex(adminPass.value);
    const ok = await sha256Hex(atob("cG9tcGVvMjAyNw=="));
    if (h === ok) {
      adminSecret = crypto.getRandomValues(new Uint32Array(4)).join("-");
      sessionStorage.removeItem("ny_fails");
      adminPass.value = "";
      adminErr.hidden = true;
      renderAdminWorkspace();
    } else {
      const fails = Number(sessionStorage.getItem("ny_fails") || 0) + 1;
      sessionStorage.setItem("ny_fails", String(fails));
      if (fails >= 3) {
        sessionStorage.setItem("ny_lock_until", String(Date.now() + 60000));
        sessionStorage.removeItem("ny_fails");
        adminErr.textContent = "Доступ заблокирован на 60 сек.";
      } else {
        adminErr.textContent = `Неверный пароль. Попыток: ${3 - fails}`;
      }
      adminErr.hidden = false;
    }
  });
});