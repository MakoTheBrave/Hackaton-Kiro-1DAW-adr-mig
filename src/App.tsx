import { useEffect, type ReactNode } from 'react';
import { Layout } from './components/Layout';
import { coincidirRuta, navegar, useHashRoute } from './lib/hashRouter';
import EntidadPage from './pages/EntidadPage';
import DonantesPage from './pages/DonantesPage';
import DonanteNuevoPage from './pages/DonanteNuevoPage';
import DonacionesPage from './pages/DonacionesPage';
import DonacionNuevaPage from './pages/DonacionNuevaPage';
import CertificadoPage from './pages/CertificadoPage';
import AvisoLegalPage from './pages/AvisoLegalPage';
import PrivacidadPage from './pages/PrivacidadPage';

// Páginas provisionales: cada tarea posterior sustituye la suya por la página real.
function PaginaProvisional({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{titulo}</h1>
      {children ?? <p>Esta sección está en construcción.</p>}
    </>
  );
}

function NoEncontrada() {
  return (
    <PaginaProvisional titulo="Página no encontrada">
      <p>
        La dirección solicitada no existe. <a href="#/donantes">Volver al inicio</a>.
      </p>
    </PaginaProvisional>
  );
}

interface Ruta {
  patron: string;
  pagina: (parametros: Record<string, string>) => ReactNode;
}

const RUTAS: readonly Ruta[] = [
  { patron: '/entidad', pagina: () => <EntidadPage /> },
  { patron: '/donantes', pagina: () => <DonantesPage /> },
  { patron: '/donantes/nuevo', pagina: () => <DonanteNuevoPage /> },
  { patron: '/donaciones', pagina: () => <DonacionesPage /> },
  { patron: '/donaciones/nueva', pagina: () => <DonacionNuevaPage /> },
  { patron: '/certificados/:donacionId', pagina: () => <CertificadoPage /> },
  { patron: '/aviso-legal', pagina: () => <AvisoLegalPage /> },
  { patron: '/privacidad', pagina: () => <PrivacidadPage /> },
];

export default function App() {
  const { ruta } = useHashRoute();

  // La raíz redirige al listado de donantes sin añadir una entrada al historial.
  useEffect(() => {
    if (ruta === '/') navegar('/donantes', { reemplazar: true });
  }, [ruta]);

  let contenido: ReactNode = null;
  if (ruta !== '/') {
    contenido = <NoEncontrada />;
    for (const { patron, pagina } of RUTAS) {
      const parametros = coincidirRuta(patron, ruta);
      if (parametros) {
        contenido = pagina(parametros);
        break;
      }
    }
  }

  return <Layout>{contenido}</Layout>;
}
