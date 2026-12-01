let table; // Global table instance
let editModeId = null; // Global flag untuk mode edit
let currentKeuanganList = []; // Menyimpan list untuk referensi cepat

document.addEventListener('DOMContentLoaded', () => {
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  // Update status badge API
  const apiStatusBadge = document.getElementById('apiStatusBadge');
  if (apiStatusBadge) {
    apiStatusBadge.innerHTML = '<span class="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-800 shadow-sm shadow-emerald-500/50 animate-pulse"></span>';
    apiStatusBadge.className = 'absolute bottom-0 right-0 z-20 flex items-center justify-center pointer-events-none';
    apiStatusBadge.title = 'Live Google Sheets Connected';
  }

  // Set default tanggal hari ini
  const tanggalInput = document.getElementById('tanggal');
  if (tanggalInput) {
    const todayStr = new Date().toISOString().split('T')[0];
    tanggalInput.value = todayStr;
    tanggalInput.min = todayStr;
  }

  // Load Keuangan Data
  loadKeuanganData();

  // Form submit listener
  const form = document.getElementById('transaksiForm');
  if (form) {
    form.addEventListener('submit', handleAddTransaksi);
  }

  // Live nominal formatting preview
  const nominalInput = document.getElementById('nominal');
  const nominalPreview = document.getElementById('nominalPreview');
  if (nominalInput && nominalPreview) {
    nominalInput.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value) || 0;
      nominalPreview.textContent = e.target.value ? formatRupiah(val) : '';
    });
  }

  // Handle Mutasi field toggles on Jenis change
  const jenisSelect = document.getElementById('jenis');
  const mutasiContainer = document.getElementById('mutasiFieldsContainer');
  const standardMetodeContainer = document.getElementById('standardMetodeContainer');
  const catatanPelunasanContainer = document.getElementById('catatanPelunasanContainer');
  const keteranganInput = document.getElementById('keterangan');

  function updateJenisUI() {
    if (!jenisSelect) return;
    const isMutasi = jenisSelect.value === 'Mutasi';
    if (mutasiContainer) mutasiContainer.classList.toggle('hidden', !isMutasi);
    if (standardMetodeContainer) standardMetodeContainer.classList.toggle('hidden', isMutasi);
    if (catatanPelunasanContainer) catatanPelunasanContainer.classList.toggle('hidden', isMutasi);
    if (keteranganInput) {
      if (isMutasi) {
        const asal = document.getElementById('metodeAsal')?.value || 'QRIS';
        const tujuan = document.getElementById('metodeTujuan')?.value || 'BSI';
        keteranganInput.placeholder = `Mutasi saldo dari ${asal} ke ${tujuan}`;
      } else {
        keteranganInput.placeholder = 'Contoh: Beli kertas A4 rim';
      }
    }
  }

  if (jenisSelect) {
    jenisSelect.addEventListener('change', updateJenisUI);
  }

  const metodeAsalSelect = document.getElementById('metodeAsal');
  const metodeTujuanSelect = document.getElementById('metodeTujuan');
  if (metodeAsalSelect && metodeTujuanSelect) {
    const syncMutasiOptions = (changed) => {
      if (metodeAsalSelect.value === metodeTujuanSelect.value) {
        const opts = ['QRIS', 'Shopee', 'BSI'];
        const other = opts.find(o => o !== (changed === 'asal' ? metodeAsalSelect.value : metodeTujuanSelect.value)) || 'BSI';
        if (changed === 'asal') {
          metodeTujuanSelect.value = other;
        } else {
          metodeAsalSelect.value = other;
        }
      }
      updateJenisUI();
    };
    metodeAsalSelect.addEventListener('change', () => syncMutasiOptions('asal'));
    metodeTujuanSelect.addEventListener('change', () => syncMutasiOptions('tujuan'));
  }
});

// Load and calculate finance summaries (Stale-While-Revalidate)
async function loadKeuanganData() {
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  let hasRenderedCached = false;

  // Pre-fetch or ensure users list for resolving user names
  if (!window.allUsersList || window.allUsersList.length === 0) {
    if (typeof API !== 'undefined' && typeof API.getUsers === 'function') {
      API.getUsers().then(users => {
        if (Array.isArray(users) && users.length > 0) {
          window.allUsersList = users;
          if (typeof table !== 'undefined' && table && typeof table.rows === 'function') {
            table.rows().invalidate().draw(false);
          }
        }
      }).catch(e => console.warn('Users fetch skipped in keuangan:', e));
    }
  }

  // 1. FAST LOCAL CACHE RENDER (0ms)
  try {
    const local = (typeof FPManagerDB !== 'undefined') ? await FPManagerDB.getAll('keuangan') : [];
    if (Array.isArray(local) && local.length > 0) {
      currentKeuanganList = consolidateKeuanganList(local);
      calculateSummary(currentKeuanganList);
      initTable(currentKeuanganList);
      hasRenderedCached = true;
    }
  } catch (e) {
    console.debug('Local keuangan cache read skipped:', e);
  }

  if (!hasRenderedCached) {
    showKeuanganSkeletons();
  }

  // 2. BACKGROUND SERVER REVALIDATION
  try {
    let listMutasi = await API.getKeuangan();
    if (Array.isArray(listMutasi) && listMutasi.length > 0) {
      currentKeuanganList = consolidateKeuanganList(listMutasi);
      calculateSummary(currentKeuanganList);
      initTable(currentKeuanganList);
    }
  } catch (error) {
    console.error('Gagal memuat mutasi kas:', error);
    if (!hasRenderedCached && typeof Toast !== 'undefined') {
      Toast.error(isEn ? 'Error' : 'Gagal', isEn ? 'An error occurred while fetching financial records.' : 'Terjadi kesalahan saat mengambil riwayat keuangan.');
    }
  }
}

// Helper: Parse berbagai format tanggal/timestamp menjadi angka milidetik untuk pengurutan kronologis yang akurat
function parseKeuanganDateTimestamp(rawDate) {
  if (!rawDate) return 0;
  if (rawDate instanceof Date) {
    const t = rawDate.getTime();
    return isNaN(t) ? 0 : t;
  }
  const str = String(rawDate).trim();
  if (!str || str === '-') return 0;

  // Format YYYY-MM-DD (opsional jam HH:mm[:ss])
  const ymdMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (ymdMatch) {
    return new Date(
      Number(ymdMatch[1]),
      Number(ymdMatch[2]) - 1,
      Number(ymdMatch[3]),
      Number(ymdMatch[4] || 0),
      Number(ymdMatch[5] || 0),
      Number(ymdMatch[6] || 0)
    ).getTime();
  }

  // Format DD/MM/YYYY atau DD-MM-YYYY (opsional jam HH:mm[:ss])
  const dmyMatch = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[ ,T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (dmyMatch) {
    return new Date(
      Number(dmyMatch[3]),
      Number(dmyMatch[2]) - 1,
      Number(dmyMatch[1]),
      Number(dmyMatch[4] || 0),
      Number(dmyMatch[5] || 0),
      Number(dmyMatch[6] || 0)
    ).getTime();
  }

  // Format tanggal Indonesia (misal: "1 Desember 2026, 14:30" atau "1 Des 2026")
  const idMonths = {
    januari: 0, jan: 0, februari: 1, feb: 1, maret: 2, mar: 2, april: 3, apr: 3,
    mei: 4, may: 4, juni: 5, jun: 5, juli: 6, jul: 6, agustus: 7, agu: 7, agt: 7, aug: 7,
    september: 8, sep: 8, oktober: 9, okt: 9, oct: 9, november: 10, nov: 10, desember: 11, des: 11, dec: 11
  };
  const idMatch = str.toLowerCase().match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})(?:[ ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (idMatch && idMonths[idMatch[2]] !== undefined) {
    return new Date(
      Number(idMatch[3]),
      idMonths[idMatch[2]],
      Number(idMatch[1]),
      Number(idMatch[4] || 0),
      Number(idMatch[5] || 0),
      Number(idMatch[6] || 0)
    ).getTime();
  }

  const ts = Date.parse(str);
  return isNaN(ts) ? 0 : ts;
}

// Helper: Format tanggal & waktu dari timestamp ISO / Date (menggunakan created_at yang sudah ada)
function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      return String(dateStr);
    }
    const day = d.getDate();
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${minutes}`;
  } catch (e) {
    return String(dateStr);
  }
}

// Helper: Normalisasi nama akun pembayaran
function normalizePaymentMethod(rawMetode, fallbackSumber) {
  const m = String(rawMetode || '').trim().toLowerCase();
  if (m) {
    if (m.includes('bsi') || m.includes('syariah')) return 'BSI';
    if (m.includes('shopee')) return 'Shopee';
    if (m.includes('qris') || m.includes('kris')) return 'QRIS';
    if (m.includes('fiverr')) return 'Fiverr';
    if (m.includes('paypal')) return 'PayPal';
    if (m.includes('bca') || m.includes('bank') || m.includes('transfer') || m.includes('mandiri') || m.includes('bri') || m.includes('bni')) return 'Transfer Bank';
    if (m.includes('tunai') || m.includes('cash')) return 'Tunai';
    return String(rawMetode).trim();
  }

  // Fallback hanya jika rawMetode kosong
  const s = String(fallbackSumber || '').trim().toLowerCase();
  if (s) {
    if (s.includes('bsi') || s.includes('syariah')) return 'BSI';
    if (s.includes('shopee')) return 'Shopee';
    if (s.includes('qris') || s.includes('kris')) return 'QRIS';
    if (s.includes('fiverr')) return 'Fiverr';
    if (s.includes('paypal')) return 'PayPal';
    if (s.includes('bca') || s.includes('bank') || s.includes('transfer') || s.includes('mandiri') || s.includes('bri') || s.includes('bni')) return 'Transfer Bank';
    if (s.includes('tunai') || s.includes('cash')) return 'Tunai';
    return String(fallbackSumber).trim();
  }

  return 'QRIS';
}

// Mengelompokkan transaksi berbasis ID Projek sehingga 1 projek = 1 baris
function consolidateKeuanganList(list) {
  if (!Array.isArray(list)) return [];
  const projectMap = new Map();
  const result = [];

  list.forEach(item => {
    if (!item) return;
    const ket = String(item.keterangan || '');
    const match = ket.match(/PRJ-\d+[-a-zA-Z0-9_]*/i) || String(item.id || '').match(/PRJ-\d+[-a-zA-Z0-9_]*/i) || (item.idProyek ? String(item.idProyek).match(/PRJ-\d+[-a-zA-Z0-9_]*/i) : null);
    const prjId = match ? match[0] : (item.idProyek ? String(item.idProyek) : '');

    // Jika tertaut ke ID Projek dan bertipe Pemasukan
    if (prjId && item.jenis === 'Pemasukan') {
      const isCurPelunasanRow = Boolean(item.isPelunasan || String(item.keterangan || '').toLowerCase().includes('pelunasan'));
      if (projectMap.has(prjId)) {
        const existing = projectMap.get(prjId);
        const exTotal = (typeof parseCleanNumber === 'function') ? parseCleanNumber(existing.totalProyek, parseCleanNumber(existing.nominal, 0)) : (Number(existing.totalProyek) || Number(existing.nominal) || 0);
        const curTotal = (typeof parseCleanNumber === 'function') ? parseCleanNumber(item.totalProyek, parseCleanNumber(item.nominal, 0)) : (Number(item.totalProyek) || Number(item.nominal) || 0);
        const finalTotal = Math.max(exTotal, curTotal);

        const exDp = (typeof parseCleanNumber === 'function') ? parseCleanNumber(existing.dp, 0) : (Number(existing.dp) || 0);
        let curDp = (typeof parseCleanNumber === 'function') ? parseCleanNumber(item.dp, 0) : (Number(item.dp) || 0);

        let curPelunasan = (typeof parseCleanNumber === 'function') ? parseCleanNumber(item.pelunasan, 0) : (Number(item.pelunasan) || 0);
        if (curPelunasan === 0 && isCurPelunasanRow) {
          curPelunasan = (typeof parseCleanNumber === 'function') ? parseCleanNumber(item.nominal, 0) : (Number(item.nominal) || 0);
        } else if (curPelunasan === 0 && curDp === 0 && (Number(item.nominal) || 0) > 0 && exDp > 0) {
          curPelunasan = (typeof parseCleanNumber === 'function') ? parseCleanNumber(item.nominal, 0) : (Number(item.nominal) || 0);
        }

        const finalDp = Math.max(exDp, curDp);
        const finalPelunasan = Math.max((typeof parseCleanNumber === 'function') ? parseCleanNumber(existing.pelunasan, 0) : (Number(existing.pelunasan) || 0), curPelunasan);

        const isLunas = String(item.statusPembayaran || '').toLowerCase().includes('lunas') || String(existing.statusPembayaran || '').toLowerCase().includes('lunas') || (finalDp + finalPelunasan >= finalTotal && finalTotal > 0);
        const finalSisa = isLunas ? 0 : Math.max(0, finalTotal - finalDp - finalPelunasan);
        const finalStatus = isLunas ? 'Lunas' : (finalDp > 0 ? 'DP' : 'Belum');

        existing.totalProyek = finalTotal;
        existing.totalPembayaran = finalTotal;
        existing.dp = finalDp;
        existing.pelunasan = finalPelunasan;
        existing.sisa = finalSisa;
        existing.statusPembayaran = finalStatus;
        existing.nominal = isLunas ? finalTotal : finalDp;
        if (item.catatanPelunasan) existing.catatanPelunasan = item.catatanPelunasan;
        if (item.metodeBayarDp && (curDp > 0 || !existing.metodeBayarDp)) existing.metodeBayarDp = item.metodeBayarDp;
        if (item.metodeBayarPelunasan) {
          existing.metodeBayarPelunasan = item.metodeBayarPelunasan;
        } else if (isCurPelunasanRow || curPelunasan > 0) {
          existing.metodeBayarPelunasan = item.metodePembayaran || existing.metodeBayarPelunasan;
        }
        if (item.metodePembayaran && !existing.metodePembayaran) existing.metodePembayaran = item.metodePembayaran;
        if (item.sumber) existing.sumber = item.sumber;
        const exTs = parseKeuanganDateTimestamp(existing.createdAt || existing.tanggal);
        const curTs = parseKeuanganDateTimestamp(item.createdAt || item.tanggal);
        if (curTs >= exTs && curTs > 0) {
          if (item.tanggal) existing.tanggal = item.tanggal;
          if (item.createdAt) existing.createdAt = item.createdAt;
        } else {
          if (!existing.tanggal && item.tanggal) existing.tanggal = item.tanggal;
          if (!existing.createdAt && item.createdAt) existing.createdAt = item.createdAt;
        }
      } else {
        const total = (typeof parseCleanNumber === 'function') ? parseCleanNumber(item.totalProyek, parseCleanNumber(item.nominal, 0)) : (Number(item.totalProyek) || Number(item.nominal) || 0);
        let dp = 0;
        let pelunasan = 0;
        if (isCurPelunasanRow) {
          pelunasan = (typeof parseCleanNumber === 'function') ? parseCleanNumber(item.pelunasan || item.nominal, 0) : (Number(item.pelunasan || item.nominal) || 0);
          dp = (typeof parseCleanNumber === 'function') ? parseCleanNumber(item.dp, 0) : (Number(item.dp) || 0);
        } else {
          dp = (typeof parseCleanNumber === 'function') ? parseCleanNumber(item.dp !== undefined ? item.dp : (String(item.statusPembayaran || '').toLowerCase() === 'belum' ? 0 : item.nominal), 0) : (Number(item.dp !== undefined ? item.dp : (String(item.statusPembayaran || '').toLowerCase() === 'belum' ? 0 : item.nominal)) || 0);
          pelunasan = (typeof parseCleanNumber === 'function') ? parseCleanNumber(item.pelunasan, 0) : (Number(item.pelunasan) || 0);
        }

        const isLunas = String(item.statusPembayaran || '').toLowerCase().includes('lunas') || ((dp + pelunasan) >= total && total > 0);
        const sisa = isLunas ? 0 : (item.sisa !== undefined ? ((typeof parseCleanNumber === 'function') ? parseCleanNumber(item.sisa, 0) : Number(item.sisa)) : Math.max(0, total - dp - pelunasan));
        const status = isLunas ? 'Lunas' : (dp > 0 ? 'DP' : 'Belum');

        const consolidated = {
          ...item,
          idProyek: prjId,
          totalProyek: total,
          totalPembayaran: total,
          dp: dp,
          pelunasan: pelunasan,
          sisa: sisa,
          statusPembayaran: status,
          nominal: isLunas ? total : dp,
          catatanPelunasan: item.catatanPelunasan || '',
          metodeBayarDp: item.metodeBayarDp || (!isCurPelunasanRow ? item.metodePembayaran : '') || '',
          metodeBayarPelunasan: item.metodeBayarPelunasan || (isCurPelunasanRow || isLunas ? item.metodePembayaran : '') || '',
          sumber: item.sumber || '',
          createdAt: item.createdAt || item.tanggal || ''
        };
        projectMap.set(prjId, consolidated);
        result.push(consolidated);
      }
    } else {
      result.push(item);
    }
  });

  return result;
}

// Compute total income, expenses, current cash balance, and account group breakdowns
function calculateSummary(mutasiList) {
  const summary = (typeof calculateKeuanganSummary === 'function')
    ? calculateKeuanganSummary(mutasiList)
    : { totalIn: 0, totalOut: 0, saldo: 0, accountsMap: {} };

  const totalIn = summary.totalIn || 0;
  const totalOut = summary.totalOut || 0;
  const saldo = summary.saldo !== undefined ? summary.saldo : (totalIn - totalOut);
  const accountsMap = summary.accountsMap || {};

  const pemasukanEl = document.getElementById('totalPemasukan');
  if (pemasukanEl) pemasukanEl.textContent = formatRupiah(totalIn);

  const pengeluaranEl = document.getElementById('totalPengeluaran');
  if (pengeluaranEl) pengeluaranEl.textContent = formatRupiah(totalOut);

  const saldoEl = document.getElementById('saldoBersih');
  if (saldoEl) {
    saldoEl.textContent = formatRupiah(saldo);
    if (saldo < 0) {
      saldoEl.className = 'text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1 block';
    } else {
      saldoEl.className = 'text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 block';
    }
  }

  // Render Category Groups and Account Breakdown
  renderWalletBreakdown(accountsMap);
}

// Render dynamic group distribution (QRIS, Shopee, BSI)
function renderWalletBreakdown(accountsMap) {
  const accountKeys = Object.keys(accountsMap);
  let groupTotals = {
    ewallet: { totalSaldo: 0, totalIn: 0, totalOut: 0, count: 0, accounts: [] },
    market: { totalSaldo: 0, totalIn: 0, totalOut: 0, count: 0, accounts: [] },
    bank: { totalSaldo: 0, totalIn: 0, totalOut: 0, count: 0, accounts: [] }
  };

  accountKeys.forEach(key => {
    const acc = accountsMap[key];
    const netSaldo = acc.totalIn - acc.totalOut;
    let grp = 'ewallet';
    if (key === 'BSI' || acc.group === 'bank') grp = 'bank';
    else if (key === 'Shopee' || acc.group === 'market') grp = 'market';

    const hasActivityOrBalance = netSaldo !== 0 || acc.totalIn > 0 || acc.totalOut > 0 || acc.txCount > 0;

    if (groupTotals[grp]) {
      groupTotals[grp].totalSaldo += netSaldo;
      groupTotals[grp].totalIn += acc.totalIn;
      groupTotals[grp].totalOut += acc.totalOut;
      if (hasActivityOrBalance || key === 'QRIS' || key === 'Shopee' || key === 'BSI') {
        groupTotals[grp].count += 1;
        groupTotals[grp].accounts.push({ key, ...acc, netSaldo });
      }
    }
  });

  // Update Group 1: QRIS
  const ewalletEl = document.getElementById('totalSaldoEwallet');
  const qrisAcc = accountsMap['QRIS'] || { totalIn: 0, totalOut: 0, txCount: 0 };
  const qrisSaldo = (qrisAcc.totalIn || 0) - (qrisAcc.totalOut || 0);
  if (ewalletEl) ewalletEl.textContent = formatRupiah(qrisSaldo);
  const ewalletBadge = document.getElementById('ewalletCountBadge');
  if (ewalletBadge) {
    ewalletBadge.textContent = `${qrisAcc.txCount || 0} Transaksi`;
  }
  const ewalletList = document.getElementById('ewalletMiniList');
  if (ewalletList) {
    ewalletList.innerHTML = `
      <div class="flex items-center justify-between py-1 px-1.5 rounded-lg cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-zinc-700 dark:text-zinc-300 transition ${currentWalletFilter === 'QRIS' ? 'bg-indigo-100 dark:bg-indigo-900/60 font-semibold' : ''}" onclick="filterTableByWallet('QRIS')" title="Klik untuk filter transaksi QRIS">
        <span class="flex items-center gap-1.5 truncate">
          <i class="fa-solid fa-qrcode text-indigo-500 text-[10px]"></i>
          <span class="truncate">QRIS All Payment</span>
        </span>
        <span class="font-bold font-mono ${qrisSaldo < 0 ? 'text-rose-500' : 'text-zinc-900 dark:text-zinc-100'}">${formatRupiah(qrisSaldo)}</span>
      </div>
    `;
  }

  // Update Group 2: Shopee (Marketplace)
  const marketEl = document.getElementById('totalSaldoMarket');
  const shopeeAcc = accountsMap['Shopee'] || { totalIn: 0, totalOut: 0, txCount: 0 };
  const shopeeSaldo = (shopeeAcc.totalIn || 0) - (shopeeAcc.totalOut || 0);
  if (marketEl) marketEl.textContent = formatRupiah(shopeeSaldo);
  const marketBadge = document.getElementById('marketCountBadge');
  if (marketBadge) {
    marketBadge.textContent = `${shopeeAcc.txCount || 0} Transaksi`;
  }
  const marketList = document.getElementById('marketMiniList');
  if (marketList) {
    marketList.innerHTML = `
      <div class="flex items-center justify-between py-1 px-1.5 rounded-lg cursor-pointer hover:bg-orange-50 dark:hover:bg-orange-950/40 text-zinc-700 dark:text-zinc-300 transition ${currentWalletFilter === 'Shopee' ? 'bg-orange-100 dark:bg-orange-900/60 font-semibold' : ''}" onclick="filterTableByWallet('Shopee')" title="Klik untuk filter transaksi Shopee">
        <span class="flex items-center gap-1.5 truncate">
          <i class="fa-solid fa-bag-shopping text-orange-500 text-[10px]"></i>
          <span class="truncate">Shopee @premium_dz</span>
        </span>
        <span class="font-bold font-mono ${shopeeSaldo < 0 ? 'text-rose-500' : 'text-zinc-900 dark:text-zinc-100'}">${formatRupiah(shopeeSaldo)}</span>
      </div>
    `;
  }

  // Update Group 3: BSI (Bank Syariah Indonesia)
  const bsiEl = document.getElementById('totalSaldoBsi');
  const bsiAcc = accountsMap['BSI'] || { totalIn: 0, totalOut: 0, txCount: 0 };
  const bsiSaldo = (bsiAcc.totalIn || 0) - (bsiAcc.totalOut || 0);
  if (bsiEl) bsiEl.textContent = formatRupiah(bsiSaldo);
  const bsiBadge = document.getElementById('bsiCountBadge');
  if (bsiBadge) {
    bsiBadge.textContent = `${bsiAcc.txCount || 0} Transaksi`;
  }
  const bsiList = document.getElementById('bsiMiniList');
  if (bsiList) {
    bsiList.innerHTML = `
      <div class="flex items-center justify-between py-1 px-1.5 rounded-lg cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-zinc-700 dark:text-zinc-300 transition ${currentWalletFilter === 'BSI' ? 'bg-emerald-100 dark:bg-emerald-900/60 font-semibold' : ''}" onclick="filterTableByWallet('BSI')" title="Klik untuk filter transaksi BSI">
        <span class="flex items-center gap-1.5 truncate">
          <i class="fa-solid fa-building-columns text-emerald-500 text-[10px]"></i>
          <span class="truncate">BSI Bank Syariah</span>
        </span>
        <span class="font-bold font-mono ${bsiSaldo < 0 ? 'text-rose-500' : 'text-zinc-900 dark:text-zinc-100'}">${formatRupiah(bsiSaldo)}</span>
      </div>
    `;
  }
}

// Global Wallet Filter State
let currentWalletFilter = null;

function filterTableByWallet(walletKey) {
  if (!table) return;
  if (currentWalletFilter === walletKey) {
    clearWalletFilter();
    return;
  }
  currentWalletFilter = walletKey;

  // Cari transaksi yang cocok dengan akun pembayaran
  table.search(walletKey).draw();

  const filterBadge = document.getElementById('activeWalletFilterBadge');
  const filterName = document.getElementById('activeWalletFilterName');
  if (filterBadge && filterName) {
    filterName.textContent = walletKey;
    filterBadge.classList.remove('hidden');
    filterBadge.classList.add('flex');
  }

  document.querySelectorAll('.wallet-card-item').forEach(card => {
    if (card.dataset.walletKey === walletKey) {
      card.classList.add('ring-2', 'ring-indigo-500', 'shadow-md');
    } else {
      card.classList.remove('ring-2', 'ring-indigo-500', 'shadow-md');
    }
  });

  if (typeof Toast !== 'undefined') {
    Toast.info('Filter Akun', `Menampilkan mutasi untuk: ${walletKey}`);
  }

  const tblContainer = document.getElementById('keuanganTable');
  if (tblContainer) {
    tblContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function clearWalletFilter() {
  currentWalletFilter = null;
  if (table) {
    table.search('').draw();
  }
  const filterBadge = document.getElementById('activeWalletFilterBadge');
  if (filterBadge) {
    filterBadge.classList.add('hidden');
    filterBadge.classList.remove('flex');
  }
  document.querySelectorAll('.wallet-card-item').forEach(card => {
    card.classList.remove('ring-2', 'ring-indigo-500', 'shadow-md');
  });

  if (typeof Toast !== 'undefined') {
    Toast.info('Filter Direset', 'Menampilkan seluruh riwayat transaksi.');
  }
}
window.filterTableByWallet = filterTableByWallet;
window.clearWalletFilter = clearWalletFilter;

// Helper: Render Badge Metode Pembayaran
function renderPaymentMethodBadge(rawMethod, fallbackSumber) {
  const m = normalizePaymentMethod(rawMethod, fallbackSumber);
  if (m === 'Shopee') {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400 border border-orange-200 dark:border-orange-800" title="Metode: Shopee"><i class="fa-solid fa-bag-shopping text-orange-500 text-[10px]"></i> Shopee</span>`;
  } else if (m === 'QRIS') {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800" title="Metode: QRIS"><i class="fa-solid fa-qrcode text-indigo-500 text-[10px]"></i> QRIS</span>`;
  } else if (m === 'BSI') {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800" title="Metode: BSI"><i class="fa-solid fa-building-columns text-emerald-500 text-[10px]"></i> BSI</span>`;
  } else if (m === 'Fiverr') {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800" title="Metode: Fiverr"><i class="fa-solid fa-bolt text-emerald-500 text-[10px]"></i> Fiverr</span>`;
  } else if (m === 'Transfer Bank') {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800" title="Metode: Transfer Bank"><i class="fa-solid fa-building-columns text-blue-500 text-[10px]"></i> Bank</span>`;
  } else if (m === 'Tunai') {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400 border border-teal-200 dark:border-teal-800" title="Metode: Tunai"><i class="fa-solid fa-money-bill-wave text-teal-500 text-[10px]"></i> Tunai</span>`;
  }
  const cleanName = escapeHtml(rawMethod || 'QRIS');
  return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700" title="Metode: ${cleanName}"><i class="fa-solid fa-credit-card text-zinc-500 text-[10px]"></i> ${cleanName}</span>`;
}

// Helper to resolve user ID into user's display name
function getUserDisplayName(userId) {
  if (!userId) return '-';
  const uidStr = String(userId).trim().toLowerCase();
  const users = window.allUsersList || [];
  const found = users.find(u => {
    const id = String(u.id || '').trim().toLowerCase();
    const uId = String(u.userId || '').trim().toLowerCase();
    const uname = String(u.username || '').trim().toLowerCase();
    return id === uidStr || uId === uidStr || uname === uidStr;
  });
  if (found) {
    return found.name || found.nama || found.username || userId;
  }
  const cur = (typeof Auth !== 'undefined' && typeof Auth.getUser === 'function') ? Auth.getUser() : null;
  if (cur && (String(cur.id || '').toLowerCase() === uidStr || String(cur.userId || '').toLowerCase() === uidStr)) {
    return cur.name || cur.nama || cur.username || 'User';
  }
  if (uidStr === 'usr-001' || uidStr === '1' || uidStr === 'admin' || uidStr === 'wansmin') {
    return (cur && cur.name) ? cur.name : 'Super Admin';
  }
  return userId;
}

// Initialize DataTable for mutation ledger
function initTable(data) {
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const sortedData = Array.isArray(data)
    ? [...data].sort((a, b) => {
        const tsB = parseKeuanganDateTimestamp((b && (b.createdAt || b.tanggal)) || '');
        const tsA = parseKeuanganDateTimestamp((a && (a.createdAt || a.tanggal)) || '');
        return tsB - tsA;
      })
    : [];
  if ($.fn.DataTable.isDataTable('#keuanganTable')) {
    $('#keuanganTable').DataTable().destroy();
  }
  $('#keuanganTable tbody').empty();

  const dtLang = isEn ? {
    search: "Search Transactions:",
    lengthMenu: "Show _MENU_ entries",
    info: "Showing _START_ to _END_ of _TOTAL_ transactions",
    infoEmpty: "Showing 0 to 0 of 0 transactions",
    infoFiltered: "(filtered from _MAX_ total records)",
    paginate: {
      first: "First",
      last: "Last",
      next: "Next",
      previous: "Previous"
    },
    zeroRecords: "No matching transactions found"
  } : {
    search: "Cari Transaksi:",
    lengthMenu: "Tampilkan _MENU_ baris",
    info: "Menampilkan _START_ sampai _END_ dari _TOTAL_ transaksi",
    infoEmpty: "Menampilkan 0 sampai 0 dari 0 transaksi",
    infoFiltered: "(disaring dari _MAX_ total data)",
    paginate: {
      first: "Pertama",
      last: "Terakhir",
      next: "Lanjut",
      previous: "Sebelum"
    },
    zeroRecords: "Tidak ada riwayat transaksi"
  };

  table = $('#keuanganTable').DataTable({
    autoWidth: false,
    deferRender: true,
    data: sortedData,
    columns: [
      {
        data: null,
        orderable: false,
        className: 'text-center',
        width: '40px',
        render: function (data, type, row) {
          const rowData = row || data || {};
          const id = rowData.id || rowData.idTransaksi || '';
          return `<input type="checkbox" value="${escapeHtml(id)}" class="keuangan-checkbox rounded border-zinc-300 dark:border-zinc-700 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer">`;
        }
      },
      {
        name: 'col-number',
        data: null,
        orderable: false,
        searchable: false,
        defaultContent: '',
        className: 'text-center w-10 font-semibold text-zinc-500 dark:text-zinc-400 font-mono text-xs col-number',
        render: function () {
          return '';
        }
      },
      {
        data: 'id',
        className: 'font-mono text-xs',
        render: function (data, type, row) {
          const isMutasi = row.jenis === 'Mutasi' || row.jenis === 'Pindah Saldo';
          const uid = (row && row.userId) || 'USR-001';

          if (isMutasi) {
            return `
              <div>
                <div><span class="px-2 py-0.5 text-[11px] font-mono font-bold rounded bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800">MUTASI</span></div>
                <div class="mt-1 text-[10px] text-zinc-400 font-mono">${escapeHtml(data || '-')}</div>
              </div>
            `;
          }

          const ket = String(row && row.keterangan || '');
          const match = ket.match(/PRJ-\d+[-a-zA-Z0-9_]*/i) || String(data || '').match(/PRJ-\d+[-a-zA-Z0-9_]*/i) || (row && row.idProyek ? String(row.idProyek).match(/PRJ-\d+[-a-zA-Z0-9_]*/i) : null);
          const prjId = match ? match[0] : (row && row.idProyek ? row.idProyek : '');

          let prjBadge = '';
          if (prjId) {
            prjBadge = `<a href="tambah-proyek.html?id=${encodeURIComponent(prjId)}" class="px-2 py-0.5 text-xs font-mono font-semibold rounded bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/50 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 transition-colors inline-block" title="Buka Detail / Edit Projek">${escapeHtml(prjId)}</a>`;
          } else {
            prjBadge = `<span class="px-2 py-0.5 text-xs font-mono font-semibold rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">${escapeHtml(data || '-')}</span>`;
          }

          const userBadge = `<div class="mt-1 flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400 font-medium" title="${escapeHtml(getUserDisplayName(uid))}"><i class="fa-solid fa-user-circle text-[10px]"></i><span>${escapeHtml(getUserDisplayName(uid))}</span></div>`;

          return `<div>${prjBadge}${userBadge}</div>`;
        }
      },
      {
        data: 'tanggal',
        type: 'num',
        render: function (data, type, row) {
          const rawDate = row.createdAt || row.tanggal || data;
          if (type === 'display') {
            return `<span class="text-xs text-zinc-700 dark:text-zinc-300 font-medium whitespace-nowrap" title="Dibuat: ${escapeHtml(rawDate)}">${formatDateTime(rawDate)}</span>`;
          }
          if (type === 'sort' || type === 'type') {
            return parseKeuanganDateTimestamp(rawDate);
          }
          if (type === 'filter') {
            return `${formatDateTime(rawDate)} ${rawDate || ''}`;
          }
          return rawDate;
        }
      },
      {
        data: 'keterangan',
        render: function (data, type, row) {
          const isMutasi = row.jenis === 'Mutasi' || row.jenis === 'Pindah Saldo';
          const isExpense = row.jenis === 'Pengeluaran';
          
          let icon = '<i class="fa-solid fa-arrow-turn-down text-emerald-500 mr-1.5"></i>';
          let extraBadges = '';

          if (isMutasi) {
            icon = '<i class="fa-solid fa-arrow-right-arrow-left text-purple-500 mr-1.5"></i>';
            extraBadges = `<div class="mt-1"><span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800">Pindah Saldo</span></div>`;
          } else if (isExpense) {
            icon = '<i class="fa-solid fa-arrow-turn-up text-rose-500 mr-1.5"></i>';
            extraBadges = `<div class="mt-1"><span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800">Pengeluaran</span></div>`;
          } else {
            // Pemasukan
            const st = String(row.statusPembayaran || '').toLowerCase();
            const isLunas = st.includes('lunas');
            const isUnpaid = st === 'belum';
            const totalNom = (typeof parseCleanNumber === 'function') ? parseCleanNumber(row.totalProyek, parseCleanNumber(row.nominal, 0)) : (Number(row.totalProyek) || Number(row.nominal) || 0);
            const dpVal = (typeof parseCleanNumber === 'function') ? parseCleanNumber(row.dp !== undefined ? row.dp : (isUnpaid ? 0 : row.nominal), 0) : (Number(row.dp) || 0);
            const pelVal = (typeof parseCleanNumber === 'function') ? parseCleanNumber(row.pelunasan, 0) : (Number(row.pelunasan) || 0);
            const sisaVal = isLunas ? 0 : ((typeof parseCleanNumber === 'function') ? parseCleanNumber(row.sisa, Math.max(0, totalNom - dpVal - pelVal)) : Math.max(0, totalNom - dpVal - pelVal));

            let statusBadge = `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">Lunas</span>`;
            if (st === 'dp') {
              statusBadge = `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800">DP</span>`;
            } else if (isUnpaid) {
              statusBadge = `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">Belum</span>`;
            }

            const totalInfo = totalNom > 0
              ? `<div class="mt-1 flex items-center gap-1.5 flex-wrap text-[11px]">${statusBadge}<span class="font-mono text-zinc-600 dark:text-zinc-400">Total: <strong class="text-zinc-900 dark:text-zinc-100">${formatRupiah(totalNom)}</strong></span>${sisaVal > 0 ? `<span class="text-amber-600 dark:text-amber-400 font-bold font-mono">(Sisa: ${formatRupiah(sisaVal)})</span>` : ''}</div>`
              : `<div class="mt-1">${statusBadge}</div>`;
            extraBadges = totalInfo;
          }

          const noteHtml = row.catatanPelunasan ? `<div class="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-1 font-medium"><i class="fa-solid fa-receipt text-[10px] text-indigo-500"></i><span>${escapeHtml(row.catatanPelunasan)}</span></div>` : '';
          return `<div><div class="font-medium text-zinc-800 dark:text-zinc-200">${icon}${escapeHtml(data || '')}</div>${extraBadges}${noteHtml}</div>`;
        }
      },
      {
        data: null,
        render: function (data, type, row) {
          const isMutasi = row.jenis === 'Mutasi' || row.jenis === 'Pindah Saldo';
          if (isMutasi) {
            const asalMethod = row.metodeBayarDp || row.metodeAsal || row.sumber || 'QRIS';
            return `
              <div class="space-y-1">
                <div class="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Metode Asal:</div>
                <div>${renderPaymentMethodBadge(asalMethod, row.sumber)}</div>
                <div class="font-bold font-mono text-xs text-rose-600 dark:text-rose-400">- ${formatRupiah(Number(row.nominal) || 0)}</div>
              </div>
            `;
          }

          if (row.jenis === 'Pengeluaran') {
            const outMethod = row.metodePembayaran || row.metode || 'QRIS';
            return `
              <div class="space-y-1">
                <div class="font-bold text-xs text-rose-600 dark:text-rose-400">- ${formatRupiah(Number(row.nominal) || 0)}</div>
                <div>${renderPaymentMethodBadge(outMethod, row.sumber)}</div>
              </div>
            `;
          }

          const isUnpaid = String(row.statusPembayaran || '').toLowerCase() === 'belum';
          const dpVal = (typeof parseCleanNumber === 'function') ? parseCleanNumber(row.dp !== undefined ? row.dp : (row.totalDp !== undefined ? row.totalDp : (isUnpaid ? 0 : row.nominal)), 0) : (Number(row.dp !== undefined ? row.dp : (row.totalDp !== undefined ? row.totalDp : (isUnpaid ? 0 : row.nominal))) || 0);
          const dpMethod = row.metodeBayarDp || row.metodePembayaran || row.sumber || 'QRIS';

          return `
            <div class="space-y-1">
              <div class="font-bold text-xs ${dpVal > 0 ? 'text-zinc-900 dark:text-zinc-100 font-mono' : 'text-zinc-400 italic'}">${dpVal > 0 ? formatRupiah(dpVal) : 'Rp0'}</div>
              <div>${renderPaymentMethodBadge(dpMethod, row.sumber)}</div>
            </div>
          `;
        }
      },
      {
        data: null,
        render: function (data, type, row) {
          const isMutasi = row.jenis === 'Mutasi' || row.jenis === 'Pindah Saldo';
          if (isMutasi) {
            const tujuanMethod = row.metodeBayarPelunasan || row.metodeTujuan || row.tujuan || 'BSI';
            return `
              <div class="space-y-1">
                <div class="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Metode Tujuan:</div>
                <div>${renderPaymentMethodBadge(tujuanMethod, row.sumber)}</div>
                <div class="font-bold font-mono text-xs text-emerald-600 dark:text-emerald-400">+ ${formatRupiah(Number(row.nominal) || 0)}</div>
              </div>
            `;
          }

          if (row.jenis === 'Pengeluaran') {
            return `<span class="text-zinc-400 text-xs italic">-</span>`;
          }

          const st = String(row.statusPembayaran || '').toLowerCase();
          const isLunas = st.includes('lunas');
          const totalNom = (typeof parseCleanNumber === 'function') ? parseCleanNumber(row.totalProyek, parseCleanNumber(row.nominal, 0)) : (Number(row.totalProyek || row.totalPembayaran || row.nominal || 0));
          const dpVal = (typeof parseCleanNumber === 'function') ? parseCleanNumber(row.dp !== undefined ? row.dp : (st === 'belum' ? 0 : row.nominal), 0) : 0;
          let pelunasanVal = (typeof parseCleanNumber === 'function') ? parseCleanNumber(row.pelunasan !== undefined ? row.pelunasan : row.totalPelunasan, 0) : 0;
          const dpMethod = row.metodeBayarDp || row.metodePembayaran || row.sumber || 'QRIS';
          const pelunasanMethod = row.metodeBayarPelunasan || row.metodePembayaran || row.metodeBayarDp || row.sumber || 'Shopee';
          const sisaVal = isLunas ? 0 : ((typeof parseCleanNumber === 'function') ? parseCleanNumber(row.sisa, Math.max(0, totalNom - dpVal - pelunasanVal)) : Math.max(0, totalNom - dpVal - pelunasanVal));

          if (isLunas) {
            if (pelunasanVal <= 0 && totalNom > dpVal) {
              pelunasanVal = Math.max(0, totalNom - dpVal);
            }
            if (dpVal >= totalNom && pelunasanVal === 0) {
              return `
                <div class="space-y-1">
                  <div class="font-bold text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><i class="fa-solid fa-circle-check text-[10px]"></i> Lunas (100% DP)</div>
                  <div>${renderPaymentMethodBadge(dpMethod, row.sumber)}</div>
                </div>
              `;
            }
            return `
              <div class="space-y-1">
                <div class="font-bold text-xs text-emerald-600 dark:text-emerald-400 font-mono">${formatRupiah(pelunasanVal > 0 ? pelunasanVal : totalNom)}</div>
                <div>${renderPaymentMethodBadge(pelunasanMethod, row.sumber)}</div>
              </div>
            `;
          } else if (st === 'dp') {
            return `
              <div class="space-y-0.5">
                <div class="font-semibold text-xs text-amber-600 dark:text-amber-400">Belum Lunas</div>
                <div class="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">Sisa: ${formatRupiah(sisaVal)}</div>
              </div>
            `;
          } else {
            return `<span class="text-zinc-400 text-xs italic">Belum Ada</span>`;
          }
        }
      },
      {
        data: null,
        orderable: false,
        className: 'text-center',
        render: function (data, type, row) {
          const rowData = row || data || {};
          const id = rowData.id || rowData.idTransaksi || '';
          const escapedId = escapeHtml(id);
          return `
            <div class="flex space-x-1.5 justify-center">
              <button onclick="editTransaksi('${escapedId}')" class="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 rounded-md text-xs font-semibold transition-colors" title="Edit Transaksi">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button onclick="deleteTransaksi('${escapedId}')" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/80 text-rose-700 dark:text-rose-300 rounded-md text-xs font-semibold transition-colors" title="Hapus Transaksi">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          `;
        }
      }
    ],
    order: [[3, 'desc']], // Urutkan tanggal terbaru (indeks 3 setelah kolom No)
    language: dtLang
  });

  // Reset bulk delete button and select-all state on table reload
  const selectAllCb = document.getElementById('selectAllKeuangan');
  if (selectAllCb) selectAllCb.checked = false;
  updateBulkDeleteKeuanganButton();

  // Update penomoran visual baris tabel (UI only, selalu mulai 1 di paling atas dan berlanjut per halaman)
  function updateKeuanganRowNumbers() {
    const info = (table && typeof table.page === 'function' && table.page.info) ? table.page.info() : null;
    const start = (info && typeof info.start === 'number') ? info.start : 0;
    const col = table.column('.col-number', { search: 'applied', order: 'applied', page: 'current' });
    if (col && col.nodes) {
      col.nodes().each(function (cell, i) {
        const el = cell || this;
        if (el) el.innerHTML = start + i + 1;
      });
    }
  }
  table.on('order.dt search.dt draw.dt', updateKeuanganRowNumbers);
  updateKeuanganRowNumbers();
}

// Quick Update DP (Inline dari Dropdown Kolom DP)
async function quickUpdateDp(id, action) {
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const tx = currentKeuanganList.find(k => String(k.id) === String(id));
  if (!tx) return;

  const totalNom = Number(tx.totalProyek) || Number(tx.nominal) || 0;
  const currentDp = Number(tx.dp) || 0;

  let newDp = 0;
  let newSisa = totalNom;
  let newStatus = 'Belum';

  if (action === 'belum') {
    newDp = 0;
    newSisa = totalNom;
    newStatus = 'Belum';
  } else if (action === 'dp_custom') {
    newDp = (currentDp > 0 && currentDp < totalNom) ? currentDp : Math.round(totalNom / 2);
    newSisa = Math.max(0, totalNom - newDp);
    newStatus = newDp > 0 ? 'DP' : 'Belum';
  }

  try {
    if (typeof Toast !== 'undefined') {
      Toast.info(isEn ? "Updating" : "Memperbarui", isEn ? "Updating DP..." : "Memperbarui data DP...");
    }

    const isLunas = newStatus === 'Lunas' || newSisa <= 0;
    const realCash = isLunas ? totalNom : newDp;

    const payload = {
      statusPembayaran: newStatus,
      nominal: realCash,
      dp: newDp,
      sisa: newSisa,
      totalProyek: totalNom,
      catatanPelunasan: tx.catatanPelunasan || ''
    };

    const res = await API.updateKeuangan(id, payload);
    if (res && res.success) {
      if (typeof Toast !== 'undefined') {
        Toast.success(isEn ? "Success" : "Berhasil", isEn ? `DP updated to ${formatRupiah(newDp)}.` : `DP berhasil diperbarui menjadi ${formatRupiah(newDp)}.`);
      }
      await loadKeuanganData();
    } else {
      if (typeof Toast !== 'undefined') {
        Toast.error(isEn ? "Failed" : "Gagal", res ? res.message : "Gagal memperbarui DP.");
      }
      await loadKeuanganData();
    }
  } catch (err) {
    console.error("quickUpdateDp error:", err);
    await loadKeuanganData();
  }
}

// Quick Update Pelunasan (Inline dari Dropdown Kolom Pelunasan)
async function quickUpdatePelunasan(id, action) {
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const tx = currentKeuanganList.find(k => String(k.id) === String(id));
  if (!tx) return;

  const totalNom = Number(tx.totalProyek) || Number(tx.nominal) || 0;
  const currentDp = Number(tx.dp) || 0;
  const currentPelunasan = Number(tx.pelunasan) || 0;
  const currentSisa = tx.sisa !== undefined ? Number(tx.sisa) : Math.max(0, totalNom - currentDp - currentPelunasan);

  let newDp = currentDp;
  let newPelunasan = currentPelunasan;
  let newSisa = currentSisa;
  let newStatus = String(tx.statusPembayaran || 'Belum');
  let newCatatanPelunasan = tx.catatanPelunasan || '';

  if (action === 'lunas') {
    newPelunasan = currentPelunasan + currentSisa;
    newSisa = 0;
    newStatus = 'Lunas';

    const defaultNote = tx.catatanPelunasan || `Lunas via ${tx.metodePembayaran || 'Transfer'} tgl ${new Date().toLocaleDateString('id-ID')}`;
    const notePrompt = prompt(
      isEn
        ? `Settlement note / payment details (Optional):`
        : `Catatan pelunasan / keterangan pembayaran (Opsional):`,
      defaultNote
    );
    if (notePrompt !== null) {
      newCatatanPelunasan = notePrompt.trim();
    }
  } else if (action === 'belum_lunas') {
    if (newStatus.toLowerCase().includes('lunas') || newSisa <= 0) {
      newPelunasan = 0;
      newSisa = Math.max(0, totalNom - newDp);
      newStatus = newDp > 0 ? 'DP' : 'Belum';
    }
  } else if (action === 'edit_sisa') {
    const inputVal = prompt(
      isEn
        ? `Enter remaining settlement balance (Total: ${formatRupiah(totalNom)}):`
        : `Masukkan sisa pelunasan (Total: ${formatRupiah(totalNom)}):`,
      currentSisa
    );
    if (inputVal === null) {
      await loadKeuanganData();
      return;
    }
    newSisa = Math.min(totalNom, Math.max(0, parseFloat(inputVal) || 0));
    newPelunasan = Math.max(0, totalNom - newDp - newSisa);
    newStatus = newSisa <= 0 ? 'Lunas' : (newDp > 0 ? 'DP' : 'Belum');

    const notePrompt = prompt(
      isEn ? `Settlement note (Optional):` : `Catatan pelunasan (Opsional):`,
      newCatatanPelunasan
    );
    if (notePrompt !== null) {
      newCatatanPelunasan = notePrompt.trim();
    }
  }

  try {
    if (typeof Toast !== 'undefined') {
      Toast.info(isEn ? "Updating" : "Memperbarui", isEn ? "Updating payment status..." : "Memperbarui status pelunasan...");
    }

    const isLunas = newStatus === 'Lunas' || newSisa <= 0;
    const realCash = isLunas ? totalNom : newDp;

    const payload = {
      statusPembayaran: newStatus,
      nominal: realCash,
      dp: newDp,
      pelunasan: newPelunasan,
      sisa: newSisa,
      totalProyek: totalNom,
      catatanPelunasan: newCatatanPelunasan
    };

    const res = await API.updateKeuangan(id, payload);
    if (res && res.success) {
      if (typeof Toast !== 'undefined') {
        Toast.success(isEn ? "Success" : "Berhasil", isEn ? `Payment status updated to ${newStatus}.` : `Status pelunasan berhasil diperbarui menjadi ${newStatus}.`);
      }
      await loadKeuanganData();
    } else {
      if (typeof Toast !== 'undefined') {
        Toast.error(isEn ? "Failed" : "Gagal", res ? res.message : "Gagal memperbarui pelunasan.");
      }
      await loadKeuanganData();
    }
  } catch (err) {
    console.error("quickUpdatePelunasan error:", err);
    await loadKeuanganData();
  }
}

// Quick Update Metode Pembayaran (Inline dari Dropdown Tabel)
async function quickUpdatePaymentMethod(id, newMethod) {
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  try {
    const tx = currentKeuanganList.find(k => String(k.id) === String(id));
    const payload = { metodePembayaran: newMethod };
    if (tx && tx.idProyek) {
      if (tx.dp > 0 && tx.pelunasan === 0) {
        payload.metodeBayarDp = newMethod;
      } else {
        payload.metodeBayarPelunasan = newMethod;
      }
    } else {
      payload.metodeBayarDp = newMethod;
      payload.metodeBayarPelunasan = newMethod;
    }

    const res = await API.updateKeuangan(id, payload);
    if (res && res.success) {
      if (typeof Toast !== 'undefined') {
        Toast.success(isEn ? "Success" : "Berhasil", isEn ? "Payment method updated." : `Metode pembayaran diubah menjadi ${newMethod}.`);
      }
      if (tx) {
        tx.metodePembayaran = newMethod;
        if (payload.metodeBayarDp) tx.metodeBayarDp = payload.metodeBayarDp;
        if (payload.metodeBayarPelunasan) tx.metodeBayarPelunasan = payload.metodeBayarPelunasan;
      }
      calculateSummary(currentKeuanganList);
    } else {
      if (typeof Toast !== 'undefined') {
        Toast.error(isEn ? "Failed" : "Gagal", res ? res.message : "Gagal memperbarui metode.");
      }
      await loadKeuanganData();
    }
  } catch (err) {
    console.error("quickUpdatePaymentMethod error:", err);
  }
}

function sanitize(text) {
  return String(text)
    .replace(/[<>]/g, "")
    .trim();
}

// Add transaction callback
let isKeuanganSubmitting = false;
async function handleAddTransaksi(e) {
  e.preventDefault();
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const submitBtn = document.getElementById('submitBtn');
  if (isKeuanganSubmitting || (submitBtn && submitBtn.disabled)) return;
  isKeuanganSubmitting = true;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.classList.add('opacity-60', 'cursor-not-allowed', 'pointer-events-none');
  }
  const origBtnText = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i><span>${isEn ? 'Saving...' : 'Menyimpan...'}</span>`;
  }

  const tanggal = document.getElementById('tanggal').value;
  const jenis = document.getElementById('jenis').value;
  const keterangan = document.getElementById('keterangan').value;
  const nominal = Number(document.getElementById('nominal').value);
  const metodeElem = document.getElementById('metodePembayaran');
  const metodePembayaran = metodeElem ? metodeElem.value : 'Shopee';
  const catatanPelunasanElem = document.getElementById('catatanPelunasan');
  const catatanPelunasan = catatanPelunasanElem ? catatanPelunasanElem.value.trim() : '';

  const metodeAsal = document.getElementById('metodeAsal')?.value || 'QRIS';
  const metodeTujuan = document.getElementById('metodeTujuan')?.value || 'BSI';

  let payload = {};

  if (jenis === 'Mutasi') {
    if (metodeAsal === metodeTujuan) {
      if (typeof Toast !== 'undefined') Toast.warning(isEn ? "Warning" : "Peringatan", isEn ? "Source and destination payment methods must be different!" : "Metode asal dan tujuan pemindahan saldo harus berbeda!");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-60', 'cursor-not-allowed', 'pointer-events-none');
        submitBtn.innerHTML = origBtnText;
      }
      isKeuanganSubmitting = false;
      return;
    }

    payload = {
      tanggal: tanggal.trim(),
      jenis: 'Mutasi',
      keterangan: sanitize(keterangan) || `Mutasi Saldo dari ${metodeAsal} ke ${metodeTujuan}`,
      nominal: Number(nominal),
      metodeBayarDp: metodeAsal,
      metodeBayarPelunasan: metodeTujuan,
      metodePembayaran: `${metodeAsal} -> ${metodeTujuan}`,
      statusPembayaran: 'Lunas',
      dp: 0,
      pelunasan: 0,
      sisa: 0,
      totalProyek: Number(nominal),
      catatanPelunasan: `Mutasi dari ${metodeAsal} ke ${metodeTujuan}`
    };
  } else {
    payload = {
      tanggal: tanggal.trim(),
      jenis: jenis.trim(),
      keterangan: sanitize(keterangan),
      nominal: Number(nominal),
      metodePembayaran: metodePembayaran,
      metodeBayarDp: metodePembayaran,
      metodeBayarPelunasan: metodePembayaran,
      statusPembayaran: 'Lunas',
      dp: Number(nominal),
      sisa: 0,
      totalProyek: Number(nominal),
      catatanPelunasan: catatanPelunasan
    };
  }

  const resetSubmitBtn = () => {
    isKeuanganSubmitting = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.classList.remove('opacity-60', 'cursor-not-allowed', 'pointer-events-none');
      submitBtn.innerHTML = origBtnText;
    }
  };

  if (!payload.tanggal) {
    if (typeof Toast !== 'undefined') Toast.warning(isEn ? "Warning" : "Peringatan", isEn ? "Date is required!" : "Tanggal wajib diisi!");
    resetSubmitBtn();
    return;
  }

  const inputDate = new Date(payload.tanggal);
  inputDate.setHours(0, 0, 0, 0);
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);
  if (!editModeId && inputDate < todayDate) {
    if (typeof Toast !== 'undefined') Toast.warning(isEn ? "Warning" : "Peringatan", isEn ? "Transaction date cannot be in the past!" : "Tanggal transaksi tidak boleh sebelum hari ini!");
    resetSubmitBtn();
    return;
  }

  if (!payload.jenis) {
    if (typeof Toast !== 'undefined') Toast.warning(isEn ? "Warning" : "Peringatan", isEn ? "Transaction type is required!" : "Jenis transaksi wajib dipilih!");
    resetSubmitBtn();
    return;
  }

  if (!payload.keterangan) {
    if (typeof Toast !== 'undefined') Toast.warning(isEn ? "Warning" : "Peringatan", isEn ? "Description is required!" : "Keterangan wajib diisi!");
    resetSubmitBtn();
    return;
  }

  if (!Number.isFinite(payload.nominal) || payload.nominal <= 0) {
    if (typeof Toast !== 'undefined') Toast.warning(isEn ? "Warning" : "Peringatan", isEn ? "Amount must be greater than 0!" : "Nominal harus lebih dari 0!");
    resetSubmitBtn();
    return;
  }

  if (payload.jenis === 'Pengeluaran') {
    let totalIn = 0;
    let totalOut = 0;
    currentKeuanganList.forEach(item => {
      if (editModeId && item.id === editModeId) return;
      const n = Number(item.nominal) || 0;
      if (item.jenis === 'Pemasukan') totalIn += n;
      else if (item.jenis === 'Pengeluaran') totalOut += n;
    });
    const currentSaldo = totalIn - totalOut;

    if (payload.nominal > currentSaldo) {
      if (typeof Toast !== 'undefined') {
        Toast.warning(isEn ? "Warning" : "Peringatan", isEn ? `Expense cannot exceed available balance (${formatRupiah(currentSaldo)})!` : `Pengeluaran tidak boleh melebihi saldo yang tersedia (${formatRupiah(currentSaldo)})!`);
      }
      resetSubmitBtn();
      return;
    }
  }

  if (payload.jenis === 'Mutasi') {
    const summary = (typeof calculateKeuanganSummary === 'function')
      ? calculateKeuanganSummary(currentKeuanganList)
      : { accountsMap: {} };
    const asalKey = normalizePaymentMethod(metodeAsal);
    const accAsal = summary.accountsMap && summary.accountsMap[asalKey];
    const saldoAsal = accAsal ? (accAsal.totalIn - accAsal.totalOut) : 0;

    if (payload.nominal > saldoAsal) {
      if (typeof Toast !== 'undefined') {
        Toast.warning(
          isEn ? "Warning" : "Peringatan",
          isEn 
            ? `Transfer amount cannot exceed available balance in ${asalKey} (${formatRupiah(saldoAsal)})!` 
            : `Nominal mutasi tidak boleh melebihi saldo tersedia di ${asalKey} (${formatRupiah(saldoAsal)})!`
        );
      }
      resetSubmitBtn();
      return;
    }
  }

  try {
    let res;
    if (editModeId) {
      res = await API.updateKeuangan(editModeId, payload);
    } else {
      res = await API.addKeuangan(payload);
    }

    if (res.success) {
      if (typeof Toast !== 'undefined') {
        Toast.success(isEn ? 'Berhasil' : 'Berhasil', isEn ? 'Transaction recorded successfully!' : 'Transaksi berhasil dicatat/diupdate!');
      }

      // Reset form kecuali tanggal
      document.getElementById('transaksiForm').reset();
      const nominalPreview = document.getElementById('nominalPreview');
      if (nominalPreview) nominalPreview.textContent = '';

      const todayStr = new Date().toISOString().split('T')[0];
      document.getElementById('tanggal').value = todayStr;
      document.getElementById('tanggal').min = todayStr;

      // Reset Mutasi UI
      const mutasiContainer = document.getElementById('mutasiFieldsContainer');
      const standardMetodeContainer = document.getElementById('standardMetodeContainer');
      const catatanPelunasanContainer = document.getElementById('catatanPelunasanContainer');
      if (mutasiContainer) mutasiContainer.classList.add('hidden');
      if (standardMetodeContainer) standardMetodeContainer.classList.remove('hidden');
      if (catatanPelunasanContainer) catatanPelunasanContainer.classList.remove('hidden');

      // Reset edit mode
      editModeId = null;
      if (submitBtn) {
        submitBtn.innerHTML = isEn ? 'Save Transaction' : 'Simpan Transaksi';
      }
      const formTitle = document.querySelector('#transaksiForm').previousElementSibling.querySelector('span');
      if (formTitle) formTitle.textContent = isEn ? 'Record New Transaction' : 'Catat Transaksi Baru';

      // Muat ulang data
      await loadKeuanganData();
    } else {
      if (typeof Toast !== 'undefined') {
        Toast.error(isEn ? 'Gagal' : 'Gagal', (isEn ? 'Failed to save transaction: ' : 'Gagal menyimpan transaksi: ') + res.message);
      }
      if (submitBtn) {
        submitBtn.innerHTML = editModeId ? (isEn ? 'Update Transaction' : 'Update Transaksi') : (isEn ? 'Save Transaction' : 'Simpan Transaksi');
      }
    }
  } catch (error) {
    console.error(error);
    if (typeof Toast !== 'undefined') {
      Toast.error(isEn ? 'Error' : 'Error', isEn ? 'An error occurred while saving transaction.' : 'Terjadi kesalahan saat menyimpan transaksi.');
    }
    if (submitBtn) {
      submitBtn.innerHTML = editModeId ? (isEn ? 'Update Transaction' : 'Update Transaksi') : (isEn ? 'Save Transaction' : 'Simpan Transaksi');
    }
  } finally {
    isKeuanganSubmitting = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.classList.remove('opacity-60', 'cursor-not-allowed', 'pointer-events-none');
    }
  }
}

// Format Rupiah Helper
function formatRupiah(number) {
  const num = (typeof parseCleanNumber === 'function') ? parseCleanNumber(number, 0) : (parseFloat(number) || 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(num);
}

function editTransaksi(id) {
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');

  const tx = currentKeuanganList.find(k => String(k.id) === String(id));
  if (!tx) return;

  editModeId = tx.id;
  const tanggalInput = document.getElementById('tanggal');
  if (tanggalInput) {
    tanggalInput.removeAttribute('min');
    tanggalInput.value = tx.tanggal;
  }
  document.getElementById('jenis').value = tx.jenis;
  document.getElementById('keterangan').value = tx.keterangan;
  const cleanNominal = String(tx.nominal).replace(/[^0-9]/g, '');
  document.getElementById('nominal').value = cleanNominal;

  const mutasiContainer = document.getElementById('mutasiFieldsContainer');
  const standardMetodeContainer = document.getElementById('standardMetodeContainer');
  const catatanPelunasanContainer = document.getElementById('catatanPelunasanContainer');

  if (tx.jenis === 'Mutasi' || tx.jenis === 'Pindah Saldo') {
    if (mutasiContainer) mutasiContainer.classList.remove('hidden');
    if (standardMetodeContainer) standardMetodeContainer.classList.add('hidden');
    if (catatanPelunasanContainer) catatanPelunasanContainer.classList.add('hidden');

    const asalElem = document.getElementById('metodeAsal');
    const tujuanElem = document.getElementById('metodeTujuan');
    if (asalElem) asalElem.value = tx.metodeBayarDp || tx.metodeAsal || 'QRIS';
    if (tujuanElem) tujuanElem.value = tx.metodeBayarPelunasan || tx.metodeTujuan || 'BSI';
  } else {
    if (mutasiContainer) mutasiContainer.classList.add('hidden');
    if (standardMetodeContainer) standardMetodeContainer.classList.remove('hidden');
    if (catatanPelunasanContainer) catatanPelunasanContainer.classList.remove('hidden');

    const metodeElem = document.getElementById('metodePembayaran');
    if (metodeElem && tx.metodePembayaran) {
      metodeElem.value = tx.metodePembayaran;
    }

    const catatanPelunasanElem = document.getElementById('catatanPelunasan');
    if (catatanPelunasanElem) {
      catatanPelunasanElem.value = tx.catatanPelunasan || '';
    }
  }

  const nominalPreview = document.getElementById('nominalPreview');
  if (nominalPreview) nominalPreview.textContent = formatRupiah(tx.nominal);

  const submitBtn = document.getElementById('submitBtn');
  submitBtn.textContent = isEn ? 'Update Transaction' : 'Update Transaksi';
  const formTitle = document.querySelector('#transaksiForm').previousElementSibling.querySelector('span');
  if (formTitle) formTitle.textContent = isEn ? 'Edit Transaction' : 'Edit Transaksi';

  // Scroll to form
  document.querySelector('#transaksiForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

const activeDeleteKeuanganIds = new Set();
async function deleteTransaksi(id) {
  if (activeDeleteKeuanganIds.has(id)) return;

  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');

  const tx = currentKeuanganList.find(k => String(k.id) === String(id));
  const desc = tx ? tx.keterangan : id;
  const confirmMsg = isEn
    ? `Are you sure you want to delete transaction "${desc}"?`
    : `Yakin ingin menghapus transaksi "${desc}"?`;

  const isConfirmed = await showConfirmModal({
    title: isEn ? "Delete Transaction" : "Hapus Transaksi",
    message: confirmMsg,
    type: "danger",
    confirmText: isEn ? "Delete" : "Hapus"
  });
  if (!isConfirmed) return;

  activeDeleteKeuanganIds.add(id);
  const loader = document.getElementById('globalLoader');
  if (loader) loader.classList.remove('hidden');

  try {
    const res = await API.deleteKeuangan(id);

    if (res && res.success) {
      if (typeof Toast !== 'undefined') {
        Toast.success(isEn ? "Berhasil" : "Berhasil", isEn ? "Transaction deleted successfully." : "Transaksi berhasil dihapus.");
      }
      await loadKeuanganData();
    } else {
      const errMsg = res ? res.message : (isEn ? "Failed to delete transaction." : "Gagal menghapus transaksi.");
      if (typeof Toast !== 'undefined') {
        Toast.error(isEn ? "Gagal" : "Gagal", errMsg);
      }
    }
  } catch (error) {
    console.error('Delete transaction error:', error);
    if (typeof Toast !== 'undefined') {
      Toast.error(isEn ? "Error" : "Error", isEn ? "Failed to delete transaction." : "Terjadi kesalahan saat menghapus transaksi.");
    }
  } finally {
    activeDeleteKeuanganIds.delete(id);
    if (loader) loader.classList.add('hidden');
  }
}

// ===================================
// BATCH / BULK DELETE KEUANGAN
// ===================================

// Handle Select/Deselect All Checkbox
$(document).on('change', '#selectAllKeuangan', function () {
  const isChecked = this.checked;
  $('.keuangan-checkbox').prop('checked', isChecked);
  updateBulkDeleteKeuanganButton();
});

// Handle Individual Checkbox
$(document).on('change', '.keuangan-checkbox', function () {
  const total = $('.keuangan-checkbox').length;
  const checked = $('.keuangan-checkbox:checked').length;
  $('#selectAllKeuangan').prop('checked', total > 0 && total === checked);
  updateBulkDeleteKeuanganButton();
});

function updateBulkDeleteKeuanganButton() {
  const checkedBoxes = $('.keuangan-checkbox:checked');
  const count = checkedBoxes.length;
  const btn = document.getElementById('btnBulkDeleteKeuangan');
  const countEl = document.getElementById('selectedKeuanganCount');

  if (btn && countEl) {
    countEl.textContent = count;
    if (count > 0) {
      btn.classList.remove('hidden');
      btn.style.display = 'inline-flex';
      btn.disabled = false;
    } else {
      btn.classList.add('hidden');
      btn.style.display = 'none';
      btn.disabled = true;
    }
  }
}

async function bulkDeleteKeuangan() {
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');

  const checkedBoxes = $('.keuangan-checkbox:checked');
  const ids = [];
  checkedBoxes.each(function () {
    ids.push($(this).val());
  });

  if (ids.length === 0) return;

  const confirmMsg = isEn
    ? `Are you sure you want to delete ${ids.length} selected financial transactions? This action cannot be undone.`
    : `Apakah Anda yakin ingin menghapus ${ids.length} transaksi keuangan terpilih? Tindakan ini tidak dapat dibatalkan.`;

  const isConfirmed = await showConfirmModal({
    title: isEn ? "Delete Selected Transactions" : "Hapus Transaksi Terpilih",
    message: confirmMsg,
    type: "danger",
    confirmText: isEn ? "Delete All" : "Hapus Semua"
  });
  if (!isConfirmed) return;

  const btn = document.getElementById('btnBulkDeleteKeuangan');
  const loader = document.getElementById('globalLoader');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner animate-spin mr-1.5"></i> ${isEn ? 'Deleting...' : 'Menghapus...'}`;
  }
  if (loader) loader.classList.remove('hidden');

  try {
    const res = await API.deleteKeuangan(ids);
    if (loader) loader.classList.add('hidden');

    if (res && res.success) {
      if (typeof Toast !== 'undefined') {
        Toast.success(isEn ? "Berhasil" : "Berhasil", isEn ? `${ids.length} transactions deleted successfully.` : `${ids.length} transaksi keuangan berhasil dihapus.`);
      }
      await loadKeuanganData();
    } else {
      const errMsg = res ? res.message : (isEn ? "Failed to delete selected transactions." : "Gagal menghapus transaksi terpilih.");
      if (typeof Toast !== 'undefined') {
        Toast.error(isEn ? "Gagal" : "Gagal", errMsg);
      }
    }
  } catch (error) {
    if (loader) loader.classList.add('hidden');
    console.error('Bulk delete keuangan error:', error);
    if (typeof Toast !== 'undefined') {
      Toast.error(isEn ? "Error" : "Error", isEn ? "Failed to delete selected transactions." : "Terjadi kesalahan saat menghapus transaksi terpilih.");
    }
  } finally {
    if (btn) {
      btn.innerHTML = `<i class="fa-solid fa-trash-can mr-1.5"></i><span>Hapus Terpilih (<span id="selectedKeuanganCount">0</span>)</span>`;
      btn.disabled = true;
      btn.classList.add('hidden');
    }
    const selectAllCb = document.getElementById('selectAllKeuangan');
    if (selectAllCb) selectAllCb.checked = false;
  }
}

function showKeuanganSkeletons() {
  const loader = document.getElementById('globalLoader');
  if (loader) loader.classList.add('hidden');

  const skeletonText = '<div class="h-6 w-32 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse mt-1"></div>';

  const inEl = document.getElementById('totalPemasukan');
  if (inEl) inEl.innerHTML = skeletonText;
  const outEl = document.getElementById('totalPengeluaran');
  if (outEl) outEl.innerHTML = skeletonText;
  const saldoEl = document.getElementById('saldoBersih');
  if (saldoEl) saldoEl.innerHTML = skeletonText;

  const ewEl = document.getElementById('totalSaldoEwallet');
  if (ewEl) ewEl.innerHTML = skeletonText;
  const mkEl = document.getElementById('totalSaldoMarket');
  if (mkEl) mkEl.innerHTML = skeletonText;

  const grid = document.getElementById('walletAccountsGrid');
  if (grid) {
    grid.innerHTML = Array(4).fill(`
      <div class="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 animate-pulse shadow-sm">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 bg-zinc-200 dark:bg-zinc-700 rounded-xl"></div>
            <div>
              <div class="h-4 w-20 bg-zinc-200 dark:bg-zinc-700 rounded mb-1"></div>
              <div class="h-3 w-28 bg-zinc-200 dark:bg-zinc-700 rounded"></div>
            </div>
          </div>
          <div class="h-5 w-16 bg-zinc-200 dark:bg-zinc-700 rounded-full"></div>
        </div>
        <div class="h-3 w-16 bg-zinc-200 dark:bg-zinc-700 rounded mb-1.5 mt-3"></div>
        <div class="h-6 w-28 bg-zinc-200 dark:bg-zinc-700 rounded mb-2.5"></div>
        <div class="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex justify-between">
          <div class="h-3 w-14 bg-zinc-200 dark:bg-zinc-700 rounded"></div>
          <div class="h-3 w-14 bg-zinc-200 dark:bg-zinc-700 rounded"></div>
        </div>
      </div>
    `).join('');
  }

  const tbody = document.querySelector('#keuanganTable tbody');
  if (tbody) {
    tbody.innerHTML = Array(5).fill(`
      <tr class="border-b border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 animate-pulse">
        <td class="p-4 text-center"><div class="h-4 w-4 bg-zinc-200 dark:bg-zinc-700 rounded mx-auto"></div></td>
        <td class="p-4"><div class="h-4 w-16 bg-zinc-200 dark:bg-zinc-700 rounded"></div></td>
        <td class="p-4"><div class="h-4 w-16 bg-zinc-200 dark:bg-zinc-700 rounded"></div></td>
        <td class="p-4"><div class="h-4 w-28 bg-zinc-200 dark:bg-zinc-700 rounded"></div></td>
        <td class="p-4"><div class="h-4 w-20 bg-zinc-200 dark:bg-zinc-700 rounded"></div></td>
        <td class="p-4"><div class="h-4 w-28 bg-zinc-200 dark:bg-zinc-700 rounded"></div></td>
        <td class="p-4"><div class="h-4 w-28 bg-zinc-200 dark:bg-zinc-700 rounded"></div></td>
        <td class="p-4"><div class="h-4 w-20 bg-zinc-200 dark:bg-zinc-700 rounded"></div></td>
        <td class="p-4"><div class="h-6 w-16 bg-zinc-200 dark:bg-zinc-700 rounded-full"></div></td>
        <td class="p-4"><div class="h-6 w-14 bg-zinc-200 dark:bg-zinc-700 rounded mx-auto"></div></td>
      </tr>
    `).join('');
  }
}
