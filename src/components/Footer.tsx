export function Footer() {
  return (
    <footer className="border-t-2 border-[color:var(--color-borde)] bg-[color:var(--color-fondo-suave)] px-4 py-4">
      <nav aria-label="Información legal">
        <ul className="flex flex-col gap-1 sm:flex-row sm:gap-6">
          <li>
            <a href="#/aviso-legal">Aviso Legal</a>
          </li>
          <li>
            <a href="#/privacidad">Política de Privacidad</a>
          </li>
        </ul>
      </nav>
      <p className="mt-2 text-sm text-[color:var(--color-texto-suave)]">
        El Aviso Legal y la Política de Privacidad son textos orientativos y no constituyen
        asesoramiento jurídico.
      </p>
    </footer>
  );
}
