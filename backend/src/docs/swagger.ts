import swaggerJsdoc from 'swagger-jsdoc'

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Mantra API',
      version: '1.0.0',
      description: 'REST API for the Mantra financial tracking application',
    },
    servers: [{ url: '/api/v1', description: 'API v1' }],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'access_token',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string', format: 'email' },
            fullName: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            name: { type: 'string', maxLength: 100 },
            type: { type: 'string', enum: ['income', 'expense'] },
            colour: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
            icon: { type: 'string' },
            isSystem: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Transaction: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            categoryId: { type: 'string', format: 'uuid' },
            category: { $ref: '#/components/schemas/Category' },
            type: { type: 'string', enum: ['income', 'expense'] },
            amountPence: { type: 'integer', minimum: 1, description: 'Amount in pence (GBP × 100)' },
            currency: { type: 'string', minLength: 3, maxLength: 3, example: 'GBP' },
            description: { type: 'string', maxLength: 255 },
            notes: { type: 'string', nullable: true },
            transactionDate: { type: 'string', format: 'date' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        DashboardSummary: {
          type: 'object',
          properties: {
            totalIncomePence: { type: 'integer', description: 'Total income in pence' },
            totalExpensesPence: { type: 'integer', description: 'Total expenses in pence' },
            netPence: { type: 'integer', description: 'Net balance in pence (income − expenses)' },
            transactionCount: { type: 'integer' },
          },
        },
        SpendingByCategory: {
          type: 'object',
          properties: {
            categoryId: { type: 'string', format: 'uuid' },
            categoryName: { type: 'string' },
            colour: { type: 'string' },
            totalPence: { type: 'integer' },
            percentageOfTotal: { type: 'number', format: 'float' },
          },
        },
        ApiSuccess: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: {},
            message: { type: 'string' },
          },
        },
        ApiError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string' },
            details: { type: 'array', items: { type: 'string' } },
          },
        },
      },
      responses: {
        Unauthorized: {
          description: 'Authentication required',
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ApiError' } },
          },
        },
        NotFound: {
          description: 'Resource not found',
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ApiError' } },
          },
        },
        Forbidden: {
          description: 'Forbidden — e.g. attempting to modify a system category',
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ApiError' } },
          },
        },
        ValidationError: {
          description: 'Validation failed',
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ApiError' } },
          },
        },
      },
    },
    security: [{ cookieAuth: [] }],
    paths: {
      // ── Auth ──────────────────────────────────────────────────────────────
      '/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password', 'fullName'],
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string', minLength: 8 },
                    fullName: { type: 'string', minLength: 1, maxLength: 255 },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'User created. Access token set in httpOnly cookie.',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiSuccess' },
                      { properties: { data: { $ref: '#/components/schemas/User' } } },
                    ],
                  },
                },
              },
            },
            409: { description: 'Email already in use', content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiError' } } } },
            422: { $ref: '#/components/responses/ValidationError' },
          },
        },
      },
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Log in with email and password',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Login successful. Access token set in httpOnly cookie.',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiSuccess' },
                      { properties: { data: { $ref: '#/components/schemas/User' } } },
                    ],
                  },
                },
              },
            },
            401: { description: 'Invalid credentials', content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiError' } } } },
            422: { $ref: '#/components/responses/ValidationError' },
          },
        },
      },
      '/auth/logout': {
        post: {
          tags: ['Auth'],
          summary: 'Log out the current user',
          responses: {
            200: { description: 'Logged out. Cookie cleared.' },
          },
        },
      },
      '/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Get the currently authenticated user',
          responses: {
            200: {
              description: 'Current user',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiSuccess' },
                      { properties: { data: { $ref: '#/components/schemas/User' } } },
                    ],
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
      },
      // ── Categories ────────────────────────────────────────────────────────
      '/categories': {
        get: {
          tags: ['Categories'],
          summary: 'List all categories for the authenticated user',
          responses: {
            200: {
              description: 'List of categories',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiSuccess' },
                      { properties: { data: { type: 'array', items: { $ref: '#/components/schemas/Category' } } } },
                    ],
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
        post: {
          tags: ['Categories'],
          summary: 'Create a new category',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'type'],
                  properties: {
                    name: { type: 'string', maxLength: 100 },
                    type: { type: 'string', enum: ['income', 'expense'] },
                    colour: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$', default: '#6366F1' },
                    icon: { type: 'string', maxLength: 50, default: 'tag' },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Category created',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiSuccess' },
                      { properties: { data: { $ref: '#/components/schemas/Category' } } },
                    ],
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
            422: { $ref: '#/components/responses/ValidationError' },
          },
        },
      },
      '/categories/{id}': {
        put: {
          tags: ['Categories'],
          summary: 'Update a category',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    name: { type: 'string', maxLength: 100 },
                    colour: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
                    icon: { type: 'string', maxLength: 50 },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Updated category', content: { 'application/json': { schema: { allOf: [{ $ref: '#/components/schemas/ApiSuccess' }, { properties: { data: { $ref: '#/components/schemas/Category' } } }] } } } },
            401: { $ref: '#/components/responses/Unauthorized' },
            403: { $ref: '#/components/responses/Forbidden' },
            404: { $ref: '#/components/responses/NotFound' },
            422: { $ref: '#/components/responses/ValidationError' },
          },
        },
        delete: {
          tags: ['Categories'],
          summary: 'Delete a category (soft delete)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: {
            200: { description: 'Category deleted' },
            401: { $ref: '#/components/responses/Unauthorized' },
            403: { $ref: '#/components/responses/Forbidden' },
            404: { $ref: '#/components/responses/NotFound' },
          },
        },
      },
      // ── Transactions ──────────────────────────────────────────────────────
      '/transactions': {
        get: {
          tags: ['Transactions'],
          summary: 'List transactions (paginated, filterable)',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, maximum: 100 } },
            { name: 'type', in: 'query', schema: { type: 'string', enum: ['income', 'expense'] } },
            { name: 'categoryId', in: 'query', schema: { type: 'string', format: 'uuid' } },
            { name: 'from', in: 'query', schema: { type: 'string', format: 'date', example: '2024-03-01' } },
            { name: 'to', in: 'query', schema: { type: 'string', format: 'date', example: '2024-03-31' } },
            { name: 'search', in: 'query', schema: { type: 'string', maxLength: 100 } },
          ],
          responses: {
            200: {
              description: 'Paginated transaction list',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiSuccess' },
                      {
                        properties: {
                          data: {
                            type: 'object',
                            properties: {
                              transactions: { type: 'array', items: { $ref: '#/components/schemas/Transaction' } },
                              total: { type: 'integer' },
                              page: { type: 'integer' },
                              limit: { type: 'integer' },
                            },
                          },
                        },
                      },
                    ],
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
        post: {
          tags: ['Transactions'],
          summary: 'Create a transaction',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['categoryId', 'type', 'amountPence', 'description', 'transactionDate'],
                  properties: {
                    categoryId: { type: 'string', format: 'uuid' },
                    type: { type: 'string', enum: ['income', 'expense'] },
                    amountPence: { type: 'integer', minimum: 1, description: 'Amount in pence' },
                    currency: { type: 'string', minLength: 3, maxLength: 3, default: 'GBP' },
                    description: { type: 'string', maxLength: 255 },
                    notes: { type: 'string', maxLength: 2000 },
                    transactionDate: { type: 'string', format: 'date' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Transaction created', content: { 'application/json': { schema: { allOf: [{ $ref: '#/components/schemas/ApiSuccess' }, { properties: { data: { $ref: '#/components/schemas/Transaction' } } }] } } } },
            401: { $ref: '#/components/responses/Unauthorized' },
            404: { $ref: '#/components/responses/NotFound' },
            422: { $ref: '#/components/responses/ValidationError' },
          },
        },
      },
      '/transactions/{id}': {
        get: {
          tags: ['Transactions'],
          summary: 'Get a single transaction',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: {
            200: { description: 'Transaction', content: { 'application/json': { schema: { allOf: [{ $ref: '#/components/schemas/ApiSuccess' }, { properties: { data: { $ref: '#/components/schemas/Transaction' } } }] } } } },
            401: { $ref: '#/components/responses/Unauthorized' },
            404: { $ref: '#/components/responses/NotFound' },
          },
        },
        put: {
          tags: ['Transactions'],
          summary: 'Update a transaction',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    categoryId: { type: 'string', format: 'uuid' },
                    type: { type: 'string', enum: ['income', 'expense'] },
                    amountPence: { type: 'integer', minimum: 1 },
                    currency: { type: 'string', minLength: 3, maxLength: 3 },
                    description: { type: 'string', maxLength: 255 },
                    notes: { type: 'string', maxLength: 2000 },
                    transactionDate: { type: 'string', format: 'date' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Updated transaction', content: { 'application/json': { schema: { allOf: [{ $ref: '#/components/schemas/ApiSuccess' }, { properties: { data: { $ref: '#/components/schemas/Transaction' } } }] } } } },
            401: { $ref: '#/components/responses/Unauthorized' },
            404: { $ref: '#/components/responses/NotFound' },
            422: { $ref: '#/components/responses/ValidationError' },
          },
        },
        delete: {
          tags: ['Transactions'],
          summary: 'Delete a transaction (soft delete)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: {
            200: { description: 'Transaction deleted' },
            401: { $ref: '#/components/responses/Unauthorized' },
            404: { $ref: '#/components/responses/NotFound' },
          },
        },
      },
      // ── Dashboard ─────────────────────────────────────────────────────────
      '/dashboard/summary': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get income/expense/net summary for a date range',
          parameters: [
            { name: 'from', in: 'query', schema: { type: 'string', format: 'date' }, description: 'Start date (defaults to first day of current month)' },
            { name: 'to', in: 'query', schema: { type: 'string', format: 'date' }, description: 'End date (defaults to today)' },
          ],
          responses: {
            200: {
              description: 'Dashboard summary',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiSuccess' },
                      { properties: { data: { $ref: '#/components/schemas/DashboardSummary' } } },
                    ],
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
      },
      '/dashboard/spending-by-category': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get expense totals grouped by category',
          parameters: [
            { name: 'from', in: 'query', schema: { type: 'string', format: 'date' } },
            { name: 'to', in: 'query', schema: { type: 'string', format: 'date' } },
          ],
          responses: {
            200: {
              description: 'Spending breakdown by category',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiSuccess' },
                      { properties: { data: { type: 'array', items: { $ref: '#/components/schemas/SpendingByCategory' } } } },
                    ],
                  },
                },
              },
            },
            401: { $ref: '#/components/responses/Unauthorized' },
          },
        },
      },
    },
  },
  apis: [],
}

export const swaggerSpec = swaggerJsdoc(options)
