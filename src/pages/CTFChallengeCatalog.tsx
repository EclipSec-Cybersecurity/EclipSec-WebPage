import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Terminal, User } from 'lucide-react';
import { NAV_ROUTES } from '../config/site';
import { isLoggedIn } from '../services/auth';
import { useChallengeCatalog } from '../hooks/useCtfCatalog';
import { CtfPageShell } from '../components/ctf/CtfPageShell';
import { ChallengeCatalogCard } from '../components/ctf/ChallengeCatalogCard';
import { CtfEmptyState, CtfErrorState, CtfLoadingState } from '../components/ctf/CtfStateViews';
import { Badge, buttonClasses } from '../components/ui';

const CTFChallengeCatalog = () => {
  const { challenges, loading, error, reload } = useChallengeCatalog();
  const loggedIn = isLoggedIn();

  return (
    <CtfPageShell>
      <header className="flex flex-wrap items-center justify-between border-b border-[var(--ctf-border-support)] pb-4 mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 border-2 border-[var(--ctf-accent)] rounded-lg">
            <Shield className="w-5 h-5 text-[var(--ctf-accent)]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-widest uppercase text-[var(--ctf-text-primary)]">
                CTF CHALLENGES
              </h1>
              <Badge variant="accent">CTF ARENA</Badge>
            </div>
            <p className="text-xs text-[var(--ctf-text-support)]">Challenges disponibles</p>
          </div>
        </div>

        <nav aria-label="Navegación del catálogo" className="flex flex-wrap items-center gap-2">
          <Link to={NAV_ROUTES.ctf} className={buttonClasses('ctf-ghost', 'sm')}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Portal CTF
          </Link>
          {loggedIn && (
            <>
              <Link to={NAV_ROUTES.ctfLobby} className={buttonClasses('ctf-ghost', 'sm')}>
                <Terminal className="w-4 h-4" aria-hidden="true" /> Lobby
              </Link>
              <Link to={NAV_ROUTES.ctfProfile} className={buttonClasses('ctf-ghost', 'sm')}>
                <User className="w-4 h-4" aria-hidden="true" /> Perfil
              </Link>
            </>
          )}
        </nav>
      </header>

      {loading ? (
        <CtfLoadingState message="Cargando challenges..." cards={4} />
      ) : error ? (
        <CtfErrorState message="No fue posible cargar los challenges." onRetry={reload} />
      ) : challenges.length === 0 ? (
        <CtfEmptyState
          title="Aún no hay challenges disponibles"
          hint="Vuelve pronto: el catálogo se publica a medida que los challenges quedan listos."
        />
      ) : (
        <section aria-label="Catálogo de challenges" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {challenges.map((challenge) => (
            <ChallengeCatalogCard key={challenge.id} challenge={challenge} />
          ))}
        </section>
      )}

      <p className="mt-8 text-sm text-[var(--ctf-text-support)] leading-relaxed prose-measure">
        Explora los challenges disponibles, inicia su entorno local mediante la EclipSec CLI o
        accede al detalle de cada reto para abrir su laboratorio web y validar la flag contra el
        servidor.
      </p>
    </CtfPageShell>
  );
};

export default CTFChallengeCatalog;
