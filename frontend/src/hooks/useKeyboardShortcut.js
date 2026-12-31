import { useEffect } from 'react';

export const useKeyboardShortcut = (key, callback, options = {}) => {
  const { metaOrCtrl = false, enabled = true } = options;

  useEffect(() => {
    if (!enabled) return undefined;

    const handleKeyDown = (event) => {
      const matchesKey = event.key.toLowerCase() === key.toLowerCase();
      if (!matchesKey) return;

      if (metaOrCtrl && !(event.metaKey || event.ctrlKey)) return;

      if (!metaOrCtrl) {
        const tag = event.target?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || event.target?.isContentEditable) {
          return;
        }
      }

      event.preventDefault();
      callback(event);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [key, callback, metaOrCtrl, enabled]);
};
