const moduleNameMapper = {
  '.svg': '<rootDir>/svg-mock.js',
  '^@/(.*)$': '<rootDir>/src/$1',
};

const baseConfig = {
  preset: 'jest-expo',
  rootDir: __dirname,
  moduleNameMapper,
  roots: ['<rootDir>/src'],
};

module.exports = {
  projects: [
    {
      ...baseConfig,
      displayName: 'unit',
      testMatch: ['<rootDir>/src/**/*.spec.ts'],
    },
    {
      ...baseConfig,
      displayName: 'screens',
      setupFiles: ['react-native-gesture-handler/jestSetup.js'],
      setupFilesAfterEnv: ['./jest.setup.screens.js'],
      testMatch: ['<rootDir>/src/**/*.spec.tsx'],
    },
  ],
};
