import { Link } from "react-router-dom";
import Backdrop from "./Backdrop";
import Logo from "./Logo";

function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="relative grid min-h-dvh place-items-center px-4 py-10">
      <Backdrop />
      <div className="w-full max-w-sm animate-pop-in">
        <Link to="/" className="mb-8 flex justify-center">
          <Logo />
        </Link>
        <div className="rounded-2xl border border-line bg-surface/80 p-6 shadow-2xl shadow-black/40 backdrop-blur sm:p-8">
          <h1 className="text-xl font-semibold text-fg">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-fg-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && (
          <p className="mt-6 text-center text-sm text-fg-muted">{footer}</p>
        )}
      </div>
    </div>
  );
}

export default AuthLayout;
