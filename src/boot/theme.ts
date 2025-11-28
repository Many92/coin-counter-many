import { defineBoot } from '#q-app/wrappers';

// Initialize a simple theme system using a 'theme--dark' class on <html>
// This boot only sets the initial state. Use `useTheme` composable for runtime
// control in components.

export default defineBoot(() => {
    try {
        const saved = localStorage.getItem('app-theme') || 'light';
        if (saved === 'dark') {
            document.documentElement.classList.add('theme--dark');
        } else {
            document.documentElement.classList.remove('theme--dark');
        }
    } catch {
        // ignore (e.g., SSR or strict environments)
    }
});
