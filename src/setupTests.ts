import '@testing-library/jest-dom/vitest';
import { expect } from 'vitest';
import * as matchersAxe from 'vitest-axe/matchers';

// Registra `toHaveNoViolations` para las comprobaciones de accesibilidad.
expect.extend(matchersAxe);