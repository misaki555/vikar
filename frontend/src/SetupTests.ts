import "@testing-library/jest-dom";

// Polyfill for Node (fixes react-router issues)
import { TextEncoder, TextDecoder } from "util";

(global as any).TextEncoder = TextEncoder;
(global as any).TextDecoder = TextDecoder;
