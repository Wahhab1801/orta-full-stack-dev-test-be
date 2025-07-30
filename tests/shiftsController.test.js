import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Shift from '../models/shiftsModel.js';
import User from '../models/userModel.js';
import Location from '../models/locationModel.js';
import { createShift, updateShift, deleteShift, batchUpdateShifts } from '../controllers/shiftsController.js';
import requireAuth from '../middleware/requireAuth.js';

// Set environment variables for testing
process.env.JWT_SECRET = 'test-secret-key';
process.env.NODE_ENV = 'test';

// Create Express app for testing
const app = express();
app.use(express.json());

// Test routes
app.post('/api/shifts', requireAuth, createShift);
app.put('/api/shifts/:id', requireAuth, updateShift);
app.delete('/api/shifts/:id', requireAuth, deleteShift);
app.put('/api/shifts/batch', requireAuth, batchUpdateShifts);

describe('Shifts Controller', () => {
  let mongoServer;
  let testUser;
  let testLocation;
  let authToken;

  beforeAll(async () => {
    // Setup in-memory MongoDB
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    // Clear collections
    await Shift.deleteMany({});
    await User.deleteMany({});
    await Location.deleteMany({});

    // Create test user
    testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });

    // Create test location
    testLocation = await Location.create({
      name: 'Test Location',
      postCode: 'M1 1AA',
      distance: 0,
      constituency: 'Test Constituency',
      adminDistrict: 'Test District',
      cordinates: {
        longitude: -2.286226,
        latitude: 53.466921,
        useRotaCloud: true
      }
    });

    // Generate auth token
    authToken = jwt.sign(
      { id: testUser._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
  });

  describe('POST /api/shifts', () => {
    it('should create a new shift with valid data', async () => {
      const shiftData = {
        title: 'Test Shift',
        role: 'Support Worker',
        typeOfShift: ['Weekdays'],
        startTime: '09:00',
        finishTime: '17:00',
        numOfShiftsPerDay: 1,
        location: testLocation._id.toString(),
        date: '2025-07-30'
      };

      const response = await request(app)
        .post('/api/shifts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(shiftData)
        .expect(201);

      expect(response.body).toHaveProperty('_id');
      expect(response.body.title).toBe(shiftData.title);
      expect(response.body.role).toBe(shiftData.role);
      expect(response.body.user).toHaveProperty('_id', testUser._id.toString());
      expect(response.body.location).toHaveProperty('_id', testLocation._id.toString());
    });

    it('should return 400 for missing required fields', async () => {
      const incompleteData = {
        title: 'Test Shift',
        // Missing required fields
      };

      const response = await request(app)
        .post('/api/shifts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(incompleteData)
        .expect(400);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('required fields');
    });

    it('should return 400 for invalid location ID', async () => {
      const shiftData = {
        title: 'Test Shift',
        role: 'Support Worker',
        startTime: '09:00',
        finishTime: '17:00',
        location: 'invalid-id',
        date: '2025-07-30'
      };

      const response = await request(app)
        .post('/api/shifts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(shiftData)
        .expect(400);

      expect(response.body.message).toContain('Invalid location ID');
    });

    it('should create a new shift with locationData (dynamic location creation)', async () => {
      const shiftData = {
        title: 'Test Shift with New Location',
        role: 'Support Worker',
        typeOfShift: ['Weekdays'],
        startTime: '09:00',
        finishTime: '17:00',
        numOfShiftsPerDay: 1,
        locationData: {
          name: 'New Test Location',
          postCode: 'M2 2BB',
          distance: 5,
          constituency: 'New Constituency',
          adminDistrict: 'New District Address',
          cordinates: {
            longitude: -2.300000,
            latitude: 53.500000,
            useRotaCloud: true
          }
        },
        date: '2025-07-30'
      };

      const response = await request(app)
        .post('/api/shifts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(shiftData)
        .expect(201);

      expect(response.body).toHaveProperty('_id');
      expect(response.body.title).toBe(shiftData.title);
      expect(response.body.role).toBe(shiftData.role);
      expect(response.body.user).toHaveProperty('_id', testUser._id.toString());
      expect(response.body.location).toHaveProperty('name', 'New Test Location');
      expect(response.body.location).toHaveProperty('postCode', 'M2 2BB');
      expect(response.body.location).toHaveProperty('adminDistrict', 'New District Address');
      expect(response.body.location.cordinates).toHaveProperty('longitude', -2.300000);
      expect(response.body.location.cordinates).toHaveProperty('latitude', 53.500000);
    });

    it('should return 400 when neither location nor locationData is provided', async () => {
      const shiftData = {
        title: 'Test Shift',
        role: 'Support Worker',
        startTime: '09:00',
        finishTime: '17:00',
        date: '2025-07-30'
        // No location or locationData
      };

      const response = await request(app)
        .post('/api/shifts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(shiftData)
        .expect(400);

      expect(response.body.message).toContain('Please provide either location ID or location data');
    });

    it('should return 500 for invalid locationData coordinates', async () => {
      const shiftData = {
        title: 'Test Shift',
        role: 'Support Worker',
        startTime: '09:00',
        finishTime: '17:00',
        locationData: {
          name: 'Invalid Location',
          cordinates: {
            // Missing required longitude/latitude
          }
        },
        date: '2025-07-30'
      };

      const response = await request(app)
        .post('/api/shifts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(shiftData)
        .expect(500); // Will fail due to validation error

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Server error');
    });

    it('should return 401 without authentication', async () => {
      const shiftData = {
        title: 'Test Shift',
        role: 'Support Worker',
        startTime: '09:00',
        finishTime: '17:00',
        location: testLocation._id.toString(),
        date: '2025-07-30'
      };

      await request(app)
        .post('/api/shifts')
        .send(shiftData)
        .expect(401);
    });
  });

  describe('PUT /api/shifts/:id', () => {
    let testShift;

    beforeEach(async () => {
      testShift = await Shift.create({
        title: 'Original Shift',
        role: 'Support Worker',
        typeOfShift: ['Weekdays'],
        startTime: '09:00',
        finishTime: '17:00',
        numOfShiftsPerDay: 1,
        location: testLocation._id,
        date: new Date('2025-07-30'),
        user: testUser._id
      });
    });

    it('should update a shift with valid data', async () => {
      const updateData = {
        title: 'Updated Shift',
        startTime: '10:00',
        finishTime: '18:00'
      };

      const response = await request(app)
        .put(`/api/shifts/${testShift._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.title).toBe(updateData.title);
      expect(response.body.startTime).toBe(updateData.startTime);
      expect(response.body.finishTime).toBe(updateData.finishTime);
    });

    it('should return 404 for non-existent shift', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      await request(app)
        .put(`/api/shifts/${nonExistentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Updated' })
        .expect(404);
    });

    it('should return 400 for invalid shift ID', async () => {
      await request(app)
        .put('/api/shifts/invalid-id')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Updated' })
        .expect(400);
    });

    it('should return 403 when trying to update another user\'s shift', async () => {
      // Create another user
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123'
      });

      // Create shift for other user
      const otherShift = await Shift.create({
        title: 'Other User Shift',
        role: 'Support Worker',
        startTime: '09:00',
        finishTime: '17:00',
        location: testLocation._id,
        date: new Date('2025-07-30'),
        user: otherUser._id
      });

      await request(app)
        .put(`/api/shifts/${otherShift._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Unauthorized Update' })
        .expect(403);
    });
  });

  describe('DELETE /api/shifts/:id', () => {
    let testShift;

    beforeEach(async () => {
      testShift = await Shift.create({
        title: 'Shift to Delete',
        role: 'Support Worker',
        startTime: '09:00',
        finishTime: '17:00',
        location: testLocation._id,
        date: new Date('2025-07-30'),
        user: testUser._id
      });
    });

    it('should delete a shift successfully', async () => {
      const response = await request(app)
        .delete(`/api/shifts/${testShift._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.message).toContain('deleted successfully');
      expect(response.body.deletedShiftId).toBe(testShift._id.toString());

      // Verify shift is deleted
      const deletedShift = await Shift.findById(testShift._id);
      expect(deletedShift).toBeNull();
    });

    it('should return 404 for non-existent shift', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      await request(app)
        .delete(`/api/shifts/${nonExistentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 400 for invalid shift ID', async () => {
      await request(app)
        .delete('/api/shifts/invalid-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);
    });

    it('should return 403 when trying to delete another user\'s shift', async () => {
      // Create another user
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123'
      });

      // Create shift for other user
      const otherShift = await Shift.create({
        title: 'Other User Shift',
        role: 'Support Worker',
        startTime: '09:00',
        finishTime: '17:00',
        location: testLocation._id,
        date: new Date('2025-07-30'),
        user: otherUser._id
      });

      await request(app)
        .delete(`/api/shifts/${otherShift._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);
    });
  });

});
