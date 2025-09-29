import express from "express";
import {
  bulkCreateOrUpdateShifts,
  createShift,
  deleteShift,
  getShiftById,
  getShifts,
  updateShift,
} from "../controllers/shiftsController.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Shifts
 *   description: Retrieve and manage user shifts
 */

/**
 * @swagger
 * /api/shifts:
 *   get:
 *     summary: Retrieve all shifts for a given user
 *     tags: [Shifts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         required: true
 *         description: ObjectId of the user whose shifts to fetch
 *     responses:
 *       200:
 *         description: A list of shifts, populated with user and location
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     example: 60f7a3e5b4dcb826d8fe1234
 *                   title:
 *                     type: string
 *                     example: Short Day
 *                   role:
 *                     type: string
 *                     example: Support Worker
 *                   typeOfShift:
 *                     type: array
 *                     items:
 *                       type: string
 *                     example: [ "Weekdays" ]
 *                   user:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: 6876ecb642df0376491dd254
 *                       name:
 *                         type: string
 *                         example: John Doe
 *                       email:
 *                         type: string
 *                         format: email
 *                         example: john@example.com
 *                   location:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: 6876ec09d260b087559e5fff
 *                       name:
 *                         type: string
 *                         example: Clippers House, Clippers Quay
 *                       postCode:
 *                         type: string
 *                         example: M50 3XP
 *                       distance:
 *                         type: number
 *                         example: 0
 *                       constituency:
 *                         type: string
 *                         example: Salford and Eccles
 *                       adminDistrict:
 *                         type: string
 *                         example: Salford
 *                       cordinates:
 *                         type: object
 *                         properties:
 *                           longitude:
 *                             type: number
 *                             example: -2.286226
 *                           latitude:
 *                             type: number
 *                             example: 53.466921
 *                           useRotaCloud:
 *                             type: boolean
 *                             example: true
 *                   startTime:
 *                     type: string
 *                     example: "13:00"
 *                   finishTime:
 *                     type: string
 *                     example: "18:00"
 *                   numOfShiftsPerDay:
 *                     type: number
 *                     example: 1
 *                   date:
 *                     type: string
 *                     format: date
 *                     example: "2025-06-17"
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *       400:
 *         description: Bad request – userId missing or invalid
 *       403:
 *         description: Forbidden – userId does not match authenticated user
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/shifts/{id}:
 *   get:
 *     summary: Retrieve a single shift by ID
 *     tags: [Shifts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ObjectId of the shift to fetch
 *     responses:
 *       200:
 *         description: A shift object with populated user and location
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   example: 60f7a3e5b4dcb826d8fe1234
 *                 title:
 *                   type: string
 *                   example: Short Day
 *                 role:
 *                   type: string
 *                   example: Support Worker
 *                 typeOfShift:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: [ "Weekdays" ]
 *                 user:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: 6876ecb642df0376491dd254
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                     email:
 *                       type: string
 *                       format: email
 *                       example: john@example.com
 *                 location:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: 6876ec09d260b087559e5fff
 *                     name:
 *                       type: string
 *                       example: Clippers House, Clippers Quay
 *                     postCode:
 *                       type: string
 *                       example: M50 3XP
 *                 startTime:
 *                   type: string
 *                   example: "13:00"
 *                 finishTime:
 *                   type: string
 *                   example: "18:00"
 *                 date:
 *                   type: string
 *                   format: date
 *                   example: "2025-06-17"
 *       400:
 *         description: Bad request – Invalid shift ID
 *       403:
 *         description: Forbidden – User doesn't own this shift
 *       404:
 *         description: Shift not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/shifts:
 *   post:
 *     summary: Create a new shift
 *     tags: [Shifts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - role
 *               - startTime
 *               - finishTime
 *               - location
 *               - date
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Morning Shift"
 *               role:
 *                 type: string
 *                 example: "Support Worker"
 *               typeOfShift:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Weekdays"]
 *               startTime:
 *                 type: string
 *                 pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
 *                 example: "09:00"
 *               finishTime:
 *                 type: string
 *                 pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
 *                 example: "17:00"
 *               location:
 *                 type: string
 *                 example: "6876ec09d260b087559e5fff"
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2025-06-17"
 *     responses:
 *       201:
 *         description: Shift created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 title:
 *                   type: string
 *                 role:
 *                   type: string
 *                 user:
 *                   type: object
 *                 location:
 *                   type: object
 *                 startTime:
 *                   type: string
 *                 finishTime:
 *                   type: string
 *                 date:
 *                   type: string
 *       400:
 *         description: Bad request – Missing required fields or validation error
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/shifts/{id}:
 *   put:
 *     summary: Update an existing shift
 *     tags: [Shifts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ObjectId of the shift to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Updated Morning Shift"
 *               role:
 *                 type: string
 *                 example: "Senior Support Worker"
 *               typeOfShift:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Weekdays"]
 *               startTime:
 *                 type: string
 *                 pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
 *                 example: "08:00"
 *               finishTime:
 *                 type: string
 *                 pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
 *                 example: "16:00"
 *               location:
 *                 type: string
 *                 example: "6876ec09d260b087559e5fff"
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2025-06-17"
 *     responses:
 *       200:
 *         description: Shift updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 title:
 *                   type: string
 *                 role:
 *                   type: string
 *                 user:
 *                   type: object
 *                 location:
 *                   type: object
 *                 startTime:
 *                   type: string
 *                 finishTime:
 *                   type: string
 *                 date:
 *                   type: string
 *       400:
 *         description: Bad request – Invalid data or validation error
 *       403:
 *         description: Forbidden – User doesn't own this shift
 *       404:
 *         description: Shift not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/shifts/{id}:
 *   delete:
 *     summary: Delete a shift
 *     tags: [Shifts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ObjectId of the shift to delete
 *     responses:
 *       200:
 *         description: Shift deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Shift deleted successfully"
 *       400:
 *         description: Bad request – Invalid shift ID
 *       403:
 *         description: Forbidden – User doesn't own this shift
 *       404:
 *         description: Shift not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/shifts/batch:
 *   post:
 *     summary: Bulk create or update shifts
 *     tags: [Shifts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - shifts
 *             properties:
 *               shifts:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       description: "Shift ID for updates (omit for creation)"
 *                     title:
 *                       type: string
 *                       example: "Morning Shift"
 *                     role:
 *                       type: string
 *                       example: "Support Worker"
 *                     typeOfShift:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["Weekdays"]
 *                     startTime:
 *                       type: string
 *                       pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
 *                       example: "09:00"
 *                     finishTime:
 *                       type: string
 *                       pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
 *                       example: "17:00"
 *                     location:
 *                       type: string
 *                       example: "6876ec09d260b087559e5fff"
 *                     date:
 *                       type: string
 *                       format: date
 *                       example: "2025-06-17"
 *     responses:
 *       200:
 *         description: Bulk operation completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Processed 5 shifts"
 *                 results:
 *                   type: object
 *                   properties:
 *                     created:
 *                       type: array
 *                       items:
 *                         type: object
 *                     updated:
 *                       type: array
 *                       items:
 *                         type: object
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           index:
 *                             type: number
 *                           error:
 *                             type: string
 *       400:
 *         description: Bad request – Invalid data or validation error
 *       500:
 *         description: Internal server error
 */

// Get all shifts for a user
router.get("/", requireAuth, getShifts);

// Get a single shift by ID
router.get("/:id", requireAuth, getShiftById);

// Create a new shift
router.post("/", requireAuth, createShift);

// Update a shift
router.put("/:id", requireAuth, updateShift);

// Delete a shift
router.delete("/:id", requireAuth, deleteShift);

// Bulk create or update shifts
router.post("/batch", requireAuth, bulkCreateOrUpdateShifts);

export default router;
