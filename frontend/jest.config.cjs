module.exports = {
    preset: "ts-jest",
    testEnvironment: "jsdom",
    testMatch: ["<rootDir>/src/**/*.test.ts?(x)"],
    setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
    "setupFiles": ["<rootDir>/src/setupTests.ts"]

    globals: {
        "ts-jest": {
            tsconfig: "<rootDir>/tsconfig.jest.json",
            diagnostics: false
        }
    }
};
