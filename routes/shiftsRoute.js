import express from "express";
import mongoose from "mongoose";
import Shift from "../models/shiftsModel.js";
import requireAuth from "../middleware/requireAuth.js";
import { createShift, getShift, updateShift, deleteShift, batchUpdateShifts } from "../controllers/shiftsController.js";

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
router.get("/", requireAuth, async (req, res) => {
  try {
    const { userId } = req.query;
    const tokenUserId = req.user.id || req.user._id;

    if (!userId) {
      return res
        .status(400)
        .json({ message: "userId query parameter is required" });
    }

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }

    if (userId !== tokenUserId) {
      return res
        .status(403)
        .json({ message: "Forbidden: cannot fetch other users' shifts" });
    }

    const shifts = await Shift.find({ user: userId })
      .populate("user", "name email")
      .populate("location")
      .sort({ date: 1 });

    res.json(shifts);
  } catch (err) {
    console.error("Error fetching shifts:", err);
    res.status(500).json({ message: err.message });
  }
});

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
 *                 example: "09:00"
 *               finishTime:
 *                 type: string
 *                 example: "17:00"
 *               numOfShiftsPerDay:
 *                 type: number
 *                 example: 1
 *               location:
 *                 type: string
 *                 example: "6876ec09d260b087559e5fff"
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2025-07-30"
 *     responses:
 *       201:
 *         description: Shift created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PopulatedShift'
 *       400:
 *         description: Bad request - missing required fields or invalid data
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post("/", requireAuth, createShift);

/**
 * @swagger
 * /api/shifts/{id}:
 *   get:
 *     summary: Get a single shift by ID
 *     tags: [Shifts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId of the shift to fetch
 *     responses:
 *       200:
 *         description: Shift details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PopulatedShift'
 *       400:
 *         description: Bad request - invalid shift ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - not authorized to view this shift
 *       404:
 *         description: Shift not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", requireAuth, getShift);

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
 *         required: true
 *         schema:
 *           type: string
 *         description: The shift ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Updated Shift Title"
 *               role:
 *                 type: string
 *                 example: "Senior Support Worker"
 *               typeOfShift:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Weekends"]
 *               startTime:
 *                 type: string
 *                 example: "10:00"
 *               finishTime:
 *                 type: string
 *                 example: "18:00"
 *               numOfShiftsPerDay:
 *                 type: number
 *                 example: 2
 *               location:
 *                 type: string
 *                 example: "6876ec09d260b087559e5fff"
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2025-07-31"
 *     responses:
 *       200:
 *         description: Shift updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PopulatedShift'
 *       400:
 *         description: Bad request - invalid shift ID or data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - not authorized to update this shift
 *       404:
 *         description: Shift not found
 *       500:
 *         description: Internal server error
 */
router.put("/:id", requireAuth, updateShift);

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
 *         required: true
 *         schema:
 *           type: string
 *         description: The shift ID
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
 *                 deletedShiftId:
 *                   type: string
 *                   example: "60f7a3e5b4dcb826d8fe1234"
 *       400:
 *         description: Bad request - invalid shift ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - not authorized to delete this shift
 *       404:
 *         description: Shift not found
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", requireAuth, deleteShift);

/**
 * @swagger
 * /api/shifts/batch:
 *   put:
 *     summary: Batch create or update shifts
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
 *                       description: "Optional - if provided, will update existing shift"
 *                       example: "60f7a3e5b4dcb826d8fe1234"
 *                     title:
 *                       type: string
 *                       example: "Batch Shift"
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
 *                       example: "09:00"
 *                     finishTime:
 *                       type: string
 *                       example: "17:00"
 *                     numOfShiftsPerDay:
 *                       type: number
 *                       example: 1
 *                     location:
 *                       type: string
 *                       example: "6876ec09d260b087559e5fff"
 *                     date:
 *                       type: string
 *                       format: date
 *                       example: "2025-07-30"
 *     responses:
 *       200:
 *         description: Batch operation completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       action:
 *                         type: string
 *                         enum: ["created", "updated"]
 *                       shift:
 *                         $ref: '#/components/schemas/PopulatedShift'
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       index:
 *                         type: number
 *                       error:
 *                         type: string
 *                       data:
 *                         type: object
 *                 summary:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: number
 *                     successful:
 *                       type: number
 *                     failed:
 *                       type: number
 *       400:
 *         description: Bad request - invalid data format
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.put("/batch", requireAuth, batchUpdateShifts);

/**
 * @swagger
 * components:
 *   schemas:
 *     PopulatedShift:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "60f7a3e5b4dcb826d8fe1234"
 *         title:
 *           type: string
 *           example: "Morning Shift"
 *         role:
 *           type: string
 *           example: "Support Worker"
 *         typeOfShift:
 *           type: array
 *           items:
 *             type: string
 *           example: ["Weekdays"]
 *         user:
 *           type: object
 *           properties:
 *             _id:
 *               type: string
 *               example: "6876ecb642df0376491dd254"
 *             name:
 *               type: string
 *               example: "John Doe"
 *             email:
 *               type: string
 *               format: email
 *               example: "john@example.com"
 *         location:
 *           type: object
 *           properties:
 *             _id:
 *               type: string
 *               example: "6876ec09d260b087559e5fff"
 *             name:
 *               type: string
 *               example: "Clippers House, Clippers Quay"
 *             postCode:
 *               type: string
 *               example: "M50 3XP"
 *             distance:
 *               type: number
 *               example: 0
 *             constituency:
 *               type: string
 *               example: "Salford and Eccles"
 *             adminDistrict:
 *               type: string
 *               example: "Salford"
 *             cordinates:
 *               type: object
 *               properties:
 *                 longitude:
 *                   type: number
 *                   example: -2.286226
 *                 latitude:
 *                   type: number
 *                   example: 53.466921
 *                 useRotaCloud:
 *                   type: boolean
 *                   example: true
 *         startTime:
 *           type: string
 *           example: "09:00"
 *         finishTime:
 *           type: string
 *           example: "17:00"
 *         numOfShiftsPerDay:
 *           type: number
 *           example: 1
 *         date:
 *           type: string
 *           format: date
 *           example: "2025-07-30"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

export default router;
