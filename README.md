# 🚀 Shift Management System - Backend API

A comprehensive Node.js backend API for managing employee shifts with full CRUD operations, authentication, and advanced features.

## ✨ Features

### Core Functionality

- **User Management**: Registration, login, and password reset
- **Shift CRUD Operations**: Create, read, update, and delete shifts
- **Bulk Operations**: Batch create and update multiple shifts
- **Location Management**: Manage shift locations and addresses
- **JWT Authentication**: Secure token-based authentication
- **Password Reset**: Email-based password recovery system

### Advanced Features

- **Comprehensive Validation**: Input validation and error handling
- **Authorization**: User-specific data access control
- **API Documentation**: Auto-generated Swagger/OpenAPI documentation
- **Unit Testing**: Complete test coverage with Jest and Supertest
- **Database Integration**: MongoDB with Mongoose ODM
- **Email Services**: Nodemailer integration for password reset

## 🛠️ Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - Object Document Mapper
- **JWT** - Authentication tokens
- **Swagger** - API documentation
- **Jest & Supertest** - Testing framework
- **Nodemailer** - Email services
- **Bcrypt** - Password hashing

## 📂 Project Structure

```
orta-full-stack-dev-test-be/
├── controllers/           # Business logic handlers
│   ├── shiftsController.js    # Shift CRUD operations
│   ├── userController.js      # User authentication
│   └── forgotPasswordController.js # Password reset
├── middleware/            # Custom middleware
│   └── requireAuth.js         # JWT authentication
├── models/                # Database schemas
│   ├── shiftsModel.js         # Shift data model
│   ├── userModel.js           # User data model
│   └── locationModel.js       # Location data model
├── routes/                # API route definitions
│   ├── shiftsRoute.js         # Shift endpoints
│   ├── userRoute.js           # User endpoints
│   ├── locationsRoute.js      # Location endpoints
│   └── forgotPassword.js      # Password reset routes
├── swagger/               # API documentation
│   └── swaggerConfig.js       # Swagger configuration
├── migrations/            # Database seeders
│   ├── seedLocations.js       # Location data seeding
│   └── seedShifts.js          # Shift data seeding
├── __tests__/             # Test files
│   └── shifts.test.js         # Comprehensive shift tests
├── .env                   # Environment variables
├── babel.config.js        # Babel configuration
├── package.json
└── server.js              # Application entry point
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd orta-full-stack-dev-test-be
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:

   ```env
   MONGO_URI=mongodb://localhost:27017/shift-manager
   PORT=8000
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=development
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ```

4. **Start the server**

   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

   Server will run on: [http://localhost:8000](http://localhost:8000)

## 📚 API Documentation

### Swagger UI

Interactive API documentation is available at:
👉 **[http://localhost:8000/api/docs](http://localhost:8000/api/docs)**

### Available Endpoints

#### Authentication

- `POST /api/user/register` - User registration
- `POST /api/user/login` - User login
- `POST /api/forgot-password` - Request password reset
- `POST /api/reset-password` - Reset password with token

#### Shifts Management

- `GET /api/shifts?userId={id}` - Get all shifts for a user
- `GET /api/shifts/:id` - Get specific shift by ID
- `POST /api/shifts` - Create a new shift
- `PUT /api/shifts/:id` - Update an existing shift
- `DELETE /api/shifts/:id` - Delete a shift
- `POST /api/shifts/batch` - Bulk create/update shifts

#### Locations

- `GET /api/locations` - Get all available locations

## 🔐 Authentication

All shift-related endpoints require authentication. Include the JWT token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

### Getting a Token

1. Register a new user: `POST /api/user/register`
2. Login: `POST /api/user/login`
3. Use the returned token for authenticated requests

## 🧪 Testing

### Run Tests

```bash
# Run all tests (recommended)
NODE_ENV=test npm test

# Run tests in watch mode
NODE_ENV=test npm run test:watch

# Run specific test file
NODE_ENV=test npm test -- shifts.test.js
```

### Test Configuration

- **Environment**: Tests run with `NODE_ENV=test` to prevent server startup
- **Database**: Uses separate test database with automatic cleanup
- **Setup**: Automatic database connection and test data creation
- **Teardown**: Complete database cleanup after test completion

### Test Coverage

The project includes essential test coverage with **7 focused tests**:

- **GET /api/shifts**: Missing userId validation and successful retrieval
- **POST /api/shifts**: Successful creation and input validation
- **PUT /api/shifts/:id**: Successful shift updates
- **DELETE /api/shifts/:id**: Successful shift deletion
- **POST /api/shifts/batch**: Bulk shift creation
- **Database Operations**: Proper setup, cleanup, and data integrity
- **Authentication**: JWT token validation and user authorization

## 📊 Database Models

### User Model

```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  resetPasswordToken: String,
  resetPasswordExpires: Date
}
```

### Shift Model

```javascript
{
  title: String (required),
  role: String (required),
  typeOfShift: [String],
  user: ObjectId (ref: User, required),
  startTime: String (required),
  finishTime: String (required),
  numOfShiftsPerDay: Number (default: 1),
  location: ObjectId (ref: Location, required),
  date: Date (required),
  status: String (enum: ['scheduled', 'in-progress', 'completed', 'cancelled'])
}
```

### Location Model

```javascript
{
  name: String (required),
  address: String (required),
  postCode: String (required),
  latitude: Number,
  longitude: Number
}
```

## 🔧 API Features

### Shift Operations

- **Create Shift**: Single shift creation with validation
- **Bulk Create**: Create multiple shifts for selected weekdays
- **Update Shift**: Modify existing shift details
- **Delete Shift**: Remove shifts with proper authorization
- **Get Shifts**: Retrieve user-specific shifts with population

### Validation & Security

- **Input Validation**: Comprehensive data validation
- **Authorization**: User-specific data access
- **Error Handling**: Detailed error messages
- **Password Security**: Bcrypt hashing
- **JWT Security**: Secure token-based authentication

### Bulk Operations

- **Batch Creation**: Create multiple shifts at once
- **Weekday Selection**: Generate shifts for specific days
- **Validation**: Bulk operation validation
- **Error Handling**: Individual shift error tracking

## 🚦 Error Handling

The API provides comprehensive error handling:

- **400 Bad Request**: Invalid input data
- **401 Unauthorized**: Missing or invalid authentication
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server-side errors

## 📧 Email Services

Password reset functionality includes:

- **Token Generation**: Secure reset tokens
- **Email Sending**: Nodemailer integration
- **Token Expiration**: Time-limited tokens
- **Security**: Encrypted token storage

## 🔄 Development Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run test suite
- `npm run test:watch` - Run tests in watch mode

## 🌐 Deployment

The API is designed for easy deployment:

- **Environment Variables**: Configurable via .env
- **Database Agnostic**: Works with MongoDB Atlas or local instances
- **Production Ready**: Optimized for production environments
- **Health Checks**: Built-in health monitoring

## 📄 License

This project is part of a technical assessment for Hulee Ltd.

## 🐛 Troubleshooting

- **Tests not running**: Ensure `NODE_ENV=test` is set
- **Dependencies missing**: Run `npm install`
- **Database issues**: Check MongoDB is running and `MONGO_URI` is correct

## 🤝 Contributing

This is a technical exercise project. For questions or issues, please refer to the project requirements document.
