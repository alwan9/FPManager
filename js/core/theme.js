// Instant Theme Check (Executes Immediately)
(function initThemeImmediately() {
  const savedTheme = localStorage.getItem('theme');
  const isDark = savedTheme === 'dark' || !savedTheme;
  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
})();

// Helper to sync all dark mode toggle buttons across the page
function syncDarkModeToggleUI(isDark) {
  const toggleButtons = document.querySelectorAll('#darkModeToggle, .darkModeToggle, [data-toggle="dark-mode"]');
  const isEn = (typeof CONFIG !== 'undefined' && CONFIG.LANG === 'en');
  
  toggleButtons.forEach(btn => {
    btn.setAttribute('title', isDark 
      ? (isEn ? 'Switch to Light Mode' : 'Beralih ke Mode Terang') 
      : (isEn ? 'Switch to Dark Mode' : 'Beralih ke Mode Gelap')
    );
    btn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    
    // Set clean single dynamic icon with smooth micro-animation
    if (btn.dataset.hasLabel === "true") {
      const labelText = isDark ? (isEn ? 'Mode Terang' : 'Mode Terang') : (isEn ? 'Mode Gelap' : 'Mode Gelap');
      if (isDark) {
        btn.innerHTML = `<i id="darkModeIcon" class="fa-solid fa-sun text-amber-400 transition-transform duration-300 hover:rotate-45"></i><span>${labelText}</span>`;
      } else {
        btn.innerHTML = `<i id="darkModeIcon" class="fa-solid fa-moon text-zinc-600 hover:text-indigo-600 transition-transform duration-300 hover:-rotate-12"></i><span>${labelText}</span>`;
      }
    } else {
      if (isDark) {
        btn.innerHTML = '<i id="darkModeIcon" class="fa-solid fa-sun text-base md:text-lg text-amber-400 transition-transform duration-300 hover:rotate-45"></i>';
      } else {
        btn.innerHTML = '<i id="darkModeIcon" class="fa-solid fa-moon text-base md:text-lg text-zinc-600 hover:text-indigo-600 transition-transform duration-300 hover:-rotate-12"></i>';
      }
    }
  });

  const themeStatusLabel = document.getElementById('themeStatusLabel');
  if (themeStatusLabel) {
    themeStatusLabel.textContent = isDark 
      ? (isEn ? 'Mode Gelap (Dark Mode)' : 'Mode Gelap (Dark Mode)') 
      : (isEn ? 'Mode Terang (Light Mode)' : 'Mode Terang (Light Mode)');
  }
  const themeStatusSub = document.getElementById('themeStatusSub');
  if (themeStatusSub) {
    themeStatusSub.textContent = isDark
      ? (isEn ? 'Tampilan gelap aktif, nyaman di mata' : 'Tampilan gelap aktif, nyaman di mata')
      : (isEn ? 'Tampilan terang aktif, jernih & bersih' : 'Tampilan terang aktif, jernih & bersih');
  }

  // Synchronize Chart.js defaults if present
  if (window.Chart) {
    Chart.defaults.color = isDark ? '#d4d4d8' : '#52525b';
    Chart.defaults.borderColor = isDark ? '#3f3f46' : '#e4e4e7';
    for (let id in Chart.instances) {
      try {
        Chart.instances[id].update('none');
      } catch (e) { }
    }
  }
}
window.syncDarkModeToggleUI = syncDarkModeToggleUI;

// Dark Mode Toggle & UI Synchronizer
document.addEventListener('DOMContentLoaded', () => {
  const htmlEl = document.documentElement;
  const isDarkInitial = htmlEl.classList.contains('dark');
  syncDarkModeToggleUI(isDarkInitial);

  // Attach click listener to all dark mode toggle buttons
  const darkToggleButtons = document.querySelectorAll('#darkModeToggle, .darkModeToggle, [data-toggle="dark-mode"]');
  darkToggleButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      htmlEl.classList.toggle('dark');
      const isDarkNow = htmlEl.classList.contains('dark');

      localStorage.setItem('theme', isDarkNow ? 'dark' : 'light');
      syncDarkModeToggleUI(isDarkNow);
    });
  });

  // Active Link Highlight
  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').split('?')[0];
  const links = document.querySelectorAll('#navMenu a.sidebar-link:not(.sidebar-sublink)');
  links.forEach(link => {
    const href = link.getAttribute('href') || '';
    const linkFile = href.split('?')[0].split('#')[0].split('/').pop();
    if (linkFile === currentFile || (currentFile === '' && linkFile === 'index.html')) {
      link.classList.add('bg-indigo-600', 'text-white', 'font-medium', 'shadow-md');
      link.classList.remove('text-zinc-400', 'hover:bg-zinc-800', 'hover:text-zinc-100');
    } else {
      link.classList.remove('bg-indigo-600', 'text-white', 'font-medium', 'shadow-md');
      link.classList.add('text-zinc-400', 'hover:bg-zinc-800', 'hover:text-zinc-100');
    }
  });

  if (typeof Auth !== 'undefined' && Auth.initSidebarNavGroup) {
    Auth.initSidebarNavGroup();
  }

  // Profile Dropdown Toggle
  const profileDropdownBtn = document.getElementById('profileDropdownBtn');
  const profileDropdown = document.getElementById('profileDropdown');
  if (profileDropdownBtn && profileDropdown) {
    profileDropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      profileDropdown.classList.toggle('hidden');
    });
    document.addEventListener('click', () => {
      profileDropdown.classList.add('hidden');
    });
  }

  // Sidebar Toggle (Buka / Tutup) & Floating Edge Pill Toggle
  const sidebar = document.querySelector('aside');
  if (sidebar) {
    const isCollapsed = localStorage.getItem('sidebar_collapsed') === 'true';
    if (isCollapsed && window.innerWidth >= 768) {
      sidebar.classList.add('sidebar-collapsed');
    }

    // Inject circular < / > toggle button on the right edge of the floating sidebar
    let edgeToggleBtn = sidebar.querySelector('.sidebar-edge-toggle');
    if (!edgeToggleBtn) {
      edgeToggleBtn = document.createElement('button');
      edgeToggleBtn.type = 'button';
      edgeToggleBtn.className = 'sidebar-edge-toggle hidden md:flex';
      edgeToggleBtn.setAttribute('aria-label', 'Buka/Tutup Sidebar');
      edgeToggleBtn.innerHTML = '<i class="fa-solid fa-chevron-left text-[11px]"></i>';
      sidebar.appendChild(edgeToggleBtn);
    }

    const syncEdgeToggleIcon = () => {
      if (!edgeToggleBtn) return;
      const collapsed = sidebar.classList.contains('sidebar-collapsed');
      edgeToggleBtn.title = collapsed ? 'Buka Sidebar' : 'Tutup Sidebar';
      edgeToggleBtn.innerHTML = collapsed
        ? '<i class="fa-solid fa-chevron-right text-[11px]"></i>'
        : '<i class="fa-solid fa-chevron-left text-[11px]"></i>';
    };
    syncEdgeToggleIcon();

    // Inject clean section labels ("Menu" & "Akun") and tooltips for collapsed mode
    const navMenu = sidebar.querySelector('#navMenu');
    if (navMenu) {
      if (!navMenu.querySelector('.sidebar-section-label')) {
        const menuLabel = document.createElement('div');
        menuLabel.className = 'sidebar-section-label';
        menuLabel.textContent = 'Menu';
        navMenu.insertBefore(menuLabel, navMenu.firstChild);

        const accountTarget = navMenu.querySelector('a[href*="user-management.html"], a[href*="pengaturan.html"]');
        if (accountTarget) {
          const accountLabel = document.createElement('div');
          accountLabel.className = 'sidebar-section-label mt-2';
          accountLabel.textContent = 'Akun';
          navMenu.insertBefore(accountLabel, accountTarget);
        }
      }

      navMenu.querySelectorAll('.sidebar-link').forEach(link => {
        if (!link.getAttribute('title')) {
          const span = link.querySelector('span');
          if (span && span.textContent.trim()) {
            link.setAttribute('title', span.textContent.trim());
          }
        }
      });

      const installBtn = navMenu.querySelector('#pwaInstallBtn');
      const logoutBtn = navMenu.querySelector('button[onclick*="Auth.logout"]');
      const logoutWrap = (logoutBtn && logoutBtn.parentElement && logoutBtn.parentElement !== navMenu)
        ? logoutBtn.parentElement
        : null;

      if (logoutWrap || installBtn) {
        let bottomFooter = navMenu.querySelector('.sidebar-bottom-footer');
        if (!bottomFooter) {
          bottomFooter = document.createElement('div');
          bottomFooter.className = 'sidebar-bottom-footer';
          navMenu.appendChild(bottomFooter);
        }

        if (installBtn) {
          const wasHidden = installBtn.classList.contains('hidden');
          installBtn.className = 'sidebar-install-card' + (wasHidden ? ' hidden' : '');
          installBtn.setAttribute('title', 'Install Aplikasi');
          installBtn.innerHTML = `
            <div class="sidebar-install-card-top">
              <div class="sidebar-install-icon-ring">
                <i class="fa-solid fa-download"></i>
              </div>
              <div class="sidebar-install-card-details">
                <span class="sidebar-install-kicker">FPManager App</span>
                <span class="sidebar-install-title" data-i18n="nav-install">Install Aplikasi</span>
              </div>
            </div>
            <p class="sidebar-install-desc">Akses cepat &amp; praktis langsung dari perangkat Anda.</p>
            <span class="sidebar-install-cta">Download</span>
          `;
          bottomFooter.appendChild(installBtn);
        }

        if (logoutWrap) {
          logoutWrap.classList.add('sidebar-logout-wrap');
          logoutWrap.classList.remove('mt-4', 'pt-4');
          bottomFooter.appendChild(logoutWrap);
        }
      }
    }

    const handleSidebarToggle = (e) => {
      e.preventDefault();
      sidebar.classList.toggle('sidebar-collapsed');
      const collapsedNow = sidebar.classList.contains('sidebar-collapsed');
      localStorage.setItem('sidebar_collapsed', collapsedNow ? 'true' : 'false');
      syncEdgeToggleIcon();
    };

    edgeToggleBtn.addEventListener('click', handleSidebarToggle);

    const sidebarToggleButtons = document.querySelectorAll('#sidebarToggleBtn, .sidebarToggleBtn, .sidebar-toggle-trigger');
    sidebarToggleButtons.forEach(btn => {
      btn.addEventListener('click', handleSidebarToggle);
    });
  }

  // Initialize iOS 27 Liquid Glass Drag Gesture for Mobile Bottom Bar
  initMobileBottomNavLiquidDrag();
});

// ==========================================================================
// iOS 27 Liquid Glass Drag Gesture & Fluid Elasticity Engine
// ==========================================================================
function initMobileBottomNavLiquidDrag() {
  const bottomNav = document.getElementById('mobileBottomNav');
  if (!bottomNav) return;

  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let currentDx = 0;
  let hasMovedSignificantly = false;
  let animationFrameId = null;

  const MAX_DISPLACEMENT = 58;

  function calculateLiquidDeformation(dx) {
    const sign = Math.sign(dx);
    const absDx = Math.abs(dx);
    // Non-linear viscous damping
    const offset = sign * Math.min(Math.pow(absDx, 0.76) * 2.2, MAX_DISPLACEMENT);
    const stretchX = (1 + Math.min(Math.abs(offset) * 0.0035, 0.16)).toFixed(4);
    const compressY = (1 - Math.min(Math.abs(offset) * 0.0022, 0.10)).toFixed(4);
    const tiltDeg = (offset * 0.07).toFixed(2);
    const skewDeg = (-offset * 0.04).toFixed(2);

    return {
      offset: parseFloat(offset.toFixed(2)),
      stretchX,
      compressY,
      tiltDeg,
      skewDeg
    };
  }

  function onPointerDown(e) {
    // Only primary button or touch
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    isDragging = true;
    hasMovedSignificantly = false;
    startX = e.clientX;
    startY = e.clientY;
    currentDx = 0;

    bottomNav.classList.remove('liquid-springing');
    bottomNav.classList.remove('liquid-dragging');

    // Attach document listeners for smooth dragging outside nav bounds
    document.addEventListener('pointermove', onPointerMove, { passive: false });
    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointercancel', onPointerUp);
  }

  function onPointerMove(e) {
    if (!isDragging) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    // Check if horizontal movement dominates
    if (!hasMovedSignificantly) {
      if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
        hasMovedSignificantly = true;
        bottomNav.classList.add('liquid-dragging');
      } else if (Math.abs(dy) > 12) {
        // Vertical scroll intent, cancel liquid drag
        cleanupDrag();
        return;
      }
    }

    if (hasMovedSignificantly) {
      if (e.cancelable) e.preventDefault();
      currentDx = dx;

      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        const { offset, stretchX, compressY, tiltDeg, skewDeg } = calculateLiquidDeformation(currentDx);
        bottomNav.style.transform = `translateX(${offset}px) scaleX(${stretchX}) scaleY(${compressY}) rotate(${tiltDeg}deg) skewX(${skewDeg}deg)`;
        bottomNav.style.setProperty('--liquid-slosh-x', `${offset}px`);
      });
    }
  }

  function onPointerUp() {
    if (!isDragging) return;
    cleanupDrag();
  }

  function cleanupDrag() {
    isDragging = false;
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerup', onPointerUp);
    document.removeEventListener('pointercancel', onPointerUp);

    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    bottomNav.classList.remove('liquid-dragging');

    if (hasMovedSignificantly && Math.abs(currentDx) >= 6) {
      const { offset, stretchX, compressY, tiltDeg, skewDeg } = calculateLiquidDeformation(currentDx);

      // Set release variables for spring wobble
      bottomNav.style.setProperty('--liquid-release-x', `${offset}px`);
      bottomNav.style.setProperty('--liquid-release-sx', `${stretchX}`);
      bottomNav.style.setProperty('--liquid-release-sy', `${compressY}`);
      bottomNav.style.setProperty('--liquid-release-r', `${tiltDeg}deg`);
      bottomNav.style.setProperty('--liquid-release-sk', `${skewDeg}deg`);

      bottomNav.classList.add('liquid-springing');

      // Clear inline styles once spring wobble completes
      setTimeout(() => {
        bottomNav.classList.remove('liquid-springing');
        bottomNav.style.transform = '';
        bottomNav.style.removeProperty('--liquid-slosh-x');
        bottomNav.style.removeProperty('--liquid-release-x');
        bottomNav.style.removeProperty('--liquid-release-sx');
        bottomNav.style.removeProperty('--liquid-release-sy');
        bottomNav.style.removeProperty('--liquid-release-r');
        bottomNav.style.removeProperty('--liquid-release-sk');
      }, 720);
    } else {
      bottomNav.style.transform = '';
      bottomNav.style.removeProperty('--liquid-slosh-x');
    }
  }

  // Intercept click on links if a drag happened so user doesn't accidentally navigate
  bottomNav.addEventListener('click', (e) => {
    if (hasMovedSignificantly) {
      e.preventDefault();
      e.stopPropagation();
      hasMovedSignificantly = false;
    }
  }, true);

  bottomNav.addEventListener('pointerdown', onPointerDown);
}
