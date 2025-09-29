import express from "express";
import mongoose from "mongoose";
import Shift from "../models/shiftsModel.js";
import requireAuth from "../middleware/requireAuth.js";
import { batchShift, createShift, deleteShift, getShift, updateLocation, updateShift } from "../controllers/shiftsController.js";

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
 * /api/shifts/{id}:
 *   get:
 *     summary: Get a shift by ID
 *     tags: [Shifts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The shift ID
 *     responses:
 *       200:
 *         description: Shift fetched successfully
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
 *                 typeOfShift:
 *                   type: array
 *                   items:
 *                     type: string
 *                 user:
 *                   type: string
 *                   description: User ObjectId
 *                 startTime:
 *                   type: string
 *                 finishTime:
 *                   type: string
 *                 location:
 *                   type: string
 *                   description: Location ObjectId
 *                 date:
 *                   type: string
 *                   format: date
 *       404:
 *         description: Shift not found
 */
router.get("/:id", requireAuth, getShift);

/**
 * @swagger
 * tags:
 *   name: Shifts
 *   description: Create user shifts
 */

/**
 * @swagger
 * /api/shifts:
 *   post:
 *     summary: Create a new shift
 *     tags: [Shifts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, role, user, startTime, finishTime, location, date]
 *             properties:
 *               title: { type: string }
 *               role: { type: string }
 *               typeOfShift: { type: array, items: { type: string } }
 *               user: { type: string, description: "User ObjectId" }
 *               startTime: { type: string }
 *               finishTime: { type: string }
 *               location: { type: string, description: "Location ObjectId" }
 *               date: { type: string, format: date }
 *     responses:
 *       201:
 *         description: Shift created successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: User or location not found
 */

router.post("/", requireAuth, createShift);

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
 *         description: The shift ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               role: { type: string }
 *               typeOfShift: { type: array, items: { type: string } }
 *               startTime: { type: string }
 *               finishTime: { type: string }
 *               location: { type: string, description: "Location ObjectId" }
 *               date: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Shift updated successfully
 *       400:
 *         description: Invalid data
 *       401:
 *         description: Not authorised
 *       404:
 *         description: Shift or location not found
 */
router.put("/:id", requireAuth, updateShift);

/**
 * @swagger
 * /api/shifts/{id}:
 *   delete:
 *     summary: Delete a shift by ID
 *     tags: [Shifts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The shift ID
 *     responses:
 *       200:
 *         description: Shift deleted successfully
 *       401:
 *         description: Not authorised
 *       404:
 *         description: Shift not found
 */
router.delete("/:id", requireAuth, deleteShift);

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
 *             type: array
 *             items:
 *               type: object
 *               properties:
 *                 id: { type: string, description: "Shift ID for update (omit for new)" }
 *                 title: { type: string }
 *                 role: { type: string }
 *                 typeOfShift: { type: array, items: { type: string } }
 *                 user: { type: string, description: "User ObjectId" }
 *                 startTime: { type: string }
 *                 finishTime: { type: string }
 *                 location: { type: string, description: "Location ObjectId" }
 *                 date: { type: string, format: date }
 *     responses:
 *       207:
 *         description: Batch processed (partial success allowed)
 *       400:
 *         description: Invalid payload
 *       403:
 *         description: Not authorised
 */
router.post("/batch", requireAuth, batchShift);

/**
 * @swagger
 * /api/shifts/locations/{id}:
 *   put:
 *     summary: Update a location by ID
 *     tags: [Locations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Location ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               postCode: { type: string }
 *               distance: { type: number }
 *               constituency: { type: string }
 *               adminDistrict: { type: string }
 *               cordinates:
 *                 type: object
 *                 properties:
 *                   longitude: { type: number }
 *                   latitude: { type: number }
 *                   useRotaCloud: { type: boolean }
 *     responses:
 *       200:
 *         description: Location updated successfully
 *       400:
 *         description: Missing required fields
 *       404:
 *         description: Location not found
 */
router.put("/locations/:id", requireAuth, updateLocation);

export default router;
