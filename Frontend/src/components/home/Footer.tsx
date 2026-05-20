import type { FC } from "react";

const Footer: FC = () => {
  return (
    <footer
      id="contact"
      className="mx-auto mt-6 max-w-7xl px-4 pb-10 pt-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-[32px] border border-white/80 bg-white/82 px-6 py-7 shadow-[0_24px_80px_-52px_rgba(15,23,42,0.4)] backdrop-blur sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-md space-y-4">
            <p className="text-sm leading-7 text-slate-600">
              Resumix is a polished career toolkit for resume creation, ATS scoring,
              skill planning, and interview preparation.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-500">
                Product
              </p>
              <div className="flex flex-col gap-2 text-sm text-slate-600">
                <a href="#features">Features</a>
                <a href="#showcase">Showcase</a>
                <a href="#testimonials">Testimonials</a>
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-500">
                Contact
              </p>
              <div className="flex flex-col gap-2 text-sm text-slate-600">
                <a href="mailto:bhushandhok99@gmail.com">bhushandhok99@gmail.com</a>
                <a href="https://github.com/BhushanVDhok" target="_blank" rel="noreferrer">
                  GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/bhushan-dhok-667324325/"
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Copyright © 2026 Resumix. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
