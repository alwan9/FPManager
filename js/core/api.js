// Safely handle JSON parsing issues (e.g. offline, timeout, non-JSON response crash prevention)
(function() {
  const originalJson = Response.prototype.json;
  Response.prototype.json = async function() {
    if (!this.ok) {
      throw new Error(`HTTP Error: ${this.status} ${this.statusText}`);
    }
    const contentType = this.headers.get("content-type");
    if (!contentType || !contentType.toLowerCase().includes("application/json")) {
      const textVal = await this.text();
      console.error("Non-JSON Response received:", textVal);
      throw new Error("Format respon server tidak valid (Bukan JSON).");
    }
    return originalJson.apply(this);
  };
})();

// Helper HTML Escaper for XSS Prevention
if (typeof window.escapeHtml === 'undefined') {
  window.escapeHtml = function(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };
}

// Helper URL Sanitizer to prevent javascript: or dangerous injection
if (typeof window.sanitizeUrl === 'undefined') {
  window.sanitizeUrl = function(url) {
    if (!url) return '#';
    const clean = String(url).trim();
    if (clean.toLowerCase().startsWith('javascript:')) {
      return '#';
    }
    if (clean.toLowerCase().startsWith('data:') && !clean.toLowerCase().startsWith('data:image/')) {
      return '#';
    }
    if (clean.includes('drive.google.com') || clean.includes('docs.google.com')) {
      const matchD = clean.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (matchD && matchD[1]) {
        return `https://lh3.googleusercontent.com/d/${matchD[1]}`;
      }
      const matchId = clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      if (matchId && matchId[1]) {
        return `https://lh3.googleusercontent.com/d/${matchId[1]}`;
      }
    }
    return clean;
  };
}

// Helper Tanggal Aman Anti-UTC Offset Bug
if (typeof window.parseSafeDateString === 'undefined') {
  window.parseSafeDateString = function(dateVal) {
    if (!dateVal) return '';
    let str = String(dateVal).replace(/^'+/, '').trim();
    if (!str) return '';

    // Jika formatnya ISO UTC (misal 2026-09-18T17:00:00.000Z)
    if (str.includes('T') || str.includes('Z')) {
      const d = new Date(str);
      if (!isNaN(d.getTime())) {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
    }

    return str.split('T')[0];
  };
}

// Helper Clipboard Copier for UX Convenience
if (typeof window.copyTextToClipboard === 'undefined') {
  window.copyTextToClipboard = async function(text, label = "Teks") {
    if (!text) return;
    const isDes = (typeof Auth !== 'undefined' && ((typeof Auth.isDesigner === 'function' && Auth.isDesigner()) || (typeof Auth.isProgrammer === 'function' && Auth.isProgrammer())));
    if (isDes) {
      const l = String(label).toLowerCase();
      if (l.includes('wa') || l.includes('whatsapp') || l.includes('telepon') || l.includes('hp') || l.includes('kontak') || l.includes('id proyek') || l.includes('id projek') || l === 'id') {
        if (typeof Toast !== 'undefined') {
          Toast.warning('Akses Dibatasi', `Fitur salin ${label} dinonaktifkan untuk role Anda.`);
        }
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      if (typeof Toast !== 'undefined') {
        Toast.success('Berhasil Disalin!', `${label} "${text}" telah disalin ke clipboard.`);
      }
    } catch (err) {
      console.error("Gagal menyalin:", err);
      // Fallback using execCommand
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
        if (typeof Toast !== 'undefined') {
          Toast.success('Berhasil Disalin!', `${label} "${text}" telah disalin ke clipboard.`);
        }
      } catch (e) {
        if (typeof Toast !== 'undefined') Toast.error('Gagal Menyalin', 'Perangkat tidak mendukung penyalinan otomatis.');
      }
      document.body.removeChild(textarea);
    }
  };
}

// Helper Unauthorized
const handleUnauthorized = (result) => {
  if (result.message === "Error: Unauthorized") {
    sessionStorage.removeItem("token");
    const isInPages = (window.location.pathname || '').includes('/pages/');
    window.location.href = isInPages ? "../login.html" : "login.html";
    return true;
  }
  return false;
};

// Cache object for API calls (expires in 15 seconds)
const APICache = {
  proyek: null,
  proyekTime: 0,
  keuangan: null,
  keuanganTime: 0,
  
  clear: () => {
    APICache.proyek = null;
    APICache.proyekTime = 0;
    APICache.keuangan = null;
    APICache.keuanganTime = 0;
  }
};

// IndexedDB Helper for Offline Storage & Sync Queue
const FPManagerDB = {
  dbName: 'FPManagerDB',
  dbVersion: 3,
  db: null,

  async init() {
    if (this.db) return this.db;
    return new Promise((resolve) => {
      if (!('indexedDB' in window)) {
        console.warn('IndexedDB tidak didukung pada browser ini.');
        resolve(null);
        return;
      }
      const request = indexedDB.open(this.dbName, this.dbVersion);
      request.onerror = (e) => {
        console.error('IndexedDB open error:', e);
        resolve(null);
      };
      request.onsuccess = (e) => {
        this.db = e.target.result;
        resolve(this.db);
      };
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('proyek')) {
          db.createObjectStore('proyek', { keyPath: 'iDProyek' });
        }
        if (!db.objectStoreNames.contains('keuangan')) {
          db.createObjectStore('keuangan', { keyPath: 'id', autoIncrement: true });
        }
        if (!db.objectStoreNames.contains('offline_queue')) {
          db.createObjectStore('offline_queue', { keyPath: 'queueId', autoIncrement: true });
        }
        if (!db.objectStoreNames.contains('notifikasi')) {
          db.createObjectStore('notifikasi', { keyPath: 'id' });
        }
      };
    });
  },

  async getAll(storeName) {
    const db = await this.init();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      } catch (e) {
        resolve([]);
      }
    });
  },

  async saveAll(storeName, items) {
    const db = await this.init();
    if (!db || !Array.isArray(items)) return;
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.clear();
      items.forEach(item => {
        if (item && (item.iDProyek || item.id)) store.put(item);
      });
    } catch (e) {
      console.error('Save to IndexedDB error:', e);
    }
  },

  async clearStore(storeName) {
    const db = await this.init();
    if (!db) return;
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.clear();
    } catch (e) {
      console.error('Clear store error:', e);
    }
  },

  async saveOne(storeName, item) {
    const db = await this.init();
    if (!db || !item) return;
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.put(item);
    } catch (e) {
      console.error('Save item error:', e);
    }
  },

  async removeOne(storeName, key) {
    const db = await this.init();
    if (!db) return;
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.delete(key);
    } catch (e) {
      console.error('Remove item error:', e);
    }
  },

  async addToQueue(action, data) {
    const db = await this.init();
    const item = { action, data, timestamp: Date.now() };
    if (db) {
      try {
        const tx = db.transaction('offline_queue', 'readwrite');
        tx.objectStore('offline_queue').add(item);
      } catch (e) {
        console.error('Queue error:', e);
      }
    } else {
      const q = JSON.parse(localStorage.getItem('fpm_offline_queue') || '[]');
      q.push(item);
      localStorage.setItem('fpm_offline_queue', JSON.stringify(q));
    }
  },

  async getQueue() {
    const db = await this.init();
    if (db) {
      return await this.getAll('offline_queue');
    }
    return JSON.parse(localStorage.getItem('fpm_offline_queue') || '[]');
  },

  async clearQueue() {
    const db = await this.init();
    if (db) {
      try {
        const tx = db.transaction('offline_queue', 'readwrite');
        tx.objectStore('offline_queue').clear();
      } catch (e) {}
    }
    localStorage.removeItem('fpm_offline_queue');
  },

  async clearAllStores() {
    const db = await this.init();
    if (db) {
      try {
        const stores = ['proyek', 'keuangan', 'offline_queue'];
        stores.forEach(s => {
          if (db.objectStoreNames.contains(s)) {
            const tx = db.transaction(s, 'readwrite');
            tx.objectStore(s).clear();
          }
        });
      } catch (e) {}
    }
    localStorage.removeItem('fpm_offline_queue');
  }
};

// Wrapper API Helper
const API = {
  // Ambil token login
  getToken: () => {
    return sessionStorage.getItem("token") || localStorage.getItem("token") || "";
  },

  // Helper untuk membuat URL dengan otentikasi role-based
  getAuthUrl: (action, extraParams = {}) => {
    const currUser = API.getCurrentUser();
    let url = `${CONFIG.API_URL}?action=${encodeURIComponent(action)}&token=${encodeURIComponent(API.getToken())}&apiKey=${encodeURIComponent(CONFIG.API_KEY)}&role=${encodeURIComponent(currUser.role || '')}&userId=${encodeURIComponent(currUser.id || '')}`;
    for (const [k, v] of Object.entries(extraParams)) {
      if (v !== undefined && v !== null && v !== '') {
        url += `&${encodeURIComponent(k)}=${encodeURIComponent(v)}`;
      }
    }
    url += `&_t=${Date.now()}`;
    return url;
  },

  // Helper untuk mengisi body POST dengan otentikasi role-based
  appendAuthBody: (body, action) => {
    const currUser = API.getCurrentUser();
    body.append("action", action);
    body.append("token", API.getToken());
    body.append("apiKey", CONFIG.API_KEY);
    body.append("role", currUser.role || "");
    body.append("userId", currUser.id || "");
  },

  // In-flight per-record mutation guards to prevent duplicate concurrent network requests
  _inFlightMutations: new Map(),

  // Helper to deduplicate concurrent mutating requests on the same entity/action
  runGuardedMutation: async (lockKey, asyncFn) => {
    if (API._inFlightMutations.has(lockKey)) {
      console.warn(`[API Guard] Duplicate in-flight request prevented for key: "${lockKey}"`);
      return API._inFlightMutations.get(lockKey);
    }
    const mutationPromise = (async () => {
      try {
        return await asyncFn();
      } finally {
        API._inFlightMutations.delete(lockKey);
      }
    })();
    API._inFlightMutations.set(lockKey, mutationPromise);
    return mutationPromise;
  },
  
  // Ambil semua data proyek (mendukung pagination dan pencarian)
  getProyek: async (params = {}) => {
    const { page = 0, limit = 0, search = "" } = params;
    
    // Return cached data if valid (within 15 seconds) to boost page performance
    if (!page && !limit && !search && APICache.proyek && (Date.now() - APICache.proyekTime < 15000)) {
      return APICache.proyek;
    }

    try {
      const url = API.getAuthUrl("getProyek", { page: page || undefined, limit: limit || undefined, search: search || undefined });

      const response = await fetch(url);
      const result = await response.json();
      if (handleUnauthorized(result)) return [];
      if (!result.success) {
        console.error("API ERROR :", result.message);
        return [];
      }

      if (Array.isArray(result.data)) {
        const kList = APICache.keuangan || [];
        const kMapByTrx = {};
        const kMapByPrj = {};
        if (Array.isArray(kList)) {
          kList.forEach(k => {
            if (!k) return;
            const tId = String(k.idTransaksi || k.id || '').trim();
            const pId = String(k.idProjek || k.idProyek || '').trim();
            if (tId) kMapByTrx[tId] = k;
            if (pId && !kMapByPrj[pId]) kMapByPrj[pId] = k;
          });
        }

        result.data.forEach(p => {
          if (p) {
            p.iDProyek = p.iDProyek || p.idProjek || p.id || '';
            p.idProjek = p.iDProyek;
            p.idTransaksi = p.idTransaksi || p.id_transaksi || '';

            // Relational match dengan data keuangan
            let linkedK = null;
            if (p.idTransaksi && kMapByTrx[p.idTransaksi]) {
              linkedK = kMapByTrx[p.idTransaksi];
            } else if (p.idProjek && kMapByPrj[p.idProjek]) {
              linkedK = kMapByPrj[p.idProjek];
            }

            if (linkedK) {
              if (!p.idTransaksi) p.idTransaksi = linkedK.idTransaksi || linkedK.id || '';
              if (linkedK.dp !== undefined && (!p.dP || p.dP === 0)) {
                p.dP = Number(linkedK.dp || linkedK.totalDp || 0);
                p.totalDp = p.dP;
              }
              if (linkedK.pelunasan !== undefined && (!p.pelunasan || p.pelunasan === 0)) {
                p.pelunasan = Number(linkedK.pelunasan || linkedK.totalPelunasan || 0);
                p.totalPelunasan = p.pelunasan;
              }
              if (linkedK.metodeBayarDp && (!p.metodeBayarDp || p.metodeBayarDp === 'QRIS')) p.metodeBayarDp = linkedK.metodeBayarDp;
              if (linkedK.metodeBayarPelunasan && (!p.metodeBayarPelunasan || p.metodeBayarPelunasan === 'QRIS')) p.metodeBayarPelunasan = linkedK.metodeBayarPelunasan;
              if (linkedK.metodePembayaran) p.metodePembayaran = linkedK.metodePembayaran;
            }

            p.namaProyek = p.namaProyek || p.nama_projek || p.nama_proyek || p.proyek || p.nama || p.iDProyek;
            p.namaPelanggan = p.namaPelanggan || p.pelanggan || p.klien || p.customer || '';
            p.pelanggan = p.pelanggan || p.namaPelanggan || '';
            p.nomorWA = p.nomorWA || p.noWa || p.wa || p.telepon || '';
            p.noWa = p.noWa || p.nomorWA || '';
            p.dP = p.dP !== undefined ? Number(p.dP) : (p.totalDp !== undefined ? Number(p.totalDp) : (p.dp !== undefined ? Number(p.dp) : 0));
            p.totalDp = p.totalDp !== undefined ? Number(p.totalDp) : p.dP;
            p.pelunasan = p.pelunasan !== undefined ? Number(p.pelunasan) : (p.totalPelunasan !== undefined ? Number(p.totalPelunasan) : 0);
            p.totalPelunasan = p.totalPelunasan !== undefined ? Number(p.totalPelunasan) : p.pelunasan;
            p.nominalProyek = p.nominalProyek !== undefined ? Number(p.nominalProyek) : (p.totalPembayaran !== undefined ? Number(p.totalPembayaran) : (p.nominal !== undefined ? Number(p.nominal) : 0));
            p.totalPembayaran = p.totalPembayaran !== undefined ? Number(p.totalPembayaran) : p.nominalProyek;
            p.sisaPembayaran = p.sisaPembayaran !== undefined ? Number(p.sisaPembayaran) : (p.sisa !== undefined ? Number(p.sisa) : Math.max(0, p.nominalProyek - p.dP - p.pelunasan));
            p.metodeBayarDp = p.metodeBayarDp || p.metodePembayaran || 'QRIS';
            p.metodeBayarPelunasan = p.metodeBayarPelunasan || p.metodeBayarDp || 'QRIS';
            p.metodePembayaran = p.metodePembayaran || p.metodeBayarDp || 'QRIS';
            p.status = p.status || 'Menunggu';
            p.designerId = p.designerId || p.assignDesigner || p.idDesigner || p.assign || '';
            p.assignDesigner = p.designerId;
            if (p.deadline) p.deadline = window.parseSafeDateString(p.deadline);
            if (p.tanggal) p.tanggal = window.parseSafeDateString(p.tanggal);
          }
        });
      }
      
      if (!page && !limit && !search) {
        APICache.proyek = result.data;
        APICache.proyekTime = Date.now();
        if (Array.isArray(result.data)) {
          FPManagerDB.saveAll('proyek', result.data);
        }
      }

      if (Array.isArray(result.data) && typeof window.checkNewAssignments === 'function') {
        window.checkNewAssignments(result.data);
      }

      return result.data;
    } catch (error) {
      console.error("FETCH ERROR :", error);
      try {
        const local = await FPManagerDB.getAll('proyek');
        if (local && local.length > 0) {
          if (typeof window.checkNewAssignments === 'function') {
            window.checkNewAssignments(local);
          }
          return local;
        }
      } catch (dbErr) {}
      return [];
    }
  },

  // Tambah Proyek Baru
  addProyek: async (proyekData) => {
    const dedupeKey = `addProyek:${proyekData.pelanggan || ''}:${proyekData.produk || ''}:${proyekData.nominal || ''}`;
    return API.runGuardedMutation(dedupeKey, async () => {
      APICache.clear();
      const currUser = API.getCurrentUser();

      const getTodayLocalDateStr = () => {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      };

      const cleanDeadline = window.parseSafeDateString(proyekData.deadline);

      // Check if offline
      if (!navigator.onLine) {
        const offlineId = "OFFLINE-PRJ-" + Date.now();
        const localProyek = {
          iDProyek: offlineId,
          tanggal: getTodayLocalDateStr(),
          namaProyek: proyekData.namaProyek || "",
          namaPelanggan: proyekData.pelanggan || "",
          nomorWA: proyekData.wa || "",
          produk: proyekData.produk || "",
          jumlah: Number(proyekData.jumlah) || 1,
          satuan: proyekData.satuan || "pcs",
          hargaSatuan: Number(proyekData.hargaSatuan) || 0,
          nominalProyek: Number(proyekData.nominal) || 0,
          dP: Number(proyekData.dp) || 0,
          pelunasan: Number(proyekData.pelunasan) || 0,
          sisaPembayaran: Number(proyekData.sisa) || 0,
          deadline: cleanDeadline,
          status: proyekData.status || "Menunggu",
          catatan: proyekData.catatan || "",
          gdriveLink: proyekData.gdriveLink || "",
          sumber: proyekData.sumber || "WhatsApp",
          metodePembayaran: proyekData.metodePembayaran || "QRIS",
          designerId: proyekData.designerId || proyekData.assignDesigner || "",
          assignDesigner: proyekData.designerId || proyekData.assignDesigner || "",
          userId: currUser ? currUser.id : "USR-001",
          lastUpdated: Date.now(),
          isOfflineCreated: true
        };

        await FPManagerDB.saveOne('proyek', localProyek);
        await FPManagerDB.addToQueue('addProyek', { offlineId, proyekData: { ...proyekData, deadline: cleanDeadline } });

        try {
          const offlineNotifId = 'NTF-OFF-' + Date.now();
          const targetUserId = currUser ? currUser.id : "USR-001";
          const notifDes = `Projek "${proyekData.namaProyek || 'Baru'}" untuk klien ${proyekData.pelanggan || 'klien'} berhasil disimpan lokal (offline).`;
          const offlineNotif = {
            id: offlineNotifId,
            idNotifikasi: offlineNotifId,
            judul: "Projek Baru Ditambahkan",
            ket: notifDes,
            des: notifDes,
            status: "FALSE",
            isRead: false,
            id_user: targetUserId,
            userId: targetUserId,
            tipe: "sukses",
            tanggal: new Date().toLocaleString('id-ID'),
            createdAt: new Date().toISOString()
          };
          await FPManagerDB.saveOne('notifikasi', offlineNotif);
          const localLogs = JSON.parse(localStorage.getItem('fpm_crud_history') || '[]');
          localLogs.unshift(offlineNotif);
          localStorage.setItem('fpm_crud_history', JSON.stringify(localLogs.slice(0, 100)));
        } catch(e) {}

        return {
          success: true,
          isOffline: true,
          message: "Projek disimpan secara lokal karena koneksi luring.",
          idProyek: offlineId
        };
      }

      APICache.clear();
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "addProyek");
        const payloadToSend = { ...proyekData, deadline: cleanDeadline ? ("'" + cleanDeadline) : "" };
        body.append("data", JSON.stringify(payloadToSend));
        const response = await fetch(CONFIG.API_URL, {
          method: "POST",
          body
        });
        const result = await response.json();
        if (result.success) {
          const addedProyek = {
            iDProyek: result.idProyek,
            tanggal: getTodayLocalDateStr(),
            namaProyek: proyekData.namaProyek,
            namaPelanggan: proyekData.pelanggan,
            nomorWA: proyekData.wa,
            produk: proyekData.produk,
            jumlah: proyekData.jumlah,
            satuan: proyekData.satuan,
            hargaSatuan: proyekData.hargaSatuan,
            nominalProyek: proyekData.nominal,
            dP: proyekData.dp,
            pelunasan: Number(proyekData.pelunasan) || 0,
            sisaPembayaran: proyekData.sisa,
            deadline: cleanDeadline,
            status: proyekData.status,
            catatan: proyekData.catatan || "",
            gdriveLink: (result && result.gdriveLink !== undefined) ? result.gdriveLink : (proyekData.gdriveLink !== undefined ? proyekData.gdriveLink : ""),
            sumber: proyekData.sumber || "WhatsApp",
            metodePembayaran: proyekData.metodePembayaran || "QRIS",
            designerId: proyekData.designerId || proyekData.assignDesigner || "",
            assignDesigner: proyekData.designerId || proyekData.assignDesigner || "",
            userId: currUser ? currUser.id : "USR-001",
            lastUpdated: Date.now()
          };
          await FPManagerDB.saveOne('proyek', addedProyek);

          // Bersihkan cache notifikasi lokal agar sinkron 1-data bersih dari sheet Notifications
          try {
            localStorage.removeItem('fpm_notifikasi_cache');
          } catch (notifErr) {
            console.warn("[API] Gagal membersihkan cache notifikasi:", notifErr);
          }
        }
        return result;
      } catch (error) {
        console.error(error);
        const offlineId = "OFFLINE-PRJ-" + Date.now();
        const localProyek = {
          iDProyek: offlineId,
          tanggal: getTodayLocalDateStr(),
          namaProyek: proyekData.namaProyek,
          namaPelanggan: proyekData.pelanggan,
          nomorWA: proyekData.wa,
          produk: proyekData.produk,
          jumlah: proyekData.jumlah,
          satuan: proyekData.satuan,
          hargaSatuan: proyekData.hargaSatuan,
          nominalProyek: proyekData.nominal,
          dP: proyekData.dp,
          pelunasan: Number(proyekData.pelunasan) || 0,
          sisaPembayaran: proyekData.sisa,
          deadline: cleanDeadline,
          status: proyekData.status,
          catatan: proyekData.catatan,
          gdriveLink: proyekData.gdriveLink,
          sumber: proyekData.sumber || "WhatsApp",
          metodePembayaran: proyekData.metodePembayaran || "QRIS",
          designerId: proyekData.designerId || proyekData.assignDesigner || "",
          assignDesigner: proyekData.designerId || proyekData.assignDesigner || "",
          userId: currUser ? currUser.id : "USR-001",
          lastUpdated: Date.now(),
          isOfflineCreated: true
        };
        await FPManagerDB.saveOne('proyek', localProyek);
        await FPManagerDB.addToQueue('addProyek', { offlineId, proyekData });
        return {
          success: true,
          isOffline: true,
          message: "Terjadi gangguan jaringan. Projek disimpan offline.",
          idProyek: offlineId
        };
      }
    });
  },

  // Edit Proyek
  updateProyek: async (id, proyekData) => {
    return API.runGuardedMutation(`updateProyek:${id}`, async () => {
      APICache.clear();
      const currUser = API.getCurrentUser();
      const isTempId = String(id).startsWith("OFFLINE-PRJ-");
      const cleanDeadline = proyekData.deadline !== undefined ? window.parseSafeDateString(proyekData.deadline) : undefined;

      if (!navigator.onLine || isTempId) {
        const allLocal = await FPManagerDB.getAll('proyek');
        const oldLocal = allLocal.find(p => String(p.iDProyek) === String(id));

        const localUpdated = {
          ...(oldLocal || {}),
          iDProyek: id,
          namaProyek: proyekData.namaProyek !== undefined ? proyekData.namaProyek : (oldLocal ? oldLocal.namaProyek : ""),
          namaPelanggan: proyekData.pelanggan !== undefined ? proyekData.pelanggan : (oldLocal ? oldLocal.namaPelanggan : ""),
          nomorWA: proyekData.wa !== undefined ? proyekData.wa : (oldLocal ? oldLocal.nomorWA : ""),
          produk: proyekData.produk !== undefined ? proyekData.produk : (oldLocal ? oldLocal.produk : ""),
          jumlah: proyekData.jumlah !== undefined ? Number(proyekData.jumlah) : (oldLocal ? oldLocal.jumlah : 1),
          satuan: proyekData.satuan !== undefined ? proyekData.satuan : (oldLocal ? oldLocal.satuan : "pcs"),
          hargaSatuan: proyekData.hargaSatuan !== undefined ? Number(proyekData.hargaSatuan) : (oldLocal ? oldLocal.hargaSatuan : 0),
          nominalProyek: proyekData.nominal !== undefined ? Number(proyekData.nominal) : (oldLocal ? oldLocal.nominalProyek : 0),
          dP: proyekData.dp !== undefined ? Number(proyekData.dp) : (oldLocal ? oldLocal.dP : 0),
          pelunasan: proyekData.pelunasan !== undefined ? Number(proyekData.pelunasan) : (oldLocal ? Number(oldLocal.pelunasan || 0) : 0),
          sisaPembayaran: proyekData.sisa !== undefined ? Number(proyekData.sisa) : (oldLocal ? oldLocal.sisaPembayaran : 0),
          deadline: cleanDeadline !== undefined ? cleanDeadline : (oldLocal ? oldLocal.deadline : ""),
          status: proyekData.status !== undefined ? proyekData.status : (oldLocal ? oldLocal.status : "Menunggu"),
          catatan: proyekData.catatan !== undefined ? proyekData.catatan : (oldLocal ? oldLocal.catatan : ""),
          gdriveLink: proyekData.gdriveLink !== undefined ? proyekData.gdriveLink : (oldLocal ? oldLocal.gdriveLink : ""),
          sumber: proyekData.sumber !== undefined ? proyekData.sumber : (oldLocal ? (oldLocal.sumber || "WhatsApp") : "WhatsApp"),
          metodePembayaran: proyekData.metodePembayaran !== undefined ? proyekData.metodePembayaran : (oldLocal ? (oldLocal.metodePembayaran || "QRIS") : "QRIS"),
          designerId: proyekData.designerId !== undefined ? proyekData.designerId : (proyekData.assignDesigner !== undefined ? proyekData.assignDesigner : (oldLocal ? (oldLocal.designerId || "") : "")),
          assignDesigner: proyekData.designerId !== undefined ? proyekData.designerId : (proyekData.assignDesigner !== undefined ? proyekData.assignDesigner : (oldLocal ? (oldLocal.designerId || "") : "")),
          userId: currUser ? currUser.id : "USR-001",
          lastUpdated: Date.now()
        };

        await FPManagerDB.saveOne('proyek', localUpdated);
        await FPManagerDB.addToQueue('updateProyek', { id, proyekData: { ...proyekData, ...(cleanDeadline !== undefined ? { deadline: cleanDeadline } : {}) }, lastUpdated: localUpdated.lastUpdated });

        return {
          success: true,
          isOffline: true,
          message: "Perubahan projek disimpan secara lokal.",
          idProyek: id
        };
      }

      APICache.clear();
      try {
        const allLocal = await FPManagerDB.getAll('proyek');
        const oldLocal = allLocal.find(p => String(p.iDProyek) === String(id));
        const clientLastUpdated = oldLocal ? (oldLocal.lastUpdated || 0) : 0;

        const body = new URLSearchParams();
        API.appendAuthBody(body, "updateProyek");
        body.append("id", id);

        const payload = { 
          ...proyekData, 
          ...(cleanDeadline !== undefined ? { deadline: cleanDeadline ? ("'" + cleanDeadline) : "" } : {}),
          lastUpdated: clientLastUpdated 
        };
        body.append("data", JSON.stringify(payload));

        const response = await fetch(CONFIG.API_URL, {
          method: "POST",
          body
        });
        const result = await response.json();
        if (result.success) {
          const newId = result.idProyek || id;
          if (newId !== id) {
            await FPManagerDB.removeOne('proyek', id);
          }

          const localUpdated = {
            ...(oldLocal || {}),
            iDProyek: newId,
            namaProyek: proyekData.namaProyek || (oldLocal ? oldLocal.namaProyek : ""),
            namaPelanggan: proyekData.pelanggan || (oldLocal ? oldLocal.namaPelanggan : ""),
            nomorWA: proyekData.wa || (oldLocal ? oldLocal.nomorWA : ""),
            produk: proyekData.produk || (oldLocal ? oldLocal.produk : ""),
            jumlah: proyekData.jumlah !== undefined ? proyekData.jumlah : (oldLocal ? oldLocal.jumlah : 1),
            satuan: proyekData.satuan || (oldLocal ? oldLocal.satuan : "pcs"),
            hargaSatuan: proyekData.hargaSatuan !== undefined ? proyekData.hargaSatuan : (oldLocal ? oldLocal.hargaSatuan : 0),
            nominalProyek: proyekData.nominal !== undefined ? proyekData.nominal : (oldLocal ? oldLocal.nominalProyek : 0),
            dP: proyekData.dp !== undefined ? proyekData.dp : (oldLocal ? oldLocal.dP : 0),
            pelunasan: proyekData.pelunasan !== undefined ? Number(proyekData.pelunasan) : (oldLocal ? Number(oldLocal.pelunasan || 0) : 0),
            deadline: cleanDeadline !== undefined ? cleanDeadline : (proyekData.deadline !== undefined ? proyekData.deadline : (oldLocal ? oldLocal.deadline : "")),
            status: proyekData.status !== undefined ? proyekData.status : (oldLocal ? oldLocal.status : "Menunggu"),
            catatan: proyekData.catatan !== undefined ? proyekData.catatan : (oldLocal ? oldLocal.catatan : ""),
            gdriveLink: proyekData.gdriveLink !== undefined ? proyekData.gdriveLink : (oldLocal ? oldLocal.gdriveLink : ""),
            sumber: proyekData.sumber !== undefined ? proyekData.sumber : (oldLocal ? (oldLocal.sumber || "WhatsApp") : "WhatsApp"),
            metodePembayaran: proyekData.metodePembayaran !== undefined ? proyekData.metodePembayaran : (oldLocal ? (oldLocal.metodePembayaran || "QRIS") : "QRIS"),
            designerId: proyekData.designerId !== undefined ? proyekData.designerId : (proyekData.assignDesigner !== undefined ? proyekData.assignDesigner : (oldLocal ? (oldLocal.designerId || "") : "")),
            assignDesigner: proyekData.designerId !== undefined ? proyekData.designerId : (proyekData.assignDesigner !== undefined ? proyekData.assignDesigner : (oldLocal ? (oldLocal.designerId || "") : "")),
            lastUpdated: Date.now()
          };
          await FPManagerDB.saveOne('proyek', localUpdated);
        }
        return result;
      } catch (error) {
        console.error(error);
        const allLocal = await FPManagerDB.getAll('proyek');
        const oldLocal = allLocal.find(p => String(p.iDProyek) === String(id));
        const localUpdated = {
          ...(oldLocal || {}),
          iDProyek: id,
          lastUpdated: Date.now()
        };
        await FPManagerDB.saveOne('proyek', localUpdated);
        await FPManagerDB.addToQueue('updateProyek', { id, proyekData, lastUpdated: localUpdated.lastUpdated });
        return {
          success: true,
          isOffline: true,
          message: "Gangguan jaringan. Perubahan disimpan offline.",
          idProyek: id
        };
      }
    });
  },

  // Hapus Proyek
  deleteProyek: async (id) => {
    const lockKey = `deleteProyek:${Array.isArray(id) ? id.join(',') : id}`;
    return API.runGuardedMutation(lockKey, async () => {
      APICache.clear();
      const currUser = API.getCurrentUser();

      if (!navigator.onLine) {
        const idsToDelete = Array.isArray(id) ? id : [id];
        for (const singleId of idsToDelete) {
          await FPManagerDB.removeOne('proyek', singleId);
          await FPManagerDB.addToQueue('deleteProyek', { id: singleId });
        }
        return {
          success: true,
          isOffline: true,
          message: "Data dihapus secara lokal."
        };
      }

      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "deleteProyek");
        body.append("id", Array.isArray(id) ? JSON.stringify(id) : id);
        const response = await fetch(CONFIG.API_URL, {
          method: "POST",
          body
        });
        if (!response.ok) {
          throw new Error("HTTP Error");
        }
        const result = await response.json();
        if (handleUnauthorized(result)) return result;
        if (result.success) {
          const idsToDelete = Array.isArray(id) ? id : [id];
          for (const singleId of idsToDelete) {
            await FPManagerDB.removeOne('proyek', singleId);
          }
        }
        return result;
      } catch (error) {
        console.error(error);
        const idsToDelete = Array.isArray(id) ? id : [id];
        for (const singleId of idsToDelete) {
          await FPManagerDB.removeOne('proyek', singleId);
          await FPManagerDB.addToQueue('deleteProyek', { id: singleId });
        }
        return {
          success: true,
          isOffline: true,
          message: "Gangguan jaringan. Penghapusan disimpan offline."
        };
      }
    });
  },

  // Ambil semua data keuangan
  getKeuangan: async () => {
    // Return cached data if valid (within 15 seconds) to boost page performance
    if (APICache.keuangan && (Date.now() - APICache.keuanganTime < 15000)) {
      return APICache.keuangan;
    }

    try {
      const url = API.getAuthUrl("getKeuangan");
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("HTTP Error");
      }
      const result = await response.json();
      if (handleUnauthorized(result)) return [];
      if (!result.success) {
        console.error("API ERROR :", result.message);
        return [];
      }

      if (Array.isArray(result.data)) {
        result.data.forEach(k => {
          if (k) {
            k.id = k.id || k.idTransaksi || k.id_transaksi || '';
            k.idTransaksi = k.idTransaksi || k.id || '';
            k.idProyek = k.idProyek || k.idProjek || k.id_projek || '';
            k.idProjek = k.idProyek;
            k.jenis = k.jenis || k.tipe || 'Pemasukan';
            k.keterangan = k.keterangan || k.deskripsi || '';
            const cleanParser = (typeof window.parseCleanNumber === 'function') ? window.parseCleanNumber : (v, d = 0) => (Number(v) || d);
            k.dp = cleanParser(k.dp !== undefined ? k.dp : k.totalDp, 0);
            k.pelunasan = cleanParser(k.pelunasan !== undefined ? k.pelunasan : k.totalPelunasan, 0);
            k.nominal = cleanParser(k.nominal !== undefined ? k.nominal : k.totalPembayaran, 0);
            k.metodeBayarDp = k.metodeBayarDp || k.metode_bayar_dp || k.metodePembayaran || 'QRIS';
            k.metodeBayarPelunasan = k.metodeBayarPelunasan || k.metode_bayar_pelunasan || k.metodeBayarDp || 'QRIS';
            
            let totPrj = cleanParser(k.totalProyek, (k.dp + k.pelunasan > 0 ? Math.max(k.dp + k.pelunasan, k.nominal) : k.nominal));
            if (totPrj > 100000000000) {
              totPrj = (k.dp + k.pelunasan > 0 ? Math.max(k.dp + k.pelunasan, k.nominal) : k.nominal);
            }
            k.totalProyek = totPrj;
            k.totalPembayaran = totPrj;

            // Bersihkan status dari timestamp jika ada
            let st = String(k.statusPembayaran || '').trim();
            if (!st || st.includes('T') || st.includes('Z') || st.match(/^\d{4}/)) {
              if (k.jenis === 'Pengeluaran' || k.jenis === 'Mutasi') {
                st = 'Lunas';
              } else if (k.dp + k.pelunasan >= k.totalProyek && k.totalProyek > 0) {
                st = 'Lunas';
              } else if (k.dp > 0) {
                st = 'DP';
              } else {
                st = 'Belum';
              }
            }
            k.statusPembayaran = st;
            k.sisa = st === 'Lunas' ? 0 : cleanParser(k.sisa, Math.max(0, k.totalProyek - k.dp - k.pelunasan));
            k.metodePembayaran = k.metodePembayaran || k.metodeBayarDp || k.metodeBayarPelunasan || 'QRIS';

            if (!k.tanggal && k.createdAt) {
              k.tanggal = window.parseSafeDateString(k.createdAt);
            } else if (k.tanggal) {
              k.tanggal = window.parseSafeDateString(k.tanggal);
            }
          }
        });
      }

      APICache.keuangan = result.data;
      APICache.keuanganTime = Date.now();
      if (Array.isArray(result.data)) {
        FPManagerDB.saveAll('keuangan', result.data);
      }
      return result.data;
    } catch (error) {
      console.error("FETCH ERROR :", error);
      try {
        const local = await FPManagerDB.getAll('keuangan');
        if (local && local.length > 0) {
          return local;
        }
      } catch (dbErr) {}
      return [];
    }
  },

  // Tambah Transaksi Keuangan
  addKeuangan: async (transaksiData) => {
    const dedupeKey = `addKeuangan:${transaksiData.jenis || ''}:${transaksiData.kategori || ''}:${transaksiData.nominal || ''}:${transaksiData.idProyek || ''}`;
    return API.runGuardedMutation(dedupeKey, async () => {
      APICache.clear();
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "addKeuangan");
        body.append("data", JSON.stringify(transaksiData));
        const response = await fetch(CONFIG.API_URL, {
          method: "POST",
          body
        });
        const result = await response.json();
        if (result && result.success && typeof FPManagerDB !== 'undefined' && typeof FPManagerDB.clearStore === 'function') {
          await FPManagerDB.clearStore('keuangan');
        }
        return result;
      } catch (error) {
        console.error(error);
        return {
          success: false,
          message: "Terjadi kesalahan saat menghubungi server."
        };
      }
    });
  },

  // Update Transaksi Keuangan
  updateKeuangan: async (id, transaksiData) => {
    return API.runGuardedMutation(`updateKeuangan:${id}`, async () => {
      APICache.clear();
      try {
        const payload = { id, ...transaksiData };
        const body = new URLSearchParams();
        API.appendAuthBody(body, "updateKeuangan");
        body.append("id", id);
        body.append("data", JSON.stringify(payload));
        const response = await fetch(CONFIG.API_URL, {
          method: "POST",
          body
        });
        const result = await response.json();
        if (result && result.success && typeof FPManagerDB !== 'undefined' && typeof FPManagerDB.clearStore === 'function') {
          await FPManagerDB.clearStore('keuangan');
        }
        return result;
      } catch (error) {
        console.error(error);
        return {
          success: false,
          message: "Terjadi kesalahan saat menghubungi server."
        };
      }
    });
  },

  // Hapus Transaksi Keuangan
  deleteKeuangan: async (id) => {
    const lockKey = `deleteKeuangan:${Array.isArray(id) ? id.join(',') : id}`;
    return API.runGuardedMutation(lockKey, async () => {
      APICache.clear();
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "deleteKeuangan");
        body.append("id", Array.isArray(id) ? JSON.stringify(id) : id);
        const response = await fetch(CONFIG.API_URL, {
          method: "POST",
          body
        });
        const result = await response.json();
        if (result && result.success && typeof FPManagerDB !== 'undefined' && typeof FPManagerDB.clearStore === 'function') {
          await FPManagerDB.clearStore('keuangan');
        }
        return result;
      } catch (error) {
        console.error(error);
        return {
          success: false,
          message: "Terjadi kesalahan saat menghubungi server."
        };
      }
    });
  },

  // Generate AI
  generateAI: async (data) => {
    try {
      const body = new URLSearchParams();
      body.append("action", "generateAI");
      body.append("token", API.getToken());
      body.append("apiKey", CONFIG.API_KEY);
      body.append("data", JSON.stringify(data));
      const response = await fetch(CONFIG.API_URL, {
        method: "POST",
        body
      });
      const result = await response.json();
      if (handleUnauthorized(result)) return result;
      return result;
    } catch (error) {
      console.error(error);
      return {
        success: false,
        message: "Gagal menghubungi AI."
      };
    }
  },

  getDashboard: async () => {
    let backendStats = null;
    try {
      const response = await fetch(
        `${CONFIG.API_URL}?action=getDashboard&token=${API.getToken()}&apiKey=${CONFIG.API_KEY}`
      );
      const result = await response.json();
      if (handleUnauthorized(result)) return null;
      if (result.success && result.data) {
        if (result.data.chartData && result.data.recentProjects) {
          return result.data;
        }
        backendStats = result.data;
      }
    } catch (error) {
      console.warn("Backend getDashboard failed, computing locally:", error);
    }

    // Fallback & Enrichment: Build complete Dashboard data client-side from Proyek & Keuangan APIs
    try {
      const projects = (await API.getProyek()) || [];
      const keuanganList = (await API.getKeuangan()) || [];

      const dashboardData = API.buildDashboardData(projects, keuanganList);
      if (backendStats && dashboardData.stats) {
        if (backendStats.totalProyek !== undefined && Number(backendStats.totalProyek) > 0) {
          dashboardData.stats.totalProyek = Number(backendStats.totalProyek);
        }
        if (backendStats.dikerjakanCount !== undefined) {
          dashboardData.stats.dikerjakanCount = Number(backendStats.dikerjakanCount);
        }
        if (backendStats.revisiCount !== undefined) {
          dashboardData.stats.revisiCount = Number(backendStats.revisiCount);
        }
        if (backendStats.selesaiCount !== undefined) {
          dashboardData.stats.selesaiCount = Number(backendStats.selesaiCount);
        }
      }
      return dashboardData;
    } catch (err) {
      console.error("Local dashboard calculation error:", err);
      return null;
    }
  },

  buildDashboardData: (projects, keuanganList) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Stats calculation (100% matched with Keuangan parent consolidated summary)
    let totalPemasukan = 0;
    let totalPengeluaran = 0;
    let dikerjakanCount = 0;
    let revisiCount = 0;
    let selesaiCount = 0;

    (projects || []).forEach(p => {
      const st = String(p.status || '').toLowerCase();
      if (st.includes('dikerjakan')) dikerjakanCount++;
      else if (st.includes('revisi')) revisiCount++;
      else if (st.includes('selesai')) selesaiCount++;
    });

    if (keuanganList && keuanganList.length > 0) {
      const consolidated = (typeof consolidateKeuanganList === 'function')
        ? consolidateKeuanganList(keuanganList)
        : keuanganList;
      const summary = (typeof calculateKeuanganSummary === 'function')
        ? calculateKeuanganSummary(consolidated)
        : { totalIn: 0, totalOut: 0, saldo: 0 };
      totalPemasukan = summary.totalIn;
      totalPengeluaran = summary.totalOut;
    } else {
      (projects || []).forEach(p => {
        const dpVal = Number(p.dP !== undefined ? p.dP : p.dp) || 0;
        const pelVal = Number(p.pelunasan) || 0;
        const nomVal = Number(p.nominalProyek) || 0;
        totalPemasukan += (dpVal + pelVal > 0 ? (dpVal + pelVal) : nomVal);
      });
    }

    const labaBersih = totalPemasukan - totalPengeluaran;

    // 2. Deadline Alerts (<= 3 days)
    const deadlineAlerts = [];
    (projects || []).forEach(p => {
      if (p.deadline) {
        const cleanDl = window.parseSafeDateString(p.deadline);
        const parts = cleanDl.split('-');
        let diffDays = -999;
        if (parts.length === 3) {
          const dlDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 0, 0, 0, 0);
          diffDays = Math.round((dlDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        }
        const st = String(p.status || '').toLowerCase();
        const isSelesai = st.includes('selesai') || st.includes('selesei') || st.includes('complete') || st.includes('done') || st.includes('finish') || st.includes('tuntas') || st.includes('batal') || st.includes('cancel');
        if (diffDays >= 0 && diffDays <= 3 && !isSelesai) {
          deadlineAlerts.push({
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

    // 3. Recent Projects (Top 5)
    const recentProjects = [...(projects || [])].slice(-5).reverse();

    // 4. Monthly Financial Chart Data (Last 6 Months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const labels = [];
    const pemasukanArr = [];
    const pengeluaranArr = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const mIdx = d.getMonth();
      const yr = d.getFullYear();
      labels.push(`${monthNames[mIdx]} ${yr.toString().slice(-2)}`);

      let mIn = 0;
      let mOut = 0;

      // Project Income
      (projects || []).forEach(p => {
        if (p.tanggal) {
          const cleanDate = window.parseSafeDateString(p.tanggal);
          const parts = cleanDate.split('-');
          if (parts.length === 3) {
            const pYr = parseInt(parts[0], 10);
            const pMo = parseInt(parts[1], 10) - 1;
            if (pMo === mIdx && pYr === yr) {
              const dp = Number(p.dP !== undefined ? p.dP : p.dp) || 0;
              const pel = Number(p.pelunasan) || 0;
              const nom = Number(p.nominalProyek) || 0;
              mIn += (dp + pel > 0 ? (dp + pel) : nom);
            }
          }
        }
      });

      // Keuangan transactions (override or supplement if separate)
      if (keuanganList && keuanganList.length > 0) {
        (keuanganList || []).forEach(k => {
          if (k.tanggal) {
            const cleanDate = window.parseSafeDateString(k.tanggal);
            const parts = cleanDate.split('-');
            if (parts.length === 3) {
              const kYr = parseInt(parts[0], 10);
              const kMo = parseInt(parts[1], 10) - 1;
              if (kMo === mIdx && kYr === yr) {
                const jenis = String(k.jenis || '').toLowerCase();
                const nominal = Number(k.nominal) || 0;
                if (jenis.includes('masuk') || jenis === 'pemasukan') {
                  mIn += nominal;
                } else if (jenis.includes('keluar') || jenis === 'pengeluaran') {
                  mOut += nominal;
                }
              }
            }
          }
        });
      }

      pemasukanArr.push(mIn);
      pengeluaranArr.push(mOut);
    }

    // 5. Revision Projects for Calendar
    const revisiProjects = (projects || []).filter(p => String(p.status || '').toLowerCase().includes('revisi'));

    return {
      stats: {
        totalProyek: (projects || []).length,
        totalPemasukan,
        totalPengeluaran,
        labaBersih,
        dikerjakanCount,
        revisiCount,
        selesaiCount
      },
      deadlineAlerts,
      recentProjects,
      chartData: {
        labels,
        pemasukan: pemasukanArr,
        pengeluaran: pengeluaranArr
      },
      revisiProjects
    };
  },

  // ===================================
  // API TOOLS (PROMPTS)
  // ===================================
  getTools: async () => {
    try {
      const url = API.getAuthUrl("getTools");
      const response = await fetch(url);
      const result = await response.json();
      if (handleUnauthorized(result)) return [];
      return result.success ? result.data : [];
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  addTool: async (data) => {
    const lockKey = `addTool:${data.title || data.name || ''}`;
    return API.runGuardedMutation(lockKey, async () => {
      const currUser = API.getCurrentUser();
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "addTool");
        body.append("data", JSON.stringify({ ...data, userId: currUser.id }));
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  updateTool: async (id, data) => {
    return API.runGuardedMutation(`updateTool:${id}`, async () => {
      const currUser = API.getCurrentUser();
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "updateTool");
        body.append("id", id);
        body.append("data", JSON.stringify({ ...data, userId: currUser.id }));
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  deleteTool: async (id) => {
    return API.runGuardedMutation(`deleteTool:${id}`, async () => {
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "deleteTool");
        body.append("id", id);
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  // ===================================
  // API DESIGN REFERENCES
  // ===================================
  getReferences: async () => {
    try {
      const url = API.getAuthUrl("getReferences");
      const response = await fetch(url);
      const result = await response.json();
      if (handleUnauthorized(result)) return [];
      return result.success ? result.data : [];
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  addReference: async (data) => {
    const lockKey = `addReference:${data.title || data.name || ''}`;
    return API.runGuardedMutation(lockKey, async () => {
      const currUser = API.getCurrentUser();
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "addReference");
        body.append("data", JSON.stringify({ ...data, userId: currUser.id }));
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  updateReference: async (id, data) => {
    return API.runGuardedMutation(`updateReference:${id}`, async () => {
      const currUser = API.getCurrentUser();
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "updateReference");
        body.append("id", id);
        body.append("data", JSON.stringify({ ...data, userId: currUser.id }));
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  deleteReference: async (id) => {
    return API.runGuardedMutation(`deleteReference:${id}`, async () => {
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "deleteReference");
        body.append("id", id);
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  // ===================================
  // API WEB SHORTCUTS
  // ===================================
  getShortcuts: async () => {
    try {
      const url = API.getAuthUrl("getShortcuts");
      const response = await fetch(url);
      const result = await response.json();
      if (handleUnauthorized(result)) return [];
      return result.success ? result.data : [];
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  addShortcut: async (data) => {
    const lockKey = `addShortcut:${data.title || data.name || ''}`;
    return API.runGuardedMutation(lockKey, async () => {
      const currUser = API.getCurrentUser();
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "addShortcut");
        body.append("data", JSON.stringify({ ...data, userId: currUser.id }));
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  updateShortcut: async (id, data) => {
    return API.runGuardedMutation(`updateShortcut:${id}`, async () => {
      const currUser = API.getCurrentUser();
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "updateShortcut");
        body.append("id", id);
        body.append("data", JSON.stringify({ ...data, userId: currUser.id }));
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  deleteShortcut: async (id) => {
    return API.runGuardedMutation(`deleteShortcut:${id}`, async () => {
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "deleteShortcut");
        body.append("id", id);
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  getCurrentUser: () => {
    let u = null;
    if (typeof Auth !== 'undefined' && typeof Auth.getUser === 'function') {
      u = Auth.getUser();
    }
    if (!u) {
      try {
        const uStr = sessionStorage.getItem("user") || localStorage.getItem("user");
        if (uStr) u = JSON.parse(uStr);
      } catch(e) {}
    }
    if (!u) u = { id: "USR-001", role: "super_admin", username: "wansmin" };
    if (!u.role) u.role = "super_admin";
    if (!u.id) u.id = "USR-001";
    return u;
  },

  // ===================================
  // API MANAJEMEN USER (SUPER ADMIN ONLY)
  // ===================================
  getUsers: async () => {
    try {
      const url = API.getAuthUrl("getUsers");
      const response = await fetch(url);
      const result = await response.json();
      if (handleUnauthorized(result)) return [];
      if (!result.success) {
        console.error("API ERROR (getUsers):", result.message);
        if (typeof Toast !== 'undefined' && result.message) {
          Toast.error("API Error", result.message);
        }
        return [];
      }
      return result.data || [];
    } catch (e) {
      console.error(e);
      if (typeof Toast !== 'undefined') {
        Toast.error("Koneksi Gagal", "Gagal menghubungi server Google Sheets API.");
      }
      return [];
    }
  },

  // Super Admin: Active Users Real-Time Monitoring
  getActiveUsers: async () => {
    try {
      const url = API.getAuthUrl("getActiveUsers") + `&_t=${Date.now()}`;
      const response = await fetch(url);
      const result = await response.json();
      if (handleUnauthorized(result)) return { success: false, message: "Unauthorized", data: null };
      return result;
    } catch (e) {
      console.error("API getActiveUsers error:", e);
      return { success: false, message: e.message, data: null };
    }
  },

  // Lightweight Heartbeat to maintain online status
  sendHeartbeat: async () => {
    try {
      const token = API.getToken();
      if (!token) return { success: false, message: "No active token" };
      const body = new URLSearchParams();
      API.appendAuthBody(body, "heartbeat");
      const response = await fetch(CONFIG.API_URL, { method: "POST", body });
      return await response.json();
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  addUser: async (userData) => {
    const lockKey = `addUser:${userData.username || userData.email || ''}`;
    return API.runGuardedMutation(lockKey, async () => {
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "addUser");
        body.append("data", JSON.stringify(userData));
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  updateUser: async (id, userData) => {
    return API.runGuardedMutation(`updateUser:${id}`, async () => {
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "updateUser");
        body.append("id", id);
        body.append("data", JSON.stringify(userData));
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  deleteUser: async (id) => {
    return API.runGuardedMutation(`deleteUser:${id}`, async () => {
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "deleteUser");
        body.append("id", id);
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        return await res.json();
      } catch (e) { return { success: false, message: e.message }; }
    });
  },

  // Upload file to Google Drive folder parent (stores link in cell instead of massive base64)
  uploadFile: async (fileName, fileType, base64Data, options = {}) => {
    try {
      const body = new URLSearchParams();
      body.append("action", "uploadFile");
      body.append("token", API.getToken());
      body.append("apiKey", CONFIG.API_KEY);

      const isProfile = typeof options === 'boolean'
        ? options
        : (options.isProfile || String(fileName).toLowerCase().includes('avatar') || String(fileName).toLowerCase().includes('profile'));

      const defaultFolderId = isProfile ? (CONFIG.PROFILE_FOLDER_ID || '1ps66jVi9PYmw8a9BWV_tgyBjYsiKnKXE') : '';
      const folderId = (typeof options === 'object' && options.folderId) ? options.folderId : defaultFolderId;

      body.append("data", JSON.stringify({ fileName, fileType, base64Data, isProfile, folderId }));
      const res = await fetch(CONFIG.API_URL, { method: "POST", body });
      return await res.json();
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  // Synchronize offline queue to server/mock with conflict detection and temporary ID mapping
  syncOfflineData: async () => {
    if (!navigator.onLine) return { success: false, message: "Masih offline" };
    const queue = await FPManagerDB.getQueue();
    if (!queue || queue.length === 0) return { success: true, count: 0 };
    
    let successCount = 0;
    const idMap = {};

    for (const item of queue) {
      try {
        let actionSuccess = false;

        if (item.action === 'addProyek') {
          const res = await API.addProyek(item.data.proyekData);
          if (res && res.success) {
            actionSuccess = true;
            if (item.data.offlineId && res.idProyek) {
              idMap[item.data.offlineId] = res.idProyek;
              await FPManagerDB.removeOne('proyek', item.data.offlineId);
            }
          }
        } 
        else if (item.action === 'updateProyek') {
          let targetId = item.data.id;
          if (idMap[targetId]) {
            targetId = idMap[targetId];
          }

          const res = await API.updateProyek(targetId, item.data.proyekData);
          if (res && res.success) {
            actionSuccess = true;
            if (res.idProyek && res.idProyek !== targetId) {
              if (idMap[item.data.id]) {
                idMap[item.data.id] = res.idProyek;
              }
            }
          } else if (res && res.message && res.message.includes("Konflik Sinkronisasi")) {
            console.warn("Conflict detected for offline update. Client data skipped:", item, res.message);
            actionSuccess = true; // Mark as success to clear it from queue so it does not block subsequent actions
            if (typeof Toast !== 'undefined') {
              Toast.warning('Konflik Sinkronisasi', `Perubahan proyek diabaikan karena data di server telah diperbarui.`);
            }
          }
        } 
        else if (item.action === 'deleteProyek') {
          let targetId = item.data.id;
          if (idMap[targetId]) {
            targetId = idMap[targetId];
          }
          const res = await API.deleteProyek(targetId);
          if (res && res.success) {
            actionSuccess = true;
          }
        }
        else if (item.action === 'addKeuangan') {
          const res = await API.addKeuangan(item.data);
          if (res && res.success) {
            actionSuccess = true;
          }
        }

        if (actionSuccess) {
          if (item.queueId) {
            await FPManagerDB.removeOne('offline_queue', item.queueId);
          }
          successCount++;
        } else {
          // Connection dropped or other fetch failure, break loop to preserve queue
          break;
        }
      } catch (err) {
        console.error('Failed to sync queue item:', item, err);
        break;
      }
    }

    if (successCount > 0) {
      if (typeof Toast !== 'undefined') {
        Toast.success('Sinkronisasi Otomatis', `${successCount} perubahan data offline telah tersinkronisasi ke server.`);
      }
    }
  },

  // ===================================
  // API AKTIVITAS & TUGAS ADMIN (ADMIN TASKS)
  // ===================================
  getAdminTasks: async () => {
    try {
      const url = API.getAuthUrl("getAdminTasks");
      const response = await fetch(url);
      const result = await response.json();
      if (handleUnauthorized(result)) return [];
      if (result.success && Array.isArray(result.data)) {
        localStorage.setItem("fpmanager_admin_tasks", JSON.stringify(result.data));
        return result.data;
      }
    } catch (e) {
      console.warn("getAdminTasks fetch failed, using local cache:", e);
    }
    // Fallback Local Storage
    try {
      const local = localStorage.getItem("fpmanager_admin_tasks");
      if (local) return JSON.parse(local);
    } catch(e) {}
    
    // Default initial seed data if totally empty
    const initialTasks = [
      {
        id: "TSK-001",
        adminUser: "wansmin",
        adminName: "Super Admin",
        taskName: "Cek & Follow-up Chat WhatsApp Klien",
        scheduleType: "hourly",
        intervalHours: 1,
        specificTime: "09:00",
        status: "Belum Selesai",
        notes: "Pastikan semua pertanyaan klien mengenai estimasi biaya dan portofolio dibalas dengan ramah.",
        link: "https://web.whatsapp.com",
        total: "15 Chat",
        priority: "high",
        createdAt: new Date().toISOString(),
        lastResetDate: new Date().toISOString().split("T")[0]
      },
      {
        id: "TSK-002",
        adminUser: "service",
        adminName: "Admin Service",
        taskName: "Rekap Pembayaran DP & Kirim Invoice",
        scheduleType: "hourly",
        intervalHours: 2,
        specificTime: "11:00",
        status: "Belum Selesai",
        notes: "Cek mutasi bank dan input transaksi pemasukan ke menu Keuangan serta kirim invoice PDF ke klien.",
        link: "invoice.html",
        total: "Rp 2.500.000",
        priority: "high",
        createdAt: new Date().toISOString(),
        lastResetDate: new Date().toISOString().split("T")[0]
      },
      {
        id: "TSK-003",
        adminUser: "desainer",
        adminName: "Tim Desainer",
        taskName: "Review Revisi & Serah Terima File Desain Final",
        scheduleType: "hourly",
        intervalHours: 3,
        specificTime: "15:00",
        status: "Belum Selesai",
        notes: "Periksa watermark dan resolusi file export sebelum dikirimkan ke link Google Drive klien.",
        link: "tools.html",
        total: "5 Projek",
        priority: "medium",
        createdAt: new Date().toISOString(),
        lastResetDate: new Date().toISOString().split("T")[0]
      },
      {
        id: "TSK-004",
        adminUser: "all",
        adminName: "Semua Admin",
        taskName: "Laporan Harian & Evaluasi Sore",
        scheduleType: "daily",
        intervalHours: 24,
        specificTime: "17:00",
        status: "Belum Selesai",
        notes: "Pastikan seluruh status projek hari ini ter-update dan catat kendala operasional.",
        link: "laporan.html",
        total: "100%",
        priority: "medium",
        createdAt: new Date().toISOString(),
        lastResetDate: new Date().toISOString().split("T")[0]
      }
    ];
    localStorage.setItem("fpmanager_admin_tasks", JSON.stringify(initialTasks));
    return initialTasks;
  },

  addAdminTask: async (taskData) => {
    const lockKey = `addAdminTask:${taskData.taskName || taskData.adminUser || ''}`;
    return API.runGuardedMutation(lockKey, async () => {
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "addAdminTask");
        body.append("data", JSON.stringify(taskData));
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        const result = await res.json();
        if (result && result.success) {
          // Also update local cache
          const local = await API.getAdminTasks();
          local.unshift(result.data || taskData);
          localStorage.setItem("fpmanager_admin_tasks", JSON.stringify(local));
          return result;
        }
      } catch (e) {
        console.warn("addAdminTask remote failed, using local save:", e);
      }
      
      // Local fallback creation
      let local = [];
      try {
        local = JSON.parse(localStorage.getItem("fpmanager_admin_tasks") || "[]");
      } catch(e) {}
      const newId = "TSK-" + String(Date.now()).slice(-5);
      const newTask = {
        ...taskData,
        id: newId,
        createdAt: new Date().toISOString(),
        lastResetDate: new Date().toISOString().split("T")[0]
      };
      local.unshift(newTask);
      localStorage.setItem("fpmanager_admin_tasks", JSON.stringify(local));
      return { success: true, message: "Tugas admin berhasil ditambahkan.", data: newTask };
    });
  },

  updateAdminTask: async (id, taskData) => {
    return API.runGuardedMutation(`updateAdminTask:${id}`, async () => {
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "updateAdminTask");
        body.append("id", id);
        body.append("data", JSON.stringify(taskData));
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        const result = await res.json();
        if (result && result.success) {
          let local = await API.getAdminTasks();
          local = local.map(t => (t.id === id ? { ...t, ...taskData } : t));
          localStorage.setItem("fpmanager_admin_tasks", JSON.stringify(local));
          return result;
        }
      } catch (e) {
        console.warn("updateAdminTask remote failed, updating local:", e);
      }

      // Local fallback update
      let local = [];
      try {
        local = JSON.parse(localStorage.getItem("fpmanager_admin_tasks") || "[]");
      } catch(e) {}
      local = local.map(t => (t.id === id ? { ...t, ...taskData } : t));
      localStorage.setItem("fpmanager_admin_tasks", JSON.stringify(local));
      return { success: true, message: "Tugas admin berhasil diperbarui.", id };
    });
  },

  deleteAdminTask: async (id) => {
    return API.runGuardedMutation(`deleteAdminTask:${id}`, async () => {
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "deleteAdminTask");
        body.append("id", id);
        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        const result = await res.json();
        if (result && result.success) {
          let local = await API.getAdminTasks();
          local = local.filter(t => t.id !== id);
          localStorage.setItem("fpmanager_admin_tasks", JSON.stringify(local));
          return result;
        }
      } catch (e) {
        console.warn("deleteAdminTask remote failed, deleting local:", e);
      }

      // Local fallback delete
      let local = [];
      try {
        local = JSON.parse(localStorage.getItem("fpmanager_admin_tasks") || "[]");
      } catch(e) {}
      local = local.filter(t => t.id !== id);
      localStorage.setItem("fpmanager_admin_tasks", JSON.stringify(local));
      return { success: true, message: "Tugas admin berhasil dihapus." };
    });
  },

  getAdminTaskSettings: async () => {
    try {
      const url = API.getAuthUrl("getAdminTaskSettings");
      const response = await fetch(url);
      const result = await response.json();
      if (result && result.success && result.data) {
        localStorage.setItem("fpmanager_admin_task_settings", JSON.stringify(result.data));
        return result.data;
      }
    } catch(e) {}

    try {
      const local = localStorage.getItem("fpmanager_admin_task_settings");
      if (local) return JSON.parse(local);
    } catch(e) {}

    return {
      defaultIntervalHours: 1,
      soundNotification: true,
      browserNotification: true,
      toastReminder: true,
      autoDailyReset: true,
      resetHour: "00:00",
      lastResetDate: new Date().toISOString().split("T")[0]
    };
  },

  saveAdminTaskSettings: async (settingsData) => {
    const currUser = API.getCurrentUser();
    const role = currUser.role || "super_admin";
    const userId = currUser.id || "USR-001";
    try {
      const body = new URLSearchParams();
      body.append("action", "saveAdminTaskSettings");
      body.append("token", API.getToken());
      body.append("apiKey", CONFIG.API_KEY);
      body.append("role", role);
      body.append("userId", userId);
      body.append("data", JSON.stringify(settingsData));
      const res = await fetch(CONFIG.API_URL, { method: "POST", body });
      const result = await res.json();
      if (result && result.success) {
        localStorage.setItem("fpmanager_admin_task_settings", JSON.stringify(settingsData));
        return result;
      }
    } catch(e) {}

    localStorage.setItem("fpmanager_admin_task_settings", JSON.stringify(settingsData));
    return { success: true, message: "Pengaturan pengingat tugas berhasil disimpan." };
  },

  // ==========================================
  // INVOICE & HISTORY INVOICE MANAGEMENT APIS
  // ==========================================
  getInvoices: async (forceRefresh = false) => {
    const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
    const currUser = API.getCurrentUser();
    const role = currUser.role || "super_admin";
    const userId = currUser.id || "USR-001";

    const getLocalInvoices = () => {
      try {
        const local = localStorage.getItem("fpmanager_invoices_db");
        if (local) {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {
        console.warn("Gagal membaca lokal invoice DB:", e);
      }
      return [];
    };

    try {
      const url = `${CONFIG.API_URL}?action=getInvoices&apiKey=${CONFIG.API_KEY}&token=${API.getToken()}&role=${encodeURIComponent(role)}&userId=${encodeURIComponent(userId)}`;
      const res = await fetch(url);
      const json = await res.json();

      if (handleUnauthorized(json)) return [];

      if (json && json.success && Array.isArray(json.data)) {
        localStorage.setItem("fpmanager_invoices_db", JSON.stringify(json.data));
        return json.data;
      }
    } catch (err) {
      console.warn("Backend API getInvoices tidak tersedia / offline, menggunakan cache lokal:", err);
    }

    return getLocalInvoices();
  },

  getInvoiceById: async (id) => {
    if (!id) return null;
    const cleanId = String(id).trim();
    const invoices = await API.getInvoices();
    const found = invoices.find(inv => 
      String(inv.id || '').trim() === cleanId || 
      String(inv.invoice_id || inv.iDInvoice || inv.invoiceId || '').trim() === cleanId ||
      String(inv.project_id || inv.iDProyek || '').trim() === cleanId
    );
    if (found) return found;

    // Cek juga di localStorage individual edit cache
    try {
      const editKey = 'invoice_edit_' + cleanId;
      const cached = localStorage.getItem(editKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        return {
          id: cleanId,
          invoice_id: cleanId,
          ...parsed
        };
      }
    } catch (e) {}

    return null;
  },

  saveInvoice: async (invoiceData) => {
    const invoiceId = invoiceData.invoice_id || invoiceData.iDInvoice || invoiceData.id || `INV-${Date.now()}`;
    return API.runGuardedMutation(`saveInvoice:${invoiceId}`, async () => {
      const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
      const currUser = API.getCurrentUser();
      const role = currUser.role || "super_admin";
      const userId = currUser.id || "USR-001";

      const nowIso = new Date().toISOString();
      
      const prepared = {
        id: invoiceId,
        invoice_id: invoiceId,
        iDInvoice: invoiceId,
        project_ids: Array.isArray(invoiceData.project_ids) ? invoiceData.project_ids : (invoiceData.project_id ? [invoiceData.project_id] : []),
        project_id: invoiceData.project_id || (Array.isArray(invoiceData.project_ids) ? invoiceData.project_ids.join(', ') : ''),
        customer_id: invoiceData.customer_id || '',
        customer_name: invoiceData.customer_name || invoiceData.namaPelanggan || 'Pelanggan',
        customer_phone: invoiceData.customer_phone || invoiceData.nomorWA || '',
        tanggal: invoiceData.tanggal || invoiceData.invoice_date || nowIso.split('T')[0],
        total: Number(invoiceData.total || 0),
        dp: Number(invoiceData.dp || 0),
        pelunasan: Number(invoiceData.pelunasan || 0),
        sisa: Number(invoiceData.sisa || 0),
        doc_type: invoiceData.doc_type || 'invoice',
        invoice_theme: invoiceData.invoice_theme || 'light',
        show_signature: invoiceData.show_signature !== undefined ? invoiceData.show_signature : true,
        sign_title: invoiceData.sign_title || 'Hormat Kami,',
        sign_name: invoiceData.sign_name || 'Premium Designz',
        catatan: invoiceData.catatan || '',
        items: Array.isArray(invoiceData.items) ? invoiceData.items : [],
        tableHtml: invoiceData.tableHtml || '',
        status: invoiceData.status || (Number(invoiceData.sisa || 0) <= 0 ? 'Lunas' : (Number(invoiceData.dp || 0) > 0 ? 'Sebagian' : 'Belum Bayar')),
        created_by: invoiceData.created_by || userId,
        created_at: invoiceData.created_at || nowIso,
        updated_at: nowIso
      };

      // 1. Simpan ke database lokal
      try {
        let localInvoices = [];
        const local = localStorage.getItem("fpmanager_invoices_db");
        if (local) {
          try { localInvoices = JSON.parse(local) || []; } catch(e) {}
        }
        
        const existingIdx = localInvoices.findIndex(inv => String(inv.invoice_id || inv.id) === String(invoiceId));
        if (existingIdx >= 0) {
          prepared.created_at = localInvoices[existingIdx].created_at || prepared.created_at;
          localInvoices[existingIdx] = prepared;
        } else {
          localInvoices.unshift(prepared);
        }
        localStorage.setItem("fpmanager_invoices_db", JSON.stringify(localInvoices));

        // Simpan juga ke cache invoice_edit_ID agar kompatibel 100% dengan alur view existing
        localStorage.setItem('invoice_edit_' + invoiceId, JSON.stringify({
          tableHtml: prepared.tableHtml,
          totalHtml: prepared.total,
          dpHtml: prepared.dp,
          pelunasanHtml: prepared.pelunasan,
          sisaHtml: prepared.sisa,
          catatanHtml: prepared.catatan,
          signTitle: prepared.sign_title,
          signName: prepared.sign_name,
          showSignature: prepared.show_signature,
          docType: prepared.doc_type,
          invoiceTheme: prepared.invoice_theme,
          rawData: {
            total: prepared.total,
            dp: prepared.dp,
            pelunasan: prepared.pelunasan,
            sisa: prepared.sisa,
            items: prepared.items
          },
          invoiceRecord: prepared
        }));
      } catch (e) {
        console.error("Gagal menyimpan invoice ke lokal:", e);
      }

      // 2. Coba simpan ke backend GAS jika aktif
      try {
        const body = new URLSearchParams();
        body.append("action", "saveInvoice");
        body.append("token", API.getToken());
        body.append("apiKey", CONFIG.API_KEY);
        body.append("role", role);
        body.append("userId", userId);
        body.append("data", JSON.stringify(prepared));

        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        const json = await res.json();
        if (json && json.success) {
          return { success: true, message: json.message || "Invoice berhasil disimpan.", data: prepared };
        }
      } catch (err) {
        console.warn("Backend GAS saveInvoice offline/fallback ke lokal:", err);
      }

      return {
        success: true,
        message: isEn ? "Invoice successfully saved to database." : "Invoice berhasil disimpan ke sistem.",
        data: prepared
      };
    });
  },

  deleteInvoice: async (id) => {
    const cleanId = String(id).trim();
    return API.runGuardedMutation(`deleteInvoice:${cleanId}`, async () => {
      const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
      const currUser = API.getCurrentUser();
      const role = currUser.role || "super_admin";
      const userId = currUser.id || "USR-001";

      // 1. Hapus dari database lokal
      try {
        let localInvoices = [];
        const local = localStorage.getItem("fpmanager_invoices_db");
        if (local) {
          try { localInvoices = JSON.parse(local) || []; } catch(e) {}
        }
        const filtered = localInvoices.filter(inv => String(inv.invoice_id || inv.id) !== cleanId);
        localStorage.setItem("fpmanager_invoices_db", JSON.stringify(filtered));
        localStorage.removeItem('invoice_edit_' + cleanId);
      } catch (e) {
        console.error("Gagal menghapus invoice dari lokal:", e);
      }

      // 2. Coba hapus di backend GAS
      try {
        const body = new URLSearchParams();
        body.append("action", "deleteInvoice");
        body.append("id", cleanId);
        body.append("token", API.getToken());
        body.append("apiKey", CONFIG.API_KEY);
        body.append("role", role);
        body.append("userId", userId);

        const res = await fetch(CONFIG.API_URL, { method: "POST", body });
        const json = await res.json();
        if (json && json.success) {
          return json;
        }
      } catch (err) {
        console.warn("Backend GAS deleteInvoice offline:", err);
      }

      return {
        success: true,
        message: isEn ? "Invoice successfully deleted." : "Invoice berhasil dihapus."
      };
    });
  },

  // -------------------------------------------------------------
  // BACKUP DATABASE SPREADSHEET KE GOOGLE DRIVE
  // -------------------------------------------------------------
  _activeBackupPromise: null,
  _lastBackupFinishedTime: 0,

  backupDatabase: async (options = {}) => {
    // 1. Proteksi Request Ganda: jika sedang ada request backup yang berjalan, gunakan promise yang sama
    if (API._activeBackupPromise) {
      console.warn("[API.backupDatabase] Backup sedang dalam proses, mencegah request ganda.");
      return API._activeBackupPromise;
    }

    // 2. Proteksi Request Ganda: cegah spam klik jika backup baru saja selesai dalam 10 detik terakhir
    const now = Date.now();
    if (!options.force && (now - API._lastBackupFinishedTime) < 10000) {
      return {
        success: false,
        isDuplicate: true,
        message: "Backup baru saja selesai diproses beberapa detik yang lalu. Mohon tunggu 10 detik untuk menghindari duplikasi."
      };
    }

    API._activeBackupPromise = (async () => {
      try {
        const body = new URLSearchParams();
        API.appendAuthBody(body, "backupDatabase");
        if (options.triggerType) body.append("triggerType", options.triggerType);
        if (options.folderId) body.append("folderId", options.folderId);

        const res = await fetch(CONFIG.API_URL, {
          method: "POST",
          body
        });
        const result = await res.json();
        if (result && result.success) {
          API._lastBackupFinishedTime = Date.now();
        }
        return result;
      } catch (err) {
        console.error("POST backupDatabase error:", err);
        return {
          success: false,
          message: "Tidak dapat terhubung ke server backup: " + (err.message || err)
        };
      } finally {
        API._activeBackupPromise = null;
      }
    })();

    return API._activeBackupPromise;
  },

  // Daftarkan trigger Cloud 24/7 di Google Apps Script (Pagi 06:00 WIB)
  setupAutoBackupTriggers: async () => {
    try {
      const body = new URLSearchParams();
      API.appendAuthBody(body, "setupAutoBackupTriggers");
      const res = await fetch(CONFIG.API_URL, {
        method: "POST",
        body
      });
      return await res.json();
    } catch (err) {
      try {
        const url = API.getAuthUrl("setupAutoBackupTriggers");
        const resGet = await fetch(url);
        return await resGet.json();
      } catch (errGet) {
        return {
          success: false,
          message: "Gagal menghubungkan ke server untuk setup trigger: " + (err.message || err)
        };
      }
    }
  },

  // Ambil riwayat status backup dari server
  getBackupStatus: async () => {
    try {
      const url = API.getAuthUrl("getBackupStatus");
      const res = await fetch(url);
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // =================================================================
  // NOTIFIKASI & RIWAYAT AKTIVITAS
  // =================================================================

  // Ambil daftar notifikasi untuk user yang sedang login
  getNotifikasi: async (params = {}) => {
    try {
      const currUser = API.getCurrentUser() || {};
      const targetUserId = params.userId || currUser.id || '';
      const url = API.getAuthUrl("getNotifikasi", { userId: targetUserId, targetUserId: params.targetUserId || '' });
      const res = await fetch(url);
      const result = await res.json();
      if (result && result.success && Array.isArray(result.data)) {
        try {
          await FPManagerDB.saveAll('notifikasi', result.data);
        } catch (dbErr) {
          localStorage.setItem('fpm_notifikasi_cache', JSON.stringify(result.data));
        }
        return result;
      }
      return result;
    } catch (err) {
      console.warn("[API] getNotifikasi offline fallback:", err);
      try {
        const localData = await FPManagerDB.getAll('notifikasi');
        if (localData && localData.length > 0) {
          return { success: true, data: localData, unreadCount: localData.filter(n => n.status !== 'TRUE').length, isOffline: true };
        }
      } catch (e) {}
      const cached = JSON.parse(localStorage.getItem('fpm_notifikasi_cache') || '[]');
      return { success: true, data: cached, unreadCount: cached.filter(n => n.status !== 'TRUE').length, isOffline: true };
    }
  },

  // Tambah notifikasi baru
  addNotifikasi: async (notifData) => {
    try {
      const currUser = API.getCurrentUser() || {};
      const ketText = notifData.ket || notifData.des || notifData.keterangan || notifData.deskripsi || "";
      const targetUser = notifData.id_user || notifData.userId || (notifData.isManualBroadcast ? "ALL" : (currUser.id || "ALL"));
      const payload = {
        judul: notifData.judul || notifData.title || "Notifikasi",
        des: ketText,
        ket: ketText,
        keterangan: ketText,
        status: notifData.status || "FALSE",
        id_user: targetUser,
        userId: targetUser,
        tipe: notifData.tipe || notifData.type || "info",
        tanggal: notifData.tanggal || new Date().toLocaleString('id-ID'),
        isManualBroadcast: notifData.isManualBroadcast !== undefined ? notifData.isManualBroadcast : (targetUser === "ALL")
      };

      const body = new URLSearchParams();
      API.appendAuthBody(body, "addNotifikasi");
      body.append("data", JSON.stringify(payload));
      const res = await fetch(CONFIG.API_URL, {
        method: "POST",
        body
      });
      return await res.json();
    } catch (err) {
      console.error("[API] Gagal addNotifikasi:", err);
      return { success: false, message: err.message };
    }
  },

  // Ubah status dibaca (TRUE/FALSE)
  updateNotifikasiStatus: async (id, status) => {
    try {
      const body = new URLSearchParams();
      API.appendAuthBody(body, "updateNotifikasiStatus");
      body.append("id", id);
      body.append("data", JSON.stringify({ id, status: status ? "TRUE" : "FALSE" }));
      const res = await fetch(CONFIG.API_URL, {
        method: "POST",
        body
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Tandai semua notifikasi telah dibaca
  markAllNotifikasiRead: async () => {
    try {
      const body = new URLSearchParams();
      API.appendAuthBody(body, "markAllNotifikasiRead");
      const res = await fetch(CONFIG.API_URL, {
        method: "POST",
        body
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Hapus satu notifikasi
  deleteNotifikasi: async (id) => {
    try {
      const body = new URLSearchParams();
      API.appendAuthBody(body, "deleteNotifikasi");
      body.append("id", id);
      const res = await fetch(CONFIG.API_URL, {
        method: "POST",
        body
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Bersihkan riwayat notifikasi yang sudah dibaca
  clearNotifikasi: async () => {
    try {
      const body = new URLSearchParams();
      API.appendAuthBody(body, "clearNotifikasi");
      const res = await fetch(CONFIG.API_URL, {
        method: "POST",
        body
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: err.message };
    }
  },

  // Inisialisasi tabel Notifikasi baru di Google Spreadsheet
  setupNotifikasiSheet: async () => {
    try {
      const url = API.getAuthUrl("setupNotifikasiSheet");
      const res = await fetch(url);
      return await res.json();
    } catch (err) {
      console.error("[API] setupNotifikasiSheet error:", err);
      return { success: false, message: err.message };
    }
  },

  // Helper pencatat log notifikasi otomatis untuk CRUD
  logCrudNotification: async (judul, des, isSuccess = true, targetUserId = null, tipe = null) => {
    try {
      const currUser = API.getCurrentUser() || {};
      const determinedType = tipe || (isSuccess ? "sukses" : "gagal");
      const userReceiver = targetUserId || currUser.id || "ALL";

      // Simpan ke local log history
      const localLogs = JSON.parse(localStorage.getItem('fpm_crud_history') || '[]');
      const newEntry = {
        id: 'LOG-' + Date.now(),
        judul,
        des,
        isSuccess,
        status: "FALSE",
        id_user: userReceiver,
        tipe: determinedType,
        tanggal: new Date().toLocaleString('id-ID'),
        timestamp: Date.now()
      };
      localLogs.unshift(newEntry);
      if (localLogs.length > 100) localLogs.pop();
      localStorage.setItem('fpm_crud_history', JSON.stringify(localLogs));

      // Kirim ke backend jika online
      API.addNotifikasi({
        judul,
        des,
        status: "FALSE",
        id_user: userReceiver,
        tipe: determinedType,
        tanggal: new Date().toISOString()
      }).catch(() => {});
    } catch (e) {
      console.warn("[API] logCrudNotification error:", e);
    }
  },

  // Pengecekan cerdas Auto-Backup harian (Hanya Pagi 06:00 WIB)
  checkAndRunAutoBackup: async () => {
    try {
      if (typeof CONFIG !== 'undefined' && CONFIG.AUTO_BACKUP_ENABLED === false) {
        return;
      }
      const token = API.getToken();
      if (!token) return;

      if (API._activeBackupPromise) {
        return;
      }

      const now = new Date();
      const hour = now.getHours();
      
      // Auto backup harian dimulai tepat pada jam 06:00 WIB
      if (hour < 6) return;
      const slot = 'pagi';

      // Format tanggal lokal (YYYY-MM-DD) berdasarkan timezone lokal perangkat/WIB
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const todayStr = `${year}-${month}-${day}`;

      const storageKey = `fpm_auto_backup_${slot}_date`;
      const lastDoneDate = localStorage.getItem(storageKey);
      if (lastDoneDate === todayStr) {
        return;
      }

      // 1. Cek riwayat server terlebih dahulu: Jika Cloud Trigger di server sudah berhasil backup hari ini, sinkronkan flag dan jangan upload lagi
      if (typeof API.getBackupStatus === 'function') {
        try {
          const statusRes = await API.getBackupStatus();
          if (statusRes && statusRes.success && statusRes.lastBackupTime) {
            const serverDate = new Date(statusRes.lastBackupTime);
            const sYear = serverDate.getFullYear();
            const sMonth = String(serverDate.getMonth() + 1).padStart(2, '0');
            const sDay = String(serverDate.getDate()).padStart(2, '0');
            const serverDateStr = `${sYear}-${sMonth}-${sDay}`;

            if (serverDateStr === todayStr) {
              // Server sudah membackup hari ini (misal via Cloud Trigger 06:00 WIB)
              localStorage.setItem(storageKey, todayStr);
              localStorage.setItem('fpm_last_backup_time', statusRes.lastBackupTime);
              if (statusRes.lastBackupReadable) {
                localStorage.setItem('fpm_last_backup_readable', statusRes.lastBackupReadable);
              }
              return;
            }
          }
        } catch (e) {
          console.warn("[AutoBackup] Cek status backup server dilewati:", e);
        }
      }

      const lockKey = `fpm_backup_running_${slot}`;
      if (sessionStorage.getItem(lockKey)) return;
      sessionStorage.setItem(lockKey, 'true');

      const res = await API.backupDatabase({ triggerType: `Auto-${slot.toUpperCase()}` });
      sessionStorage.removeItem(lockKey);

      if (res && res.success) {
        localStorage.setItem(storageKey, todayStr);
        localStorage.setItem('fpm_last_backup_time', new Date().toISOString());
        localStorage.setItem('fpm_last_backup_readable', res.backupTime || new Date().toLocaleString('id-ID'));
        if (res.excelDriveUrl || res.spreadsheetCopyUrl) {
          localStorage.setItem('fpm_last_backup_url', res.excelDriveUrl || res.spreadsheetCopyUrl);
        }
      }
    } catch (err) {
      console.warn("[AutoBackup] Pengecekan otomatis dilewati:", err);
    }
  }
};

window.API = API;
window.APICache = APICache;
window.FPManagerDB = FPManagerDB;

// Jalankan pengecekan cerdas Auto-Backup (Pagi 06:00 WIB) secara otomatis di background saat halaman web siap
if (typeof document !== 'undefined') {
  const triggerAutoBackupWhenReady = () => {
    setTimeout(() => {
      if (typeof API !== 'undefined' && typeof API.checkAndRunAutoBackup === 'function') {
        API.checkAndRunAutoBackup();
      }
    }, 4000);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', triggerAutoBackupWhenReady);
  } else {
    triggerAutoBackupWhenReady();
  }
}



