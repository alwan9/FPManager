const TRANSLATIONS = {
  id: {
    // Sidebar Navigation
    "nav-home": "Home",
    "nav-dashboard": "Dashboard",
    "nav-proyek": "Projek",
    "nav-tambah": "Tambah",
    "nav-keuangan": "Keuangan",
    "nav-keuangan-group": "Keuangan",
    "nav-laporan": "Laporan",
    "nav-admin-tasks": "Aktivitas Admin",
    "nav-notifikasi": "Notifikasi",
    "nav-history-invoice": "History Invoice",
    "nav-invoice": "Invoice",
    "nav-pengaturan": "Pengaturan",
    "nav-tools": "Tools",
    "nav-profile": "Profile",
    "nav-profil": "Profile",
    "nav-logout": "Logout",
    "nav-install": "Install Aplikasi",

    // Global Header
    "api-status": "Status:",
    "api-mock": "Live Google Sheets",
    "api-live": "Live Google Sheets",

    // Settings Page (pengaturan.html)
    "settings-header": "Pengaturan Sistem",
    "settings-title": "Pengaturan Aplikasi",
    "settings-desc": "Konfigurasi integrasi database Google Sheets, WhatsApp template, dan setelan PWA.",
    "settings-card-theme": "Mode Tampilan / Tema",
    "settings-card-theme-desc": "Sesuaikan tema visual antarmuka sistem antara Mode Gelap (Dark) dan Mode Terang (Light).",
    "settings-card-lang": "Pengaturan Bahasa / Language Settings",
    "settings-card-lang-desc": "Pilih bahasa pengantar antarmuka aplikasi.",
    "settings-lang-label": "Bahasa / Language",
    "settings-card-wa": "Template WhatsApp Follow-Up",
    "settings-card-wa-desc": "Pesan default yang akan dikirim saat Anda menekan tombol \"Hubungi WhatsApp\" pada detail projek.",
    "settings-wa-label": "Template Pesan",
    "settings-card-notif": "Notifikasi & Pengingat PWA",
    "settings-card-notif-desc": "Sesuaikan interval pengecekan dan pengiriman notifikasi pengingat deadline projek H-1.",
    "settings-card-notif-hp": "Notifikasi HP (PWA)",
    "settings-card-notif-hp-desc": "Sesuaikan pengiriman notifikasi pengingat deadline projek H-1 langsung ke sistem/HP Anda.",
    "settings-card-notif-app": "Notifikasi Dalam Aplikasi",
    "settings-card-notif-app-desc": "Atur posisi dan durasi tampilan alert pop-up (toast) saat Anda sedang membuka aplikasi.",
    "settings-btn-test-toast": "Kirim Test Alert",
    "settings-interval-label": "Interval Pengulangan Notifikasi",
    "settings-style-label": "Gaya Tampilan Notifikasi",
    "settings-btn-test-notif": "Kirim Test Notifikasi",
    "settings-btn-req-notif": "Minta Izin Notifikasi",
    "settings-toast-sec": "Alert / Toast Dalam Aplikasi",
    "settings-toast-style": "Gaya Tampilan Notifikasi (Toast)",
    "settings-toast-pos": "Posisi Tampilan Alert",
    "settings-toast-dur": "Durasi Tampil Alert",
    "settings-btn-reset": "Kembali ke Default",
    "settings-btn-save": "Simpan Pengaturan",
    "settings-vibrate": "Aktifkan Getaran (Vibrate)",
    "settings-silent": "Mode Senyap (Silent)",
    "settings-opt-1h": "Setiap 1 Jam",
    "settings-opt-3h": "Setiap 3 Jam",
    "settings-opt-5h": "Setiap 5 Jam (Direkomendasikan)",
    "settings-opt-12h": "Setiap 12 Jam",
    "settings-opt-24h": "Setiap 24 Jam",
    "settings-opt-casual": "Kasual (Standar)",
    "settings-opt-formal": "Formal",
    "settings-opt-short": "Singkat / Minimalis",
    "settings-opt-tr": "Kanan Atas",
    "settings-opt-tl": "Kiri Atas",
    "settings-opt-br": "Kanan Bawah",
    "settings-opt-bl": "Kiri Bawah",
    "settings-opt-tc": "Tengah Atas",
    "settings-opt-1s": "Sangat Cepat / Default (1 Detik)",
    "settings-opt-fast": "Cepat (2 Detik)",
    "settings-opt-normal": "Sedang / Standar (4 Detik)",
    "settings-opt-slow": "Lama (8 Detik)",
    "settings-card-device": "Informasi Perangkat",
    "settings-card-device-desc": "Detail perangkat dan browser yang saat ini Anda gunakan untuk mengakses sistem.",
    "settings-device-os": "Sistem Operasi",
    "settings-device-browser": "Browser",
    "settings-device-ip": "Koneksi / IP",
    "settings-device-time": "Waktu Login",
    "settings-backup-title": "Backup Database & Google Drive",
    "settings-backup-desc": "Pencadangan otomatis data excel FPManager ke Google Drive & unduh spreadsheet instan.",
    "settings-btn-backup-now": "Backup Now (Unduh & Upload)",

    // Dashboard Page (index.html)
    "dash-title": "Dashboard Keuangan & Projek",
    "dash-desc": "Ringkasan data projek aktif, deadline terdekat, dan performa omzet Anda secara real-time.",
    "dash-stat-title": "Ringkasan Statistik",
    "dash-income": "Pendapatan",
    "dash-active": "Projek Aktif",
    "dash-unpaid": "Belum Pembayaran",
    "dash-done": "Projek Selesai",
    "dash-unpaid-desc": "Sisa tagihan klien",
    "dash-done-desc": "Telah rampung dikerjakan",
    "dash-recent-act": "Aktivitas Projek Terbaru",
    "dash-deadline-title": "Kalender Deadline Revisi",
    "dash-quick-add": "Tambah Projek",
    "dash-welcome": "Selamat Datang Admin!",
    "dash-total-projects": "Total Projek",
    "dash-expense": "Pengeluaran",
    "dash-profit": "Laba Bersih",
    "dash-chart-title": "Grafik Arus Keuangan Bulanan",
    "dash-report-detail": "Detail Laporan",
    "dash-recent-projects": "Projek Terbaru",
    "dash-view-all": "Semua",

    // Financial Cashflow (keuangan.html)
    "fin-header": "Arus Kas & Keuangan",
    "fin-title": "Kas & Keuangan",
    "fin-desc": "Catat pengeluaran operasional dan pantau seluruh pendapatan secara real-time.",
    "fin-total-income": "Total Pendapatan",
    "fin-total-expense": "Total Pengeluaran",
    "fin-net-profit": "Saldo / Profit Bersih",
    "fin-form-title": "Catat Transaksi Baru",
    "fin-label-date": "Tanggal Transaksi",
    "fin-label-type": "Jenis Transaksi",
    "fin-opt-income": "Pemasukan (Kas Masuk)",
    "fin-opt-expense": "Pengeluaran (Kas Keluar)",
    "fin-label-desc": "Keterangan Transaksi",
    "fin-label-amount": "Nominal (Rp)",
    "fin-btn-save": "Simpan Transaksi",
    "fin-table-title": "Riwayat Mutasi Keuangan",
    "fin-th-id": "ID Projek",
    "fin-th-date": "Tanggal",
    "fin-th-type": "Jenis",
    "fin-th-desc": "Keterangan",
    "fin-th-amount": "Nominal (Rp)",

    // Calendar days
    "day-sun": "Min",
    "day-mon": "Sen",
    "day-tue": "Sel",
    "day-wed": "Rab",
    "day-thu": "Kam",
    "day-fri": "Jum",
    "day-sat": "Sab",

    // Invoice Page (invoice.html)
    "inv-date": "Tanggal :",
    "inv-to": "Kepada",
    "inv-status": "Status :",
    "inv-deadline": "Deadline :",
    "inv-product": "Produk",
    "inv-qty": "Jumlah",
    "inv-price": "Harga",
    "inv-total": "Total",
    "inv-dp": "DP",
    "inv-settlement": "Pelunasan",
    "inv-balance": "Sisa Pembayaran",
    "inv-notes": "Catatan",
    "inv-btn-pdf": "Download PDF",
    "inv-btn-print": "Print",
    "inv-btn-back": "Kembali",

    // Project Page (proyek.html)
    "proj-header": "Manajemen Data Projek",
    "proj-title": "Daftar Projek",
    "proj-desc": "Kelola status, pembayaran, dan tenggat waktu projek secara langsung.",
    "proj-btn-delete": "Hapus Terpilih",
    "proj-btn-invoice": "Create Invoice",
    "proj-btn-excel": "Export Excel",
    "proj-btn-new": "Tambah Projek Baru",
    "proj-badge-all": "Semua",
    "proj-badge-wait": "Menunggu",
    "proj-badge-progress": "Dikerjakan",
    "proj-badge-revision": "Sedang di Revisi",
    "proj-badge-done": "Selesai",
    "proj-badge-unpaid": "Belum Bayar",

    // Table Columns
    "tbl-th-id": "ID",
    "tbl-th-date": "Tanggal Dibuat",
    "tbl-th-name": "Nama Projek",
    "tbl-th-client": "Pelanggan",
    "tbl-th-wa": "WhatsApp",
    "tbl-th-assign": "Assign",
    "tbl-th-total": "DP (Rp)",
    "tbl-th-dp": "DP (Rp)",
    "tbl-th-debt": "Pelunasan (Rp)",
    "tbl-th-pelunasan": "Pelunasan (Rp)",
    "tbl-th-deadline": "Deadline",
    "tbl-th-status": "Status",
    "tbl-th-drive": "Link Drive",
    "tbl-th-action": "Aksi",

    // Project Detail Modal (detailModal)
    "dt-title": "Detail Projek",
    "dt-assign": "Assign Designer",
    "dt-status": "Status Projek",
    "dt-source": "Sumber Projek",
    "dt-deadline": "Deadline Target",
    "dt-client": "Pelanggan",
    "dt-work": "Nama Pekerjaan",
    "dt-product": "Produk",
    "dt-qty": "Jumlah",
    "dt-unit": "Satuan",
    "dt-total": "Total Nominal",
    "dt-dp": "Uang Muka (DP)",
    "dt-settlement": "Pelunasan",
    "dt-debt": "Sisa Pelunasan",
    "dt-payment-method": "Metode Pembayaran",
    "dt-notes": "Catatan / Keterangan",
    "dt-gdrive": "Link Google Drive Proyek",
    "dt-btn-gdrive": "Buka Folder Google Drive Proyek",
    "dt-gdrive-none": "Belum ada",
    "dt-badge-none": "Belum Ada",
    "dt-ai-title": "AI Assistant",
    "dt-gdrive-input": "Link Google Drive Hasil Desain",
    "dt-ai-followup": "Follow Up",
    "dt-ai-offer": "Penawaran",
    "dt-ai-invoice": "Invoice",
    "dt-ai-payment": "Minta Pelunasan",
    "dt-ai-done": "Ucapan Selesai",
    "dt-ai-testimonial": "Minta Testimoni",
    "dt-ai-placeholder": "Hasil AI akan muncul di sini...",
    "dt-ai-copy": "Copy",
    "dt-ai-send-wa": "Kirim WA",
    "dt-btn-wa": "Hubungi WhatsApp",
    "dt-btn-invoice": "Invoice",
    "dt-btn-edit": "Edit",
    "dt-btn-delete": "Hapus",

    // Add/Edit Project (tambah-proyek.html)
    "add-title-new": "Form Projek Baru",
    "add-title-edit": "Form Edit Projek",
    "add-back": "Kembali ke Daftar Projek",
    "add-card-title": "Detail Informasi Projek",
    "add-label-name": "Nama Pekerjaan / Projek*",
    "add-label-client": "Nama Pelanggan*",
    "add-label-wa": "Nomor WhatsApp*",
    "add-label-wa-sub": "Gunakan kode negara (62) tanpa karakter + atau spasi.",
    "add-label-prod": "Jenis Produk*",
    "add-label-qty": "Jumlah / Qty*",
    "add-label-unit": "Satuan*",
    "add-label-price": "Harga per Satuan (Rp)*",
    "add-label-total": "Total Nominal Projek (Rp)",
    "add-label-dp": "Uang Muka / DP (Rp)*",
    "add-label-debt": "Sisa Pembayaran (Rp)",
    "add-label-deadline": "Deadline / Target Selesai*",
    "add-btn-today": "Hari Ini",
    "add-btn-tomorrow": "Besok",
    "add-btn-3days": "+3 Hari",
    "add-btn-7days": "+1 Minggu",
    "add-btn-14days": "+2 Minggu",
    "add-btn-30days": "+1 Bulan",
    "add-deadline-warning": "Peringatan: Deadline sangat mepet!",
    "add-label-status": "Status Projek*",
    "add-label-source": "Sumber Projek*",
    "add-label-gdrive": "Link Google Drive (Opsional)",
    "add-label-createdrive": "Buat Folder Google Drive Otomatis?",
    "add-desc-createdrive": "Sistem akan membuatkan folder baru di Google Drive untuk proyek ini.",
    "add-label-notes": "Catatan Tambahan / Spesifikasi (Opsional)",
    "add-label-assign": "Assign Designer",
    "add-btn-cancel": "Batal",
    "add-btn-save": "Simpan Projek",

    // Reports Page (laporan.html)
    "rep-header": "Laporan Bisnis & Ekspor",
    "rep-title": "Laporan Keuangan",
    "rep-desc": "Rekap projek, pendapatan kotor (omzet), pelunasan, pengeluaran, dan laba rugi.",
    "rep-btn-excel": "Ekspor Excel",
    "rep-btn-print": "Cetak Laporan / PDF",
    "rep-print-title": "LAPORAN KEUANGAN KELOLA PROJEK MANAGER",
    "rep-print-date-prefix": "Dicetak pada tanggal:",
    "rep-card1-title": "Kinerja Projek",
    "rep-card1-sub1": "Total Projek",
    "rep-card1-sub2": "Total Omzet",
    "rep-card2-title": "Pelunasan & DP",
    "rep-card2-sub1": "DP Diterima",
    "rep-card2-sub2": "Sisa Pelunasan",
    "rep-card3-title": "Hasil Finansial",
    "rep-card3-sub1": "Pengeluaran",
    "rep-card3-sub2": "Laba Bersih",
    "rep-chart-title": "Grafik Arus Keuangan Bulanan",
    "rep-table-title": "Rekap Bulanan",
    "rep-loading": "Memproses data..."
  },
  en: {
    // Sidebar Navigation
    "nav-home": "Home",
    "nav-dashboard": "Dashboard",
    "nav-proyek": "Projects",
    "nav-tambah": "Add New",
    "nav-keuangan": "Finance",
    "nav-keuangan-group": "Finance",
    "nav-laporan": "Reports",
    "nav-admin-tasks": "Admin Tasks",
    "nav-notifikasi": "Notifications",
    "nav-history-invoice": "Invoice History",
    "nav-invoice": "Invoice",
    "nav-pengaturan": "Settings",
    "nav-tools": "Tools",
    "nav-profile": "Profile",
    "nav-profil": "Profile",
    "nav-logout": "Logout",
    "nav-install": "Install App",

    // Global Header
    "api-status": "Status:",
    "api-mock": "Live Google Sheets",
    "api-live": "Live Google Sheets",

    // Settings Page (pengaturan.html)
    "settings-header": "System Settings",
    "settings-title": "Application Settings",
    "settings-desc": "Configure Google Sheets database integration, WhatsApp templates, and PWA settings.",
    "settings-card-theme": "Appearance / Theme Mode",
    "settings-card-theme-desc": "Adjust system visual theme between Dark Mode and Light Mode.",
    "settings-card-lang": "Language Settings / Pengaturan Bahasa",
    "settings-card-lang-desc": "Choose the interface language of the application.",
    "settings-lang-label": "Language / Bahasa",
    "settings-card-wa": "WhatsApp Follow-Up Template",
    "settings-card-wa-desc": "Default message sent when you press the \"Contact WhatsApp\" button in project details.",
    "settings-wa-label": "Message Template",
    "settings-card-notif": "PWA Notifications & Reminders",
    "settings-card-notif-desc": "Adjust check intervals and deadline H-1 notification reminder delivery.",
    "settings-card-notif-hp": "Phone Notifications (PWA)",
    "settings-card-notif-hp-desc": "Adjust deadline H-1 notification reminder delivery directly to your phone/system.",
    "settings-card-notif-app": "In-App Notifications",
    "settings-card-notif-app-desc": "Set the display position and duration of pop-up alert (toast) when you are using the app.",
    "settings-btn-test-toast": "Send Test Alert",
    "settings-interval-label": "Notification Repeat Interval",
    "settings-style-label": "Notification Display Style",
    "settings-btn-test-notif": "Send Test Notification",
    "settings-btn-req-notif": "Request Notification Permission",
    "settings-toast-sec": "In-App Alerts / Toasts",
    "settings-toast-style": "Notification Animation Style (Toast)",
    "settings-toast-pos": "Alert Display Position",
    "settings-toast-dur": "Alert Display Duration",
    "settings-btn-reset": "Reset to Default",
    "settings-btn-save": "Save Settings",
    "settings-vibrate": "Enable Vibration (Vibrate)",
    "settings-silent": "Silent Mode (Silent)",
    "settings-opt-1h": "Every 1 Hour",
    "settings-opt-3h": "Every 3 Hours",
    "settings-opt-5h": "Every 5 Hours (Recommended)",
    "settings-opt-12h": "Every 12 Hours",
    "settings-opt-24h": "Every 24 Hours",
    "settings-opt-casual": "Casual (Default)",
    "settings-opt-formal": "Formal",
    "settings-opt-short": "Short / Minimalist",
    "settings-opt-tr": "Top Right",
    "settings-opt-tl": "Top Left",
    "settings-opt-br": "Bottom Right",
    "settings-opt-bl": "Bottom Left",
    "settings-opt-tc": "Top Center",
    "settings-opt-1s": "Very Fast / Default (1 Second)",
    "settings-opt-fast": "Fast (2 Seconds)",
    "settings-opt-normal": "Normal (4 Seconds)",
    "settings-opt-slow": "Slow (8 Seconds)",
    "settings-card-device": "Device Information",
    "settings-card-device-desc": "Details of the device and browser currently used to access the system.",
    "settings-device-os": "Operating System",
    "settings-device-browser": "Browser",
    "settings-device-ip": "Connection / IP",
    "settings-device-time": "Login Time",
    "settings-backup-title": "Database & Google Drive Backup",
    "settings-backup-desc": "Automated backup of all FPManager excel data to Google Drive & instant spreadsheet download.",
    "settings-btn-backup-now": "Backup Now (Download & Upload)",



    // Dashboard Page (index.html)
    "dash-title": "Finance & Project Dashboard",
    "dash-desc": "Real-time summary of active projects, upcoming deadlines, and sales performance.",
    "dash-stat-title": "Statistics Summary",
    "dash-income": "Income",
    "dash-active": "Active Projects",
    "dash-unpaid": "Unpaid Balance",
    "dash-done": "Completed Projects",
    "dash-unpaid-desc": "Remaining client bills",
    "dash-done-desc": "Successfully completed",
    "dash-recent-act": "Recent Project Activity",
    "dash-deadline-title": "Revision Deadline Calendar",
    "dash-quick-add": "Add Project",
    "dash-welcome": "Welcome Admin!",
    "dash-total-projects": "Total Projects",
    "dash-expense": "Expenses",
    "dash-profit": "Net Profit",
    "dash-chart-title": "Monthly Finance Flow Graph",
    "dash-report-detail": "Report Details",
    "dash-recent-projects": "Recent Projects",
    "dash-view-all": "All",

    // Financial Cashflow (keuangan.html)
    "fin-header": "Cashflow & Finance",
    "fin-title": "Cash & Finance",
    "fin-desc": "Record operational expenses and track all revenues in real-time.",
    "fin-total-income": "Total Income",
    "fin-total-expense": "Total Expenses",
    "fin-net-profit": "Balance / Net Profit",
    "fin-form-title": "Record New Transaction",
    "fin-label-date": "Transaction Date",
    "fin-label-type": "Transaction Type",
    "fin-opt-income": "Income (Cash In)",
    "fin-opt-expense": "Expense (Cash Out)",
    "fin-label-desc": "Transaction Description",
    "fin-label-amount": "Amount (Rp)",
    "fin-btn-save": "Save Transaction",
    "fin-table-title": "Financial Transaction History",
    "fin-th-id": "Project ID",
    "fin-th-date": "Date",
    "fin-th-type": "Type",
    "fin-th-desc": "Description",
    "fin-th-amount": "Amount (Rp)",

    "day-sun": "Sun",
    "day-mon": "Mon",
    "day-tue": "Tue",
    "day-wed": "Wed",
    "day-thu": "Thu",
    "day-fri": "Fri",
    "day-sat": "Sat",

    // Invoice Page (invoice.html)
    "inv-date": "Date :",
    "inv-to": "To",
    "inv-status": "Status :",
    "inv-deadline": "Deadline :",
    "inv-product": "Product",
    "inv-qty": "Qty",
    "inv-price": "Price",
    "inv-total": "Total",
    "inv-dp": "DP",
    "inv-settlement": "Settlement",
    "inv-balance": "Remaining Balance",
    "inv-notes": "Notes",
    "inv-btn-pdf": "Download PDF",
    "inv-btn-print": "Print",
    "inv-btn-back": "Back",

    // Project Page (proyek.html)
    "proj-header": "Project Data Management",
    "proj-title": "Project List",
    "proj-desc": "Directly manage project status, payments, and deadlines.",
    "proj-btn-delete": "Delete Selected",
    "proj-btn-invoice": "Create Invoice",
    "proj-btn-excel": "Export Excel",
    "proj-btn-new": "Add New Project",
    "proj-badge-all": "All",
    "proj-badge-wait": "Waiting",
    "proj-badge-progress": "In Progress",
    "proj-badge-revision": "Revision",
    "proj-badge-done": "Completed",
    "proj-badge-unpaid": "Unpaid",

    // Table Columns
    "tbl-th-id": "ID",
    "tbl-th-date": "Created Date",
    "tbl-th-name": "Project Name",
    "tbl-th-client": "Customer",
    "tbl-th-wa": "WhatsApp",
    "tbl-th-assign": "Assign",
    "tbl-th-total": "DP (Rp)",
    "tbl-th-dp": "DP (Rp)",
    "tbl-th-debt": "Settlement (Rp)",
    "tbl-th-pelunasan": "Settlement (Rp)",
    "tbl-th-deadline": "Deadline",
    "tbl-th-status": "Status",
    "tbl-th-drive": "Drive Link",
    "tbl-th-action": "Action",

    // Project Detail Modal (detailModal)
    "dt-title": "Project Details",
    "dt-assign": "Assign Designer",
    "dt-status": "Project Status",
    "dt-source": "Project Source",
    "dt-deadline": "Target Deadline",
    "dt-client": "Customer",
    "dt-work": "Job / Project Name",
    "dt-product": "Product",
    "dt-qty": "Quantity",
    "dt-unit": "Unit",
    "dt-total": "Total Amount",
    "dt-dp": "Down Payment (DP)",
    "dt-settlement": "Settlement",
    "dt-debt": "Remaining Balance",
    "dt-payment-method": "Payment Method",
    "dt-notes": "Notes / Specifications",
    "dt-gdrive": "Project Google Drive Link",
    "dt-btn-gdrive": "Open Project Google Drive Folder",
    "dt-gdrive-none": "None",
    "dt-badge-none": "None",
    "dt-ai-title": "AI Assistant",
    "dt-gdrive-input": "Google Drive Link for Final Designs",
    "dt-ai-followup": "Follow Up",
    "dt-ai-offer": "Offer / Quote",
    "dt-ai-invoice": "Invoice",
    "dt-ai-payment": "Request Balance Payment",
    "dt-ai-done": "Completion Greeting",
    "dt-ai-testimonial": "Request Testimonial",
    "dt-ai-placeholder": "AI results will appear here...",
    "dt-ai-copy": "Copy",
    "dt-ai-send-wa": "Send WA",
    "dt-btn-wa": "Contact WhatsApp",
    "dt-btn-invoice": "Invoice",
    "dt-btn-edit": "Edit",
    "dt-btn-delete": "Delete",

    // Add/Edit Project (tambah-proyek.html)
    "add-title-new": "Add New Project",
    "add-title-edit": "Edit Project Form",
    "add-back": "Back to Project List",
    "add-card-title": "Project Information Details",
    "add-label-name": "Project / Work Name*",
    "add-label-client": "Customer Name*",
    "add-label-wa": "WhatsApp Number*",
    "add-label-wa-sub": "Use country code (62) without + or spaces.",
    "add-label-prod": "Product Type*",
    "add-label-qty": "Quantity / Qty*",
    "add-label-unit": "Unit*",
    "add-label-price": "Price per Unit (Rp)*",
    "add-label-total": "Total Project Amount (Rp)",
    "add-label-dp": "Down Payment / DP (Rp)*",
    "add-label-debt": "Remaining Balance (Rp)",
    "add-label-deadline": "Deadline / Target Date*",
    "add-btn-today": "Today",
    "add-btn-tomorrow": "Tomorrow",
    "add-btn-3days": "+3 Days",
    "add-btn-7days": "+1 Week",
    "add-btn-14days": "+2 Weeks",
    "add-btn-30days": "+1 Month",
    "add-deadline-warning": "Warning: Deadline is very close!",
    "add-label-status": "Project Status*",
    "add-label-source": "Project Source*",
    "add-label-gdrive": "Google Drive Link (Optional)",
    "add-label-createdrive": "Create Google Drive Folder Automatically?",
    "add-desc-createdrive": "System will automatically create a new folder in Google Drive for this project.",
    "add-label-notes": "Additional Notes / Specifications (Optional)",
    "add-label-assign": "Assign Designer",
    "add-btn-cancel": "Cancel",
    "add-btn-save": "Save Project",

    // Reports Page (laporan.html)
    "rep-header": "Business & Export Reports",
    "rep-title": "Financial Report",
    "rep-desc": "Recap of projects, gross income (revenue), settlements, expenses, and net profit.",
    "rep-btn-excel": "Export Excel",
    "rep-btn-print": "Print Report / PDF",
    "rep-print-title": "FINANCIAL REPORT FREELANCE PROJECT MANAGER",
    "rep-print-date-prefix": "Printed on:",
    "rep-card1-title": "Project Performance",
    "rep-card1-sub1": "Total Projects",
    "rep-card1-sub2": "Total Revenue",
    "rep-card2-title": "Settlement & Down Payment",
    "rep-card2-sub1": "DP Received",
    "rep-card2-sub2": "Remaining Settlement",
    "rep-card3-title": "Financial Results",
    "rep-card3-sub1": "Expenses",
    "rep-card3-sub2": "Net Profit",
    "rep-chart-title": "Monthly Cashflow Chart",
    "rep-table-title": "Monthly Summary",
    "rep-loading": "Processing data..."
  }
};

const i18n = {
  get lang() {
    return localStorage.getItem('cfg_lang') || 'id';
  },
  set lang(val) {
    localStorage.setItem('cfg_lang', val);
  },
  translatePage() {
    const currentLang = this.lang;
    const dict = TRANSLATIONS[currentLang];
    if (!dict) return;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          if (el.hasAttribute('placeholder')) {
            el.setAttribute('placeholder', dict[key]);
          } else {
            el.value = dict[key];
          }
        } else {
          const span = el.querySelector('span[data-i18n]') || el.querySelector('span');
          if (span && span.getAttribute('data-i18n') === key) {
            span.textContent = dict[key];
          } else if (span && el.getAttribute('data-i18n') === key) {
            span.textContent = dict[key];
          } else if (dict[key].includes('<')) {
            el.innerHTML = dict[key];
          } else if (el.children.length === 0) {
            el.textContent = dict[key];
          } else {
            // Iterate child nodes and replace the text nodes
            Array.from(el.childNodes).forEach(node => {
              if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim() !== '') {
                node.nodeValue = dict[key];
              }
            });
          }
        }
      }
    });

    // Also update document title if translation keys map to title
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    if (currentPath === 'pengaturan.html') {
      document.title = currentLang === 'en' ? 'Settings - FPManager' : 'Pengaturan - Kelola FPManager';
    } else if (currentPath === 'index.html') {
      document.title = currentLang === 'en' ? 'Dashboard - FPManager' : 'Dashboard Utama - Kelola FPManager';
    } else if (currentPath === 'proyek.html') {
      document.title = currentLang === 'en' ? 'Project List - FPManager' : 'Data Projek - Kelola FPManager';
    } else if (currentPath === 'tambah-proyek.html') {
      document.title = currentLang === 'en' ? 'Manage Project - FPManager' : 'Kelola Projek - Kelola FPManager';
    } else if (currentPath === 'keuangan.html') {
      document.title = currentLang === 'en' ? 'Cash & Finance - FPManager' : 'Kas & Keuangan - Kelola FPManager';
    } else if (currentPath === 'laporan.html') {
      document.title = currentLang === 'en' ? 'Financial Reports - FPManager' : 'Laporan Keuangan & Statistik - FPManager';
    } else if (currentPath === 'invoice.html') {
      document.title = currentLang === 'en' ? 'Invoice Preview - FPManager' : 'Preview Invoice - FPManager';
    } else if (currentPath === 'history-invoice.html') {
      document.title = currentLang === 'en' ? 'Invoice History - FPManager' : 'History Invoice - Kelola FPManager';
    } else if (currentPath === 'tools.html') {
      document.title = currentLang === 'en' ? 'Tools & Prompts - FPManager' : 'Tools & Prompts - FPManager';
    } else if (currentPath === 'profil.html') {
      document.title = currentLang === 'en' ? 'User Profile - FPManager' : 'Profil Pengguna - FPManager';
    } else if (currentPath === 'admin-tasks.html') {
      document.title = currentLang === 'en' ? 'Admin Daily Tasks & SOP - FPManager' : 'Aktivitas & Checklist Harian Admin - FPManager';
    } else if (currentPath === 'user-management.html') {
      document.title = currentLang === 'en' ? 'User Management - FPManager' : 'Manajemen User - Kelola FPManager';
    }
  }
};

// Auto-run translation on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => i18n.translatePage());
} else {
  i18n.translatePage();
}
