import '@testing-library/jest-dom/vitest';
import {vi} from 'vitest';

if (!window.scrollTo) {
  window.scrollTo = vi.fn();
} else {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
}
