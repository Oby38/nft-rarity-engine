/** @type {import('jest').Config} */
module.exports = {
  projects: [
    {
      displayName: "unit",
      testEnvironment: "node",
      testMatch: ["<rootDir>/tests/unit/**/*.test.ts"],
      transform: { "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.pipeline.json" }] },
      moduleNameMapper: { "^@/(.*)$": "<rootDir>/$1", "^@lib/(.*)$": "<rootDir>/lib/$1" },
    },
    {
      displayName: "integration",
      testEnvironment: "node",
      testMatch: ["<rootDir>/tests/integration/**/*.test.ts"],
      transform: { "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.pipeline.json" }] },
      moduleNameMapper: { "^@/(.*)$": "<rootDir>/$1", "^@lib/(.*)$": "<rootDir>/lib/$1" },
      globalSetup: "<rootDir>/tests/integration/setup.ts",
      globalTeardown: "<rootDir>/tests/integration/teardown.ts",
    },
  ],
  collectCoverageFrom: ["pipeline/**/*.ts", "lib/**/*.ts", "app/api/**/*.ts"],
};
