import 'vitest';
import type { AxeMatchers } from 'vitest-axe/matchers';

declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- ampliación de tipos de vitest-axe
  interface Assertion extends AxeMatchers {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- ampliación de tipos de vitest-axe
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}