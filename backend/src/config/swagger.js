const env = require('./env');

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Doctor Tracker API',
    version: '1.0.0',
    description:
      'RESTful API for Doctor Tracker — secure administrator authentication, doctor and patient management, and dashboard analytics.',
  },
  servers: [
    {
      url: `http://localhost:${env.port}`,
      description: 'Local development server',
    },
  ],
  tags: [
    { name: 'Authentication', description: 'Administrator login, logout, and session check' },
    { name: 'Doctors', description: 'Doctor management and doctor-patient operations' },
    { name: 'Patients', description: 'Patient listing, editing, reassignment, and deletion' },
    { name: 'Dashboard', description: 'Aggregated dashboard analytics' },
    { name: 'Health', description: 'Service health check' },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'token',
        description: 'HTTP-only JWT cookie set automatically on POST /api/auth/login',
      },
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Optional Bearer JWT token',
      },
    },
    schemas: {
      Admin: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '6767a1b2c3d4e5f607080901' },
          name: { type: 'string', example: 'Admin' },
          email: { type: 'string', format: 'email', example: 'admin@doctortracker.local' },
          profilePhoto: { type: 'string', example: 'https://example.com/avatar.png' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Doctor: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '6767a1b2c3d4e5f607080910' },
          name: { type: 'string', example: 'Dr. Ayesha Rahman' },
          specialization: { type: 'string', example: 'Cardiology' },
          hospital: { type: 'string', example: 'City General Hospital' },
          phone: { type: 'string', example: '+8801711000000' },
          email: { type: 'string', format: 'email', example: 'ayesha.rahman@hospital.com' },
          photo: { type: 'string', example: 'http://localhost:5000/uploads/doctor.jpg' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      DoctorSummary: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '6767a1b2c3d4e5f607080910' },
          name: { type: 'string', example: 'Dr. Ayesha Rahman' },
          specialization: { type: 'string', example: 'Cardiology' },
          hospital: { type: 'string', example: 'City General Hospital' },
        },
      },
      Patient: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '6767a1b2c3d4e5f607080920' },
          name: { type: 'string', example: 'Karim Uddin' },
          condition: { type: 'string', example: 'Hypertension' },
          phone: { type: 'string', example: '+8801711223344' },
          address: { type: 'string', example: '12 Lake Road, Dhaka' },
          age: { type: 'number', example: 42 },
          gender: { type: 'string', enum: ['Male', 'Female', 'Other'], example: 'Male' },
          bloodGroup: { type: 'string', example: 'O+' },
          email: { type: 'string', format: 'email', example: 'karim@example.com' },
          photo: { type: 'string', example: 'http://localhost:5000/uploads/patient.jpg' },
          visitDate: { type: 'string', format: 'date-time' },
          doctorId: {
            oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/DoctorSummary' }],
          },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Pagination: {
        type: 'object',
        properties: {
          total: { type: 'integer', example: 25 },
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          totalPages: { type: 'integer', example: 3 },
        },
      },
      DashboardStats: {
        type: 'object',
        properties: {
          totalDoctors: { type: 'integer', example: 12 },
          totalPatients: { type: 'integer', example: 48 },
          patientsPerDoctor: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                doctorId: { type: 'string' },
                name: { type: 'string', example: 'Dr. Ayesha Rahman' },
                specialization: { type: 'string', example: 'Cardiology' },
                hospital: { type: 'string', example: 'City General Hospital' },
                patientCount: { type: 'integer', example: 8 },
              },
            },
          },
          dateStats: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                date: { type: 'string', example: '2026-12-22' },
                doctorsAdded: { type: 'integer', example: 2 },
                patientsAdded: { type: 'integer', example: 5 },
              },
            },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Error description' },
        },
      },
      ValidationErrorResponse: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Validation failed' },
          errors: {
            type: 'array',
            items: { type: 'string' },
            example: ['Email is required'],
          },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Backend health check',
        responses: {
          200: {
            description: 'Service and database status',
            content: {
              'application/json': {
                example: {
                  status: 'ok',
                  service: 'doctor-tracker-backend',
                  environment: 'development',
                  database: 'connected',
                  timestamp: '2026-12-22T00:00:00.000Z',
                },
              },
            },
          },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Administrator login',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'admin@doctortracker.local' },
                  password: { type: 'string', example: 'ChangeMe123!' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Login successful (sets HTTP-only token cookie)',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string', example: 'Login successful' },
                    admin: { $ref: '#/components/schemas/Admin' },
                  },
                },
              },
            },
          },
          400: {
            description: 'Validation failed',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } },
          },
          401: {
            description: 'Invalid email or password',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Authentication'],
        summary: 'Administrator logout',
        responses: {
          200: {
            description: 'Logged out successfully',
            content: {
              'application/json': {
                example: { message: 'Logged out successfully' },
              },
            },
          },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get authenticated administrator',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: {
          200: {
            description: 'Current authenticated admin',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { admin: { $ref: '#/components/schemas/Admin' } },
                },
              },
            },
          },
          401: {
            description: 'Unauthorized (missing, invalid, or expired token)',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
          },
        },
      },
    },
    '/api/auth/profile': {
      put: {
        tags: ['Authentication'],
        summary: 'Update authenticated admin profile (name, email, profilePhoto)',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email'],
                properties: {
                  name: { type: 'string', example: 'Dr. Admin' },
                  email: { type: 'string', format: 'email', example: 'admin@doctortracker.local' },
                  profilePhoto: { type: 'string', example: 'https://example.com/avatar.png' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Profile updated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string', example: 'Profile updated successfully' },
                    admin: { $ref: '#/components/schemas/Admin' },
                  },
                },
              },
            },
          },
          400: { description: 'Validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Duplicate email', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/auth/password': {
      put: {
        tags: ['Authentication'],
        summary: 'Change authenticated admin password',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['currentPassword', 'newPassword'],
                properties: {
                  currentPassword: { type: 'string', example: 'ChangeMe123!' },
                  newPassword: { type: 'string', example: 'NewStrongPass123!' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Password updated successfully', content: { 'application/json': { example: { message: 'Password updated successfully' } } } },
          400: { description: 'Validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Unauthorized or incorrect current password', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/doctors': {
      post: {
        tags: ['Doctors'],
        summary: 'Create a new doctor',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'specialization', 'hospital', 'phone', 'email'],
                properties: {
                  name: { type: 'string', example: 'Dr. Ayesha Rahman' },
                  specialization: { type: 'string', example: 'Cardiology' },
                  hospital: { type: 'string', example: 'City General Hospital' },
                  phone: { type: 'string', example: '+8801711000000' },
                  email: { type: 'string', format: 'email', example: 'ayesha.rahman@hospital.com' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Doctor created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string', example: 'Doctor created successfully' },
                    doctor: { $ref: '#/components/schemas/Doctor' },
                  },
                },
              },
            },
          },
          400: { description: 'Validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Duplicate doctor email', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      get: {
        tags: ['Doctors'],
        summary: 'List doctors with search, filters, and pagination',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, maximum: 100 } },
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search by name, specialization, hospital, or email' },
          { name: 'specialization', in: 'query', schema: { type: 'string' } },
          { name: 'hospital', in: 'query', schema: { type: 'string' } },
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
        ],
        responses: {
          200: {
            description: 'Paginated list of doctors',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    doctors: { type: 'array', items: { $ref: '#/components/schemas/Doctor' } },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid date filter', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/doctors/{id}': {
      get: {
        tags: ['Doctors'],
        summary: 'Get doctor details',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'Doctor details',
            content: {
              'application/json': {
                schema: { type: 'object', properties: { doctor: { $ref: '#/components/schemas/Doctor' } } },
              },
            },
          },
          400: { description: 'Invalid doctor ID', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Doctor not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      put: {
        tags: ['Doctors'],
        summary: 'Update doctor details',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'specialization', 'hospital', 'phone', 'email'],
                properties: {
                  name: { type: 'string', example: 'Dr. Ayesha Rahman' },
                  specialization: { type: 'string', example: 'Cardiology' },
                  hospital: { type: 'string', example: 'City General Hospital' },
                  phone: { type: 'string', example: '+8801711000000' },
                  email: { type: 'string', format: 'email', example: 'ayesha.rahman@hospital.com' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Doctor updated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string', example: 'Doctor updated successfully' },
                    doctor: { $ref: '#/components/schemas/Doctor' },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid doctor ID or validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Doctor not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Duplicate doctor email', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      delete: {
        tags: ['Doctors'],
        summary: 'Delete a doctor (blocked if patients are assigned)',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Doctor deleted successfully', content: { 'application/json': { example: { message: 'Doctor deleted successfully' } } } },
          400: { description: 'Invalid doctor ID', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Doctor not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Doctor has assigned patients', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/doctors/{id}/patients': {
      get: {
        tags: ['Doctors'],
        summary: "List a doctor's patients",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, maximum: 100 } },
        ],
        responses: {
          200: {
            description: "Doctor's paginated patients",
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    patients: { type: 'array', items: { $ref: '#/components/schemas/Patient' } },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid doctor ID', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Doctor not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      post: {
        tags: ['Doctors'],
        summary: 'Add a patient under a specific doctor',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'condition', 'phone', 'address', 'age'],
                properties: {
                  name: { type: 'string', example: 'Karim Uddin' },
                  condition: { type: 'string', example: 'Hypertension' },
                  phone: { type: 'string', example: '+8801711223344' },
                  address: { type: 'string', example: '12 Lake Road, Dhaka' },
                  age: { type: 'number', example: 42 },
                  bloodGroup: { type: 'string', example: 'O+' },
                  email: { type: 'string', format: 'email', example: 'karim@example.com' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Patient added successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string', example: 'Patient added successfully' },
                    patient: { $ref: '#/components/schemas/Patient' },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid doctor ID or validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Doctor not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/doctors/{id}/patients/{patientId}': {
      delete: {
        tags: ['Doctors'],
        summary: "Delete a patient from a doctor's list",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'patientId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Patient deleted successfully', content: { 'application/json': { example: { message: 'Patient deleted successfully' } } } },
          400: { description: 'Invalid doctor or patient ID', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Doctor not found or patient not assigned to this doctor', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/patients': {
      get: {
        tags: ['Patients'],
        summary: 'List all patients with search, filters, and pagination',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, maximum: 100 } },
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search by patient name or condition' },
          { name: 'condition', in: 'query', schema: { type: 'string' } },
          { name: 'doctorId', in: 'query', schema: { type: 'string' } },
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
        ],
        responses: {
          200: {
            description: 'Paginated list of patients with doctor details',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    patients: { type: 'array', items: { $ref: '#/components/schemas/Patient' } },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid date or doctorId filter', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/patients/{patientId}': {
      get: {
        tags: ['Patients'],
        summary: 'Get patient details by ID',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'patientId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'Patient details',
            content: {
              'application/json': {
                schema: { type: 'object', properties: { patient: { $ref: '#/components/schemas/Patient' } } },
              },
            },
          },
          400: { description: 'Invalid patient ID', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Patient not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      put: {
        tags: ['Patients'],
        summary: 'Edit patient information',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'patientId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'condition', 'phone', 'address', 'age'],
                properties: {
                  name: { type: 'string', example: 'Karim Uddin' },
                  condition: { type: 'string', example: 'Controlled Hypertension' },
                  phone: { type: 'string', example: '+8801711223344' },
                  address: { type: 'string', example: '12 Lake Road, Dhaka' },
                  age: { type: 'number', example: 42 },
                  bloodGroup: { type: 'string', example: 'O+' },
                  email: { type: 'string', format: 'email', example: 'karim@example.com' },
                  doctorId: { type: 'string', description: 'Optional doctor ID; preserves existing doctor if omitted' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Patient updated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string', example: 'Patient updated successfully' },
                    patient: { $ref: '#/components/schemas/Patient' },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid patient ID or validation failed', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Patient or target doctor not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      delete: {
        tags: ['Patients'],
        summary: 'Delete a patient',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'patientId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Patient deleted successfully', content: { 'application/json': { example: { message: 'Patient deleted successfully' } } } },
          400: { description: 'Invalid patient ID', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Patient not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/patients/{patientId}/doctor': {
      patch: {
        tags: ['Patients'],
        summary: 'Reassign a patient to another doctor',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [{ name: 'patientId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['doctorId'],
                properties: {
                  doctorId: { type: 'string', example: '6767a1b2c3d4e5f607080910' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Patient reassigned successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string', example: 'Patient reassigned to doctor successfully' },
                    patient: { $ref: '#/components/schemas/Patient' },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid patient or doctor ID', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Patient or target doctor not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/upload': {
      post: {
        tags: ['Health'],
        summary: 'Upload an image file (max 2MB)',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: {
                  image: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Image uploaded', content: { 'application/json': { example: { url: 'http://localhost:5000/uploads/17348-image.jpg' } } } },
          400: { description: 'Invalid file or file too large', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/search': {
      get: {
        tags: ['Dashboard'],
        summary: 'Unified search across doctors and patients',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [
          { name: 'q', in: 'query', required: true, schema: { type: 'string' }, description: 'Search by name, phone, hospital, specialization, condition, address, blood group, or email' },
        ],
        responses: {
          200: {
            description: 'Matching doctors and patients',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    doctors: { type: 'array', items: { $ref: '#/components/schemas/Doctor' } },
                    patients: { type: 'array', items: { $ref: '#/components/schemas/Patient' } },
                  },
                },
              },
            },
          },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/dashboard/stats': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get aggregated dashboard statistics',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        parameters: [
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
        ],
        responses: {
          200: {
            description: 'Dashboard statistics',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/DashboardStats' },
              },
            },
          },
          400: { description: 'Invalid date filter', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
