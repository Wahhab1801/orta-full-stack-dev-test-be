# 🚀 Shift Manager Backend API

This is the backend system for the **Shift Manager** application, built with **Node.js**, **Express**, and **MongoDB**. It provides a robust API for managing work shifts, user authentication, and location data.

## ✨ Features

- ✅ User registration and login with JWT authentication
- 🔐 Protected routes for shift management
- 📅 Full CRUD operations for shifts
- 🏢 Dynamic location creation with address parsing
- 📄 Auto-generated API docs using Swagger (OpenAPI 3.0)
- 🧪 Comprehensive test suite with Jest and Supertest
- 🔄 Request validation and error handling

## 📂 Folder Structure

```
orta-full-stack-dev-test-be/
├── config/               # Configuration files
├── controllers/          # Route handlers (User, Shift, Location)
├── middleware/           # Authentication and validation middleware
├── models/               # Mongoose schemas (User, Shift, Location)
├── routes/               # API route definitions
├── tests/                # Test files
├── utils/                # Utility functions and helpers
├── .env.example          # Example environment variables
├── .gitignore
├── package.json
├── server.js             # Application entry point
└── README.md
```

## 🛠️ Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher) or yarn
- MongoDB (local or cloud instance)
- Google Maps API key (for geocoding)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Wahhab1801/orta-full-stack-dev-test-be.git
cd orta-full-stack-dev-test-be
```

### 2. Install dependencies

```bash
npm install
# or
yarn
```

### 3. Create a `.env` file

Create a `.env` file in the root with the following variables:

```env
MONGO_URI=<your-mongodb-connection-uri>
PORT=8000
JWT_SECRET=secret1234
NODE_ENV=development
```

### 4. Start the development server

```bash
# Development mode with hot-reload
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:5000`

### 5. Run tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## API Documentation

After starting the server, visit `/api-docs` in your browser to view the interactive API documentation powered by Swagger.

### Available Endpoints

#### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - User login

#### Shifts
- `GET /api/shifts` - Get all shifts (with filters)
- `POST /api/shifts` - Create a new shift
- `GET /api/shifts/:id` - Get a single shift
- `PUT /api/shifts/:id` - Update a shift
- `DELETE /api/shifts/:id` - Delete a shift
- `PUT /api/shifts/batch` - Batch create/update shifts (temporarily disabled)

#### Users
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update user profile

## Architecture Overview

### Data Models

#### Shift
- `title`: String (required)
- `role`: String (required)
- `typeOfShift`: [String] (e.g., ['Morning', 'Evening'])
- `startTime`: String (format: 'HH:mm')
- `finishTime`: String (format: 'HH:mm')
- `numOfShiftsPerDay`: Number
- `location`: Reference to Location model
- `date`: Date
- `user`: Reference to User model

#### Location
- `name`: String (required)
- `address`: String
- `postCode`: String
- `coordinates`: { longitude: Number, latitude: Number }

### Authentication Flow
1. User registers/authenticates via `/api/auth/register` or `/api/auth/login`
2. Server returns a JWT token
3. Client includes token in `Authorization: Bearer <token>` header for protected routes

## Testing

The test suite uses Jest and Supertest for API testing. Test files are located in the `tests/` directory.

```bash
# Run tests with coverage report
npm test -- --coverage
```

## Deployment

### Production

1. Set `NODE_ENV=production` in your `.env` file
2. Update `MONGODB_URI` to point to your production database
3. Run the build:
   ```bash
   npm run build
   ```
4. Start the server:
   ```bash
   npm start
   ```

## Troubleshooting

- **MongoDB connection issues**: Ensure MongoDB is running and the connection string is correct
- **JWT errors**: Verify your `JWT_SECRET` is set and consistent
- **Google Maps API errors**: Check your API key and enable the Geocoding API


## License

MIT
