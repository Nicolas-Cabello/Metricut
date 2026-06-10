// Detects if we are running inside Electron (file:// protocol) or in a browser (http://)
// In Electron production mode, we need the full URL to the backend sidecar
const isElectron = window.location.protocol === 'file:';

export const API_BASE = isElectron ? 'http://127.0.0.1:8000' : '';

export function apiUrl(path) {
  return `${API_BASE}${path}`;
}

export function getInstallDate() {
  let installDateStr = localStorage.getItem('metricut_install_date');
  if (!installDateStr) {
    installDateStr = new Date().toISOString();
    localStorage.setItem('metricut_install_date', installDateStr);
  }
  return new Date(installDateStr);
}

export function checkExpired() {
  const installDate = getInstallDate();
  const limitDate = new Date(installDate.getTime() + 7 * 24 * 60 * 60 * 1000);
  return new Date() >= limitDate;
}

// Hecho por: Nicolás Cabello Alonso

