export default [
  {
    method: 'GET',
    path: '/keywords/search',
    handler: 'keyword.find',
    config: {
      policies: [],
    },
  },
];
