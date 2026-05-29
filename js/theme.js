/**
 * THEME.JS - SECURE LIGHT/DARK PERSISTENT THEME SWITCHER
 * Managed immediately in the document head to avoid Flash of Unstyled Theme (FOUT).
 */
(function () {
  // Read persistent local cache or system default preference
  const savedTheme = localStorage.getItem('theme');
  let activeTheme = 'dark'; // Default cybersecurity dark theme
  if (savedTheme) {
    activeTheme = savedTheme;
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    activeTheme = 'light';
  }
  // Set attribute immediately on the html element (prevents unstyled flashes)
  document.documentElement.setAttribute('data-theme', activeTheme);
})();
// Set up event listeners once DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;
  // Add click listener to trigger state transition
  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    // Apply state change
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('theme', nextTheme);
    
    // Set screen reader notification status
    const screenReaderText = nextTheme === 'dark' ? 'Dark theme enabled' : 'Light theme enabled';
    themeToggle.setAttribute('aria-label', `Toggle dark/light theme. Currently ${nextTheme} mode.`);
    
    // Set dynamic focus outline
    themeToggle.blur();
    themeToggle.focus();
  });
});

