
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
  var fmt1 = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // animate a number from its last shown value to the new one
  function tween(el, to, format, dur) {
    var from = el.dataset.v === undefined ? to : parseFloat(el.dataset.v);
    el.dataset.v = to;
    if (reduce || from === to) { el.textContent = format(to); return; }
    var t0 = performance.now();
    dur = dur || 500;
    cancelAnimationFrame(el._raf);
    function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = format(from + (to - from) * e);
      if (p < 1) el._raf = requestAnimationFrame(step);
    }
    el._raf = requestAnimationFrame(step);
  }
  var kcal = function (v) { return fmt.format(Math.round(v / 10) * 10); };
  var lastGoal = 1400;

  // ---- calorie lookup (Vietnamese dishes, typical portions) ----
  var FOODS = [
    ["Phở bò tái", "1 tô", 415, "Món nước", "Xin ít bánh phở, thêm giá và rau; hớt bỏ váng mỡ."],
    ["Phở bò chín", "1 tô", 430, "Món nước", ""],
    ["Phở gà", "1 tô", 485, "Món nước", "Nhiều calo hơn phở bò tái vì da gà và nước dùng béo; xin thịt ức, bỏ da."],
    ["Bún bò Huế", "1 tô", 480, "Món nước", "Thêm giò heo lên khoảng 620 kcal; chọn tô không giò."],
    ["Bún riêu cua", "1 tô", 415, "Món nước", ""],
    ["Bún thịt nướng", "1 tô", 450, "Món nước", "Thêm chả giò lên khoảng 600 kcal."],
    ["Hủ tiếu Nam Vang", "1 tô", 400, "Món nước", ""],
    ["Mì Quảng", "1 tô", 540, "Món nước", ""],
    ["Bánh canh cua", "1 tô", 380, "Món nước", ""],
    ["Cơm tấm sườn", "1 phần", 530, "Cơm", "Bỏ mỡ hành, xin thêm dưa leo, cà chua."],
    ["Cơm tấm bì", "1 phần", 630, "Cơm", ""],
    ["Cơm tấm chả", "1 phần", 595, "Cơm", ""],
    ["Cơm gà xối mỡ", "1 dĩa", 550, "Cơm", "Các nguồn ước tính 500 đến 600 kcal tùy quán. Cơm gà luộc bỏ da sẽ nhẹ hơn."],
    ["Cơm chiên dương châu", "1 dĩa", 530, "Cơm", ""],
    ["Cơm trắng", "1 chén", 200, "Cơm", ""],
    ["Bánh mì thịt", "1 ổ", 460, "Bánh & xôi", "Xin ít pate và bơ, thêm dưa leo."],
    ["Bánh mì không", "1 ổ trung", 240, "Bánh & xôi", ""],
    ["Xôi mặn", "1 gói", 500, "Bánh & xôi", "Có thể chia đôi: ăn một nửa buổi sáng, nửa còn lại cho bữa xế."],
    ["Bánh cuốn", "1 đĩa", 590, "Bánh & xôi", "Đĩa đầy đủ kèm chả lụa và hành phi; xin ít hành phi và bớt chả."],
    ["Bánh bao nhân thịt", "1 cái", 330, "Bánh & xôi", ""],
    ["Bánh xèo", "1 cái", 515, "Bánh & xôi", "Chưa tính nước chấm. Ăn kèm thật nhiều rau và chia sẻ cái thứ hai."],
    ["Bánh chưng", "1 cái", 410, "Bánh & xôi", ""],
    ["Cá lóc kho", "1 lát cá", 130, "Món nhà", ""],
    ["Cá ngừ kho", "1 lát cá", 120, "Món nhà", ""],
    ["Thịt kho trứng", "1 trứng, 2 miếng thịt", 315, "Món nhà", "Chọn thịt nạc, hớt bớt mỡ trong nồi kho."],
    ["Đậu hũ sốt cà", "1 đĩa", 240, "Món nhà", ""],
    ["Bông cải xào thập cẩm", "1 đĩa", 140, "Món nhà", "Rau xào ngấm dầu; rau luộc ít calo hơn nhiều."],
    ["Canh chua", "1 chén", 30, "Món nhà", ""],
    ["Canh rau ngót", "1 chén", 30, "Món nhà", ""],
    ["Trứng gà", "1 quả", 80, "Món nhà", "Trứng gà ta nhỏ hơn, khoảng 60 kcal."],
    ["Ức gà luộc, bỏ da", "100 g", 165, "Món nhà", ""],
    ["Gỏi cuốn tôm", "3 cuốn", 145, "Ăn vặt", "Chấm nước mắm thay tương đậu phộng để bớt calo."],
    ["Bánh tráng trộn", "100 g", 300, "Ăn vặt", ""],
    ["Bắp luộc", "1 trái", 190, "Ăn vặt", ""],
    ["Chè đậu đen", "1 ly", 420, "Ăn vặt", ""],
    ["Chè trôi nước", "1 chén", 515, "Ăn vặt", ""],
    ["Bánh flan", "1 cái", 65, "Ăn vặt", ""],
    ["Trà sữa trân châu", "1 ly size M", 500, "Đồ uống", "Riêng 40 g trân châu đã khoảng 140 kcal. Gọi ít đường và bỏ trân châu."],
    ["Cà phê sữa đá", "1 ly, 2 muỗng sữa đặc", 130, "Đồ uống", "Ước tính theo lượng sữa đặc: mỗi muỗng canh khoảng 60 kcal."],
    ["Cà phê đen", "1 tách", 40, "Đồ uống", ""],
    ["Trà đào", "240 ml", 120, "Đồ uống", ""],
    ["Nước ngọt có ga", "1 lon", 145, "Đồ uống", ""],
    ["Nước mía", "1 ly", 105, "Đồ uống", ""],
    ["Nước cam vắt", "1 ly", 225, "Đồ uống", ""],
    ["Chuối già", "1 trái", 75, "Trái cây & sữa", ""],
    ["Xoài", "1 trái", 180, "Trái cây & sữa", ""],
    ["Bơ", "1 trái", 185, "Trái cây & sữa", "Nhiều chất béo tốt nhưng nhiều calo; nửa trái là đủ một lần ăn."],
    ["Ổi", "1 trái", 55, "Trái cây & sữa", ""],
    ["Cam", "1 trái", 70, "Trái cây & sữa", ""],
    ["Sữa chua không đường", "1 hũ 100 g", 65, "Trái cây & sữa", ""]
  ];
  var foodGroup = "Tất cả";
  var foodList = $("food-list"), foodQ = $("food-q"), foodChips = $("food-chips"), foodRef = $("food-ref");
  function norm(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase(); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function renderFoods() {
    if (!foodList) return;
    var q = norm(foodQ.value.trim());
    foodRef.textContent = "Phần trăm tính theo mức " + fmt.format(lastGoal) + " kcal/ngày, là mục tiêu bạn tính ở mục Tính calo (mặc định 1.400 kcal nếu chưa tính).";
    foodList.textContent = "";
    var shown = 0;
    FOODS.forEach(function (f) {
      if (foodGroup !== "Tất cả" && f[3] !== foodGroup) return;
      if (q && norm(f[0]).indexOf(q) === -1) return;
      shown++;
      var pct = Math.round(f[2] / lastGoal * 100);
      var li = el("li", "food");
      var name = el("div", "f-name"); name.appendChild(el("b", "", f[0])); name.appendChild(el("span", "", f[1]));
      var k = el("div", "f-k"); k.appendChild(el("b", "", fmt.format(f[2]))); k.appendChild(el("small", "", " kcal"));
      var bar = el("div", "f-bar"); var track = el("i");
      track.style.setProperty("--w", Math.min(100, pct) + "%");
      track.style.setProperty("--fill", pct >= 40 ? "var(--bad)" : pct >= 25 ? "var(--accent)" : "var(--primary)");
      bar.appendChild(track); bar.appendChild(el("span", "", pct + "% mục tiêu ngày"));
      li.appendChild(name); li.appendChild(k); li.appendChild(bar);
      if (f[4]) li.appendChild(el("p", "f-tip", f[4]));
      foodList.appendChild(li);
    });
    if (!shown) foodList.appendChild(el("li", "food-empty", "Chưa có món này trong danh sách. Nhắn Zalo để hỏi Linh nhé."));
  }
  if (foodList) {
    var groupNames = ["Tất cả"];
    FOODS.forEach(function (f) { if (groupNames.indexOf(f[3]) === -1) groupNames.push(f[3]); });
    groupNames.forEach(function (g) {
      var b = el("button", "chip", g); b.type = "button";
      b.setAttribute("aria-pressed", g === foodGroup ? "true" : "false");
      b.addEventListener("click", function () {
        foodGroup = g;
        foodChips.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c.textContent === g ? "true" : "false"); });
        renderFoods();
      });
      foodChips.appendChild(b);
    });
    foodQ.addEventListener("input", renderFoods);
  }

  function bmiLabel(b) {
    if (b < 18.5) return ["Thiếu cân", "warn"];
    if (b < 23) return ["Bình thường", ""];
    if (b < 25) return ["Thừa cân", "warn"];
    return ["Béo phì", "bad"];
  }

  function update() {
    var sex = $("sex").value;
    var age = parseFloat($("age").value);
    var h = parseFloat($("height").value);
    var w = parseFloat($("weight").value);
    var act = parseFloat($("activity").value);
    var err = $("calc-error");
    var ok = age >= 16 && age <= 80 && h >= 130 && h <= 210 && w >= 35 && w <= 200;
    if (!ok) {
      err.textContent = "Kiểm tra lại số liệu: tuổi từ 16 đến 80, chiều cao 130 đến 210 cm, cân nặng 35 đến 200 kg.";
      err.hidden = false;
      return;
    }
    err.hidden = true;
    var bmi = w / Math.pow(h / 100, 2);
    var bmr = 10 * w + 6.25 * h - 5 * age + (sex === "m" ? 5 : -161);
    var tdee = bmr * act;
    var floor = sex === "m" ? 1500 : 1200;
    var goal = Math.max(tdee - 500, floor);
    var lbl = bmiLabel(bmi);
    tween($("out-bmi"), bmi, function (v) { return fmt1.format(v); });
    var pill = $("out-bmi-label");
    pill.textContent = lbl[0];
    pill.className = "pill" + (lbl[1] ? " " + lbl[1] : "");
    tween($("out-tdee"), tdee, kcal);
    tween($("out-goal"), goal, kcal);
    var pos = Math.max(0, Math.min(100, (bmi - 15) / 20 * 100));
    $("bmi-marker").style.left = pos + "%";

    lastGoal = Math.round(goal / 10) * 10;
    try { localStorage.setItem("dili-goal", String(lastGoal)); } catch (e) {}
    renderFoods();
    var cards = document.querySelectorAll(".menu-card");
    if (cards.length) {
      var best = null, bestD = Infinity;
      cards.forEach(function (c) { var d = Math.abs(+c.getAttribute("data-kcal") - goal); if (d < bestD) { bestD = d; best = c; } });
      cards.forEach(function (c) { c.classList.toggle("match", c === best); });
      var note = $("menu-note");
      if (goal > 1700) {
        note.textContent = "Mức của bạn khoảng " + kcal(goal) + " kcal, cao hơn các thực đơn mẫu. Có thể dùng thực đơn 1.600 kcal và tăng thêm cơm hoặc đạm, hoặc nhắn Zalo để Linh lên thực đơn riêng.";
        note.hidden = false;
      } else { note.hidden = true; }
    }
  }

  if ($("calc-form")) {
    ["sex", "age", "height", "weight", "activity"].forEach(function (id) {
      $(id).addEventListener("input", update);
      $(id).addEventListener("change", update);
    });
    $("calc-form").addEventListener("submit", function (e) { e.preventDefault(); update(); });
    update();
  } else {
    // calorie lookup on its own page: reuse the goal last calculated on the calculator page
    try { var saved = parseFloat(localStorage.getItem("dili-goal")); if (saved > 0) lastGoal = saved; } catch (e) {}
    renderFoods();
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var el = $(btn.getAttribute("data-copy"));
      var text = el.textContent.trim();
      function selectFallback() {
        var r = document.createRange(); r.selectNodeContents(el);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        btn.textContent = "Đã chọn, bấm Ctrl+C";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = "Đã sao chép";
          setTimeout(function () { btn.textContent = "Sao chép"; }, 1800);
        }, selectFallback);
      } else { selectFallback(); }
    });
  });

  // nav shadow once the page scrolls
  var nav = document.querySelector(".nav");
  function onScroll() { nav.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // multi-page site: old tab links (#goi, #tinh-calo…) jump to their own pages
  var PAGES = { "phuong-phap": "phuong-phap.html", "cach-lam": "phuong-phap.html", "tinh-calo": "tinh-calo.html",
    "tra-calo": "tra-calo.html", "kien-thuc": "kien-thuc.html", "goi": "goi-tu-van.html", "hoi-dap": "hoi-dap.html" };
  if (!document.querySelector("[data-tab-link]")) {
    var oldHash = location.hash.slice(1);
    if (Object.prototype.hasOwnProperty.call(PAGES, oldHash)) location.replace(PAGES[oldHash]);
  } else {
  // tabs: each menu item shows its own view; the contact block stays under every view
  var TABS ={ "trang-chu": "", "phuong-phap": "Phương pháp", "tra-calo": "Tra calo món Việt", "kien-thuc": "Kiến thức", "tinh-calo": "Tính calo", "goi": "Gói tư vấn", "hoi-dap": "Hỏi đáp" };
  var baseTitle = document.title;
  var views = document.querySelectorAll("[data-tab]");
  var links = document.querySelectorAll("[data-tab-link]");
  var current = null;
  function show(tab, target) {
    var exists = false;
    views.forEach(function (v) { if (v.getAttribute("data-tab") === tab) exists = true; });
    if (!exists) tab = "trang-chu";
    var changed = tab !== current;
    if (changed) {
      views.forEach(function (v) {
        var on = v.getAttribute("data-tab") === tab;
        v.hidden = !on;
        v.classList.remove("view-in");
        if (on && current !== null && !reduce) { void v.offsetWidth; v.classList.add("view-in"); }
      });
      links.forEach(function (a) {
        if (a.getAttribute("data-tab-link") === tab) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
      document.title = TABS[tab] ? TABS[tab] + " · Nguyễn Diệu Linh" : baseTitle;
      current = tab;
      var active = document.querySelector('[data-tab-link="' + tab + '"]');
      var strip = active && active.parentNode;
      if (strip && strip.scrollWidth > strip.clientWidth) {
        strip.scrollTo({ left: active.offsetLeft - strip.clientWidth / 2 + active.offsetWidth / 2, behavior: reduce ? "auto" : "smooth" });
      }
    }
    if (target) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    else if (changed) window.scrollTo(0, 0);
  }
  function route() {
    var h = location.hash.slice(1);
    try { h = decodeURIComponent(h); } catch (e) {}
    if (h === "cach-lam") h = "phuong-phap"; // old link name
    if (Object.prototype.hasOwnProperty.call(TABS, h)) { show(h, null); return; }
    // an anchor inside a tab (for example #ve-toi on the home tab) opens that tab and scrolls to it
    var el = h ? document.getElementById(h) : null;
    var owner = el && el.closest("[data-tab]");
    show(owner ? owner.getAttribute("data-tab") : (current || "trang-chu"), el);
  }
  links.forEach(function (a) {
    a.addEventListener("click", function () {
      if (location.hash.slice(1) === a.getAttribute("data-tab-link")) window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  });
  window.addEventListener("hashchange", route);
  route();
  }

  // the sample menu total counts up as the ticket finishes printing
  if (!reduce && $("kcal-total")) {
    var total = $("kcal-total");
    total.dataset.v = 0;
    total.textContent = "0";
    setTimeout(function () { tween(total, 1330, function (v) { return fmt.format(Math.round(v)); }, 900); }, 1250);
  }
})();
