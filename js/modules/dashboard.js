// Privacy feature: Hide/Show financial amounts on Dashboard (Default: HIDE)
let isFinancialsHidden = localStorage.getItem('dashboard_hide_financials') !== 'false'; // Default: true (Hidden)

function formatFinancialDisplay(number) {
  const isRestrictedRole = (typeof Auth !== 'undefined' && ((typeof Auth.isDesigner === 'function' && Auth.isDesigner()) || (typeof Auth.isProgrammer === 'function' && Auth.isProgrammer())));
  if (isRestrictedRole) {
    return '-';
  }
  if (isFinancialsHidden) {
    return 'Rp ••••••••';
  }
  return formatRupiah(number || 0);
}

function updatePrivacyUI() {
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const isRestrictedRole = (typeof Auth !== 'undefined' && ((typeof Auth.isDesigner === 'function' && Auth.isDesigner()) || (typeof Auth.isProgrammer === 'function' && Auth.isProgrammer())));
  const btn = document.getElementById('toggleHideNominalBtn');
  const icon = document.getElementById('toggleHideNominalIcon');
  const text = document.getElementById('toggleHideNominalText');
  const cardEye = document.getElementById('cardPrivacyEyeIcon');
  const cardEyeBtn = document.getElementById('cardPrivacyEyeBtn');

  if (isRestrictedRole) {
    if (btn) btn.classList.add('hidden');
    if (cardEye) cardEye.classList.add('hidden');
    if (cardEyeBtn) cardEyeBtn.classList.add('hidden');
    return;
  }

  if (isFinancialsHidden) {
    if (icon) icon.className = 'fa-solid fa-eye-slash mr-1.5 text-indigo-200';
    if (text) text.textContent = isEn ? 'Show Balance' : 'Tampilkan Saldo';
    if (btn) btn.title = isEn ? 'Click to show financial amounts' : 'Klik untuk menampilkan nominal saldo';
    if (cardEye) {
      cardEye.className = 'fa-solid fa-eye-slash text-zinc-400';
      if (cardEye.parentElement) cardEye.parentElement.title = isEn ? 'Click to show balance' : 'Klik untuk menampilkan nominal saldo';
    }
  } else {
    if (icon) icon.className = 'fa-solid fa-eye mr-1.5 text-emerald-300';
    if (text) text.textContent = isEn ? 'Hide Balance' : 'Sembunyikan Saldo';
    if (btn) btn.title = isEn ? 'Click to hide financial amounts' : 'Klik untuk menyembunyikan nominal saldo';
    if (cardEye) {
      cardEye.className = 'fa-solid fa-eye text-indigo-500';
      if (cardEye.parentElement) cardEye.parentElement.title = isEn ? 'Click to hide balance' : 'Klik untuk menyembunyikan nominal saldo';
    }
  }
}

function toggleDashboardNominalPrivacy() {
  const isRestrictedRole = (typeof Auth !== 'undefined' && ((typeof Auth.isDesigner === 'function' && Auth.isDesigner()) || (typeof Auth.isProgrammer === 'function' && Auth.isProgrammer())));
  if (isRestrictedRole) return;

  isFinancialsHidden = !isFinancialsHidden;
  localStorage.setItem('dashboard_hide_financials', isFinancialsHidden ? 'true' : 'false');
  updatePrivacyUI();

  if (window.lastDashboardStats) {
    renderSummaryStats(window.lastDashboardStats);
  }
  if (window.lastRecentProjects) {
    renderRecentProjects(window.lastRecentProjects);
  }
  if (window.lastChartData) {
    renderDashboardChart(window.lastChartData);
  }
  const modal = document.getElementById('dashboardIncomeBreakdownModal');
  if (modal && !modal.classList.contains('hidden')) {
    showIncomeBreakdownModal();
  }
}

window.toggleDashboardNominalPrivacy = toggleDashboardNominalPrivacy;
window.formatFinancialDisplay = formatFinancialDisplay;

document.addEventListener('DOMContentLoaded', () => {
  // Update status badge API
  const apiStatusBadge = document.getElementById('apiStatusBadge');
  if (apiStatusBadge) {
    apiStatusBadge.innerHTML = '<span class="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-800 shadow-sm shadow-emerald-500/50 animate-pulse"></span>';
    apiStatusBadge.className = 'absolute bottom-0 right-0 z-20 flex items-center justify-center pointer-events-none';
    apiStatusBadge.title = 'Live Google Sheets Connected';
  }

  // Update Privacy UI State
  updatePrivacyUI();

  // Apply role customizations to dashboard UI
  applyDashboardRoleCustomizations();

  // Load Dashboard Data
  loadDashboardData();
});

// Customize Dashboard UI
function applyDashboardRoleCustomizations() {
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const isDesainer = (typeof Auth !== 'undefined' && typeof Auth.isDesigner === 'function') ? Auth.isDesigner() : false;
  const isProgrammer = (typeof Auth !== 'undefined' && typeof Auth.isProgrammer === 'function') ? Auth.isProgrammer() : false;
  const isRestrictedWorker = isDesainer || isProgrammer;
  const user = (typeof Auth !== 'undefined') ? Auth.getUser() : null;

  const chartCard = document.getElementById('chartCard');
  const recentProjectsCard = document.getElementById('recentProjectsCard');
  const incomeDetailBadge = document.getElementById('incomeDetailBadge');
  const statCardPendapatan = document.getElementById('statCardPendapatan');
  const statCardTotal = document.getElementById('statCardTotal');
  const statCardPengeluaran = document.getElementById('statCardPengeluaran');
  const statCardKeuntungan = document.getElementById('statCardKeuntungan');
  const toggleHideNominalBtn = document.getElementById('toggleHideNominalBtn');
  const cardPrivacyEyeIcon = document.getElementById('cardPrivacyEyeIcon');
  const cardPrivacyEyeBtn = document.getElementById('cardPrivacyEyeBtn');
  const bannerAddProjectBtn = document.getElementById('bannerAddProjectBtn');
  const dashWelcomeTitle = document.getElementById('dashWelcomeTitle');
  const dashWelcomeDesc = document.getElementById('dashWelcomeDesc');
  const highlightCardSubtext = document.getElementById('highlightCardSubtext');
  const chartHeaderIcon = document.getElementById('chartHeaderIcon');
  const chartHeaderTitle = document.getElementById('chartHeaderTitle');
  const chartHeaderLink = document.getElementById('chartHeaderLink');
  const chartHeaderLinkText = document.getElementById('chartHeaderLinkText');

  if (isRestrictedWorker) {
    // 1. Hide Nominal Privacy Toggle and Add Project Button
    if (toggleHideNominalBtn) toggleHideNominalBtn.classList.add('hidden');
    if (bannerAddProjectBtn) bannerAddProjectBtn.classList.add('hidden');
    if (cardPrivacyEyeIcon) cardPrivacyEyeIcon.classList.add('hidden');
    if (cardPrivacyEyeBtn) cardPrivacyEyeBtn.classList.add('hidden');
    if (incomeDetailBadge) {
      incomeDetailBadge.classList.add('hidden');
      incomeDetailBadge.classList.remove('inline-flex');
    }

    // 2. Personalize Welcome Banner for Designer / Programmer
    const roleDefaultName = isProgrammer ? 'Programmer' : 'Designer';
    const displayName = (user && (user.nama || user.username)) ? (user.nama || user.username) : roleDefaultName;
    const roleIcon = isProgrammer
      ? '<i class="fa-solid fa-code text-cyan-300 ml-1 text-xl md:text-2xl"></i>'
      : '<i class="fa-solid fa-palette text-amber-300 ml-1 text-xl md:text-2xl"></i>';

    if (dashWelcomeTitle) {
      dashWelcomeTitle.innerHTML = `<span>${isEn ? 'Welcome' : 'Selamat Datang'} ${escapeHtml(displayName)}!</span> ${roleIcon}`;
    }
    if (dashWelcomeDesc) {
      dashWelcomeDesc.innerHTML = `<span class="hidden md:inline">${isEn ? 'Here is an overview of your active project progress and deadlines today.' : 'Berikut adalah ringkasan progres pengerjaan dan deadline projek Anda hari ini.'}</span><span class="inline md:hidden">${isEn ? 'Active projects progress overview today.' : 'Ringkasan progres projek hari ini.'}</span>`;
    }

    // 3. Highlight Card in Welcome Banner: Total Projects
    if (statCardPendapatan) {
      statCardPendapatan.classList.add('cursor-pointer');
      statCardPendapatan.setAttribute('onclick', "window.location.href='pages/proyek.html'");
      statCardPendapatan.setAttribute('title', isEn ? 'Click to view all your projects' : 'Klik untuk melihat semua projek Anda');
    }
    if (highlightCardSubtext) {
      highlightCardSubtext.textContent = isEn ? 'View all projects' : 'Lihat semua projek';
    }

    // 4. Card 1 Below: In Progress Projects
    if (statCardTotal) {
      statCardTotal.classList.add('cursor-pointer');
      statCardTotal.setAttribute('onclick', "window.location.href='pages/proyek.html?status=Sedang%20Dikerjakan'");
      statCardTotal.setAttribute('title', isEn ? 'Click to view In Progress projects' : 'Klik untuk melihat projek yang sedang dikerjakan');
    }

    // 5. Card 2 Below: In Revision Projects
    if (statCardPengeluaran) {
      statCardPengeluaran.setAttribute('href', 'pages/proyek.html?status=Revisi');
      statCardPengeluaran.setAttribute('title', isEn ? 'Click to view projects In Revision' : 'Klik untuk melihat projek dalam status revisi');
    }

    // 6. Card 3 Below: Completed Projects
    if (statCardKeuntungan) {
      statCardKeuntungan.classList.add('cursor-pointer', 'hover:border-emerald-300', 'dark:hover:border-emerald-700', 'hover:shadow-md');
      statCardKeuntungan.setAttribute('onclick', "window.location.href='pages/proyek.html?status=Selesai'");
      statCardKeuntungan.setAttribute('title', isEn ? 'Click to view Completed projects' : 'Klik untuk melihat projek selesai');
    }

    // Designer Project Status Card Titles (Shortened on HP screens)
    const title2 = document.getElementById('statCard2Title');
    if (title2) {
      title2.removeAttribute('data-i18n');
      title2.textContent = isEn ? 'Total Projects' : 'Total Projek Anda';
    }
    const title1 = document.getElementById('statCard1Title');
    if (title1) {
      title1.removeAttribute('data-i18n');
      title1.innerHTML = `<span class="hidden md:inline">${isEn ? 'In Progress' : 'Sedang Dikerjakan'}</span><span class="inline md:hidden">${isEn ? 'Dikerjakan' : 'Dikerjakan'}</span>`;
    }
    const title3 = document.getElementById('statCard3Title');
    if (title3) {
      title3.removeAttribute('data-i18n');
      title3.innerHTML = `<span class="hidden md:inline">${isEn ? 'In Revision' : 'Dalam Revisi'}</span><span class="inline md:hidden">${isEn ? 'Revisi' : 'Revisi'}</span>`;
    }
    const title4 = document.getElementById('statCard4Title');
    if (title4) {
      title4.removeAttribute('data-i18n');
      title4.textContent = isEn ? 'Completed' : 'Selesai';
    }

    // Chart Card Header for Designer (Workload / Status Distribution)
    if (chartHeaderIcon) {
      chartHeaderIcon.className = 'fa-solid fa-chart-pie text-indigo-600 dark:text-indigo-400 mr-2';
    }
    if (chartHeaderTitle) {
      chartHeaderTitle.innerHTML = `<span class="hidden md:inline">${isEn ? 'Project Status Distribution' : 'Distribusi Status Projek'}</span><span class="inline md:hidden">${isEn ? 'Status Distribution' : 'Status Projek'}</span>`;
    }
    if (chartHeaderLink) {
      chartHeaderLink.setAttribute('href', 'pages/proyek.html');
      chartHeaderLink.setAttribute('title', isEn ? 'View all projects' : 'Lihat semua projek');
    }
    if (chartHeaderLinkText) {
      chartHeaderLinkText.textContent = isEn ? 'View All Projects' : 'Lihat Projek';
    }
  } else {
    // Super Admin & Service Roles (Allow Financial View)
    if (user && (user.nama || user.username) && dashWelcomeTitle) {
      const displayName = user.nama || user.username;
      dashWelcomeTitle.innerHTML = `<span>${isEn ? 'Welcome' : 'Selamat Datang'} ${escapeHtml(displayName)}!</span> <i class="fa-solid fa-hand text-amber-300 ml-1 text-xl md:text-2xl"></i>`;
    }
    if (chartCard) chartCard.classList.remove('hidden');
    if (toggleHideNominalBtn) toggleHideNominalBtn.classList.remove('hidden');
    if (bannerAddProjectBtn) bannerAddProjectBtn.classList.remove('hidden');
    if (cardPrivacyEyeIcon) cardPrivacyEyeIcon.classList.remove('hidden');
    if (cardPrivacyEyeBtn) cardPrivacyEyeBtn.classList.remove('hidden');
    if (incomeDetailBadge) {
      incomeDetailBadge.classList.remove('hidden');
      incomeDetailBadge.classList.add('inline-flex');
    }
    if (statCardPendapatan) {
      statCardPendapatan.classList.add('cursor-pointer');
      statCardPendapatan.setAttribute('onclick', "showIncomeBreakdownModal()");
      statCardPendapatan.setAttribute('title', isEn ? 'Net Profit — click to see payment details (QRIS, Shopee, BSI)' : 'Laba Bersih — klik untuk melihat rincian saldo QRIS, Shopee, BSI');
    }
    if (highlightCardSubtext) {
      highlightCardSubtext.textContent = isEn ? 'Net profit • Click for details (QRIS, Shopee, BSI)' : 'Laba bersih • Klik detail (QRIS, Shopee, BSI)';
    }
    if (statCardTotal) {
      statCardTotal.classList.add('cursor-pointer');
      statCardTotal.setAttribute('onclick', "window.location.href='pages/proyek.html'");
      statCardTotal.setAttribute('title', 'Buka daftar projek');
    }
    if (statCardPengeluaran) {
      statCardPengeluaran.setAttribute('onclick', "window.location.href='pages/user-management.html'");
      statCardPengeluaran.setAttribute('title', isEn ? 'Open user management' : 'Buka halaman manajemen pengguna');
    }
    if (statCardKeuntungan) {
      statCardKeuntungan.setAttribute('onclick', "window.location.href='pages/tools.html'");
      statCardKeuntungan.setAttribute('title', isEn ? 'Open Tools page' : 'Buka halaman Tools');
      statCardKeuntungan.classList.add('cursor-pointer');
    }
    const title2 = document.getElementById('statCard2Title');
    if (title2) {
      title2.textContent = isEn ? 'Net Profit' : 'Laba Bersih';
    }
    const title1 = document.getElementById('statCard1Title');
    if (title1) {
      title1.innerHTML = `<span class="hidden md:inline">${isEn ? 'Total Projects' : 'Total Projek'}</span><span class="inline md:hidden">${isEn ? 'Total Projek' : 'Total Projek'}</span>`;
    }
    const title3 = document.getElementById('statCard3Title');
    if (title3) {
      title3.textContent = isEn ? 'Expenses' : 'Pengeluaran';
    }
    const title4 = document.getElementById('statCard4Title');
    if (title4) {
      title4.textContent = isEn ? 'Total Tools' : 'Total Tools';
    }
    if (chartHeaderIcon) {
      chartHeaderIcon.className = 'fa-solid fa-chart-simple text-indigo-600 dark:text-indigo-400 mr-2';
    }
    if (chartHeaderTitle) {
      chartHeaderTitle.innerHTML = `<span class="hidden md:inline">${isEn ? 'Monthly Cashflow Chart' : 'Grafik Arus Keuangan Bulanan'}</span><span class="inline md:hidden">${isEn ? 'Financial Chart' : 'Grafik Keuangan'}</span>`;
    }
    if (chartHeaderLink) {
      chartHeaderLink.setAttribute('href', 'pages/laporan.html');
      chartHeaderLink.setAttribute('title', isEn ? 'View financial report' : 'Buka modul laporan');
    }
    if (chartHeaderLinkText) {
      chartHeaderLinkText.textContent = isEn ? 'Financial Report' : 'Detail Laporan';
    }
  }

  if (recentProjectsCard) {
    recentProjectsCard.className = 'lg:col-span-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between';
  }
}

// Helper: Check if a project is assigned to a specific user
function isProjectAssignedToUser(p, user, userIdentifiers) {
  if (!p || !user || !userIdentifiers || userIdentifiers.length === 0) return false;

  const assignVal = String(
    p.designerId ||
    p.assignDesigner ||
    p.idDesigner ||
    p.assign ||
    p.id_designer ||
    p.Id_designer ||
    ''
  ).trim().toLowerCase();

  // If explicit assign exists
  if (assignVal && assignVal !== '-- belum di-assign --' && assignVal !== 'belum di-assign' && assignVal !== 'unassigned') {
    return userIdentifiers.includes(assignVal);
  }

  // If no explicit designer assign, check id_user / userId / Id_user
  const userVal = String(p.id_user || p.userId || p.Id_user || '').trim().toLowerCase();
  if (userVal) {
    return userIdentifiers.includes(userVal);
  }

  return false;
}

// Load all project and financial data for dashboard cards and charts
async function loadDashboardData() {
  const isRestrictedRole = (typeof Auth !== 'undefined' && ((typeof Auth.isDesigner === 'function' && Auth.isDesigner()) || (typeof Auth.isProgrammer === 'function' && Auth.isProgrammer())));
  const canReadFinancials = !isRestrictedRole;
  const currentUser = (typeof Auth !== 'undefined' && typeof Auth.getUser === 'function') ? Auth.getUser() : null;

  // 1. FAST LOCAL CACHE RENDER (0ms / Stale-While-Revalidate)
  let hasRenderedCached = false;
  try {
    const rawCache = localStorage.getItem('fpmanager_dashboard_cache');
    if (rawCache) {
      const cached = JSON.parse(rawCache);
      if (cached && cached.stats) {
        if (cached.financialSummary) {
          window.dashboardFinancialSummary = cached.financialSummary;
        }
        applyDashboardRoleCustomizations();
        if (cached.stats) renderSummaryStats(cached.stats);
        if (cached.deadlineAlerts) renderDeadlineAlerts(cached.deadlineAlerts);
        if (cached.recentProjects) renderRecentProjects(cached.recentProjects);
        if (canReadFinancials && cached.chartData) renderDashboardChart(cached.chartData);
        else if (!canReadFinancials && cached.stats) renderDesignerProjectChart(cached.stats, cached.recentProjects);
        if (cached.revisiProjects) initDeadlineCalendar(cached.revisiProjects);
        hasRenderedCached = true;
      }
    }
    if (canReadFinancials && typeof FPManagerDB !== 'undefined' && typeof FPManagerDB.getAll === 'function') {
      FPManagerDB.getAll('keuangan').then(localKeu => {
        if (Array.isArray(localKeu) && localKeu.length > 0) {
          const consolidated = typeof consolidateKeuanganList === 'function' ? consolidateKeuanganList(localKeu) : localKeu;
          const sum = typeof calculateKeuanganSummary === 'function' ? calculateKeuanganSummary(consolidated) : null;
          if (sum) {
            window.dashboardFinancialSummary = sum;
            if (window.lastDashboardStats) {
              window.lastDashboardStats.totalPemasukan = sum.totalIn;
              window.lastDashboardStats.totalPengeluaran = sum.totalOut;
              window.lastDashboardStats.labaBersih = sum.saldo;
              renderSummaryStats(window.lastDashboardStats);
            }
            const openModal = document.getElementById('dashboardIncomeBreakdownModal');
            if (openModal && !openModal.classList.contains('hidden')) {
              showIncomeBreakdownModal();
            }
          }
        }
      }).catch(e => console.debug('Fast local keuangan read skipped:', e));
    }
  } catch (e) {
    console.debug('Dashboard cache read skipped:', e);
  }

  if (!hasRenderedCached) {
    showDashboardSkeletons();
  }

  // 2. PARALLEL SERVER REVALIDATION (Eliminates sequential waterfall)
  try {
    const [dashboardData, rawProjects, rawKeuangan, rawUsers, rawTools] = await Promise.all([
      API.getDashboard().catch(err => {
        console.warn("API.getDashboard error:", err);
        return { stats: {} };
      }),
      API.getProyek().catch(err => {
        console.warn("API.getProyek error:", err);
        return [];
      }),
      canReadFinancials ? API.getKeuangan().catch(err => {
        console.warn("API.getKeuangan error:", err);
        return [];
      }) : Promise.resolve([]),
      canReadFinancials ? API.getUsers().catch(err => {
        console.warn("API.getUsers error:", err);
        return [];
      }) : Promise.resolve([]),
      canReadFinancials ? API.getTools().catch(err => {
        console.warn("API.getTools error:", err);
        return [];
      }) : Promise.resolve([])
    ]);

    if (!dashboardData) return;

    // Apply dashboard role customizations
    applyDashboardRoleCustomizations();

    const allProjects = Array.isArray(rawProjects) ? rawProjects : [];
    window.dashboardProjects = allProjects;

    // Sync financial metrics 100% with Keuangan Parent Consolidated data (Source of Truth) for Admin
    if (canReadFinancials) {
      try {
        let keuList = (Array.isArray(rawKeuangan) && rawKeuangan.length > 0) ? rawKeuangan : null;
        if (!keuList && typeof FPManagerDB !== 'undefined' && typeof FPManagerDB.getAll === 'function') {
          try {
            const dbList = await FPManagerDB.getAll('keuangan');
            if (Array.isArray(dbList) && dbList.length > 0) {
              keuList = dbList;
            }
          } catch (e) { }
        }
        const consolidated = typeof consolidateKeuanganList === 'function' ? consolidateKeuanganList(keuList || []) : (keuList || []);
        const summary = typeof calculateKeuanganSummary === 'function' ? calculateKeuanganSummary(consolidated) : null;
        if (summary) {
          window.dashboardFinancialSummary = summary;
          if (!dashboardData.stats) dashboardData.stats = {};
          dashboardData.stats.totalPemasukan = summary.totalIn;
          dashboardData.stats.totalPengeluaran = summary.totalOut;
          dashboardData.stats.labaBersih = summary.saldo;
        }
      } catch (syncErr) {
        console.warn("Failed to sync direct keuangan summary for dashboard:", syncErr);
      }
      if (allProjects.length > 0) {
        if (!dashboardData.stats) dashboardData.stats = {};
        dashboardData.stats.totalProyek = allProjects.length;
      }
      // Store total user count
      if (!dashboardData.stats) dashboardData.stats = {};
      dashboardData.stats.totalUser = Array.isArray(rawUsers) ? rawUsers.length : 0;
      // Store total tools count
      dashboardData.stats.totalTools = Array.isArray(rawTools) ? rawTools.length : 0;
    } else {
      // Role is Designer: calculate project metrics connected to current user's id_user / assign
      let userIdentifiers = [];
      if (currentUser) {
        userIdentifiers = [
          currentUser.id,
          currentUser.userId,
          currentUser.id_user,
          currentUser.username,
          currentUser.nama,
          currentUser.name
        ].filter(Boolean).map(v => String(v).trim().toLowerCase());

        // Fallback: If user has no explicit ID, resolve from users list
        if (!currentUser.id && !currentUser.userId && !currentUser.id_user && currentUser.username) {
          try {
            const usersList = (typeof API.getUsers === 'function') ? await API.getUsers() : [];
            if (Array.isArray(usersList)) {
              const matched = usersList.find(u => String(u.username || '').toLowerCase() === String(currentUser.username).toLowerCase());
              if (matched) {
                const extraId = matched.id || matched.userId || matched.id_user;
                if (extraId) userIdentifiers.push(String(extraId).trim().toLowerCase());
              }
            }
          } catch (uErr) { }
        }
      }

      // Filter projects where this designer is assigned
      const designerProjects = allProjects.filter(p => isProjectAssignedToUser(p, currentUser, userIdentifiers));

      let dikerjakanCount = 0;
      let revisiCount = 0;
      let selesaiCount = 0;
      let menungguCount = 0;
      let belumPembayaranCount = 0;
      let dibatalkanCount = 0;

      designerProjects.forEach(p => {
        const st = String(p.status || '').toLowerCase().trim();
        if (st === 'sedang dikerjakan' || st === 'dikerjakan' || st.includes('dikerjakan')) {
          dikerjakanCount++;
        } else if (st === 'revisi' || st === 'dalam revisi' || st.includes('revisi')) {
          revisiCount++;
        } else if (st === 'selesai' || st.includes('selesai')) {
          selesaiCount++;
        } else if (st === 'menunggu' || st.includes('menunggu')) {
          menungguCount++;
        } else if (st === 'belum pembayaran' || st.includes('belum')) {
          belumPembayaranCount++;
        } else if (st === 'dibatalkan' || st.includes('batal')) {
          dibatalkanCount++;
        }
      });

      if (!dashboardData.stats) dashboardData.stats = {};
      dashboardData.stats.totalProyek = designerProjects.length;
      dashboardData.stats.dikerjakanCount = dikerjakanCount;
      dashboardData.stats.revisiCount = revisiCount;
      dashboardData.stats.selesaiCount = selesaiCount;
      dashboardData.stats.menungguCount = menungguCount;
      dashboardData.stats.belumPembayaranCount = belumPembayaranCount;
      dashboardData.stats.dibatalkanCount = dibatalkanCount;

      // Filter recent projects for designer
      dashboardData.recentProjects = [...designerProjects].slice(-5).reverse();

      // Filter upcoming deadline alerts for designer (<= 3 days)
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const designerDeadlineAlerts = [];
      designerProjects.forEach(p => {
        if (p.deadline) {
          const cleanDl = window.parseSafeDateString(p.deadline);
          const parts = cleanDl.split('-');
          let diffDays = -999;
          if (parts.length === 3) {
            const dlDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 0, 0, 0, 0);
            diffDays = Math.round((dlDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          }
          const st = String(p.status || '').toLowerCase();
          if (diffDays >= 0 && diffDays <= 3 && !isProjectStatusFinished(p.status)) {
            designerDeadlineAlerts.push({
              iDProyek: p.iDProyek,
              namaProyek: p.namaProyek,
              namaPelanggan: p.namaPelanggan,
              status: p.status,
              deadline: cleanDl,
              diffDays: diffDays
            });
          }
        }
      });
      dashboardData.deadlineAlerts = designerDeadlineAlerts;

      // Filter revision projects for designer calendar
      dashboardData.revisiProjects = designerProjects.filter(p => {
        const st = String(p.status || '').toLowerCase().trim();
        return st.includes('revisi') || st.includes('dikerjakan');
      });
    }

    // 1. Tampilkan Statistik Ringkasan (Role-aware)
    if (dashboardData.stats) {
      renderSummaryStats(dashboardData.stats);
    }
    // 2. Tampilkan Alert Deadline Terdekat (hiraukan/hilangkan jika sudah selesai)
    if (Array.isArray(dashboardData.deadlineAlerts)) {
      dashboardData.deadlineAlerts = dashboardData.deadlineAlerts.filter(alert => !isProjectStatusFinished(alert));
    }
    renderDeadlineAlerts(dashboardData.deadlineAlerts);
    // 3. Tampilkan Proyek Terbaru (Top 5)
    renderRecentProjects(dashboardData.recentProjects);
    // 4. Render Grafik (Keuangan untuk Admin/Service, Status Distribusi untuk Designer)
    if (canReadFinancials) {
      if (dashboardData.chartData) {
        renderDashboardChart(dashboardData.chartData);
      }
    } else {
      renderDesignerProjectChart(dashboardData.stats, dashboardData.recentProjects);
    }
    // 5. Inisialisasi Kalender Deadline
    initDeadlineCalendar(dashboardData.revisiProjects || []);

    // Save dashboard cache for instant reload next time
    try {
      localStorage.setItem('fpmanager_dashboard_cache', JSON.stringify({
        stats: dashboardData.stats,
        deadlineAlerts: dashboardData.deadlineAlerts,
        recentProjects: dashboardData.recentProjects,
        chartData: dashboardData.chartData,
        revisiProjects: dashboardData.revisiProjects,
        financialSummary: window.dashboardFinancialSummary
      }));
      const openModal = document.getElementById('dashboardIncomeBreakdownModal');
      if (openModal && !openModal.classList.contains('hidden')) {
        showIncomeBreakdownModal();
      }
    } catch (e) { }
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    if (!hasRenderedCached) {
      const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
      Toast.error(
        isEn ? "Failed to Load Dashboard" : "Dashboard Gagal Dimuat",
        isEn ? "An error occurred while compiling the dashboard information." : "Terjadi kesalahan saat memproses informasi dashboard."
      );
    }
  }
}

// Render statistic card counters dynamically according to role
function renderSummaryStats(stats) {
  window.lastDashboardStats = stats;
  const isRestrictedRole = (typeof Auth !== 'undefined' && ((typeof Auth.isDesigner === 'function' && Auth.isDesigner()) || (typeof Auth.isProgrammer === 'function' && Auth.isProgrammer())));
  const canReadFinancials = !isRestrictedRole;

  const totalProyek = stats.totalProyek || 0;
  const totalPemasukan = stats.totalPemasukan || 0;
  const totalPengeluaran = stats.totalPengeluaran || 0;
  const labaBersih = stats.labaBersih !== undefined ? stats.labaBersih : (totalPemasukan - totalPengeluaran);

  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const projSuffix = isEn ? 'Projects' : 'Proyek';

  if (canReadFinancials) {
    // Show Financial Metrics for Admin & Service roles
    // 1. Primary Highlight Card in Welcome Banner: Laba Bersih
    const title2 = document.getElementById('statCard2Title');
    if (title2) title2.textContent = isEn ? 'Net Profit' : 'Laba Bersih';
    const subtext2 = document.getElementById('highlightCardSubtext');
    if (subtext2) {
      subtext2.textContent = isEn ? 'Net profit • Click for details (QRIS, Shopee, BSI)' : 'Laba bersih • Klik detail (QRIS, Shopee, BSI)';
    }
    const val2 = document.getElementById('statPendapatan');
    if (val2) {
      val2.textContent = formatFinancialDisplay(labaBersih);
      if (labaBersih < 0 && !isFinancialsHidden) {
        val2.className = 'text-xl sm:text-2xl md:text-3xl font-extrabold text-rose-300 tracking-tight block truncate leading-tight';
      } else {
        val2.className = 'text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight block truncate leading-tight';
      }
    }
    const icon2 = document.getElementById('statCard2Icon');
    if (icon2) {
      const i2 = icon2.querySelector('i');
      if (i2) i2.className = 'fa-solid fa-scale-balanced text-base sm:text-lg';
    }

    // 2. Card 1 in 3-card row: Total Projek
    const title1 = document.getElementById('statCard1Title');
    if (title1) {
      title1.innerHTML = `<span class="hidden md:inline">${isEn ? 'Total Projects' : 'Total Projek'}</span><span class="inline md:hidden">${isEn ? 'Total Projek' : 'Total Projek'}</span>`;
    }
    const statTotalEl = document.getElementById('statTotalProyek');
    if (statTotalEl) {
      statTotalEl.textContent = `${totalProyek} ${projSuffix}`;
    }
    const icon1 = document.getElementById('statCard1Icon');
    if (icon1) {
      icon1.className = 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 p-1.5 sm:p-2.5 md:p-3 rounded-xl shrink-0';
      const i1 = icon1.querySelector('i');
      if (i1) i1.className = 'fa-solid fa-briefcase text-xs sm:text-sm md:text-base';
    }

    // 3. Card 2 in 3-card row: Total User
    const title3 = document.getElementById('statCard3Title');
    if (title3) title3.textContent = isEn ? 'Total Users' : 'Total User';
    const val3 = document.getElementById('statPengeluaran');
    if (val3) {
      const totalUser = stats.totalUser !== undefined ? stats.totalUser : 0;
      val3.textContent = `${totalUser} ${isEn ? 'Users' : 'User'}`;
      val3.className = 'text-sm sm:text-lg md:text-2xl font-bold text-violet-600 dark:text-violet-400 block truncate leading-tight';
    }
    const icon3 = document.getElementById('statCard3Icon');
    if (icon3) {
      icon3.className = 'bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 p-1.5 sm:p-2.5 md:p-3 rounded-xl shrink-0';
      const i3 = icon3.querySelector('i');
      if (i3) i3.className = 'fa-solid fa-users text-xs sm:text-sm md:text-base';
    }

    // 4. Card 3 in 3-card row: Total Tools
    const title4 = document.getElementById('statCard4Title');
    if (title4) title4.textContent = isEn ? 'Total Tools' : 'Total Tools';
    const val4 = document.getElementById('statKeuntungan');
    if (val4) {
      const totalTools = stats.totalTools !== undefined ? stats.totalTools : 0;
      val4.textContent = `${totalTools} Tools`;
      val4.className = 'text-sm sm:text-lg md:text-2xl font-bold text-amber-600 dark:text-amber-400 block truncate leading-tight';
    }
    const icon4 = document.getElementById('statCard4Icon');
    if (icon4) {
      icon4.className = 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 p-1.5 sm:p-2.5 md:p-3 rounded-xl shrink-0';
      const i4 = icon4.querySelector('i');
      if (i4) i4.className = 'fa-solid fa-toolbox text-xs sm:text-sm md:text-base';
    }
  } else {
    // Show Project Status Metrics for Desainer & Non-financial roles
    const inProgress = stats.dikerjakanCount !== undefined ? stats.dikerjakanCount : (stats.sedangDikerjakan || 0);
    const inRevision = stats.revisiCount !== undefined ? stats.revisiCount : (stats.revisi || 0);
    const completed = stats.selesaiCount !== undefined ? stats.selesaiCount : (stats.selesai || 0);

    // 1. Primary Highlight Card in Welcome Banner: Total Projek
    const title2 = document.getElementById('statCard2Title');
    if (title2) {
      title2.removeAttribute('data-i18n');
      title2.textContent = isEn ? 'Total Projects' : 'Total Projek Anda';
    }
    const val2 = document.getElementById('statPendapatan');
    if (val2) {
      val2.textContent = `${totalProyek} ${projSuffix}`;
    }
    const icon2 = document.getElementById('statCard2Icon');
    if (icon2) {
      const i2 = icon2.querySelector('i');
      if (i2) i2.className = 'fa-solid fa-briefcase text-base sm:text-lg';
    }

    // 2. Card 1 in 3-card row: Sedang Dikerjakan
    const title1 = document.getElementById('statCard1Title');
    if (title1) {
      title1.removeAttribute('data-i18n');
      title1.innerHTML = `<span class="hidden md:inline">${isEn ? 'In Progress' : 'Sedang Dikerjakan'}</span><span class="inline md:hidden">${isEn ? 'Dikerjakan' : 'Dikerjakan'}</span>`;
    }
    const statTotalEl = document.getElementById('statTotalProyek');
    if (statTotalEl) {
      statTotalEl.innerHTML = `${inProgress} <span class="hidden sm:inline">${projSuffix}</span><span class="inline sm:hidden">${isEn ? 'Proj' : 'Proj'}</span>`;
      statTotalEl.className = 'text-sm sm:text-lg md:text-2xl font-bold text-amber-600 dark:text-amber-400 block truncate leading-tight';
    }
    const icon1 = document.getElementById('statCard1Icon');
    if (icon1) {
      icon1.className = 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 p-1.5 sm:p-2.5 md:p-3 rounded-xl shrink-0';
      const i1 = icon1.querySelector('i');
      if (i1) i1.className = 'fa-solid fa-clock text-xs sm:text-sm md:text-base';
    }

    // 3. Card 2 in 3-card row: Dalam Revisi
    const title3 = document.getElementById('statCard3Title');
    if (title3) {
      title3.removeAttribute('data-i18n');
      title3.innerHTML = `<span class="hidden md:inline">${isEn ? 'In Revision' : 'Dalam Revisi'}</span><span class="inline md:hidden">${isEn ? 'Revisi' : 'Revisi'}</span>`;
    }
    const val3 = document.getElementById('statPengeluaran');
    if (val3) {
      val3.innerHTML = `${inRevision} <span class="hidden sm:inline">${projSuffix}</span><span class="inline sm:hidden">${isEn ? 'Proj' : 'Proj'}</span>`;
      val3.className = 'text-sm sm:text-lg md:text-2xl font-bold text-rose-600 dark:text-rose-400 block truncate leading-tight';
    }
    const icon3 = document.getElementById('statCard3Icon');
    if (icon3) {
      icon3.className = 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 p-1.5 sm:p-2.5 md:p-3 rounded-xl shrink-0';
      const i3 = icon3.querySelector('i');
      if (i3) i3.className = 'fa-solid fa-pen-ruler text-xs sm:text-sm md:text-base';
    }

    // 4. Card 3 in 3-card row: Selesai
    const title4 = document.getElementById('statCard4Title');
    if (title4) {
      title4.removeAttribute('data-i18n');
      title4.textContent = isEn ? 'Completed' : 'Selesai';
    }
    const val4 = document.getElementById('statKeuntungan');
    if (val4) {
      val4.innerHTML = `${completed} <span class="hidden sm:inline">${projSuffix}</span><span class="inline sm:hidden">${isEn ? 'Proj' : 'Proj'}</span>`;
      val4.className = 'text-sm sm:text-lg md:text-2xl font-bold text-emerald-600 dark:text-emerald-400 block truncate leading-tight';
    }
    const icon4 = document.getElementById('statCard4Icon');
    if (icon4) {
      icon4.className = 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 p-1.5 sm:p-2.5 md:p-3 rounded-xl shrink-0';
      const i4 = icon4.querySelector('i');
      if (i4) i4.className = 'fa-solid fa-circle-check text-xs sm:text-sm md:text-base';
    }
  }
}

// Helper to determine if a project status is finished/completed/cancelled (hiraukan alert deadline)
function isProjectStatusFinished(statusOrAlert) {
  if (!statusOrAlert) return false;

  let st = '';
  let alertObj = null;

  if (typeof statusOrAlert === 'string') {
    st = statusOrAlert.trim().toLowerCase();
  } else if (typeof statusOrAlert === 'object') {
    alertObj = statusOrAlert;
    const direct = alertObj.status || alertObj.statusProyek || alertObj.projectStatus;
    if (direct) {
      st = String(direct).trim().toLowerCase();
    }
  }

  // Check common completion & cancellation keywords (e.g. selesai, selesei, completed, done, etc.)
  if (st) {
    if (
      st.includes('selesai') ||
      st.includes('selesei') ||
      st.includes('complete') ||
      st.includes('done') ||
      st.includes('finish') ||
      st.includes('tuntas') ||
      st.includes('batal') ||
      st.includes('cancel')
    ) {
      return true;
    }
  }

  // If object without direct status or still not matched, cross-reference with available projects
  if (alertObj) {
    const alertId = String(alertObj.iDProyek || alertObj.idProjek || alertObj.id || '').trim();
    const alertName = String(alertObj.namaProyek || alertObj.nama || '').trim().toLowerCase();

    const projects = (Array.isArray(window.dashboardProjects) && window.dashboardProjects.length > 0)
      ? window.dashboardProjects
      : ((typeof APICache !== 'undefined' && Array.isArray(APICache.proyek) && APICache.proyek.length > 0)
        ? APICache.proyek
        : (Array.isArray(window.lastRecentProjects) ? window.lastRecentProjects : []));

    if (projects.length > 0) {
      const matched = projects.find(p => {
        if (!p) return false;
        const pId = String(p.iDProyek || p.idProjek || p.id || '').trim();
        if (alertId && pId && alertId === pId) return true;
        if (alertName && String(p.namaProyek || p.nama || '').trim().toLowerCase() === alertName) return true;
        return false;
      });

      if (matched && matched.status) {
        const mSt = String(matched.status).trim().toLowerCase();
        return (
          mSt.includes('selesai') ||
          mSt.includes('selesei') ||
          mSt.includes('complete') ||
          mSt.includes('done') ||
          mSt.includes('finish') ||
          mSt.includes('tuntas') ||
          mSt.includes('batal') ||
          mSt.includes('cancel')
        );
      }
    }
  }

  return false;
}

// Identify and render alerts for projects with deadline <= 3 days (hiraukan/hilangkan jika sudah selesai)
function renderDeadlineAlerts(deadlineAlerts) {
  const container = document.getElementById('deadlineAlertContainer');
  const list = document.getElementById('deadlineList');
  if (!container || !list) return;
  list.innerHTML = '';
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');

  // Filter out any deadline alerts whose status is finished/selesai/selesei
  const activeAlerts = (Array.isArray(deadlineAlerts) ? deadlineAlerts : []).filter(alert => !isProjectStatusFinished(alert));

  if (activeAlerts.length === 0) {
    container.classList.add('hidden');
    return;
  }
  activeAlerts.forEach(alert => {
    let dayText = '';
    const diffDays = alert.diffDays;
    if (diffDays === 0) dayText = isEn ? 'TODAY!' : 'HARI INI!';
    else if (diffDays === 1) dayText = isEn ? 'TOMORROW!' : 'BESOK!';
    else dayText = isEn ? `${diffDays} days left` : `${diffDays} hari lagi`;
    const alertCard = document.createElement('div');
    alertCard.className = 'flex items-center justify-between p-3.5 bg-red-50 border border-red-200 rounded-xl text-zinc-800 shadow-sm';
    alertCard.innerHTML = `
      <div class="min-w-0 flex-1 pr-2">
        <span class="font-bold text-xs text-red-600 block tracking-wider uppercase mb-0.5">${dayText}</span>
        <span class="font-semibold text-sm text-zinc-900 block truncate">${escapeHtml(alert.namaProyek)}</span>
        <span class="text-xs text-zinc-500 truncate block">${isEn ? 'Customer' : 'Pelanggan'}: ${escapeHtml(alert.namaPelanggan)}</span>
      </div>
      <div class="flex items-center space-x-1.5 flex-shrink-0">
        <button onclick="syncCalendarPromptByProyekId('${alert.iDProyek}')" class="px-2.5 py-1.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 rounded-lg text-xs font-bold transition-colors" title="Tambah ke Kalender">
          <i class="fa-solid fa-calendar-plus"></i>
        </button>
        <a href="pages/proyek.html" class="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors">
          ${isEn ? 'Check' : 'Cek'}
        </a>
      </div>
    `;
    list.appendChild(alertCard);
  });
  container.classList.remove('hidden');
  const headerTitle = container.querySelector('h4');
  if (headerTitle) {
    headerTitle.innerHTML = `<i class="fa-solid fa-bell text-rose-500 mr-1.5 animate-bounce"></i> ${isEn ? 'Upcoming Deadlines' : 'Pengingat Deadline Mendatang'} (${isEn ? '≤ 3 Days' : '≤ 3 Hari'})`;
  }
}

// Render the 5 most recent projects in lists (Hide financial nominal for Designer)
function renderRecentProjects(recent) {
  window.lastRecentProjects = recent;
  const container = document.getElementById('recentProyekList');
  container.innerHTML = '';
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const isRestrictedRole = (typeof Auth !== 'undefined' && ((typeof Auth.isDesigner === 'function' && Auth.isDesigner()) || (typeof Auth.isProgrammer === 'function' && Auth.isProgrammer())));
  const isDesainer = isRestrictedRole;

  if (!recent || recent.length === 0) {
    container.innerHTML = `<div class="text-center py-8 text-zinc-400 text-sm">${isEn ? 'No projects registered yet.' : 'Belum ada projek terdaftar.'}</div>`;
    return;
  }
  recent.forEach(p => {
    const statusMap = isEn ? {
      'Menunggu': 'Waiting',
      'Sedang Dikerjakan': 'In Progress',
      'Revisi': 'Revision',
      'Selesai': 'Completed',
      'Belum Pembayaran': 'Unpaid',
      'Dibatalkan': 'Cancelled'
    } : {
      'Menunggu': 'Menunggu',
      'Sedang Dikerjakan': 'Sedang Dikerjakan',
      'Revisi': 'Revisi',
      'Selesai': 'Selesai',
      'Belum Pembayaran': 'Belum Pembayaran',
      'Dibatalkan': 'Dibatalkan'
    };
    const displayStatus = statusMap[p.status] || p.status || (isEn ? 'Waiting' : 'Menunggu');
    let badgeKey = String(p.status || '').toLowerCase().replace(/\s+/g, '');
    if (badgeKey === 'dikerjakan') badgeKey = 'sedangdikerjakan';
    const badgeClass = 'badge-' + badgeKey;
    const sumber = p.sumber || 'WhatsApp';
    let sourceBadge = '';
    if (sumber.toLowerCase() === 'shopee') {
      sourceBadge = `<span class="dash-micro-badge bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300 border border-orange-200/80 dark:border-orange-800/80" title="Sumber: Shopee"><i class="fa-solid fa-bag-shopping text-orange-500"></i> Shopee</span>`;
    } else if (sumber.toLowerCase() === 'fiverr') {
      sourceBadge = `<span class="dash-micro-badge bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80" title="Sumber: Fiverr"><i class="fa-solid fa-bolt text-emerald-500"></i> Fiverr</span>`;
    }
    const gdriveBtn = p.gdriveLink ? `
      <a href="${escapeHtml(p.gdriveLink)}" target="_blank" rel="noopener noreferrer" class="dash-micro-badge bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60 border border-indigo-200/80 dark:border-indigo-800/80 transition" title="Buka Google Drive">
        <i class="fa-solid fa-folder-open text-indigo-600 dark:text-indigo-400"></i>
        <span>Drive</span>
      </a>
    ` : '';

    // Right Column: Show deadline/created date for Designer, Nominal for Admin/Service
    const rightColHtml = isDesainer ? `
      <div class="text-right flex-shrink-0">
        <span class="font-bold text-sm sm:text-base text-zinc-800 dark:text-zinc-200 block flex items-center justify-end gap-1.5">
          <i class="fa-regular fa-clock text-xs text-indigo-500"></i>
          <span>${escapeHtml(p.deadline || p.tanggal || '-')}</span>
        </span>
        <span class="text-[10px] sm:text-xs text-zinc-400 dark:text-zinc-500 block mt-0.5">${p.deadline ? (isEn ? 'Deadline' : 'Deadline') : (isEn ? 'Created' : 'Tgl Dibuat')}</span>
      </div>
    ` : `
      <div class="text-right flex-shrink-0">
        <span class="font-bold text-sm sm:text-base text-zinc-800 dark:text-zinc-200 block">${formatFinancialDisplay(p.nominalProyek)}</span>
        <span class="text-[10px] sm:text-xs text-zinc-400 dark:text-zinc-500 block mt-0.5">${escapeHtml(p.tanggal || '')}</span>
      </div>
    `;

    let badgeLabel = displayStatus;
    if (p.status === 'Sedang Dikerjakan') {
      badgeLabel = `<span class="hidden md:inline">${isEn ? 'In Progress' : 'Sedang Dikerjakan'}</span><span class="inline md:hidden">${isEn ? 'Progress' : 'Dikerjakan'}</span>`;
    } else if (p.status === 'Dalam Revisi' || p.status === 'Revisi') {
      badgeLabel = `<span class="hidden md:inline">${isEn ? 'In Revision' : 'Dalam Revisi'}</span><span class="inline md:hidden">${isEn ? 'Revision' : 'Revisi'}</span>`;
    } else if (p.status === 'Belum Pembayaran') {
      badgeLabel = `<span class="hidden md:inline">${isEn ? 'Unpaid' : 'Belum Pembayaran'}</span><span class="inline md:hidden">${isEn ? 'Unpaid' : 'Belum Bayar'}</span>`;
    }

    const item = document.createElement('div');
    item.className = 'flex items-center justify-between p-3.5 sm:p-4 border border-zinc-100 dark:border-zinc-800 rounded-xl bg-zinc-50/80 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors duration-150';
    item.innerHTML = `
      <div class="min-w-0 flex-1 pr-2.5">
        <span class="font-bold text-base text-zinc-900 dark:text-zinc-100 block truncate leading-snug">${escapeHtml(p.namaProyek)}</span>
        <span class="text-[13px] text-zinc-500 dark:text-zinc-400 block truncate mt-0.5">${isEn ? 'Client' : 'Klien'}: ${escapeHtml(p.namaPelanggan)}</span>
        <div class="flex items-center mt-2 flex-wrap gap-1.5">
          <span class="dash-micro-badge ${badgeClass}">${badgeLabel}</span>
          ${sourceBadge}
          ${gdriveBtn}
        </div>
      </div>
      ${rightColHtml}
    `;
    container.appendChild(item);
  });
}

// Render Designer Status Distribution Chart (No financial data)
function renderDesignerProjectChart(stats, recentProjects) {
  const canvas = document.getElementById('dashboardChart');
  if (!canvas) return;

  if (typeof Chart === 'undefined') {
    console.warn('Chart.js belum siap, mencoba memuat ulang dalam 300ms...');
    setTimeout(() => renderDesignerProjectChart(stats, recentProjects), 300);
    return;
  }

  if (window.dashboardChartInstance) {
    try {
      window.dashboardChartInstance.destroy();
    } catch (e) {
      console.warn('Could not destroy previous chart instance:', e);
    }
  }

  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const isDark = document.documentElement.classList.contains('dark');
  Chart.defaults.color = isDark ? '#d4d4d8' : '#52525b';
  Chart.defaults.borderColor = isDark ? '#27272a' : '#f4f4f5';

  const inProgress = (stats && stats.dikerjakanCount !== undefined) ? stats.dikerjakanCount : 0;
  const inRevision = (stats && stats.revisiCount !== undefined) ? stats.revisiCount : 0;
  const waiting = (stats && stats.menungguCount !== undefined) ? stats.menungguCount : 0;
  const completed = (stats && stats.selesaiCount !== undefined) ? stats.selesaiCount : 0;

  const isMobile = window.innerWidth < 768;
  const labels = isEn
    ? (isMobile ? ['Progress', 'Revision', 'Waiting', 'Done'] : ['In Progress', 'In Revision', 'Waiting', 'Completed'])
    : (isMobile ? ['Dikerjakan', 'Revisi', 'Menunggu', 'Selesai'] : ['Sedang Dikerjakan', 'Dalam Revisi', 'Menunggu', 'Selesai']);

  const dataValues = [inProgress, inRevision, waiting, completed];
  const bgColors = [
    'rgba(245, 158, 11, 0.85)',  // Amber
    'rgba(239, 68, 68, 0.85)',   // Rose
    'rgba(139, 92, 246, 0.85)',  // Purple
    'rgba(16, 185, 129, 0.85)'   // Emerald
  ];
  const borderColors = [
    'rgb(245, 158, 11)',
    'rgb(239, 68, 68)',
    'rgb(139, 92, 246)',
    'rgb(16, 185, 129)'
  ];

  const ctx = canvas.getContext('2d');
  window.dashboardChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: isEn ? 'Number of Projects' : 'Jumlah Projek',
          data: dataValues,
          backgroundColor: bgColors,
          borderColor: borderColors,
          borderWidth: 1.5,
          borderRadius: 8,
          barPercentage: 0.55,
          categoryPercentage: 0.8
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const val = context.raw || 0;
              return `${context.dataset.label}: ${val} ${isEn ? 'Projects' : 'Projek'}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            precision: 0,
            font: { family: 'Inter' },
            color: isDark ? '#a1a1aa' : '#71717a'
          },
          grid: {
            color: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            font: { family: 'Inter', weight: '600' },
            color: isDark ? '#a1a1aa' : '#71717a'
          }
        }
      }
    }
  });
}
// Compile monthly finance data and render double-bar Chart
function renderDashboardChart(chartData) {
  window.lastChartData = chartData;
  const canvas = document.getElementById('dashboardChart');
  if (!canvas) return;

  if (typeof Chart === 'undefined') {
    console.warn('Chart.js belum siap, mencoba memuat ulang dalam 300ms...');
    setTimeout(() => renderDashboardChart(chartData), 300);
    return;
  }

  // Destroy previous instance to avoid "Canvas is already in use" error
  if (window.dashboardChartInstance) {
    try {
      window.dashboardChartInstance.destroy();
    } catch (e) {
      console.warn('Could not destroy previous chart instance:', e);
    }
  }

  const ctx = canvas.getContext('2d');
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const labels = (chartData && chartData.labels && chartData.labels.length > 0) ? chartData.labels : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];
  const pemasukanData = (chartData && chartData.pemasukan && chartData.pemasukan.length > 0) ? chartData.pemasukan : [0, 0, 0, 0, 0, 0];
  const pengeluaranData = (chartData && chartData.pengeluaran && chartData.pengeluaran.length > 0) ? chartData.pengeluaran : [0, 0, 0, 0, 0, 0];

  const isDark = document.documentElement.classList.contains('dark');
  Chart.defaults.color = isDark ? '#d4d4d8' : '#52525b';
  Chart.defaults.borderColor = isDark ? '#27272a' : '#f4f4f5';

  window.dashboardChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: isEn ? 'In (Rp)' : 'Masuk (Rp)',
          data: pemasukanData,
          backgroundColor: 'rgba(34, 197, 94, 0.85)', // Green
          borderColor: 'rgb(34, 197, 94)',
          borderWidth: 1,
          borderRadius: 6,
          barPercentage: 0.65,
          categoryPercentage: 0.7
        },
        {
          label: isEn ? 'Out (Rp)' : 'Keluar (Rp)',
          data: pengeluaranData,
          backgroundColor: 'rgba(239, 68, 68, 0.85)', // Rose
          borderColor: 'rgb(239, 68, 68)',
          borderWidth: 1,
          borderRadius: 6,
          barPercentage: 0.65,
          categoryPercentage: 0.7
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            font: { family: 'Inter' },
            color: isDark ? '#e4e4e7' : '#3f3f46'
          }
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const val = context.raw || 0;
              return `${context.dataset.label}: ${formatFinancialDisplay(val)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'
          },
          afterBuildTicks: function (scale) {
            const isMobile = window.innerWidth < 768;
            if (isMobile) {
              scale.ticks = [
                { value: 1000000 },
                { value: 3000000 },
                { value: 5000000 },
                { value: 7000000 },
                { value: 9000000 }
              ];
            }
          },
          ticks: {
            font: { family: 'Inter' },
            color: isDark ? '#a1a1aa' : '#71717a',
            callback: function (value) {
              const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
              const isMobile = window.innerWidth < 768;
              if (isMobile) {
                const allowed = [1000000, 3000000, 5000000, 7000000, 9000000];
                if (!allowed.includes(value)) return null;
              }
              if (value >= 1000000) {
                const millions = value / 1000000;
                const millionsSuffix = isEn ? 'M' : ' jt';
                return (millions % 1 === 0 ? millions : millions.toFixed(1).replace('.', ',')) + millionsSuffix;
              }
              if (value >= 1000) {
                const thousandsSuffix = isEn ? 'K' : ' rb';
                return (value / 1000) + thousandsSuffix;
              }
              return value;
            }
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            font: { family: 'Inter' },
            color: isDark ? '#a1a1aa' : '#71717a'
          }
        }
      }
    }
  });
}
// Format Rupiah Helper
function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(number);
}

// Initialize and render deadline calendar (Revision Calendar only)
let calendarCurrentDate = new Date();
function initDeadlineCalendar(revisiProjects) {
  const prevBtn = document.getElementById('prevMonthBtn');
  const nextBtn = document.getElementById('nextMonthBtn');
  if (!prevBtn || !nextBtn) return;

  const renderCalendar = () => {
    const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
    const monthsName = isEn ? [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ] : [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const year = calendarCurrentDate.getFullYear();
    const month = calendarCurrentDate.getMonth();

    document.getElementById('calendarMonthYear').textContent = `${monthsName[month]} ${year}`;

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevTotalDays = new Date(year, month, 0).getDate();

    const daysGrid = document.getElementById('calendarDaysGrid');
    daysGrid.innerHTML = '';

    // Create lookup by YYYY-MM-DD
    const deadlineLookup = {};
    revisiProjects.forEach(p => {
      if (p.deadline) {
        const dateStr = p.deadline;
        if (!deadlineLookup[dateStr]) {
          deadlineLookup[dateStr] = [];
        }
        deadlineLookup[dateStr].push(p);
      }
    });

    // Prev month days
    for (let i = firstDayIndex; i > 0; i--) {
      const prevDay = prevTotalDays - i + 1;
      const cell = document.createElement('div');
      cell.className = 'p-2 text-zinc-300 text-xs text-center border border-zinc-100 dark:border-zinc-800 rounded-xl bg-zinc-50/10 dark:bg-zinc-800/10 select-none';
      cell.textContent = prevDay;
      daysGrid.appendChild(cell);
    }

    // Current month days
    const today = new Date();
    for (let day = 1; day <= totalDays; day++) {
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const cell = document.createElement('div');

      const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
      const dayDeadlines = deadlineLookup[dateString] || [];
      const hasDeadlines = dayDeadlines.length > 0;

      cell.className = `p-2 text-xs text-center border border-zinc-200 dark:border-zinc-800 rounded-xl relative cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-950/20 hover:text-indigo-600 transition-colors flex flex-col items-center justify-between min-h-[54px] ${isToday ? 'bg-indigo-600 text-white font-bold border-indigo-600 hover:bg-indigo-700 hover:text-white shadow-sm' : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
        }`;

      const dayNumSpan = document.createElement('span');
      dayNumSpan.className = 'font-semibold';
      dayNumSpan.textContent = day;
      cell.appendChild(dayNumSpan);

      if (hasDeadlines) {
        const dotContainer = document.createElement('div');
        dotContainer.className = 'flex space-x-1 justify-center mt-1 w-full overflow-hidden';

        // Show 1 dot/circle for each revision project
        dayDeadlines.forEach(() => {
          const dot = document.createElement('span');
          // For today, show white dots, otherwise red/rose dots
          dot.className = `w-1.5 h-1.5 rounded-full shrink-0 ${isToday ? 'bg-white' : 'bg-red-500'}`;
          dotContainer.appendChild(dot);
        });

        cell.appendChild(dotContainer);
      }

      // Clicking any day redirects to pages/proyek.html with status=Revisi parameter
      cell.addEventListener('click', () => {
        window.location.href = 'pages/proyek.html?status=Revisi';
      });

      daysGrid.appendChild(cell);
    }

    // Next month days trailing
    const totalCells = firstDayIndex + totalDays;
    const remainingCells = 42 - totalCells;
    for (let i = 1; i <= remainingCells; i++) {
      const cell = document.createElement('div');
      cell.className = 'p-2 text-zinc-300 text-xs text-center border border-zinc-100 dark:border-zinc-800 rounded-xl bg-zinc-50/10 dark:bg-zinc-800/10 select-none';
      cell.textContent = i;
      daysGrid.appendChild(cell);
    }
  };

  prevBtn.onclick = () => {
    calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() - 1);
    renderCalendar();
  };

  nextBtn.onclick = () => {
    calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() + 1);
    renderCalendar();
  };

  renderCalendar();
}

function showDashboardSkeletons() {
  const loader = document.getElementById('globalLoader');
  if (loader) loader.classList.add('hidden');

  const skeletonText = '<div class="h-6 w-1/2 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse inline-block mt-1"></div>';

  // Stats
  document.getElementById('statTotalProyek').innerHTML = skeletonText;
  document.getElementById('statPendapatan').innerHTML = skeletonText;
  document.getElementById('statPengeluaran').innerHTML = skeletonText;
  document.getElementById('statKeuntungan').innerHTML = skeletonText;
  document.getElementById('statKeuntungan').className = 'block'; // reset color classes during load

  // Deadline Alerts
  const deadlineList = document.getElementById('deadlineList');
  const deadlineContainer = document.getElementById('deadlineAlertContainer');
  deadlineContainer.classList.remove('hidden');
  deadlineList.innerHTML = Array(3).fill(`
    <div class="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm animate-pulse">
      <div class="min-w-0 flex-1 pr-2 space-y-2">
        <div class="h-3 w-1/3 bg-zinc-200 dark:bg-zinc-700 rounded"></div>
        <div class="h-4 w-2/3 bg-zinc-200 dark:bg-zinc-700 rounded"></div>
        <div class="h-3 w-1/2 bg-zinc-200 dark:bg-zinc-700 rounded"></div>
      </div>
      <div class="w-12 h-8 bg-zinc-200 dark:bg-zinc-700 rounded-lg"></div>
    </div>
  `).join('');

  // Recent Projects
  const recentList = document.getElementById('recentProyekList');
  recentList.innerHTML = Array(3).fill(`
    <div class="flex items-center justify-between p-3.5 sm:p-4 border border-zinc-100 dark:border-zinc-800 rounded-xl bg-zinc-50/80 dark:bg-zinc-800/40 animate-pulse">
      <div class="min-w-0 flex-1 pr-2.5 space-y-2">
        <div class="h-4 w-3/4 bg-zinc-200 dark:bg-zinc-700 rounded"></div>
        <div class="h-3 w-1/2 bg-zinc-200 dark:bg-zinc-700 rounded"></div>
        <div class="flex gap-1.5 mt-1.5">
          <div class="h-4 w-16 bg-zinc-200 dark:bg-zinc-700 rounded-full"></div>
          <div class="h-4 w-14 bg-zinc-200 dark:bg-zinc-700 rounded-full"></div>
        </div>
      </div>
      <div class="text-right flex-shrink-0 space-y-2">
        <div class="h-4 w-20 bg-zinc-200 dark:bg-zinc-700 rounded ml-auto"></div>
        <div class="h-3 w-14 bg-zinc-200 dark:bg-zinc-700 rounded ml-auto"></div>
      </div>
    </div>
  `).join('');

  // Calendar Skeletons
  const daysGrid = document.getElementById('calendarDaysGrid');
  if (daysGrid) {
    daysGrid.innerHTML = Array(35).fill(`
      <div class="p-2 border border-zinc-200 dark:border-zinc-800 rounded-xl min-h-[54px] bg-zinc-50 dark:bg-zinc-800/50 animate-pulse">
        <div class="h-3 w-4 bg-zinc-200 dark:bg-zinc-700 rounded mx-auto mb-2"></div>
        <div class="flex space-x-1 justify-center">
          <div class="w-1.5 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700"></div>
        </div>
      </div>
    `).join('');
  }
}

// Global Calendar Sync helper for Dashboard
function syncCalendarPromptByProyekId(id) {
  if (typeof API !== 'undefined' && typeof API.getProyek === 'function') {
    API.getProyek().then(list => {
      const proyek = list.find(p => String(p.iDProyek) === String(id));
      if (proyek && typeof CalendarSync !== 'undefined') {
        CalendarSync.prompt(proyek);
      }
    });
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
window.escapeHtml = escapeHtml;

/**
 * Display Modal: Rincian Pendapatan Berdasarkan Metode Pembayaran (QRIS, Shopee, BSI, dll)
 * Sinkron 100% dengan Halaman Keuangan (qrisSaldo, shopeeSaldo, bsiSaldo).
 */
async function showIncomeBreakdownModal() {
  const isRestrictedRole = (typeof Auth !== 'undefined' && ((typeof Auth.isDesigner === 'function' && Auth.isDesigner()) || (typeof Auth.isProgrammer === 'function' && Auth.isProgrammer())));
  if (isRestrictedRole) {
    window.location.href = 'pages/proyek.html?status=Sedang%20Dikerjakan';
    return;
  }

  // Jika window.dashboardFinancialSummary belum siap, ambil dari IndexedDB (FPManagerDB) atau API
  if (!window.dashboardFinancialSummary || !window.dashboardFinancialSummary.accountsMap || Object.keys(window.dashboardFinancialSummary.accountsMap).length === 0) {
    if (typeof FPManagerDB !== 'undefined' && typeof FPManagerDB.getAll === 'function') {
      try {
        const local = await FPManagerDB.getAll('keuangan');
        if (Array.isArray(local) && local.length > 0) {
          const consolidated = typeof consolidateKeuanganList === 'function' ? consolidateKeuanganList(local) : local;
          window.dashboardFinancialSummary = typeof calculateKeuanganSummary === 'function' ? calculateKeuanganSummary(consolidated) : null;
        }
      } catch (e) {
        console.debug('showIncomeBreakdownModal local read error:', e);
      }
    }
    if ((!window.dashboardFinancialSummary || !window.dashboardFinancialSummary.accountsMap) && typeof API !== 'undefined' && typeof API.getKeuangan === 'function') {
      try {
        const remote = await API.getKeuangan();
        if (Array.isArray(remote) && remote.length > 0) {
          const consolidated = typeof consolidateKeuanganList === 'function' ? consolidateKeuanganList(remote) : remote;
          window.dashboardFinancialSummary = typeof calculateKeuanganSummary === 'function' ? calculateKeuanganSummary(consolidated) : null;
        }
      } catch (e) {
        console.debug('showIncomeBreakdownModal remote read error:', e);
      }
    }
  }

  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  const summary = window.dashboardFinancialSummary || (typeof calculateKeuanganSummary === 'function' ? calculateKeuanganSummary([]) : { totalIn: 0, totalOut: 0, saldo: 0, accountsMap: {} });
  const accountsMap = summary.accountsMap || {};
  const totalIn = summary.totalIn || 0;
  const totalOut = summary.totalOut || 0;
  const netSaldo = summary.saldo !== undefined ? summary.saldo : (totalIn - totalOut);

  let modal = document.getElementById('dashboardIncomeBreakdownModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'dashboardIncomeBreakdownModal';
    document.body.appendChild(modal);
  }

  modal.className = 'fixed inset-0 bg-black/60 backdrop-blur-xs z-[9999] flex items-center justify-center p-4 transition-all duration-200';

  // Metadata tampilan persis seperti di Halaman Keuangan (Group 1: QRIS, Group 2: Shopee, Group 3: BSI)
  const defaultKeys = ['QRIS', 'Shopee', 'BSI'];
  const displayMetaMap = {
    'QRIS': {
      name: 'QRIS',
      sub: 'All Payment / Digital',
      icon: 'fa-solid fa-qrcode text-indigo-500',
      bgClass: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
    },
    'Shopee': {
      name: 'Shopee (@premium_dz)',
      sub: 'Marketplace',
      icon: 'fa-solid fa-bag-shopping text-orange-500',
      bgClass: 'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400 border-orange-200 dark:border-orange-800'
    },
    'BSI': {
      name: 'BSI (Bank Syariah Indonesia)',
      sub: 'Bank Syariah',
      icon: 'fa-solid fa-building-columns text-emerald-500',
      bgClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
    }
  };

  const allKeys = Array.from(new Set([...defaultKeys, ...Object.keys(accountsMap)]));

  const breakdownItems = allKeys.map(key => {
    const acc = accountsMap[key] || {
      name: key,
      totalIn: 0,
      totalOut: 0,
      txCount: 0
    };
    const totalInVal = acc.totalIn || 0;
    const totalOutVal = acc.totalOut || 0;
    // Sesuai perhitungan di Halaman Keuangan: saldo = totalIn - totalOut (qrisSaldo, shopeeSaldo, bsiSaldo)
    const saldo = totalInVal - totalOutVal;

    const meta = displayMetaMap[key] || {
      name: acc.name || key,
      sub: acc.groupName || acc.type || 'Metode Pembayaran',
      icon: acc.icon || 'fa-solid fa-wallet text-indigo-500',
      bgClass: acc.bgClass || 'bg-zinc-50 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
    };

    let percentage = 0;
    if (netSaldo > 0 && saldo > 0) {
      percentage = Math.min(100, Math.round((saldo / netSaldo) * 100));
    } else if (totalIn > 0 && totalInVal > 0) {
      percentage = Math.min(100, Math.round((totalInVal / totalIn) * 100));
    }

    return {
      key,
      name: meta.name,
      sub: meta.sub,
      saldo,
      totalIn: totalInVal,
      totalOut: totalOutVal,
      percentage,
      txCount: acc.txCount || 0,
      icon: meta.icon,
      bgClass: meta.bgClass
    };
  }).filter(item => defaultKeys.includes(item.key) || item.saldo !== 0 || item.totalIn > 0 || item.txCount > 0);

  // Urutan: QRIS, Shopee, BSI di urutan teratas persis seperti Halaman Keuangan, disusul lainnya
  breakdownItems.sort((a, b) => {
    const idxA = defaultKeys.indexOf(a.key);
    const idxB = defaultKeys.indexOf(b.key);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return b.saldo - a.saldo;
  });

  modal.innerHTML = `
    <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto transform transition-all text-zinc-800 dark:text-zinc-100">
      
      <!-- Header -->
      <div class="flex items-center justify-between pb-3.5 border-b border-zinc-100 dark:border-zinc-800">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-lg shrink-0">
            <i class="fa-solid fa-scale-balanced"></i>
          </div>
          <div>
            <h3 class="font-bold text-base sm:text-lg text-zinc-900 dark:text-white leading-tight">
              ${isEn ? 'Income Detail & Wallet Balance' : 'Detail Pendapatan & Posisi Saldo'}
            </h3>
            <p class="text-xs text-zinc-500 dark:text-zinc-400">${isEn ? 'Allocated balances matching Keuangan page (QRIS, Shopee, BSI)' : 'Posisi saldo kas aktif sesuai Halaman Keuangan (QRIS, Shopee, BSI)'}</p>
          </div>
        </div>
        <button type="button" onclick="document.getElementById('dashboardIncomeBreakdownModal').classList.add('hidden')" class="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition" title="Tutup Modal">
          <i class="fa-solid fa-xmark text-base"></i>
        </button>
      </div>

      <!-- Laba Bersih Summary Card (Primary) -->
      <div class="p-4 rounded-xl bg-gradient-to-r ${(netSaldo || 0) >= 0 ? 'from-indigo-600 to-violet-600' : 'from-rose-600 to-red-600'} text-white shadow-sm">
  
        <span class="text-xl sm:text-2xl font-bold block mt-1">${formatFinancialDisplay(netSaldo)}</span>
        <!-- Total Pendapatan & Pengeluaran as sub-info -->
        <div class="flex items-center gap-4 mt-3 pt-3 border-t border-white/20">
          <div>
            <span class="text-[10px] text-indigo-100/80 uppercase tracking-wider block">${isEn ? 'Total Income' : 'Total Pendapatan'}</span>
            <span class="text-sm font-semibold block">${formatFinancialDisplay(totalIn)}</span>
          </div>
          <div class="w-px h-8 bg-white/20"></div>
          <div>
            <span class="text-[10px] text-indigo-100/80 uppercase tracking-wider block">${isEn ? 'Expenses' : 'Total Pengeluaran'}</span>
            <span class="text-sm font-semibold block">${formatFinancialDisplay(totalOut)}</span>
          </div>
        </div>
      </div>

      <!-- Breakdown List by Payment Method -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between px-0.5">
          <span class="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            ${isEn ? 'Balance per Payment Method' : 'Posisi Saldo per Metode Pembayaran'}
          </span>
       
        </div>

        <div class="space-y-2.5">
          ${breakdownItems.map(item => `
            <div class="p-3 sm:p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-800/40 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/70 transition-colors">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-9 h-9 rounded-lg ${item.bgClass} flex items-center justify-center text-base shrink-0">
                    <i class="${item.icon}"></i>
                  </div>
                  <div class="min-w-0">
                    <div class="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 truncate">${escapeHtml(item.name)}</div>
                    <div class="text-[10px] text-zinc-400 dark:text-zinc-500 truncate flex items-center gap-1.5 mt-0.5">
                      <span>${escapeHtml(item.sub)}</span>
                      <span>&bull;</span>
                      <span class="font-semibold text-zinc-600 dark:text-zinc-300">${item.txCount} Transaksi</span>
                    </div>
                  </div>
                </div>
                <div class="text-right shrink-0">
                  <div class="font-bold font-mono text-sm sm:text-base ${item.saldo < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}">${formatFinancialDisplay(item.saldo)}</div>
                </div>
              </div>

              <!-- Progress Bar -->
              <div class="w-full bg-zinc-200 dark:bg-zinc-700 h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div class="${item.saldo < 0 ? 'bg-rose-500' : 'bg-indigo-500'} h-full rounded-full transition-all duration-300" style="width: ${item.percentage}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Quick Link to Keuangan -->
      <div class="pt-2">
        <a href="pages/keuangan.html" class="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 transition">
          <i class="fa-solid fa-arrow-up-right-from-square"></i>
          <span>${isEn ? 'Open Full Finance Page' : 'Buka Halaman Keuangan Lengkap'}</span>
        </a>
      </div>

    </div>
  `;

  modal.classList.remove('hidden');
  modal.onclick = (e) => {
    if (e.target === modal) {
      modal.classList.add('hidden');
    }
  };
}
window.showIncomeBreakdownModal = showIncomeBreakdownModal;

// =================================================================
// SUPER ADMIN: ACTIVE USERS REAL-TIME MONITORING CONTROLLER
// =================================================================
let activeUsersPollInterval = null;

function initSuperAdminActiveUsersMonitoring() {
  const section = document.getElementById('superAdminActiveUsersSection');
  if (!section) return;

  const isSuper = (typeof Auth !== 'undefined' && typeof Auth.isSuperAdmin === 'function')
    ? Auth.isSuperAdmin()
    : false;

  // Strict frontend guard: Only Super Admin can view this section
  if (!isSuper) {
    section.classList.add('hidden');
    if (activeUsersPollInterval) {
      clearInterval(activeUsersPollInterval);
      activeUsersPollInterval = null;
    }
    return;
  }

  // Reveal section for Super Admin
  section.classList.remove('hidden');

  // Load active users data
  refreshActiveUsersMonitoring(false);

  // Set up auto-refresh polling every 30 seconds (safe, cached, non-blocking)
  if (activeUsersPollInterval) clearInterval(activeUsersPollInterval);
  activeUsersPollInterval = setInterval(() => {
    if (document.visibilityState === 'visible') {
      refreshActiveUsersMonitoring(false);
    }
  }, 30000);
}

async function refreshActiveUsersMonitoring(isManual = false) {
  const icon = document.getElementById('activeUsersRefreshIcon');
  if (isManual && icon) icon.classList.add('fa-spin');

  const statActiveEl = document.getElementById('statActiveUsersCount');
  const statRegisteredEl = document.getElementById('statRegisteredUsersCount');
  const statOfflineEl = document.getElementById('statOfflineUsersCount');
  const tbody = document.getElementById('activeUsersTableBody');
  const lastUpdatedEl = document.getElementById('activeUsersLastUpdated');

  try {
    if (typeof API === 'undefined' || typeof API.getActiveUsers !== 'function') {
      throw new Error('API getActiveUsers tidak tersedia');
    }

    const res = await API.getActiveUsers();

    if (!res || !res.success || !res.data) {
      throw new Error((res && res.message) || 'Gagal memuat data pengguna aktif');
    }

    const summary = res.data.summary || { totalActive: 0, totalOffline: 0, totalRegistered: 0 };
    const users = res.data.users || [];

    // Update Counters
    if (statActiveEl) statActiveEl.textContent = summary.totalActive;
    if (statRegisteredEl) statRegisteredEl.textContent = summary.totalRegistered;
    if (statOfflineEl) statOfflineEl.textContent = summary.totalOffline;

    // Update Timestamp
    if (lastUpdatedEl) {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      const s = String(now.getSeconds()).padStart(2, '0');
      lastUpdatedEl.textContent = 'Diperbarui pukul ' + h + ':' + m + ':' + s;
    }

    // Render Table
    if (tbody) {
      if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="py-6 text-center text-zinc-400 text-xs">Belum ada data pengguna terdaftar.</td></tr>';
      } else {
        tbody.innerHTML = users.map(u => {
          const initial = (u.name || u.username || 'U').charAt(0).toUpperCase();
          const avatarHtml = (u.avatar && u.avatar.trim())
            ? '<img src="' + (typeof sanitizeUrl === 'function' ? sanitizeUrl(u.avatar) : u.avatar) + '" alt="' + initial + '" class="w-8 h-8 rounded-full object-cover shrink-0">'
            : '<div class="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">' + initial + '</div>';

          const roleDisplay = (u.role || 'service').replace('_', ' ').toUpperCase();
          let roleBadgeClass = 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800';
          if (u.role === 'super_admin') {
            roleBadgeClass = 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800';
          } else if (u.role === 'designer') {
            roleBadgeClass = 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800';
          } else if (u.role === 'programmer') {
            roleBadgeClass = 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800';
          }

          const isOnline = u.isOnline === true;
          const statusBadge = isOnline
            ? '<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 shadow-sm"><span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>Online</span>'
            : '<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700"><span class="w-2 h-2 rounded-full bg-zinc-400"></span>Offline</span>';

          const dotClass = isOnline ? 'bg-emerald-500' : 'bg-zinc-400';
          const timeColor = isOnline ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-zinc-400 dark:text-zinc-500';

          return '<tr class="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors">' +
            '<td class="py-3 px-3 sm:px-4">' +
              '<div class="flex items-center space-x-3">' +
                '<div class="relative">' +
                  avatarHtml +
                  '<span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-zinc-900 ' + dotClass + '"></span>' +
                '</div>' +
                '<div class="min-w-0">' +
                  '<p class="font-semibold text-zinc-800 dark:text-zinc-100 truncate">' + escapeHtml(u.name || u.username) + '</p>' +
                  '<p class="text-[11px] text-zinc-400 font-mono truncate">@' + escapeHtml(u.username) + '</p>' +
                '</div>' +
              '</div>' +
            '</td>' +
            '<td class="py-3 px-3 sm:px-4">' +
              '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold border ' + roleBadgeClass + '">' +
                escapeHtml(roleDisplay) +
              '</span>' +
            '</td>' +
            '<td class="py-3 px-3 sm:px-4 text-center">' +
              statusBadge +
            '</td>' +
            '<td class="py-3 px-3 sm:px-4 text-right">' +
              '<span class="text-[11px] ' + timeColor + '">' +
                escapeHtml(u.lastActivityText || '-') +
              '</span>' +
            '</td>' +
          '</tr>';
        }).join('');
      }
    }
  } catch (err) {
    console.error('refreshActiveUsersMonitoring error:', err);
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="4" class="py-4 text-center text-rose-500 text-xs">' +
        '<p>' + escapeHtml(err.message || 'Gagal memuat status pengguna aktif') + '</p>' +
        '<button type="button" onclick="refreshActiveUsersMonitoring(true)" class="mt-2 text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer">Coba Lagi</button>' +
      '</td></tr>';
    }
  } finally {
    if (icon) {
      setTimeout(() => icon.classList.remove('fa-spin'), 400);
    }
  }
}

window.initSuperAdminActiveUsersMonitoring = initSuperAdminActiveUsersMonitoring;
window.refreshActiveUsersMonitoring = refreshActiveUsersMonitoring;
