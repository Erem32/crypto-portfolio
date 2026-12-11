import Backdrop from "../ui/Backdrop";
import { ButtonLink } from "../ui/Button";

export default function PageNotFound() {
  return (
    <div className="relative grid min-h-dvh place-items-center px-4 text-center">
      <Backdrop />
      <div className="animate-pop-in">
        <p className="num text-7xl font-semibold text-fg-subtle">404</p>
        <h1 className="mt-4 text-xl font-semibold text-fg">Page not found</h1>
        <p className="mt-2 text-sm text-fg-muted">
          The page you’re looking for doesn’t exist or has moved.
        </p>
        <ButtonLink to="/" className="mt-8">
          Go home
        </ButtonLink>
      </div>
    </div>
  );
}
