/**
 * LIFF App: Tutor Registration
 * English Mania - Identity Verification System
 */

// Configuration
const CONFIG = {
  // TODO: Replace with your LIFF ID from LINE Developers Console
  liffId: '2008644164-1XYEX39W',

  // API endpoint (Cloudflare Worker)
  apiEndpoint: 'https://api.englishmania.co.th/register'
};

// State
let profile = null;

// DOM Elements
const screens = {
  loading: document.getElementById('loading'),
  loginRequired: document.getElementById('login-required'),
  registrationForm: document.getElementById('registration-form'),
  success: document.getElementById('success'),
  error: document.getElementById('error')
};

const elements = {
  profilePicture: document.getElementById('profile-picture'),
  profileName: document.getElementById('profile-name'),
  lineId: document.getElementById('line-id'),
  registerBtn: document.getElementById('register-btn'),
  closeBtn: document.getElementById('close-btn'),
  retryBtn: document.getElementById('retry-btn'),
  errorMessage: document.getElementById('error-message'),
  successName: document.getElementById('success-name'),
  btnText: document.querySelector('.btn-text'),
  btnLoader: document.querySelector('.btn-loader')
};

/**
 * Show specific screen
 */
function showScreen(screenName) {
  Object.values(screens).forEach(screen => screen.classList.remove('active'));
  screens[screenName].classList.add('active');
}

/**
 * Initialize LIFF
 */
async function initializeLiff() {
  try {
    await liff.init({ liffId: CONFIG.liffId });

    if (!liff.isLoggedIn()) {
      showScreen('loginRequired');
      return;
    }

    // Get user profile
    profile = await liff.getProfile();

    // Display profile
    elements.profilePicture.src = profile.pictureUrl || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em" font-size="40"%3E👤%3C/text%3E%3C/svg%3E';
    elements.profileName.textContent = profile.displayName;
    elements.lineId.textContent = `LINE ID: ${profile.userId.substring(0, 8)}...`;

    showScreen('registrationForm');

  } catch (error) {
    console.error('LIFF initialization failed:', error);
    showError('ไม่สามารถเชื่อมต่อกับ LINE ได้');
  }
}

/**
 * Register tutor
 */
async function registerTutor() {
  if (!profile) {
    showError('ไม่พบข้อมูลผู้ใช้');
    return;
  }

  // Show loading
  elements.registerBtn.disabled = true;
  elements.btnText.classList.add('hidden');
  elements.btnLoader.classList.remove('hidden');

  try {
    const response = await fetch(CONFIG.apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId: profile.userId,
        displayName: profile.displayName,
        pictureUrl: profile.pictureUrl,
        statusMessage: profile.statusMessage
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'เกิดข้อผิดพลาดในการลงทะเบียน');
    }

    // Success
    elements.successName.textContent = profile.displayName;
    showScreen('success');

  } catch (error) {
    console.error('Registration failed:', error);
    showError(error.message || 'ไม่สามารถลงทะเบียนได้ กรุณาลองใหม่อีกครั้ง');

    // Reset button
    elements.registerBtn.disabled = false;
    elements.btnText.classList.remove('hidden');
    elements.btnLoader.classList.add('hidden');
  }
}

/**
 * Show error screen
 */
function showError(message) {
  elements.errorMessage.textContent = message;
  showScreen('error');
}

/**
 * Close LIFF window
 */
function closeLiff() {
  liff.closeWindow();
}

/**
 * Retry registration
 */
function retry() {
  showScreen('registrationForm');
  elements.registerBtn.disabled = false;
  elements.btnText.classList.remove('hidden');
  elements.btnLoader.classList.add('hidden');
}

// Event Listeners
elements.registerBtn.addEventListener('click', registerTutor);
elements.closeBtn.addEventListener('click', closeLiff);
elements.retryBtn.addEventListener('click', retry);

// Initialize on load
window.addEventListener('load', initializeLiff);
