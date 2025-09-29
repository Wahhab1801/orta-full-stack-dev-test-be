import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";

// Load environment variables
dotenv.config();

// Import the app and models
import Location from "../models/locationModel.js";
import Shift from "../models/shiftsModel.js";
import User from "../models/userModel.js";
import app from "../server.js";

// Test data
const testUser = {
  _id: new mongoose.Types.ObjectId(),
  name: "Test User",
  email: "test@example.com",
};

const testLocation = {
  _id: new mongoose.Types.ObjectId(),
  name: "Test Location",
  postCode: "TE1 1ST",
  cordinates: {
    longitude: -0.1276,
    latitude: 51.5074,
    useRotaCloud: true,
  },
};

const testShift = {
  title: "Test Shift",
  role: "Test Role",
  typeOfShift: ["Weekdays"],
  startTime: "09:00",
  finishTime: "17:00",
  location: testLocation._id,
  date: "2025-12-31",
};

// Create a test token
const createTestToken = () => {
  return jwt.sign(
    { id: testUser._id },
    process.env.JWT_SECRET || "secret1234",
    {
      expiresIn: "1h",
    }
  );
};

describe("Shifts API - Basic Tests", () => {
  let token;
  let createdUser;
  let createdLocation;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(
        process.env.MONGO_URI || "mongodb://localhost:27017/test",
        {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        }
      );
    }

    // Create test user
    createdUser = new User({
      _id: testUser._id,
      name: testUser.name,
      email: testUser.email,
      password: "hashedpassword123",
    });
    await createdUser.save();

    // Create test location
    createdLocation = new Location({
      _id: testLocation._id,
      name: testLocation.name,
      postCode: testLocation.postCode,
      cordinates: testLocation.cordinates,
    });
    await createdLocation.save();

    token = createTestToken();
  });

  beforeEach(async () => {
    // Clean up shifts before each test
    await Shift.deleteMany({});
  });

  afterAll(async () => {
    // Clean up test database
    await mongoose.connection.db.dropDatabase();
    await mongoose.connection.close();
  });

  describe("GET /api/shifts", () => {
    it("should return 400 if userId is missing", async () => {
      const response = await request(app)
        .get("/api/shifts")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toBe("userId query parameter is required");
    });

    it("should return shifts for authenticated user", async () => {
      // Create a test shift
      const shift = new Shift({
        ...testShift,
        user: testUser._id,
      });
      await shift.save();

      const response = await request(app)
        .get(`/api/shifts?userId=${testUser._id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
      expect(response.body[0].title).toBe(testShift.title);
    });
  });

  describe("POST /api/shifts", () => {
    it("should create a shift successfully", async () => {
      const response = await request(app)
        .post("/api/shifts")
        .set("Authorization", `Bearer ${token}`)
        .send({
          ...testShift,
          user: testUser._id,
        });

      expect(response.status).toBe(201);
      expect(response.body.title).toBe(testShift.title);
      expect(response.body.role).toBe(testShift.role);
    });

    it("should return 400 if required fields are missing", async () => {
      const response = await request(app)
        .post("/api/shifts")
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "Test Shift",
          // Missing required fields
        });

      expect(response.status).toBe(400);
    });
  });

  describe("PUT /api/shifts/:id", () => {
    it("should update a shift successfully", async () => {
      // Create a test shift first
      const shift = new Shift({
        ...testShift,
        user: testUser._id,
      });
      await shift.save();

      const response = await request(app)
        .put(`/api/shifts/${shift._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "Updated Shift Title",
          role: testShift.role,
          startTime: testShift.startTime,
          finishTime: testShift.finishTime,
          location: testLocation._id,
          date: testShift.date,
        });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe("Updated Shift Title");
    });
  });

  describe("DELETE /api/shifts/:id", () => {
    it("should delete a shift successfully", async () => {
      // Create a test shift first
      const shift = new Shift({
        ...testShift,
        user: testUser._id,
      });
      await shift.save();

      const response = await request(app)
        .delete(`/api/shifts/${shift._id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Shift deleted successfully");
    });
  });

  describe("POST /api/shifts/batch", () => {
    it("should create multiple shifts successfully", async () => {
      const shifts = [
        {
          ...testShift,
          title: "Shift 1",
          user: testUser._id,
        },
        {
          ...testShift,
          title: "Shift 2",
          user: testUser._id,
        },
      ];

      const response = await request(app)
        .post("/api/shifts/batch")
        .set("Authorization", `Bearer ${token}`)
        .send({ shifts });

      expect(response.status).toBe(200);
      expect(response.body).toBeDefined();
    });
  });
});
