import "@testing-library/jest-dom";
import "jest-location-mock";

import { TextEncoder, TextDecoder } from "util";

(globalThis as any).TextEncoder = TextEncoder;
(globalThis as any).TextDecoder = TextDecoder;


(globalThis as any).fetch = jest.fn((url?: string) => {
  return Promise.resolve({
    ok: true,
    json: async () => {
      if (url?.includes("absences")) return [];
      if (url?.includes("users")) return { displayName: "Test User" };
      return [];
    },
  });
});

(globalThis as any).alert = jest.fn();
