export default {
  type: 'admin',
  routes: [
    // Admin API routes for keyword management
    {
      method: 'GET',
      path: '/keywords',
      handler: 'keyword.find',
      config: {
        policies: [
          'admin::isAuthenticatedAdmin',
        ],
      },
    },
    {
      method: 'GET',
      path: '/keywords/stats',
      handler: 'keyword.getStats',
      config: {
        policies: [
          'admin::isAuthenticatedAdmin',
        ],
      },
    },
    {
      method: 'GET',
      path: '/keywords/:id',
      handler: 'keyword.findOne',
      config: {
        policies: [
          'admin::isAuthenticatedAdmin',
        ],
      },
    },
    {
      method: 'POST',
      path: '/keywords',
      handler: 'keyword.create',
      config: {
        policies: [
          'admin::isAuthenticatedAdmin',
        ],
      },
    },
    {
      method: 'PUT',
      path: '/keywords/:id',
      handler: 'keyword.update',
      config: {
        policies: [
          'admin::isAuthenticatedAdmin',
        ],
      },
    },
    {
      method: 'DELETE',
      path: '/keywords/:id',
      handler: 'keyword.delete',
      config: {
        policies: [
          'admin::isAuthenticatedAdmin',
        ],
      },
    },
    {
      method: 'POST',
      path: '/keywords/bulk-delete',
      handler: 'keyword.bulkDelete',
      config: {
        policies: [
          'admin::isAuthenticatedAdmin',
        ],
      },
    },
  ],
};