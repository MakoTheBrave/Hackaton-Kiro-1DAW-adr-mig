import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { anunciar, useAnuncio } from '../lib/announcer';
import { useHashRoute } from '../lib/hashRouter';
import { useAppState } from '../state/AppStateContext';
import { ConfirmDialog } from './ConfirmDialog';
import { Footer } from './Footer';
import { LiveRegion } from './LiveRegion';
import { LogoEntidad } from './LogoEntidad';

const NOMBRE_APP = 'Certificados de donaciones ONG';

const ENLACES = [
  { destino: '/entidad', texto: 'Entidad' },
  { destino: '/donantes', texto: 'Donantes' },
  { destino: '/donaciones', texto: 'Donaciones' },
] as const;

const MENSAJES_CARGA = {
  datos_invalidos:
    'Los datos guardados en el navegador no eran válidos y se han cargado los datos de demostración.',
  almacen_no_disponible:
    'El almacenamiento del navegador no está disponible. La aplicación funciona con los datos en memoria y no se conservarán al cerrarla.',
} as const;

const MENSAJES_GUARDADO = {
  no_disponible:
    'No se han podido guardar los cambios porque el almacenamiento del navegador no está disponible. Los datos solo se conservan en memoria.',
  cuota:
    'No se han podido guardar los cambios porque el almacenamiento del navegador está lleno. Los datos solo se conservan en memoria.',
} as const;

function estaActivo(destino: string, ruta: string): boolean {
  return ruta === destino || ruta.startsWith(`${destino}/`);
}

export function Layout({ children }: { children: ReactNode }) {
  const { ruta } = useHashRoute();
  const { avisoCarga, falloGuardado, despachar } = useAppState();
  const [confirmando, setConfirmando] = useState(false);
  const anuncio = useAnuncio();
  const principal = useRef<HTMLElement>(null);
  const primeraVista = useRef(true);

  // Al cambiar de vista se actualiza el título del documento y se mueve el foco
  // al contenido, para que lectores de pantalla y teclado noten el cambio.
  useEffect(() => {
    const h1 = principal.current?.querySelector('h1')?.textContent?.trim();
    document.title = h1 ? `${h1} · ${NOMBRE_APP}` : NOMBRE_APP;
    if (primeraVista.current) {
      primeraVista.current = false;
      return;
    }
    principal.current?.focus();
  }, [ruta]);

  function restaurar() {
    despachar({ tipo: 'demo/restaurar' });
    setConfirmando(false);
    anunciar('Se han restaurado los datos de demo sintéticos.');
  }

  // El enlace "#contenido" no puede usar el hash real: lo ocuparía el enrutador.
  function saltarAlContenido(evento: MouseEvent<HTMLAnchorElement>) {
    evento.preventDefault();
    principal.current?.focus();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido"
        onClick={saltarAlContenido}
        className="sr-only no-print focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:bg-white focus:p-3"
      >
        Saltar al contenido
      </a>
      <header className="bg-[color:var(--color-primario)] px-4 py-3 text-[color:var(--color-sobre-primario)]">
        <div className="flex items-center gap-3">
          {/* Fondo blanco circular: el logotipo mantiene su contraste sobre la barra de color. */}
          <LogoEntidad tamano={48} className="shrink-0 rounded-full bg-white" />
          <div>
            <p className="text-lg font-bold">{NOMBRE_APP}</p>
            <p className="text-sm">Datos de demostración sintéticos: no corresponden a personas ni entidades reales.</p>
          </div>
        </div>
        <nav aria-label="Principal" className="mt-2">
          <ul className="flex flex-wrap gap-x-4">
            {ENLACES.map((enlace) => (
              <li key={enlace.destino}>
                <a
                  href={`#${enlace.destino}`}
                  aria-current={estaActivo(enlace.destino, ruta) ? 'page' : undefined}
                  className="text-[color:var(--color-sobre-primario)] aria-[current=page]:font-bold"
                >
                  {enlace.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {avisoCarga ? (
        <div role="alert" className="no-print border-b-2 border-[color:var(--color-error)] p-3 font-semibold text-[color:var(--color-error)]">
          {MENSAJES_CARGA[avisoCarga]}
        </div>
      ) : null}
      {falloGuardado ? (
        <div role="alert" className="no-print border-b-2 border-[color:var(--color-error)] p-3 font-semibold text-[color:var(--color-error)]">
          {MENSAJES_GUARDADO[falloGuardado]}
        </div>
      ) : null}

      <main id="contenido" ref={principal} tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        {children}
      </main>
      <div className="no-print mx-auto w-full max-w-5xl px-4 pb-4">
        <button
          type="button"
          onClick={() => setConfirmando(true)}
          className="min-h-11 min-w-11 rounded border-2 border-[color:var(--color-secundario)] bg-white px-4 py-2 font-semibold text-[color:var(--color-secundario)]"
        >
          Restaurar datos de demo sintéticos
        </button>
      </div>
      {confirmando ? (
        <ConfirmDialog
          titulo="Restaurar datos de demo sintéticos"
          descripcion="Se reemplazarán todos los datos guardados (entidad, donantes y donaciones) por los datos de demostración. Esta acción no se puede deshacer."
          textoConfirmar="Confirmar"
          textoCancelar="Cancelar"
          onConfirmar={restaurar}
          onCancelar={() => setConfirmando(false)}
        />
      ) : null}
      <LiveRegion mensaje={anuncio} />
      <Footer />
    </div>
  );
}
