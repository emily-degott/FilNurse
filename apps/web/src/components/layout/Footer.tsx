import { Link } from 'react-router-dom';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row">
        <span>© {year} FilNurse</span>
        <div className="flex items-center gap-4">
          <Link to="/service" className="hover:text-foreground">
            Leistungen
          </Link>
          <Link to="/pricing" className="hover:text-foreground">
            Preise
          </Link>
          <Link to="/impressum" className="hover:text-foreground">
            Impressum
          </Link>
          <Link to="/datenschutz" className="hover:text-foreground">
            Datenschutz
          </Link>
          <a href="mailto:kontakt@filnurse.example" className="hover:text-foreground">
            Kontakt
          </a>
        </div>
      </div>
    </footer>
  );
}
