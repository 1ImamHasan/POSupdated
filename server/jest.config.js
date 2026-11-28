module.exports = {
  testEnvironment: 'node',
  testTimeout: 15000,
  detectOpenHandles: true,
  collectCoverageFrom: [
    'features/**/*.js',
    'utils/**/*.js',
    'middleware/**/*.js',
    '!**/node_modules/**',
    '!**/tests/**',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'clover'],
};
