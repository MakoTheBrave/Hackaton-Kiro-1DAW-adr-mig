import logo from '../assets/logo-entidad.svg';

/** Logotipo local de la entidad (recurso empaquetado por Vite, sin peticiones externas). */
export function LogoEntidad({ tamano, className }: { tamano: number; className?: string }) {
  return (
    <img
      src={logo}
      alt="Logotipo oficial de Fundación Horizonte Verde"
      width={tamano}
      height={tamano}
      className={className}
    />
  );
}
