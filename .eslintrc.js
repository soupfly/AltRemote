module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // React Navigation's headerRight/headerLeft options are render callbacks, not
    // component types, so defining them inline is fine.
    'react/no-unstable-nested-components': ['warn', { allowAsProps: true }],
  },
  overrides: [
    {
      files: ['jest.setup.js', '__tests__/**'],
      env: { jest: true },
    },
  ],
};
