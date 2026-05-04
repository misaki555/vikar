module.exports = {
  testEnvironment: "jsdom",
  testEnvironmentOptions: {
    url: "http://localhost/",
  },
  testMatch: ["<rootDir>/src/**/*.test.ts?(x)"],

  // Kører før tests/imports (TextEncoder osv.)
  setupFiles: ["<rootDir>/jest.polyfills.cjs"],

  // Kører efter test framework er loaded
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],

  transform: {
    "^.+\\.(ts|tsx)$": [
      "ts-jest",
      {
        tsconfig: "<rootDir>/tsconfig.jest.json",
        diagnostics: false,
      },
    ],
  },

  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json"],
};
