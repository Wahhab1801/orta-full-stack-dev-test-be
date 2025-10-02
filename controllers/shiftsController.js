import mongoose from "mongoose";
import Shift from "../models/shiftsModel.js";

// Get all shifts for a user
const getShifts = async (req, res) => {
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
};

// Get a single shift by ID
const getShiftById = async (req, res) => {
  try {
    const { id } = req.params;
    const tokenUserId = req.user.id || req.user._id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid shift ID" });
    }

    const shift = await Shift.findById(id)
      .populate("user", "name email")
      .populate("location");

    if (!shift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    // Check if user owns this shift
    if (shift.user._id.toString() !== tokenUserId) {
      return res
        .status(403)
        .json({ message: "Forbidden: cannot access other users' shifts" });
    }

    res.json(shift);
  } catch (err) {
    console.error("Error fetching shift:", err);
    res.status(500).json({ message: err.message });
  }
};

// Create a new shift
const createShift = async (req, res) => {
  try {
    const { title, role, typeOfShift, startTime, finishTime, location, date } =
      req.body;
    const tokenUserId = req.user.id || req.user._id;

    // Validate required fields
    if (!title || !role || !startTime || !finishTime || !location || !date) {
      return res.status(400).json({
        message:
          "Missing required fields: title, role, startTime, finishTime, location, date",
      });
    }

    // Validate location ID
    if (!mongoose.isValidObjectId(location)) {
      return res.status(400).json({ message: "Invalid location ID" });
    }

    // Validate date
    const shiftDate = new Date(date);
    if (isNaN(shiftDate.getTime())) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    // Validate time format (HH:mm)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(startTime) || !timeRegex.test(finishTime)) {
      return res
        .status(400)
        .json({ message: "Invalid time format. Use HH:mm" });
    }

    // Validate start time is before finish time
    const [startHour, startMin] = startTime.split(":").map(Number);
    const [finishHour, finishMin] = finishTime.split(":").map(Number);
    const startMinutes = startHour * 60 + startMin;
    const finishMinutes = finishHour * 60 + finishMin;

    if (startMinutes >= finishMinutes) {
      return res
        .status(400)
        .json({ message: "Start time must be before finish time" });
    }

    const newShift = new Shift({
      title,
      role,
      typeOfShift: typeOfShift || [],
      user: tokenUserId,
      startTime,
      finishTime,
      location,
      date: shiftDate,
      numOfShiftsPerDay: 1,
    });

    const savedShift = await newShift.save();
    const populatedShift = await Shift.findById(savedShift._id)
      .populate("user", "name email")
      .populate("location");

    res.status(201).json(populatedShift);
  } catch (err) {
    console.error("Error creating shift:", err);
    res.status(500).json({ message: err.message });
  }
};

// Update a shift
const updateShift = async (req, res) => {
  try {
    const { id } = req.params;
    const tokenUserId = req.user.id || req.user._id;
    const updates = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid shift ID" });
    }

    const shift = await Shift.findById(id);
    if (!shift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    // Check if user owns this shift
    if (shift.user.toString() !== tokenUserId) {
      return res
        .status(403)
        .json({ message: "Forbidden: cannot update other users' shifts" });
    }

    // Validate time format if provided
    if (updates.startTime || updates.finishTime) {
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      const startTime = updates.startTime || shift.startTime;
      const finishTime = updates.finishTime || shift.finishTime;

      if (!timeRegex.test(startTime) || !timeRegex.test(finishTime)) {
        return res
          .status(400)
          .json({ message: "Invalid time format. Use HH:mm" });
      }

      // Validate start time is before finish time
      const [startHour, startMin] = startTime.split(":").map(Number);
      const [finishHour, finishMin] = finishTime.split(":").map(Number);
      const startMinutes = startHour * 60 + startMin;
      const finishMinutes = finishHour * 60 + finishMin;

      if (startMinutes >= finishMinutes) {
        return res
          .status(400)
          .json({ message: "Start time must be before finish time" });
      }
    }

    // Validate location ID if provided
    if (updates.location && !mongoose.isValidObjectId(updates.location)) {
      return res.status(400).json({ message: "Invalid location ID" });
    }

    // Validate date if provided
    if (updates.date) {
      const shiftDate = new Date(updates.date);
      if (isNaN(shiftDate.getTime())) {
        return res.status(400).json({ message: "Invalid date format" });
      }
      updates.date = shiftDate;
    }

    const updatedShift = await Shift.findByIdAndUpdate(
      id,
      { ...updates, user: tokenUserId }, // Ensure user can't be changed
      { new: true, runValidators: true }
    )
      .populate("user", "name email")
      .populate("location");

    res.json(updatedShift);
  } catch (err) {
    console.error("Error updating shift:", err);
    res.status(500).json({ message: err.message });
  }
};

// Delete a shift
const deleteShift = async (req, res) => {
  try {
    const { id } = req.params;
    const tokenUserId = req.user.id || req.user._id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid shift ID" });
    }

    const shift = await Shift.findById(id);
    if (!shift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    // Check if user owns this shift
    if (shift.user.toString() !== tokenUserId) {
      return res
        .status(403)
        .json({ message: "Forbidden: cannot delete other users' shifts" });
    }

    await Shift.findByIdAndDelete(id);
    res.json({ message: "Shift deleted successfully" });
  } catch (err) {
    console.error("Error deleting shift:", err);
    res.status(500).json({ message: err.message });
  }
};

// Bulk create or update shifts
const bulkCreateOrUpdateShifts = async (req, res) => {
  try {
    const { shifts } = req.body;
    const tokenUserId = req.user.id || req.user._id;

    if (!Array.isArray(shifts) || shifts.length === 0) {
      return res.status(400).json({ message: "Shifts array is required" });
    }

    const results = {
      created: [],
      updated: [],
      errors: [],
    };

    for (let i = 0; i < shifts.length; i++) {
      const shiftData = shifts[i];

      try {
        // Validate required fields for creation
        if (
          !shiftData.id &&
          (!shiftData.title ||
            !shiftData.role ||
            !shiftData.startTime ||
            !shiftData.finishTime ||
            !shiftData.location ||
            !shiftData.date)
        ) {
          results.errors.push({
            index: i,
            error:
              "Missing required fields for creation: title, role, startTime, finishTime, location, date",
          });
          continue;
        }

        // Validate time format
        if (shiftData.startTime || shiftData.finishTime) {
          const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
          const startTime = shiftData.startTime;
          const finishTime = shiftData.finishTime;

          if (startTime && !timeRegex.test(startTime)) {
            results.errors.push({
              index: i,
              error: "Invalid start time format. Use HH:mm",
            });
            continue;
          }

          if (finishTime && !timeRegex.test(finishTime)) {
            results.errors.push({
              index: i,
              error: "Invalid finish time format. Use HH:mm",
            });
            continue;
          }

          // Validate start time is before finish time
          if (startTime && finishTime) {
            const [startHour, startMin] = startTime.split(":").map(Number);
            const [finishHour, finishMin] = finishTime.split(":").map(Number);
            const startMinutes = startHour * 60 + startMin;
            const finishMinutes = finishHour * 60 + finishMin;

            if (startMinutes >= finishMinutes) {
              results.errors.push({
                index: i,
                error: "Start time must be before finish time",
              });
              continue;
            }
          }
        }

        // Validate location ID if provided
        if (
          shiftData.location &&
          !mongoose.isValidObjectId(shiftData.location)
        ) {
          results.errors.push({
            index: i,
            error: "Invalid location ID",
          });
          continue;
        }

        // Validate date if provided
        if (shiftData.date) {
          const shiftDate = new Date(shiftData.date);
          if (isNaN(shiftDate.getTime())) {
            results.errors.push({
              index: i,
              error: "Invalid date format",
            });
            continue;
          }
          shiftData.date = shiftDate;
        }

        if (shiftData.id) {
          // Update existing shift
          if (!mongoose.isValidObjectId(shiftData.id)) {
            results.errors.push({
              index: i,
              error: "Invalid shift ID",
            });
            continue;
          }

          const existingShift = await Shift.findById(shiftData.id);
          if (!existingShift) {
            results.errors.push({
              index: i,
              error: "Shift not found",
            });
            continue;
          }

          // Check if user owns this shift
          if (existingShift.user.toString() !== tokenUserId) {
            results.errors.push({
              index: i,
              error: "Forbidden: cannot update other users' shifts",
            });
            continue;
          }

          const updatedShift = await Shift.findByIdAndUpdate(
            shiftData.id,
            { ...shiftData, user: tokenUserId },
            { new: true, runValidators: true }
          )
            .populate("user", "name email")
            .populate("location");

          results.updated.push(updatedShift);
        } else {
          // Create new shift
          const newShift = new Shift({
            ...shiftData,
            user: tokenUserId,
            numOfShiftsPerDay: shiftData.numOfShiftsPerDay || 1,
          });

          const savedShift = await newShift.save();
          const populatedShift = await Shift.findById(savedShift._id)
            .populate("user", "name email")
            .populate("location");

          results.created.push(populatedShift);
        }
      } catch (error) {
        results.errors.push({
          index: i,
          error: error.message,
        });
      }
    }

    res.json({
      message: `Processed ${shifts.length} shifts`,
      results,
    });
  } catch (err) {
    console.error("Error in bulk operation:", err);
    res.status(500).json({ message: err.message });
  }
};

export {
  bulkCreateOrUpdateShifts,
  createShift,
  deleteShift,
  getShiftById,
  getShifts,
  updateShift,
};
