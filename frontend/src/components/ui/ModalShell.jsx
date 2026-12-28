import { useEffect } from 'react';

export default function ModalShell({ title, onClose, children }) {
  useEffect(() => {
    if (!onClose) return undefined;
    const closeOnEscape = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4 backdrop-blur-sm"
    >
      <div className="glass-card w-full max-w-md animate-pop-in p-6">{children}</div>
    </div>
  );
}
