/**
 * Main Landing Page Logic for Tool Xoá Mã Nhà Cái
 */

function initLandingApp() {
  // State variables
  let selectedHouseId = 'llwin';
  let isScanning = false;
  let currentActionType = 'delete';

  // DOM Elements
  const usernameInput = document.getElementById('username-input');
  const btnDeleteCode = document.getElementById('btn-delete-code');
  const bannersGrid = document.getElementById('banners-grid');

  // Security Info Elements
  const userIpEl = document.getElementById('user-ip');
  const userDeviceEl = document.getElementById('user-device');
  const userOsEl = document.getElementById('user-os');
  const userBrowserEl = document.getElementById('user-browser');

  // Hacker Terminal Elements
  const hackerOverlay = document.getElementById('hacker-overlay');
  const hackerProgressBar = document.getElementById('hacker-progress-bar');
  const hackerProgressText = document.getElementById('hacker-progress-text');
  const hackerBody = document.getElementById('hacker-body');

  // Modals
  const codeModalOverlay = document.getElementById('code-modal-overlay');
  const codeInput = document.getElementById('code-input');
  const codeModalError = document.getElementById('code-modal-error');
  const btnCancelCode = document.getElementById('btn-cancel-code');
  const btnSubmitCode = document.getElementById('btn-submit-code');

  const resultModalOverlay = document.getElementById('result-modal-overlay');
  const resultModalCard = document.getElementById('result-modal-card');
  const resultTitle = document.getElementById('result-title');
  const resultText = document.getElementById('result-text');
  const resultActionArea = document.getElementById('result-action-area');
  const btnCloseResult = document.getElementById('btn-close-result');
  const usernameError = document.getElementById('username-error');

  // Attach button listeners FIRST (before anything that might throw)
  bindActionButton(btnDeleteCode, 'delete');

  if (btnCancelCode) {
    btnCancelCode.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeCodeModal();
    });
  }

  if (btnSubmitCode) {
    btnSubmitCode.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleVerifyAndRun();
    });
  }

  if (codeInput) {
    codeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        handleVerifyAndRun();
      }
    });
  }

  if (btnCloseResult) {
    btnCloseResult.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeModal(resultModalOverlay);
    });
  }

  // Safe init — failures here won't block buttons above
  try {
    detectClientInfo();
  } catch (e) {
    console.error('detectClientInfo failed:', e);
  }

  try {
    attachGridEvents();
    renderBanners();
  } catch (e) {
    console.error('renderBanners failed:', e);
  }

  window.addEventListener('xoa_ma_db_changed', () => {
    try {
      renderBanners();
    } catch (err) {
      console.error('renderBanners on sync failed:', err);
    }
  });

  if (usernameInput) {
    usernameInput.addEventListener('input', () => hideUsernameError());
  }

  // --- FUNCTIONS ---

  function bindActionButton(btn, actionType) {
    if (!btn) return;
    let lastTouchAt = 0;

    const handler = (e) => {
      if (e.type === 'click' && Date.now() - lastTouchAt < 600) return;
      if (e.type === 'touchend') {
        e.preventDefault();
        lastTouchAt = Date.now();
      }
      e.stopPropagation();
      if (usernameInput && document.activeElement === usernameInput) {
        usernameInput.blur();
      }
      handleOpenCodePrompt(actionType);
    };

    btn.addEventListener('click', handler);
    btn.addEventListener('touchend', handler, { passive: false });
  }

  function lockBodyScroll() {
    document.body.classList.add('modal-open');
  }

  function unlockBodyScroll() {
    if (
      codeModalOverlay?.style.display !== 'flex' &&
      resultModalOverlay?.style.display !== 'flex' &&
      hackerOverlay?.style.display !== 'flex'
    ) {
      document.body.classList.remove('modal-open');
    }
  }

  function openModal(overlayEl) {
    if (!overlayEl) return;
    lockBodyScroll();
    overlayEl.style.display = 'flex';
    requestAnimationFrame(() => {
      overlayEl.scrollTop = 0;
      window.scrollTo(0, 0);
    });
  }

  function closeModal(overlayEl) {
    if (!overlayEl) return;
    overlayEl.style.display = 'none';
    unlockBodyScroll();
  }

  function showUsernameError(msg) {
    if (!usernameInput) return;
    usernameInput.style.borderColor = '#ef4444';
    usernameInput.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.4)';
    usernameInput.classList.add('input-shake');

    if (usernameError) {
      usernameError.textContent = msg;
      usernameError.hidden = false;
    }

    setTimeout(() => {
      usernameInput.classList.remove('input-shake');
    }, 500);

    setTimeout(() => {
      usernameInput.style.borderColor = '';
      usernameInput.style.boxShadow = '';
    }, 2200);

    try {
      usernameInput.focus({ preventScroll: false });
      usernameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) {
      usernameInput.focus();
    }
  }

  function hideUsernameError() {
    if (usernameError) {
      usernameError.textContent = '';
      usernameError.hidden = true;
    }
    if (usernameInput) {
      usernameInput.style.borderColor = '';
      usernameInput.style.boxShadow = '';
    }
  }

  function detectClientInfo() {
    if (!userDeviceEl || !userOsEl || !userBrowserEl || !userIpEl) return;
    // Detect device
    const ua = navigator.userAgent || '';
    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(ua);
    userDeviceEl.textContent = isMobile ? 'Mobile' : 'Desktop';

    // Detect OS
    let os = 'Unknown';
    if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
    else if (/Windows NT/i.test(ua)) os = 'Windows';
    else if (/Android/i.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
    else if (/Linux/i.test(ua)) os = 'Linux';
    userOsEl.textContent = os;

    // Detect Browser
    let browser = 'Unknown';
    if (/Edg\//i.test(ua)) browser = 'Edge';
    else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
    else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
    else if (/Firefox\//i.test(ua)) browser = 'Firefox';
    userBrowserEl.textContent = browser;

    // Fetch Public IP
    fetch('https://api.ipify.org?format=json', { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        userIpEl.textContent = data.ip || '118.69.182.45';
      })
      .catch(() => {
        userIpEl.textContent = '118.69.182.45';
      });
  }

  let lastRenderedBannersJson = '';

  function attachGridEvents() {
    if (!bannersGrid) return;
    const buttons = bannersGrid.querySelectorAll('.grid-item');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedHouseId = btn.dataset.bannerId || 'llwin';
        updateActiveBannerSelection();
      });
    });
  }

  function renderBanners() {
    if (!bannersGrid || !window.db || typeof window.db.getBanners !== 'function') return;
    const banners = window.db.getBanners();
    if (!banners || !Array.isArray(banners) || banners.length === 0) return;
    
    const currentJson = JSON.stringify(banners);

    // Skip re-rendering if data is identical or static HTML is already loaded (Anti-Flicker)
    if (bannersGrid.children.length > 0 && (currentJson === lastRenderedBannersJson || lastRenderedBannersJson === '')) {
      lastRenderedBannersJson = currentJson;
      updateActiveBannerSelection();
      return;
    }

    lastRenderedBannersJson = currentJson;
    bannersGrid.innerHTML = '';

    banners.forEach((banner) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.bannerId = banner.id;
      const isLlwin = banner.id === 'llwin';
      const isActive = selectedHouseId === banner.id;

      button.className = `grid-item ${isLlwin ? 'grid-item-llwin' : ''} ${isActive ? 'active' : ''}`;
      button.setAttribute('aria-label', banner.name || `Banner ${banner.id}`);
      button.title = `${banner.name || 'Nhà cái'} ${isLlwin ? '(Khuyên dùng - MM88)' : ''}`;

      const imgSrc = banner.imageUrl || './uploads/banner_mm88.png';

      button.innerHTML = `
        <img class="grid-item-image" src="${imgSrc}" alt="${banner.name || 'Banner'}" />
      `;

      button.addEventListener('click', () => {
        selectedHouseId = banner.id;
        updateActiveBannerSelection();
      });

      bannersGrid.appendChild(button);
    });
  }

  function updateActiveBannerSelection() {
    const buttons = bannersGrid.querySelectorAll('.grid-item');
    buttons.forEach((btn) => {
      if (btn.dataset.bannerId === selectedHouseId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  function handleOpenCodePrompt(actionType) {
    if (isScanning) return;

    const username = usernameInput ? usernameInput.value.trim() : '';
    if (!username) {
      showUsernameError('⚠️ Vui lòng nhập tên tài khoản game trước khi xoá mã!');
      return;
    }

    hideUsernameError();

    if (!selectedHouseId) {
      selectedHouseId = 'llwin';
      updateActiveBannerSelection();
    }

    currentActionType = actionType;
    if (codeInput) codeInput.value = '';
    if (codeModalError) {
      codeModalError.style.display = 'none';
      codeModalError.textContent = '';
    }

    openModal(codeModalOverlay);

    // Delay focus so iOS renders modal first (avoids invisible modal bug)
    setTimeout(() => {
      if (codeInput) {
        try {
          codeInput.focus({ preventScroll: true });
        } catch (e) {
          codeInput.focus();
        }
      }
    }, 350);
  }

  function closeCodeModal() {
    closeModal(codeModalOverlay);
    if (codeInput) codeInput.value = '';
    if (codeModalError) {
      codeModalError.style.display = 'none';
      codeModalError.textContent = '';
    }
  }

  async function handleVerifyAndRun() {
    const username = usernameInput.value.trim();
    const code = codeInput.value.trim().toUpperCase();

    if (!code) {
      showCodeModalError('Vui lòng nhập mã xác thực!');
      return;
    }

    try {
      // Verify code against server database (with real-time cross-device sync)
      const result = await window.db.verifyAndConsumeCodeAsync(code, username);

      // Close code prompt modal
      closeCodeModal();

      // Trigger Hacker Terminal Scanning Simulation
      runHackerScan(username, result.status);
    } catch (err) {
      showCodeModalError(err.message);
    }
  }

  function showCodeModalError(msg) {
    codeModalError.textContent = msg;
    codeModalError.style.display = 'block';
  }

  async function runHackerScan(username, codeStatus) {
    isScanning = true;
    openModal(hackerOverlay);
    hackerBody.innerHTML = '';
    hackerProgressBar.style.width = '0%';
    hackerProgressText.textContent = '0%';

    const currentHouse = window.db.getBanners().find(b => b.id === selectedHouseId) || { name: 'MM88' };

    // Scan steps sequence
    const scanSteps = [
      `INIT :: USERNAME = [${username}]`,
      `TARGET :: BOOKMAKER = [${currentHouse.name.toUpperCase()}]`,
      `CONNECT :: PROTOCOL = SSL/TLS ENCRYPTED PROXY`,
      `SCAN :: SECURITY FIREWALL + IP TRACKER DETECTED`,
      `AUTH :: VERIFYING SYSTEM LICENSE PERMISSION [GRANTED]`,
      `PATCH :: DISABLE SYSTEM IP MONITORING & TRACKING ENGINE`,
      `INJECT :: FORCE MAX WIN RATE RTP & ALGORITHM SYNC`,
      `BOOST :: UNLOCK SCATTER & BIGWIN FREQUENCY (SLOT + BCR)`,
      `VERIFY :: SYSTEM BYPASS INTEGRITY CHECK`,
      `CLEAN :: EXECUTE RESIDUAL HIDDEN CODE REMOVAL`,
      `DONE :: PROCESS COMPLETED SUCCESSFULLY`
    ];

    for (let i = 0; i < scanSteps.length; i++) {
      const line = document.createElement('div');
      line.className = 'hacker-line';
      line.textContent = scanSteps[i];
      hackerBody.appendChild(line);
      hackerBody.scrollTop = hackerBody.scrollHeight;

      const progress = Math.round(((i + 1) / scanSteps.length) * 100);
      hackerProgressBar.style.width = `${progress}%`;
      hackerProgressText.textContent = `${progress}%`;

      await delay(280);
    }

    await delay(350);
    closeModal(hackerOverlay);
    isScanning = false;

    // Show Result Popup based on codeStatus
    showFinalResultModal(username, codeStatus);
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showFinalResultModal(username, status) {
    const safeName = escapeHtml(username);
    resultModalCard.className = 'result-modal';
    resultActionArea.innerHTML = '';

    if (status === 'SAFE') {
      resultModalCard.classList.add('modal-safe');
      resultTitle.className = 'result-status success';
      resultTitle.innerHTML = '🛡️ Xoá Mã Ẩn Thành Công!';
      resultText.innerHTML = `
🔰 <strong>Tài khoản:</strong> ${safeName}

🔵 <strong>Mã ẩn đã được loại bỏ thành công 100%.</strong>
✅ Chế độ theo dõi IP của hệ thống game đã được tắt hoàn toàn.
✅ Tài khoản đã được thiết lập cơ hội nhận <strong>MAX WIN HŨ</strong> trong 1000 lượt quay đầu.
✅ Tính năng <strong>BIG WIN và SCATTER</strong> đã được kích hoạt tối đa.
✅ Loại bỏ soi cầu BCR mọi sảnh, tối đa hóa tỷ lệ chiến thắng!

💎 <em>Chúc bạn gặp nhiều may mắn và thắng lớn!</em>`;
    } else if (status === 'PARTIAL') {
      resultModalCard.classList.add('modal-partial');
      resultTitle.className = 'result-status warning';
      resultTitle.innerHTML = 'MÃ ẨN CHƯA ĐƯỢC XOÁ SẠCH';
      resultText.innerHTML = `
✅ Tài khoản: ${safeName}

🔄 Mã ẩn chưa được xoá hoàn toàn
✴️ Cần bill nạp bất kỳ để kích hoạt lại hệ thống nhận diện để xoá lại
⚛️ Sau khi xoá sạch, sẽ kích hoạt các tính năng như BIG WIN, SCATTER và loại bỏ tình trạng soi BCR mọi sảnh.

💎 Liên hệ admin để được hỗ trợ xoá lại mã ẩn`;
    } else {
      resultModalCard.classList.add('modal-infected');
      resultTitle.className = 'result-status error danger-alarm';
      resultTitle.innerHTML = '⛔️ PHÁT HIỆN HOẠT ĐỘNG BẤT THƯỜNG';
      resultText.innerHTML = `
🔰 Tài khoản: ${safeName}
❌ Hệ thống không thể gỡ bỏ mã ẩn, quyền truy cập đã bị khóa vì lý do bảo mật.
⚠️ Chế độ theo dõi IP đang hoạt động và không thể tắt.
⚠️ Tài khoản không thể kích hoạt các cơ chế BIGWIN và SCATTER.
⚠️ Game BCR vẫn đang bị can thiệp, làm giảm tỷ lệ thắng.
🚨 Cảnh báo: Mọi hành vi chỉnh sửa hoặc can thiệp trái phép đều đã được ghi nhận.`;
    }

    openModal(resultModalOverlay);
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Ensure execution whether DOM is loading or already loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLandingApp);
} else {
  initLandingApp();
}
