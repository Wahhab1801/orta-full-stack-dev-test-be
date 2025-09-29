# How to Set Up and Run the backend Project Locally

## Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- [npm](https://www.npmjs.com/)

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/elvisasante323/orta-full-stack-dev-test-be.git

2. **Navigate into the project directory**
```bash
   cd orta-full-stack-dev-test-be
   ```

3. **Install dependencies**
    ```bash
        npm run install
    ```

4. **Create a local environment file and add the following variable**
```bash
   touch .env
   MONGO_URI=mongodb+srv://orta-full-stack-dev-test:Vp0AqhiQJSwNmfdR@ortafull-stack-dev-tes.yawow1f.mongodb.net/shifts?retryWrites=true&w=majority
   PORT=8000
   JWT_SECRET=secret1234
   NODE_ENV=development
```

5. **Run the development server**
```bash
   npm run dev
   ```


## Architecture Overview – Shift Feature

The **backend** is designed to handle business logic for scheduling, assignment, and management of work shifts within the application.  

### High-Level Flow
1. **Backend App entry points**
   - For token generation use the following endpoint with its needed parameters: http://localhost:8000/api/user/login/ with  **API VERB: POST**
   - All calls to the backend for the project go through here: http://localhost:8000/api/shifts/ with API VERB: GET

2. **API Integration**
   - API calls are made through a dedicated  framework called **Express**.
   - Environment variables define the base URL for API requests.
   - Backend endpoints handle CRUD operations for shifts:
     - **Create:** http://localhost:8000/api/shifts/ with  **API VERB: POST** 
     - **Read:** http://localhost:8000/api/shifts/ with  **API VERB: GET** 
     - **Update:** http://localhost:8000/api/shifts/:id with  **API VERB: PUT** 
     - **Update:** http://localhost:8000/api/shifts/:id with  **API VERB: DELETE** 