const baseConfig = {
  preset: 'jest-expo',
  roots: ['<rootDir>/src'],
  moduleNameMapper: {
    '.svg': '<rootDir>/svg-mock.js',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};

export const projects = [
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
];
