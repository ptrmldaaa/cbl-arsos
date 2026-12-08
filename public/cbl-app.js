// =========================================================
    // STATE MANAGEMENT & INITIALIZATION
    // =========================================================
    var appState = {
      selectedChallenge: 'lab1',
      ideasByTopic: { lab1: [], lab2: [], lab3: [], lab4: [] },
      exploredLabs: { lab1: false, lab2: false, lab3: false, lab4: false },
      quizCorrect: { q1: false, q2: false, q3: false, q4: false },
      act: {
        name: ``,
        className: ``,
        mission: `bazar`,
        originality: ``,
        elaboration: ``,
        reflection: ``
      }
    };

    var l4ChartInstance = null;
    var isBootstrapping = false;

    var CHALLENGE_META = {
      lab1: {
        title: `Fokus Materi 1: Untung & Rugi (Bisnis Boba "BobaCeria")`,
        problem: `Modal bahan Rp240.000 untuk 40 cup. Gimana cara menentukan harga jual biar untung minimal 25% tapi tetap ramah uang saku teman?`,
        prompt: `Tulis minimal 2 ide awalmu untuk memecahkan masalah di atas sebelum masuk ke Lab 1!`,
        bridge: `Setelah mengumpulkan 2 ide, kamu akan langsung masuk ke <strong>Lab 1 (Untung & Rugi)</strong> untuk mempelajari cara hitungnya dan membuktikan idemu!`,
        starters: [
          `Hitung modal 1 cup dulu, lalu tentukan harga jual atau paket hemat yang menarik pembeli`
        ]
      },
      lab2: {
        title: `Fokus Materi 2: Diskon & Pajak (Duel Promo Sepatu)`,
        problem: `Harga sepatu Rp300.000. Toko A kasih diskon ganda 30% + 10%. Toko B kasih diskon 38%, tapi kena pajak PPN 11%. Mana yang paling hemat?`,
        prompt: `Tulis minimal 2 ide awalmu tentang cara mengecek atau membandingkan promo toko di atas!`,
        bridge: `Setelah mengumpulkan 2 ide, kamu akan langsung masuk ke <strong>Lab 2 (Diskon & Pajak PPN)</strong> untuk menguji trik hitunganmu!`,
        starters: [
          `Hitung harga setelah diskon pertama dulu, baru lanjutkan ke diskon kedua atau pajak`
        ]
      },
      lab3: {
        title: `Fokus Materi 3: Bruto, Neto, Tara (Kemasan Camilan)`,
        problem: `Membeli bubuk boba atau snack kemasan 1.050 g seharga Rp85.000, ternyata berat bungkusnya 50 g. Berapa isi bersih yang benar-benar kita bayar?`,
        prompt: `Tulis minimal 2 ide awalmu tentang cara mengecek isi bersih dan menilai apakah harganya sepadan!`,
        bridge: `Setelah mengumpulkan 2 ide, kamu akan langsung masuk ke <strong>Lab 3 (Bruto, Neto, Tara)</strong> untuk menimbang proporsi isi bersihnya!`,
        starters: [
          `Kurangi berat kotor dengan berat bungkus untuk mencari berat isi bersihnya`
        ]
      },
      lab4: {
        title: `Fokus Materi 4: Bunga Tunggal (Tabungan Koperasi)`,
        problem: `Uang kas kelas Rp1.000.000 mau disimpan 8 bulan di koperasi dengan bunga tunggal 6% per tahun. Berapa tambahannya dibanding celengan biasa?`,
        prompt: `Tulis minimal 2 ide awalmu tentang cara mengelola uang kas atau menghitung perkiraan bunganya!`,
        bridge: `Setelah mengumpulkan 2 ide, kamu akan langsung masuk ke <strong>Lab 4 (Bunga Tunggal)</strong> untuk melihat grafik pertumbuhannya!`,
        starters: [
          `Hitung dulu bunga untuk 1 tahun, lalu sesuaikan dengan lama bulan menabung`
        ]
      }
    };

    var QUIZ_DATA = {
      1: {
        correct: 'a',
        ok: `Mantap! Total jual = 10 x Rp3.000 = Rp30.000. Untungnya Rp5.000, yaitu 5.000 / 25.000 x 100% = 20%.`,
        hint: `Coba hitung dulu total uang jualan: 10 batang x Rp3.000. Lebih besar dari modal Rp25.000 kan?`
      },
      2: {
        correct: 'b',
        ok: `Tepat sekali! Tara = 10% x 500 g = 50 gram. Jadi isi bersihnya (Neto) = 500 - 50 = 450 gram.`,
        hint: `Ingat, Tara 10% itu artinya 10% dari 500 gram adalah berat bungkusnya. Coba kurangkan berat bungkus itu!`
      },
      3: {
        correct: 'b',
        ok: `Keren! Setelah diskon 25%, harga jadi Rp150.000. Lalu kena pajak 10% dari Rp150.000 (yaitu Rp15.000), totalnya Rp165.000!`,
        hint: `Hati-hati, pajak PPN dihitung dari harga setelah didiskon (Rp150.000), bukan dikurang atau dihitung dari harga awal!`
      },
      4: {
        correct: 'a',
        ok: `Tepat! Bunga = Rp500.000 × 12% × (6/12) = Rp500.000 × 6% = Rp30.000.`,
        hint: `Karena menabungnya 6 bulan (setengah tahun), bunganya setengah dari 12% setahun, yaitu 6% × Rp500.000.`
      }
    };

    function formatRp(num) {
      var n = Math.round(Number(num) || 0);
      var sign = n < 0 ? '-' : '';
      var abs = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return `${sign}Rp${abs}`;
    }

    function formatPct(num) {
      return (Number(num) || 0).toFixed(1).replace('.', ',') + '%';
    }

    function getCssToken(name) {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }

    async function persistState() {
      if (isBootstrapping) return;
      try {
        localStorage.setItem('cbl_aritmatika_state', JSON.stringify(appState));
      } catch (e) {}
    }

    function getTopicIdeas(key) {
      var k = CHALLENGE_META[key] ? key : 'lab1';
      if (!appState.ideasByTopic) appState.ideasByTopic = { lab1: [], lab2: [], lab3: [], lab4: [] };
      if (!Array.isArray(appState.ideasByTopic[k])) appState.ideasByTopic[k] = [];
      return appState.ideasByTopic[k];
    }

    function getAllIdeasFlat() {
      var all = [];
      ['lab1', 'lab2', 'lab3', 'lab4'].forEach(function(k) {
        getTopicIdeas(k).forEach(function(txt) { all.push(`[${k.toUpperCase()}] ${txt}`); });
      });
      return all;
    }

    function updateProgressAndRubric() {
      var st = getPhaseStatus();
      var fluencyDone = st.fase1Done;
      var flexDone = st.fase2Done;
      var origDone = (appState.act.originality || '').trim().length >= 15;
      var elabDone = (appState.act.elaboration || '').trim().length >= 20 && (appState.act.reflection || '').trim().length >= 10;

      var doneCount = [fluencyDone, flexDone, origDone, elabDone].filter(Boolean).length;
      var pct = Math.round((doneCount / 4) * 100);

      var fill = document.getElementById('progress-fill');
      var wrap = document.getElementById('progress-bar-wrap');
      var label = document.getElementById('progress-label');
      var hint = document.getElementById('progress-hint');

      if (fill) fill.style.width = `${pct}%`;
      if (wrap) wrap.setAttribute('aria-valuenow', String(pct));
      if (label) label.textContent = `${doneCount} / 4 Misi Selesai`;

      if (hint) {
        if (doneCount === 0) hint.textContent = `Yuk mulai dari Fase 1 di bawah buat ngumpulin 2 ide pertamamu!`;
        else if (doneCount < 4) hint.textContent = `Keren! Kamu sudah menyelesaikan ${doneCount} dari 4 indikator kreativitas CBL. Lanjutkan!`;
        else hint.textContent = `Luar biasa! Ke-4 misi kreativitas (Lancar, Luwes, Asli, Rinci) sudah kamu selesaikan!`;
      }

      setRubricBadge('rubric-fluency', fluencyDone);
      setRubricBadge('rubric-flexibility', flexDone);
      setRubricBadge('rubric-originality', origDone);
      setRubricBadge('rubric-elaboration', elabDone);
      syncPhaseGates(fluencyDone, flexDone);
      syncLabTabBadges();
    }

    function setRubricBadge(id, isDone) {
      var el = document.getElementById(id);
      if (!el) return;
      if (isDone) {
        el.className = 'badge badge-positive';
        el.textContent = `Tercapai`;
      } else {
        el.className = 'badge badge-warning';
        el.textContent = `Belum`;
      }
    }

    // =========================================================
    // FASE 1: ENGAGE (CHALLENGE & IDEA BOARD)
    // =========================================================
    function selectChallenge(key) {
      if (!CHALLENGE_META[key]) key = 'lab1';
      appState.selectedChallenge = key;

      var keys = ['lab1', 'lab2', 'lab3', 'lab4'];
      keys.forEach(function(k) {
        var btn = document.getElementById(`ch-btn-${k}`);
        if (btn) {
          if (k === key) btn.classList.add('is-selected');
          else btn.classList.remove('is-selected');
        }
      });

      var t = document.getElementById('active-challenge-title');
      var prob = document.getElementById('active-challenge-problem');
      var p = document.getElementById('active-challenge-prompt');
      var b = document.getElementById('fase1-bridge-text');
      if (t) t.textContent = CHALLENGE_META[key].title;
      if (prob && CHALLENGE_META[key].problem) prob.innerHTML = `<strong>Masalah:</strong> ${CHALLENGE_META[key].problem}`;
      if (p) p.textContent = CHALLENGE_META[key].prompt;
      if (b && CHALLENGE_META[key].bridge) b.innerHTML = CHALLENGE_META[key].bridge;

      renderIdeas();
      persistState();
    }

    function renderIdeas() {
      var list = document.getElementById('idea-list');
      var empty = document.getElementById('idea-empty');
      var counter = document.getElementById('idea-counter');
      if (!list || !empty || !counter) {
        updateProgressAndRubric();
        return;
      }

      var topicIdeas = getTopicIdeas(appState.selectedChallenge);
      counter.textContent = `${topicIdeas.length} / 2 Ide Minimal`;
      list.innerHTML = '';

      if (topicIdeas.length === 0) {
        empty.style.display = 'block';
      } else {
        empty.style.display = 'none';
        topicIdeas.forEach(function(txt, idx) {
          var chip = document.createElement('span');
          chip.className = 'idea-chip';

          var span = document.createElement('span');
          span.textContent = txt;

          var rm = document.createElement('button');
          rm.type = 'button';
          rm.className = 'chip-remove';
          rm.setAttribute('aria-label', `Hapus ide ${txt}`);
          rm.textContent = '×';
          rm.onclick = function() { removeIdea(idx); };

          chip.appendChild(span);
          chip.appendChild(rm);
          list.appendChild(chip);
        });
      }
      updateProgressAndRubric();
    }

    function addIdea() {
      var input = document.getElementById('idea-input');
      var fb = document.getElementById('idea-feedback');
      if (!input) return;
      var val = input.value.trim();
      if (val.length < 3) {
        if (fb) fb.textContent = `Tulis ide singkat minimal 3 huruf ya!`;
        return;
      }
      getTopicIdeas(appState.selectedChallenge).push(val);
      input.value = '';
      if (fb) fb.textContent = `Ide ditambahkan untuk materi ini!`;
      renderIdeas();
      persistState();
    }

    function handleIdeaKey(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        addIdea();
      }
    }

    function addStarterIdea() {
      var starters = CHALLENGE_META[appState.selectedChallenge].starters;
      var contoh = starters[0] || '';
      var fb = document.getElementById('idea-feedback');
      if (fb) {
        fb.innerHTML = `<strong>Contoh pancingan:</strong> "${contoh}" &mdash; coba ketik ide versimu sendiri di kolom atas!`;
      }
    }

    function removeIdea(idx) {
      getTopicIdeas(appState.selectedChallenge).splice(idx, 1);
      renderIdeas();
      persistState();
    }

    // =========================================================
    // FASE 2: LAB 1 (UNTUNG & RUGI)
    // =========================================================
    function markLabExplored(labKey) {
      if (isBootstrapping) return;
      if (!appState.exploredLabs[labKey]) {
        appState.exploredLabs[labKey] = true;
        updateProgressAndRubric();
        persistState();
      }
    }

    function syncL1ModalSlider(val) {
      var el = document.getElementById('l1-modal-num');
      if (el) el.value = val;
      markLabExplored('lab1');
      updateLab1();
    }
    function syncL1ModalNum(val) {
      var el = document.getElementById('l1-modal-slider');
      if (el) el.value = Math.min(20000, Math.max(2000, Number(val) || 2000));
      markLabExplored('lab1');
      updateLab1();
    }
    function syncL1JualSlider(val) {
      var el = document.getElementById('l1-jual-num');
      if (el) el.value = val;
      markLabExplored('lab1');
      updateLab1();
    }
    function syncL1JualNum(val) {
      var el = document.getElementById('l1-jual-slider');
      if (el) el.value = Math.min(25000, Math.max(2000, Number(val) || 2000));
      markLabExplored('lab1');
      updateLab1();
    }
    function syncL1QtySlider(val) {
      var el = document.getElementById('l1-qty-num');
      if (el) el.value = val;
      markLabExplored('lab1');
      updateLab1();
    }
    function syncL1QtyNum(val) {
      var el = document.getElementById('l1-qty-slider');
      if (el) el.value = Math.min(100, Math.max(1, Number(val) || 1));
      markLabExplored('lab1');
      updateLab1();
    }

    function updateLab1() {
      var modalEl = document.getElementById('l1-modal-num');
      var jualEl = document.getElementById('l1-jual-num');
      var qtyEl = document.getElementById('l1-qty-num');
      if (!modalEl || !jualEl || !qtyEl) return;

      var modal = Math.max(1, Number(modalEl.value) || 6000);
      var jual = Math.max(0, Number(jualEl.value) || 0);
      var qty = Math.max(1, Number(qtyEl.value) || 1);

      var totModal = modal * qty;
      var totJual = jual * qty;
      var diffPerCup = jual - modal;
      var totDiff = totJual - totModal;
      var pct = (Math.abs(diffPerCup) / modal) * 100;
      var ratioPct = (jual / modal) * 100;

      var badge = document.getElementById('lab1-status-badge');
      var outModal = document.getElementById('l1-out-modal');
      var outOmzet = document.getElementById('l1-out-omzet');
      var outDiffLabel = document.getElementById('l1-out-diff-label');
      var outDiff = document.getElementById('l1-out-diff');
      var outPct = document.getElementById('l1-out-pct');

      if (outModal) outModal.textContent = formatRp(totModal);
      if (outOmzet) outOmzet.textContent = formatRp(totJual);
      if (outPct) outPct.textContent = formatPct(pct);

      if (totDiff > 0) {
        if (badge) { badge.className = 'badge badge-positive'; badge.textContent = `UNTUNG!`; }
        if (outDiffLabel) outDiffLabel.textContent = `Total Untung`;
        if (outDiff) { outDiff.className = 'kpi-value is-positive tabular'; outDiff.textContent = `+${formatRp(totDiff)}`; }
      } else if (totDiff < 0) {
        if (badge) { badge.className = 'badge badge-error'; badge.textContent = `RUGI!`; }
        if (outDiffLabel) outDiffLabel.textContent = `Total Rugi`;
        if (outDiff) { outDiff.className = 'kpi-value is-error tabular'; outDiff.textContent = formatRp(totDiff); }
      } else {
        if (badge) { badge.className = 'badge badge-warning'; badge.textContent = `IMPAS (Balik Modal)`; }
        if (outDiffLabel) outDiffLabel.textContent = `Selisih`;
        if (outDiff) { outDiff.className = 'kpi-value tabular'; outDiff.textContent = `Rp0`; }
      }

      // SVG Bars
      var maxVal = Math.max(totModal, totJual, 1);
      var wMax = 210;
      var bModal = document.getElementById('l1-bar-modal');
      var bJual = document.getElementById('l1-bar-jual');
      var bDiff = document.getElementById('l1-bar-diff');
      if (bModal) bModal.setAttribute('width', String(Math.max(8, Math.round((totModal / maxVal) * wMax))));
      if (bJual) bJual.setAttribute('width', String(Math.max(8, Math.round((totJual / maxVal) * wMax))));
      if (bDiff) bDiff.setAttribute('width', String(Math.max(8, Math.round((Math.abs(totDiff) / maxVal) * wMax))));

      // 2 Methods text
      var m1 = document.getElementById('l1-method1');
      var m2 = document.getElementById('l1-method2');
      var statusWord = totDiff >= 0 ? 'Untung' : 'Rugi';
      if (m1) {
        m1.innerHTML = `1. Selisih per cup = ${formatRp(Math.abs(diffPerCup))}<br>2. % ${statusWord} = (${Math.abs(diffPerCup)} ÷ ${modal}) × 100% = <strong>${formatPct(pct)}</strong>`;
      }
      if (m2) {
        m2.innerHTML = `1. Rasio jual ke modal = (${jual} ÷ ${modal}) × 100% = ${formatPct(ratioPct)}<br>2. Bandingkan 100%: selisihnya = <strong>${formatPct(pct)}</strong>`;
      }
    }

    // =========================================================
    // FASE 2: LAB 2 (DISKON & PAJAK)
    // =========================================================
    function presetLab2(mode) {
      var p = document.getElementById('l2-price');
      var ad1 = document.getElementById('l2-a-d1');
      var ad2 = document.getElementById('l2-a-d2');
      var atax = document.getElementById('l2-a-tax');
      var bd1 = document.getElementById('l2-b-d1');
      var btax = document.getElementById('l2-b-tax');
      if (!p || !ad1 || !ad2 || !atax || !bd1 || !btax) return;

      if (mode === 'sepatu') {
        p.value = 300000; ad1.value = 30; ad2.value = 10; atax.value = 0; bd1.value = 38; btax.value = 11;
      } else {
        p.value = 120000; ad1.value = 20; ad2.value = 0; atax.value = 11; bd1.value = 15; btax.value = 0;
      }
      markLabExplored('lab2');
      updateLab2();
    }

    function updateLab2() {
      var priceEl = document.getElementById('l2-price');
      var ad1El = document.getElementById('l2-a-d1');
      var ad2El = document.getElementById('l2-a-d2');
      var ataxEl = document.getElementById('l2-a-tax');
      var bd1El = document.getElementById('l2-b-d1');
      var btaxEl = document.getElementById('l2-b-tax');
      if (!priceEl || !ad1El || !ad2El || !ataxEl || !bd1El || !btaxEl) return;

      var price = Math.max(0, Number(priceEl.value) || 0);
      var ad1 = Math.min(99, Math.max(0, Number(ad1El.value) || 0));
      var ad2 = Math.min(99, Math.max(0, Number(ad2El.value) || 0));
      var atax = Math.min(50, Math.max(0, Number(ataxEl.value) || 0));
      var bd1 = Math.min(99, Math.max(0, Number(bd1El.value) || 0));
      var btax = Math.min(50, Math.max(0, Number(btaxEl.value) || 0));

      markLabExplored('lab2');

      var aAfterD1 = price * (1 - ad1 / 100);
      var aAfterD2 = aAfterD1 * (1 - ad2 / 100);
      var aFinal = aAfterD2 * (1 + atax / 100);
      var aEffDisc = (1 - (1 - ad1 / 100) * (1 - ad2 / 100)) * 100;

      var bAfterD1 = price * (1 - bd1 / 100);
      var bFinal = bAfterD1 * (1 + btax / 100);

      var diff = Math.abs(aFinal - bFinal);

      var outA = document.getElementById('l2-out-a');
      var outB = document.getElementById('l2-out-b');
      var outSave = document.getElementById('l2-out-save');
      var descA = document.getElementById('l2-desc-a');
      var descB = document.getElementById('l2-desc-b');
      var descSave = document.getElementById('l2-desc-save');
      var badge = document.getElementById('lab2-winner-badge');

      if (outA) outA.textContent = formatRp(aFinal);
      if (outB) outB.textContent = formatRp(bFinal);
      if (outSave) outSave.textContent = formatRp(diff);
      if (descA) descA.textContent = `Diskon gabungan asli: ${formatPct(aEffDisc)} (+${atax}% pajak)`;
      if (descB) descB.textContent = `Diskon ${bd1}% lalu +${btax}% pajak`;

      if (aFinal < bFinal) {
        if (badge) { badge.className = 'badge badge-sky'; badge.textContent = `Toko A Lebih Hemat!`; }
        if (descSave) descSave.textContent = `Lebih murah di Toko A`;
      } else if (bFinal < aFinal) {
        if (badge) { badge.className = 'badge badge-grape'; badge.textContent = `Toko B Lebih Hemat!`; }
        if (descSave) descSave.textContent = `Lebih murah di Toko B`;
      } else {
        if (badge) { badge.className = 'badge'; badge.textContent = `Harganya Sama Persis!`; }
        if (descSave) descSave.textContent = `Bebas pilih toko mana aja`;
      }

      var m1 = document.getElementById('l2-m1');
      var m2 = document.getElementById('l2-m2');
      if (m1) {
        m1.innerHTML = `<strong>Toko A:</strong> Setelah diskon 1 jadi ${formatRp(aAfterD1)}, setelah diskon 2 jadi ${formatRp(aAfterD2)}, +pajak = <strong>${formatRp(aFinal)}</strong>.`;
      }
      if (m2) {
        m2.innerHTML = `<strong>Persen Bayar A:</strong> ${100 - ad1}% × ${100 - ad2}% × ${100 + atax}% dari ${formatRp(price)} = <strong>${formatRp(aFinal)}</strong>.`;
      }
    }

    // =========================================================
    // FASE 2: LAB 3 (BRUTO, NETO, TARA)
    // =========================================================
    function presetLab3(bruto, tara, harga) {
      var bs = document.getElementById('l3-bruto-slider');
      var bn = document.getElementById('l3-bruto-num');
      var ts = document.getElementById('l3-tara-slider');
      var tn = document.getElementById('l3-tara-num');
      var h = document.getElementById('l3-harga');
      if (bs) bs.value = Math.min(5000, bruto);
      if (bn) bn.value = bruto;
      if (ts) ts.value = Math.min(1000, tara);
      if (tn) tn.value = tara;
      if (h) h.value = harga;
      markLabExplored('lab3');
      updateLab3();
    }

    function syncL3BrutoSlider(val) {
      var el = document.getElementById('l3-bruto-num');
      if (el) el.value = val;
      markLabExplored('lab3');
      updateLab3();
    }
    function syncL3BrutoNum(val) {
      var el = document.getElementById('l3-bruto-slider');
      if (el) el.value = Math.min(5000, Math.max(100, Number(val) || 100));
      markLabExplored('lab3');
      updateLab3();
    }
    function syncL3TaraSlider(val) {
      var el = document.getElementById('l3-tara-num');
      if (el) el.value = val;
      markLabExplored('lab3');
      updateLab3();
    }
    function syncL3TaraNum(val) {
      var el = document.getElementById('l3-tara-slider');
      if (el) el.value = Math.min(1000, Math.max(0, Number(val) || 0));
      markLabExplored('lab3');
      updateLab3();
    }

    function updateLab3() {
      var bn = document.getElementById('l3-bruto-num');
      var tn = document.getElementById('l3-tara-num');
      var h = document.getElementById('l3-harga');
      if (!bn || !tn || !h) return;

      var bruto = Math.max(10, Number(bn.value) || 10);
      var tara = Math.min(bruto - 1, Math.max(0, Number(tn.value) || 0));
      var harga = Math.max(0, Number(h.value) || 0);

      var neto = bruto - tara;
      var pctTara = (tara / bruto) * 100;
      var pctNeto = 100 - pctTara;
      var per100 = neto > 0 ? (harga / neto) * 100 : 0;

      var outNeto = document.getElementById('l3-out-neto');
      var outPctTara = document.getElementById('l3-out-pct-tara');
      var outPer100 = document.getElementById('l3-out-per100');
      if (outNeto) outNeto.textContent = `${neto.toLocaleString('id-ID')} g`;
      if (outPctTara) outPctTara.textContent = formatPct(pctTara);
      if (outPer100) outPer100.textContent = formatRp(per100);

      var svgNeto = document.getElementById('l3-svg-neto');
      var svgLabel = document.getElementById('l3-svg-label');
      if (svgNeto) {
        var w = Math.max(30, Math.round((pctNeto / 100) * 248));
        svgNeto.setAttribute('width', String(w));
      }
      if (svgLabel) {
        svgLabel.textContent = `Neto: ${neto.toLocaleString('id-ID')} g (${formatPct(pctNeto)})`;
      }

      var m1 = document.getElementById('l3-m1');
      var m2 = document.getElementById('l3-m2');
      if (m1) m1.innerHTML = `Neto = Bruto − Tara = ${bruto} − ${tara} = <strong>${neto} gram</strong>.`;
      if (m2) m2.innerHTML = `% Neto = 100% − ${formatPct(pctTara)} = ${formatPct(pctNeto)}, lalu ${formatPct(pctNeto)} × ${bruto} g = <strong>${neto} gram</strong>.`;
    }

    // =========================================================
    // FASE 2: LAB 4 (BUNGA TUNGGAL + CHART.JS)
    // =========================================================
    function syncL4ModalSlider(val) {
      var el = document.getElementById('l4-modal-num');
      if (el) el.value = val;
      markLabExplored('lab4');
      updateLab4();
    }
    function syncL4ModalNum(val) {
      var el = document.getElementById('l4-modal-slider');
      if (el) el.value = Math.min(5000000, Math.max(100000, Number(val) || 100000));
      markLabExplored('lab4');
      updateLab4();
    }
    function syncL4RateSlider(val) {
      var el = document.getElementById('l4-rate-num');
      if (el) el.value = val;
      markLabExplored('lab4');
      updateLab4();
    }
    function syncL4RateNum(val) {
      var el = document.getElementById('l4-rate-slider');
      if (el) el.value = Math.min(15, Math.max(1, Number(val) || 1));
      markLabExplored('lab4');
      updateLab4();
    }
    function syncL4MonthsSlider(val) {
      var el = document.getElementById('l4-months-num');
      if (el) el.value = val;
      markLabExplored('lab4');
      updateLab4();
    }
    function syncL4MonthsNum(val) {
      var el = document.getElementById('l4-months-slider');
      if (el) el.value = Math.min(36, Math.max(1, Number(val) || 1));
      markLabExplored('lab4');
      updateLab4();
    }

    function updateLab4() {
      var mEl = document.getElementById('l4-modal-num');
      var rEl = document.getElementById('l4-rate-num');
      var nEl = document.getElementById('l4-months-num');
      if (!mEl || !rEl || !nEl) return;

      var modal = Math.max(1000, Number(mEl.value) || 1000000);
      var rate = Math.max(0, Number(rEl.value) || 0);
      var months = Math.min(60, Math.max(1, Math.round(Number(nEl.value) || 1)));

      var yearlyInterest = modal * (rate / 100);
      var monthlyInterest = yearlyInterest / 12;
      var totalInterest = monthlyInterest * months;
      var totalEnd = modal + totalInterest;

      var badge = document.getElementById('l4-badge');
      var outInt = document.getElementById('l4-out-interest');
      var outTot = document.getElementById('l4-out-total');
      var m1 = document.getElementById('l4-m1');
      var m2 = document.getElementById('l4-m2');

      if (badge) badge.textContent = `Nabung ${months} Bulan`;
      if (outInt) outInt.textContent = `+${formatRp(totalInterest)}`;
      if (outTot) outTot.textContent = formatRp(totalEnd);

      if (m1) m1.innerHTML = `1. Bunga 1 bulan = (${formatRp(modal)} × ${rate}%) ÷ 12 = ${formatRp(monthlyInterest)}<br>2. Untuk ${months} bulan = ${months} × ${formatRp(monthlyInterest)} = <strong>${formatRp(totalInterest)}</strong>`;
      if (m2) m2.innerHTML = `Bunga = ${formatRp(modal)} × ${rate}% × (${months}/12) = <strong>${formatRp(totalInterest)}</strong>`;

      renderLab4Chart(modal, monthlyInterest, months);
    }

    function renderLab4Chart(modal, monthlyInterest, months) {
      var canvas = document.getElementById('l4-chart');
      if (!canvas || typeof Chart === 'undefined') return;

      var labels = [];
      var seriesBunga = [];
      var seriesCelengan = [];

      for (var i = 0; i <= months; i++) {
        labels.push(`Bln ${i}`);
        seriesBunga.push(Math.round(modal + monthlyInterest * i));
        seriesCelengan.push(Math.round(modal));
      }

      var c1 = getCssToken('--data-1');
      var c2 = getCssToken('--data-2');
      var ink = getCssToken('--on-surface-variant');
      var grid = getCssToken('--outline-variant');

      if (l4ChartInstance) {
        l4ChartInstance.data.labels = labels;
        l4ChartInstance.data.datasets[0].data = seriesBunga;
        l4ChartInstance.data.datasets[1].data = seriesCelengan;
        l4ChartInstance.update();
        return;
      }

      l4ChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label: `Tabungan Koperasi (Berbunga)`,
              data: seriesBunga,
              borderColor: c1,
              backgroundColor: c1,
              borderWidth: 3.5,
              pointRadius: 4,
              tension: 0.1
            },
            {
              label: `Celengan Biasa (Tanpa Bunga)`,
              data: seriesCelengan,
              borderColor: c2,
              backgroundColor: c2,
              borderWidth: 2.5,
              borderDash: [6, 5],
              pointRadius: 0
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: ink, font: { family: 'DM Sans', weight: '600' } }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: ink, maxTicksLimit: 7 }
            },
            y: {
              grid: { color: grid },
              ticks: {
                color: ink,
                callback: function(val) { return formatRp(val); }
              }
            }
          }
        }
      });
    }

    // =========================================================
    // FASE 2: UJI IDE BERTAHAP & QUIZ INTERAKTIF
    // =========================================================
    var ideaTestAttempts = { lab1: 0, lab2: 0, lab3: 0, lab4: 0 };
    var quizAttempts = { 1: 0, 2: 0, 3: 0, 4: 0 };

    function revealMethods(labKey) {
      var el = document.getElementById('methods-' + labKey);
      if (el) el.style.display = 'grid';
    }

    function testFase1Idea(labKey) {
      var fb = document.getElementById('idea-test-fb-' + labKey);
      if (!fb) return;

      ideaTestAttempts[labKey] = (ideaTestAttempts[labKey] || 0) + 1;
      var attempt = ideaTestAttempts[labKey];
      markLabExplored(labKey);

      if (labKey === 'lab1') {
        var jual = Number((document.getElementById('l1-jual-num') || {}).value) || 0;
        var modal = Number((document.getElementById('l1-modal-num') || {}).value) || 6000;
        var pct = ((jual - modal) / modal) * 100;
        if (pct >= 25) {
          fb.style.color = 'var(--positive)';
          fb.innerHTML = '<strong>Tepat!</strong> Dengan harga jual ' + formatRp(jual) + '/cup, untungmu ' + formatPct(pct) + ' (sudah mencapai target minimal 25%).';
          revealMethods('lab1');
        } else if (attempt === 1) {
          fb.style.color = 'var(--warning)';
          fb.textContent = 'Belum pas! Untungmu baru ' + formatPct(pct) + ' (target minimal 25%). Coba atur ulang harga jual di slider Lab 1 lalu uji lagi!';
        } else {
          fb.style.color = 'var(--error)';
          fb.innerHTML = '<strong>Masih kurang tepat di percobaan ke-2.</strong> Untuk modal ' + formatRp(modal) + '/cup, untung 25% adalah ' + formatRp(modal * 0.25) + ', jadi harga jual minimal harus <strong>' + formatRp(modal * 1.25) + '/cup</strong>. Lihat Cara 1 &amp; 2 di atas!';
          revealMethods('lab1');
        }
      } else if (labKey === 'lab2') {
        var pred = (document.getElementById('test-l2-choice') || {}).value;
        if (pred === 'A') {
          fb.style.color = 'var(--positive)';
          fb.innerHTML = '<strong>Benar!</strong> Toko A (diskon ganda 30% + 10% = Rp189.000) lebih hemat Rp17.460 dibanding Toko B (Rp206.460 setelah PPN 11%).';
          revealMethods('lab2');
        } else if (attempt === 1) {
          fb.style.color = 'var(--warning)';
          fb.textContent = 'Kurang tepat! Ingat, diskon ganda dihitung bertahap dan Toko B kena PPN 11% di kasir. Coba cek kalkulator Lab 2 lalu uji lagi!';
        } else {
          fb.style.color = 'var(--error)';
          fb.innerHTML = '<strong>Masih kurang tepat di percobaan ke-2.</strong> Yang benar adalah <strong>Toko A (Rp189.000)</strong> lebih hemat daripada Toko B (Rp206.460). Pelajari langkahnya di Cara 1 &amp; 2 di atas!';
          revealMethods('lab2');
        }
      } else if (labKey === 'lab3') {
        var netoGuess = Number((document.getElementById('test-l3-neto') || {}).value) || 0;
        if (netoGuess === 1000) {
          fb.style.color = 'var(--positive)';
          fb.innerHTML = '<strong>Tepat sekali!</strong> Isi bersihnya (Neto) adalah 1.000 gram (1.050 g bruto &minus; 50 g tara).';
          revealMethods('lab3');
        } else if (attempt === 1) {
          fb.style.color = 'var(--warning)';
          fb.textContent = 'Belum pas! Ingat rumus Bruto = Neto + Tara (Bruto 1.050 g, Tara 50 g). Coba hitung atau geser slider Lab 3 lalu uji lagi!';
        } else {
          fb.style.color = 'var(--error)';
          fb.innerHTML = '<strong>Masih kurang tepat di percobaan ke-2.</strong> Jawaban yang benar adalah <strong>1.000 gram</strong> (1.050 &minus; 50). Lihat Cara 1 &amp; 2 di atas!';
          revealMethods('lab3');
        }
      } else if (labKey === 'lab4') {
        var bungaGuess = Number((document.getElementById('test-l4-bunga') || {}).value) || 0;
        if (bungaGuess === 40000) {
          fb.style.color = 'var(--positive)';
          fb.innerHTML = '<strong>Tepat sekali!</strong> Tambahan bunganya selama 8 bulan adalah Rp40.000.';
          revealMethods('lab4');
        } else if (attempt === 1) {
          fb.style.color = 'var(--warning)';
          fb.textContent = 'Belum pas! Hitung dulu bunga 1 tahun (6% dari Rp1.000.000), lalu kalikan 8/12 bulan. Coba lagi!';
        } else {
          fb.style.color = 'var(--error)';
          fb.innerHTML = '<strong>Masih kurang tepat di percobaan ke-2.</strong> Yang benar adalah <strong>Rp40.000</strong> (Rp1.000.000 &times; 6% &times; 8/12). Lihat Cara 1 &amp; 2 di atas!';
          revealMethods('lab4');
        }
      }
    }

    function answerQuiz(qNum, choice, btn) {
      var data = QUIZ_DATA[qNum];
      var fb = document.getElementById(`quiz-fb-${qNum}`);
      var wrap = document.getElementById(`quiz-q${qNum}`);
      if (!data || !fb || !wrap) return;

      var allBtns = wrap.querySelectorAll('.quiz-opt');
      allBtns.forEach(function(b) {
        b.classList.remove('is-correct', 'is-wrong');
      });

      if (choice === data.correct) {
        btn.classList.add('is-correct');
        fb.style.color = 'var(--positive)';
        fb.textContent = data.ok;
        appState.quizCorrect[`q${qNum}`] = true;
      } else {
        quizAttempts[qNum] = (quizAttempts[qNum] || 0) + 1;
        btn.classList.add('is-wrong');
        fb.style.color = 'var(--error)';
        if (quizAttempts[qNum] === 1) {
          fb.textContent = `Belum pas nih — petunjuk: ${data.hint}`;
        } else {
          fb.textContent = `Belum tepat di percobaan ke-2. Jawaban yang benar adalah opsi ${data.correct.toUpperCase()}: ${data.ok}`;
        }
      }
      updateProgressAndRubric();
      persistState();
    }

    // =========================================================
    // FASE 3: ACT (LKPD DIGITAL & EKSPOR)
    // =========================================================
    function changeActMission(val) {
      appState.act.mission = val;
      var brief = document.getElementById('act-mission-brief');
      if (brief) {
        if (val === 'bazar') {
          brief.innerHTML = `<strong>Aturan Misi A:</strong> Kamu punya modal <strong>Rp300.000</strong> untuk jualan makanan/minuman di bazar kelas 7. Rancang minimal <strong>2 strategi harga atau paket promo unik</strong> (boleh pakai diskon, paket hemat, atau hitung kemasan neto) supaya modal balik, untung minimal <strong>20% (Rp60.000)</strong>, tapi harga per porsinya tetap terjangkau (maksimal Rp15.000)!`;
        } else {
          brief.innerHTML = `<strong>Aturan Misi B:</strong> Kamu punya uang tabungan <strong>Rp500.000</strong>. Bandingkan <strong>2 pilihan belanja</strong> barang impianmu (cek diskon, pajak, atau berat bersihnya), lalu hitung sisa uangmu jika ditabung di koperasi selama <strong>6 bulan</strong> dengan bunga tunggal 6%/tahun!`;
        }
      }
      persistState();
    }

    function updateActHelper() {
      var m = document.getElementById('act-calc-modal');
      var o = document.getElementById('act-calc-omzet');
      var res = document.getElementById('act-calc-result');
      if (!m || !o || !res) return;

      var modal = Math.max(1, Number(m.value) || 1);
      var omzet = Math.max(0, Number(o.value) || 0);
      var diff = omzet - modal;
      var pct = (diff / modal) * 100;

      if (diff > 0) {
        res.style.color = 'var(--positive)';
        res.textContent = `Untung ${formatRp(diff)} (${formatPct(pct)}) — ` + (pct >= 20 ? `Sudah memenuhi target untung >= 20%!` : `Untung nih, tinggal naikin sedikit lagi biar tembus 20%.`);
      } else if (diff < 0) {
        res.style.color = 'var(--error)';
        res.textContent = `Rugi ${formatRp(Math.abs(diff))} (${formatPct(Math.abs(pct))}) — Coba atur ulang harga jual atau hemat modalnya!`;
      } else {
        res.style.color = 'var(--warning)';
        res.textContent = `Impas (Rp0) — Modal balik, tapi belum dapet untung.`;
      }
    }

    function saveActFields() {
      var n = document.getElementById('act-name');
      var c = document.getElementById('act-class');
      var o = document.getElementById('act-originality');
      var e = document.getElementById('act-elaboration');
      var r = document.getElementById('act-reflection');

      if (n) appState.act.name = n.value;
      if (c) appState.act.className = c.value;
      if (o) appState.act.originality = o.value;
      if (e) appState.act.elaboration = e.value;
      if (r) appState.act.reflection = r.value;

      updateProgressAndRubric();
      persistState();
    }

    async function saveAllManual() {
      saveActFields();
      await persistState();
      var st = document.getElementById('act-save-status');
      if (st) {
        st.textContent = `Sip! Semua ide dan jawaban LKPD-mu sudah tersimpan aman.`;
        setTimeout(function() { if (st) st.textContent = ''; }, 4000);
      }
    }

    function downloadWorksheet() {
      saveActFields();
      var missionLabel = appState.act.mission === 'bazar'
        ? `Misi A: Paket Promo Bazar Sekolah`
        : `Misi B: Rencana Belanja & Tabungan Impian`;

      var lines = [
        `==================================================`,
        `LEMBAR KERJA DIGITAL ARITMATIKA SOSIAL (MODEL CBL)`,
        `==================================================`,
        `Nama / Tim : ${appState.act.name || '(Belum diisi)'}`,
        `Kelas      : ${appState.act.className || '(Belum diisi)'}`,
        `Misi Dipilih: ${missionLabel}`,
        ``,
        `--- FASE 1 (ENGAGE): IDE AWAL (FLUENCY) ---`,
        getAllIdeasFlat().length > 0
          ? getAllIdeasFlat().map(function(id, i) { return `${i + 1}. ${id}`; }).join('\n')
          : `(Belum ada ide yang ditulis)`,
        ``,
        `--- FASE 3 (ACT): RANCANGAN SOLUSI KREATIF ---`,
        `1. Ide Unik & Strategi (Originality):`,
        appState.act.originality || `(Belum diisi)`,
        ``,
        `2. Rincian Langkah Perhitungan (Elaboration):`,
        appState.act.elaboration || `(Belum diisi)`,
        ``,
        `3. Kesimpulan & Refleksi:`,
        appState.act.reflection || `(Belum diisi)`,
        `==================================================`
      ].join('\n');

      var blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'LKPD_Aritmatika_Sosial_CBL.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function handleResetClick(btn) {
      var lbl = document.getElementById('reset-btn-label');
      if (btn.dataset.armed !== 'true') {
        btn.dataset.armed = 'true';
        if (lbl) lbl.textContent = `Klik Sekali Lagi untuk Hapus Semua`;
        setTimeout(function() {
          if (btn.dataset.armed === 'true') {
            btn.dataset.armed = 'false';
            if (lbl) lbl.textContent = `Ulangi dari Awal`;
          }
        }, 4000);
        return;
      }
      btn.dataset.armed = 'false';
      if (lbl) lbl.textContent = `Ulangi dari Awal`;

      appState = {
        selectedChallenge: 'lab1',
        ideasByTopic: { lab1: [], lab2: [], lab3: [], lab4: [] },
        exploredLabs: { lab1: false, lab2: false, lab3: false, lab4: false },
        quizCorrect: { q1: false, q2: false, q3: false, q4: false },
        act: { name: ``, className: ``, mission: `bazar`, originality: ``, elaboration: ``, reflection: `` }
      };

      var ids = ['act-name', 'act-class', 'act-originality', 'act-elaboration', 'act-reflection'];
      ids.forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.value = '';
      });
      var m = document.getElementById('act-mission');
      if (m) m.value = 'bazar';
      changeActMission('bazar');

      [1, 2, 3, 4].forEach(function(q) {
        var fb = document.getElementById(`quiz-fb-${q}`);
        var wrap = document.getElementById(`quiz-q${q}`);
        if (fb) fb.textContent = '';
        if (wrap) {
          wrap.querySelectorAll('.quiz-opt').forEach(function(b) {
            b.classList.remove('is-correct', 'is-wrong');
          });
        }
      });

      selectChallenge('lab1');
      renderIdeas();
      persistState();

      var st = document.getElementById('act-save-status');
      if (st) st.textContent = `Data sudah dibersihkan. Siap mulai petualangan baru!`;
    }

    function restoreFromState(saved) {
      if (!saved || typeof saved !== 'object') return;
      if (saved.selectedChallenge) appState.selectedChallenge = saved.selectedChallenge;
      if (saved.ideasByTopic) appState.ideasByTopic = Object.assign({ lab1: [], lab2: [], lab3: [], lab4: [] }, saved.ideasByTopic);
      if (saved.exploredLabs) appState.exploredLabs = Object.assign(appState.exploredLabs, saved.exploredLabs);
      if (saved.quizCorrect) appState.quizCorrect = Object.assign(appState.quizCorrect, saved.quizCorrect);
      if (saved.act) appState.act = Object.assign(appState.act, saved.act);

      var n = document.getElementById('act-name');
      var c = document.getElementById('act-class');
      var m = document.getElementById('act-mission');
      var o = document.getElementById('act-originality');
      var e = document.getElementById('act-elaboration');
      var r = document.getElementById('act-reflection');

      if (n) n.value = appState.act.name || '';
      if (c) c.value = appState.act.className || '';
      if (m) m.value = appState.act.mission || 'bazar';
      if (o) o.value = appState.act.originality || '';
      if (e) e.value = appState.act.elaboration || '';
      if (r) r.value = appState.act.reflection || '';

      changeActMission(appState.act.mission || 'bazar');
      selectChallenge(appState.selectedChallenge);
      renderIdeas();

      [1, 2, 3, 4].forEach(function(q) {
        if (appState.quizCorrect[`q${q}`]) {
          var fb = document.getElementById(`quiz-fb-${q}`);
          var wrap = document.getElementById(`quiz-q${q}`);
          if (fb) {
            fb.style.color = 'var(--positive)';
            fb.textContent = QUIZ_DATA[q].ok;
          }
          if (wrap) {
            var idxMap = { a: 0, b: 1, c: 2 };
            var btns = wrap.querySelectorAll('.quiz-opt');
            var cIdx = idxMap[QUIZ_DATA[q].correct];
            if (btns[cIdx]) btns[cIdx].classList.add('is-correct');
          }
        }
      });
    }

    // =========================================================
    // BOOTSTRAP
    // =========================================================
    document.addEventListener('DOMContentLoaded', async function() {
      if (typeof lucide !== 'undefined' && lucide.createIcons) {
        lucide.createIcons();
      }

      // Scroll reveal observer
      var reveals = document.querySelectorAll('.reveal');
      if ('IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function(entries, observer) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08 });
        reveals.forEach(function(el) { obs.observe(el); });
      } else {
        reveals.forEach(function(el) { el.classList.add('is-visible'); });
      }

      isBootstrapping = true;

      try {
        var rawSaved = localStorage.getItem('cbl_aritmatika_state');
        if (rawSaved) {
          var saved = JSON.parse(rawSaved);
          if (saved) restoreFromState(saved);
        }
      } catch (err) {}

      enforcePageGate();

      updateLab1();
      updateLab2();
      updateLab3();
      updateLab4();
      updateActHelper();

      renderIdeas();
      renderFase1Carryover();
      updateProgressAndRubric();

      // Auto-select the lab tab matching Fase 1 choice when entering Fase 2
      if (document.getElementById('lab-panel-lab1')) {
        var startLab = CHALLENGE_META[appState.selectedChallenge] ? appState.selectedChallenge : 'lab1';
        switchLabTab(startLab);
      }

      isBootstrapping = false;
    });


    // =========================================================
    // PER-TOPIC CYCLE FLOW, GATING & FASE 1 CARRYOVER
    // =========================================================
    function isTopicIdeasDone(labKey) {
      return getTopicIdeas(labKey).length >= 2;
    }

    function isLabCompleted(labKey) {
      var qMap = { lab1: 'q1', lab2: 'q3', lab3: 'q2', lab4: 'q4' };
      var ideasOk = isTopicIdeasDone(labKey);
      var explored = Boolean(appState.exploredLabs && appState.exploredLabs[labKey]);
      var quizOk = Boolean(appState.quizCorrect && appState.quizCorrect[qMap[labKey]]);
      return ideasOk && explored && quizOk;
    }

    function getPhaseStatus() {
      var activeKey = CHALLENGE_META[appState.selectedChallenge] ? appState.selectedChallenge : 'lab1';
      var activeIdeasOk = isTopicIdeasDone(activeKey);
      var doneLabs = ['lab1', 'lab2', 'lab3', 'lab4'].filter(isLabCompleted).length;
      var anyIdeasOk = ['lab1', 'lab2', 'lab3', 'lab4'].some(isTopicIdeasDone);
      var fase1Done = activeIdeasOk || anyIdeasOk;
      var fase2Done = doneLabs === 4;
      return {
        activeKey: activeKey,
        activeIdeasOk: activeIdeasOk,
        activeLabDone: isLabCompleted(activeKey),
        fase1Done: fase1Done,
        fase2Done: fase2Done,
        doneLabs: doneLabs
      };
    }

    function enforcePageGate() {
      var path = window.location.pathname || '/';
      var st = getPhaseStatus();
      if (path.indexOf('fase-2') !== -1 && !st.activeIdeasOk) {
        window.location.replace('/fase-1');
      } else if (path.indexOf('fase-3') !== -1 && !st.fase2Done) {
        window.location.replace(st.activeIdeasOk ? '/fase-2' : '/fase-1');
      }
    }

    function switchLabTab(labKey) {
      var keys = ['lab1', 'lab2', 'lab3', 'lab4'];
      if (keys.indexOf(labKey) === -1) labKey = 'lab1';

      keys.forEach(function(k) {
        var panel = document.getElementById('lab-panel-' + k);
        if (panel) panel.classList.toggle('is-active', k === labKey);
      });

      if (labKey === 'lab4') {
        updateLab4();
        if (l4ChartInstance && typeof l4ChartInstance.resize === 'function') {
          l4ChartInstance.resize();
        }
      }
    }

    function handleFase2Next() {
      var st = getPhaseStatus();
      if (st.fase2Done) {
        window.location.href = '/fase-3';
        return;
      }
      if (!st.activeLabDone) return;
      var keys = ['lab1', 'lab2', 'lab3', 'lab4'];
      var nextTopic = keys.find(function(k) { return !isLabCompleted(k); });
      if (nextTopic) {
        appState.selectedChallenge = nextTopic;
        persistState();
        window.location.href = '/fase-1';
      }
    }

    function syncLabTabBadges() {
      var st = getPhaseStatus();
      var f1Prog = document.getElementById('fase1-topic-progress');
      if (f1Prog) f1Prog.textContent = `${st.doneLabs} / 4 Materi Tuntas`;

      ['lab1', 'lab2', 'lab3', 'lab4'].forEach(function(k) {
        var badge = document.getElementById('card-status-' + k);
        if (!badge) return;
        if (isLabCompleted(k)) {
          badge.className = 'badge badge-positive';
          badge.textContent = 'Selesai ✓';
        } else if (isTopicIdeasDone(k)) {
          badge.className = 'badge badge-sky';
          badge.textContent = 'Ide Siap';
        } else {
          badge.className = 'badge badge-warning';
          badge.textContent = 'Belum';
        }
      });
    }

    function setElementLock(el, locked) {
      if (!el) return;
      if (locked) {
        el.classList.add('is-locked');
        el.setAttribute('aria-disabled', 'true');
        el.setAttribute('tabindex', '-1');
        if (el.tagName === 'BUTTON') el.disabled = true;
      } else {
        el.classList.remove('is-locked');
        el.removeAttribute('aria-disabled');
        el.removeAttribute('tabindex');
        if (el.tagName === 'BUTTON') el.disabled = false;
      }
    }

    function syncPhaseGates(fase1Done, fase2Done) {
      var st = getPhaseStatus();
      setElementLock(document.getElementById('nav-fase-2'), !st.activeIdeasOk);
      setElementLock(document.getElementById('nav-fase-3'), !st.fase2Done);

      var heroBtn2 = document.getElementById('hero-btn-fase2');
      var card2 = document.getElementById('home-card-fase2');
      var status2 = document.getElementById('home-status-fase2');
      var icon2 = document.getElementById('home-icon-fase2');
      var card3 = document.getElementById('home-card-fase3');
      var status3 = document.getElementById('home-status-fase3');
      var icon3 = document.getElementById('home-icon-fase3');

      setElementLock(heroBtn2, !st.activeIdeasOk);
      setElementLock(card2, !st.activeIdeasOk);
      setElementLock(card3, !st.fase2Done);

      if (st.activeIdeasOk) {
        if (heroBtn2) heroBtn2.innerHTML = '<i data-lucide="calculator" aria-hidden="true" style="width:18px;height:18px;"></i> Buka Lab Materi Aktif';
        if (status2) { status2.style.color = 'var(--tertiary)'; status2.innerHTML = 'Buka Fase 2 &rarr;'; }
        if (icon2) { icon2.setAttribute('data-lucide', 'compass'); icon2.style.color = 'var(--tertiary)'; }
      }
      if (st.fase2Done) {
        if (status3) { status3.style.color = 'var(--secondary)'; status3.innerHTML = 'Buka Fase 3 &rarr;'; }
        if (icon3) { icon3.setAttribute('data-lucide', 'pen-tool'); icon3.style.color = 'var(--secondary)'; }
      } else if (st.activeIdeasOk && status3) {
        status3.textContent = `Terkunci — Baru ${st.doneLabs}/4 materi tuntas`;
      }

      var f1Next = document.getElementById('fase1-next-btn');
      if (f1Next) {
        setElementLock(f1Next, !st.activeIdeasOk);
        f1Next.innerHTML = st.activeIdeasOk
          ? 'Pelajari &amp; Uji Idemu di Fase 2 &rarr;'
          : 'Tulis min. 2 ide untuk masuk ke Lab Fase 2';
      }

      var f2Next = document.getElementById('fase2-next-btn');
      if (f2Next) {
        if (st.fase2Done) {
          setElementLock(f2Next, false);
          f2Next.innerHTML = 'Semua 4 Materi Tuntas! Lanjut ke Fase 3 &rarr;';
        } else if (st.activeLabDone) {
          setElementLock(f2Next, false);
          f2Next.innerHTML = `Materi Selesai (${st.doneLabs}/4)! Tulis Ide Materi Berikutnya &rarr;`;
        } else {
          setElementLock(f2Next, true);
          f2Next.innerHTML = 'Coba lab &amp; jawab benar kuis materi ini dulu';
        }
      }

      if (typeof lucide !== 'undefined' && lucide.createIcons) {
        lucide.createIcons();
      }
    }

    function renderFase1Carryover() {
      var listEl = document.getElementById('carryover-ideas-list');
      var lblEl = document.getElementById('carryover-challenge-label');
      var hintEl = document.getElementById('carryover-lab-hint');
      if (!listEl || !lblEl) return;

      var path = window.location.pathname || '/';
      var isFase3 = path.indexOf('fase-3') !== -1;

      var chMap = {
        lab1: { label: 'Materi 1: Untung & Rugi (Boba)', hint: 'Pelajari cara hitung Untung-Rugi di bawah lalu buktikan ide jualan bobamu!' },
        lab2: { label: 'Materi 2: Diskon & Pajak (Sepatu)', hint: 'Pelajari cara hitung Diskon Ganda & PPN di bawah lalu uji ide promomu!' },
        lab3: { label: 'Materi 3: Bruto, Neto, Tara', hint: 'Pelajari cara hitung Berat Bersih (Neto) di bawah lalu uji ide kemasanmu!' },
        lab4: { label: 'Materi 4: Bunga Tunggal (Tabungan)', hint: 'Pelajari cara hitung Bunga Tunggal di bawah lalu lihat grafik tabunganmu!' }
      };

      listEl.innerHTML = '';
      if (isFase3) {
        lblEl.textContent = '4 / 4 Materi Tuntas';
        if (hintEl) hintEl.textContent = 'Berikut seluruh ide awalmu dari ke-4 materi sebagai bahan merancang proyek akhir:';
        getAllIdeasFlat().forEach(function(idea) {
          var chip = document.createElement('span');
          chip.className = 'idea-chip';
          chip.style.background = 'var(--surface-container-low)';
          chip.textContent = idea;
          listEl.appendChild(chip);
        });
      } else {
        var activeKey = CHALLENGE_META[appState.selectedChallenge] ? appState.selectedChallenge : 'lab1';
        var meta = chMap[activeKey];
        lblEl.textContent = meta.label;
        if (hintEl) hintEl.textContent = meta.hint;
        var topicIdeas = getTopicIdeas(activeKey);
        if (topicIdeas.length === 0) {
          var emptySpan = document.createElement('span');
          emptySpan.style.fontSize = '0.9rem';
          emptySpan.textContent = 'Belum ada ide untuk materi ini.';
          listEl.appendChild(emptySpan);
        } else {
          topicIdeas.forEach(function(idea) {
            var chip = document.createElement('span');
            chip.className = 'idea-chip';
            chip.style.background = 'var(--surface-container-low)';
            chip.textContent = idea;
            listEl.appendChild(chip);
          });
        }
      }
    }