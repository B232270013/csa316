const rules = {
  'no-unused-vars': ['error', {args:'none'}],
  'no-undef': 'error',
  eqeqeq: 'error',
  'no-var': 'error',
  curly: ['error', 'all'],
};

export default [
  {
    files: ['src/**/*.js', 'test/**/*.js', 'tools/**/*.cjs'],
    languageOptions: {ecmaVersion:2024, sourceType:'commonjs', globals:{
      require:'readonly', module:'readonly', process:'readonly', console:'readonly', URL:'readonly',
      __dirname:'readonly', setTimeout:'readonly', clearTimeout:'readonly', fetch:'readonly', AbortSignal:'readonly',
    }},
    rules,
  },
  {
    files: ['public/**/*.js'],
    languageOptions: {ecmaVersion:2024, sourceType:'script', globals:{
      document:'readonly', fetch:'readonly', FormData:'readonly',
    }},
    rules,
  },
];
