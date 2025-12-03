export const Footer = () => (
  <footer className="border-t border-white/5 bg-slate-950/70">
    <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
      <p>© {new Date().getFullYear()} LumenDays. Crafted for meaningful relationships.</p>
      <div className="flex flex-wrap gap-4">
        <a href="#privacy" className="hover:text-white">
          Privacy
        </a>
        <a href="#security" className="hover:text-white">
          Security
        </a>
        <a href="#support" className="hover:text-white">
          Support
        </a>
      </div>
    </div>
  </footer>
);
