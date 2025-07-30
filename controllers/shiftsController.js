import Shift from "../models/shiftsModel.js";
import Location from "../models/locationModel.js";
import mongoose from "mongoose";

// @desc    Create a new shift
// @route   POST /api/shifts
// @access  Private
export const createShift = async (req, res) => {
  try {
    const { title, role, typeOfShift, startTime, finishTime, numOfShiftsPerDay, location, locationData, date } = req.body;
    const userId = req.user.id || req.user._id;

    // Validate required fields
    if (!title || !role || !startTime || !finishTime || !date) {
      return res.status(400).json({ 
        message: "Please provide all required fields: title, role, startTime, finishTime, date" 
      });
    }

    let locationId;

    // Handle location creation or validation
    if (locationData) {
      // Create new location from provided data
      const newLocation = new Location({
        name: locationData.name,
        postCode: locationData.postCode || '',
        distance: locationData.distance || 0,
        constituency: locationData.constituency || '',
        adminDistrict: locationData.adminDistrict || '',
        cordinates: {
          longitude: locationData.cordinates.longitude,
          latitude: locationData.cordinates.latitude,
          useRotaCloud: locationData.cordinates.useRotaCloud || true
        }
      });
      
      const savedLocation = await newLocation.save();
      locationId = savedLocation._id;
    } else if (location) {
      // Use existing location ID
      if (!mongoose.isValidObjectId(location)) {
        return res.status(400).json({ message: "Invalid location ID" });
      }
      locationId = location;
    } else {
      return res.status(400).json({ 
        message: "Please provide either location ID or location data" 
      });
    }

    // Create new shift
    const shift = new Shift({
      title,
      role,
      typeOfShift: typeOfShift || [],
      startTime,
      finishTime,
      numOfShiftsPerDay: numOfShiftsPerDay || 1,
      location: locationId,
      date: new Date(date),
      user: userId
    });

    const savedShift = await shift.save();
    
    // Return populated shift with user and location details
    const populatedShift = await Shift.findById(savedShift._id)
      .populate("user", "name email")
      .populate("location");

    res.status(201).json(populatedShift);
  } catch (error) {
    console.error("Error creating shift:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get a single shift by ID
// @route   GET /api/shifts/:id
// @access  Private
export const getShift = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id || req.user._id;

    // Validate shift ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid shift ID" });
    }

    // Find shift and verify ownership
    const shift = await Shift.findById(id)
      .populate("user", "name email")
      .populate("location");

    if (!shift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    // Check authorization - user can only view their own shifts
    if (shift.user._id.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not authorized to view this shift" });
    }

    res.json(shift);
  } catch (error) {
    console.error("Error fetching shift:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update a shift
// @route   PUT /api/shifts/:id
// @access  Private
export const updateShift = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id || req.user._id;

    // Validate shift ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid shift ID" });
    }

    // Find shift and verify ownership
    const existingShift = await Shift.findById(id);
    if (!existingShift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    // Check authorization - user can only update their own shifts
    if (existingShift.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not authorized to update this shift" });
    }

    // Prepare update data (exclude user field to prevent unauthorized changes)
    const { user, _id, createdAt, updatedAt, ...updateData } = req.body;

    // Validate location ID if provided
    if (updateData.location && !mongoose.isValidObjectId(updateData.location)) {
      return res.status(400).json({ message: "Invalid location ID" });
    }

    // Convert date to Date object if provided
    if (updateData.date) {
      updateData.date = new Date(updateData.date);
    }

    // Update the shift
    const updatedShift = await Shift.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate("user", "name email")
      .populate("location");

    res.json(updatedShift);
  } catch (error) {
    console.error("Error updating shift:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a shift
// @route   DELETE /api/shifts/:id
// @access  Private
export const deleteShift = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id || req.user._id;

    // Validate shift ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid shift ID" });
    }

    // Find shift and verify ownership
    const shift = await Shift.findById(id);
    if (!shift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    // Check authorization - user can only delete their own shifts
    if (shift.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this shift" });
    }

    // Delete the shift
    await Shift.findByIdAndDelete(id);

    res.json({ message: "Shift deleted successfully", deletedShiftId: id });
  } catch (error) {
    console.error("Error deleting shift:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Batch create or update shifts
// @route   PUT /api/shifts/batch
// @access  Private
export const batchUpdateShifts = async (req, res) => {
  try {
    const { shifts } = req.body;
    const userId = req.user.id || req.user._id;

    if (!Array.isArray(shifts)) {
      return res.status(400).json({ message: "Shifts must be an array" });
    }

    const results = [];
    const errors = [];

    for (const [index, shiftData] of shifts.entries()) {
      try {
        const { id, ...updateFields } = shiftData;

        if (id) {
          // Update existing shift
          if (!mongoose.isValidObjectId(id)) {
            errors.push({ index, error: "Invalid shift ID", data: shiftData });
            continue;
          }

          // Verify ownership
          const existingShift = await Shift.findById(id);
          if (!existingShift) {
            errors.push({ index, error: "Shift not found", data: shiftData });
            continue;
          }

          if (existingShift.user.toString() !== userId.toString()) {
            errors.push({ index, error: "Not authorized to update this shift", data: shiftData });
            continue;
          }

          // Convert date if provided
          if (updateFields.date) {
            updateFields.date = new Date(updateFields.date);
          }

          const updatedShift = await Shift.findByIdAndUpdate(
            id,
            updateFields,
            { new: true, runValidators: true }
          )
            .populate("user", "name email")
            .populate("location");

          results.push({ action: "updated", shift: updatedShift });
        } else {
          // Create new shift
          const { title, role, typeOfShift, startTime, finishTime, numOfShiftsPerDay, location, date } = shiftData;

          // Validate required fields for new shifts
          if (!title || !role || !startTime || !finishTime || !location || !date) {
            errors.push({ 
              index, 
              error: "Missing required fields for new shift", 
              data: shiftData 
            });
            continue;
          }

          if (!mongoose.isValidObjectId(location)) {
            errors.push({ index, error: "Invalid location ID", data: shiftData });
            continue;
          }

          const newShift = new Shift({
            title,
            role,
            typeOfShift: typeOfShift || [],
            startTime,
            finishTime,
            numOfShiftsPerDay: numOfShiftsPerDay || 1,
            location,
            date: new Date(date),
            user: userId
          });

          const savedShift = await newShift.save();
          const populatedShift = await Shift.findById(savedShift._id)
            .populate("user", "name email")
            .populate("location");

          results.push({ action: "created", shift: populatedShift });
        }
      } catch (error) {
        errors.push({ 
          index, 
          error: error.message, 
          data: shiftData 
        });
      }
    }

    res.json({
      success: results.length > 0,
      results,
      errors,
      summary: {
        total: shifts.length,
        successful: results.length,
        failed: errors.length
      }
    });
  } catch (error) {
    console.error("Error in batch update:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
