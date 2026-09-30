import 'vitest';

declare module 'vitest' {
  interface Assertion<R = unknown> {
    toHaveNoViolations(): R;
  }
  interface AsymmetricMatchersContaining {
    toHaveNoViolations(): void;
  }
}
