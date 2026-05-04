module.exports = {
    testEnvironment: "jsdom",
    testEnvironmentOptions: {
        url: "http://localhost/",
    },
    testMatch: ["<rootDir>/src/**/*.test.ts?(x)"],
<<<<<<< HEAD

    setupFilesAfterEnv: ["<rootDir>/src/setupTests.ts"],

    globals: {
        "ts-jest": {
            tsconfig: "<rootDir>/tsconfig.jest.json",
            diagnostics: false
        }
    }
=======
    setupFiles: ["<rootDir>/jest.polyfills.cjs"],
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
>>>>>>> 15e8537 (Add Jest setup and tests for HomePage and FrontPage)
};
