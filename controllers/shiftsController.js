import userModel from "../models/userModel.js";
import shiftsModel from "../models/shiftsModel.js";
import locationModel from "../models/locationModel.js";

// Creatng shift for a user
const createShift = async (req, res) => {

    try {

        const { title, role, typeOfShift, user, startTime, finishTime, location, date } = req.body;

        // Validate incoming request for required fields
        if (!title || !role || !typeOfShift || !user || !startTime || !finishTime || !location || !date) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        // Check if user exists
        const findUser = await userModel.findById(user);
        if (!findUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if location exists
        const findLocation = await locationModel.findById(location);
        if (!findLocation) {
            return res.status(404).json({ message: "Location not found" });
        }

        // Create shift
        const shift = new shiftsModel({
            title,
            role,
            typeOfShift,
            user,
            startTime,
            finishTime,
            location,
            date,
        });

        const newShift = await shift.save();

        // Create shift response
        const shiftRes = await shiftsModel.findById(newShift._id).populate("user").populate("location");
        return res.status(201).json(shiftRes);
    } catch(err) {

        console.error("Error creating shift: ", err);
        res.status(500).json({message: "Server error"});
    }
}


// Obtain details of a shift
const getShift = async (req, res) => {

    // Get id for update query
    const { id } = req.params;

    // Check if shift exists
    const findShift = await shiftsModel.findById(id);
    if (!findShift) {
        return res.status(404).json({ message: "Shift not found" });
    }

    // Add location details
    const shiftRes = await shiftsModel.findById(findShift._id).populate("location");

    // Return shift
    return res.status(200).json(shiftRes);
}

// Updating an existing shift
const updateShift = async (req, res) => {
    
    try {

        // Get id for update query
        const { id } = req.params;

        // This allows multiple updates to be done at once
        const { title, role, typeOfShift, startTime, finishTime, location, date } = req.body;

        // Validate incoming request for required fields
        if (!title || !role || !typeOfShift || !startTime || !finishTime || !location || !date) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        // Check if shift exists
        const findShift = await shiftsModel.findById(id);
        if (!findShift) {
            return res.status(404).json({ message: "Shift not found" });
        }

        // Update shift
        Object.assign(findShift, {
            title,
            role, 
            typeOfShift, 
            startTime, 
            finishTime, 
            location, 
            date
        });

        const updatedShift = await findShift.save();
        return res.status(200).json(updatedShift);
    } catch (err) {
         console.error("Error updating shift:", err);
        res.status(500).json({ message: "Server error" });
    }
}

// Deleting an existing shift
const deleteShift = async (req, res) => {
    try {
        // Get id for delete query
        const { id } = req.params;

         // Check if shift exists
        const findShift = await shiftsModel.findById(id);
        if (!findShift) {
            return res.status(404).json({ message: "Shift not found" });
        }

        // Delete shift
        await findShift.deleteOne();
        return res.status(200).json({ message: "Shift deleted successfully" });
    } catch (err) {
        console.error("Error deleting shift:", err);
        res.status(500).json({ message: "Server error" });
  }
}

// Batch create or update shifts
const batchShift = async (req, res) => {

    const results = [];
    const errors = [];

    // Loop through batch
    for (const [index, payload] of req.body.entries() ) {

        try {
            const { id, title, role, typeOfShift, user, startTime, finishTime, location, date } = payload;

            // Validate incoming request for batch shifts
            if ( !id && (!title || !role || !typeOfShift || !startTime || !finishTime || !location || !date) ) {
                errors.push({ index, message: "Unable to batch shift due to missing fields" });
                continue;
            }

            // Creating new shift
            if (!id && user) {

                // If fields for shift creation are present
                if (title && role && typeOfShift && startTime && finishTime && location && date && user) {

                    // Create shift
                    const shift = new shiftsModel({
                        title,
                        role,
                        typeOfShift,
                        user,
                        startTime,
                        finishTime,
                        location,
                        date,
                    });

                    const newShift = await shift.save();
                    results.push({ index, shift: newShift });
                }
                
                // Unable to identify user
                if (user) {
                    const employee = await userModel.findById(user);

                    if (!employee) {
                        errors.push({ index, message: "Unable to create shift due to unidentified user" });
                        continue;
                    }
                }

                // Unable to identify location
                if (location) {
                    const workplace = await locationModel.findById(location);

                    if (!workplace) {
                        errors.push({ index, message: "Unable to create shift due to unidentified location" });
                        continue;
                    }
                }
            }

            // Update an existing shift
            if (id && ((title && role && typeOfShift && startTime && finishTime && location && date && user))) {

                // Track shift
                const shift = await shiftsModel.findById(id);

                if (!findShift) {
                    errors.push({ index, message: "Unable to create shift due to unidentified shift"});
                    continue;
                }

                // Update shift
                Object.assign(shift, payload);
                await shift.save();
            }
            
        } catch (err) {
            console.error("Batch error: ", err);
            errors.push({ index, message: err.message });    
    }

    } 

    return res.status(207).json({ message: "Batch processed", successCount: results.length, errorCount: errors.length});
}

const updateLocation = async (req, res) => {
    try {
    const { id } = req.params;

    // Check if location exists
    const findLocation = await locationModel.findById(id);
    if (!findLocation) {
      return res.status(404).json({ message: "Location not found" });
    }

    console.log(findLocation);

    const { name, postCode } = req.body;

    // Validate required fields
    if (!name || !postCode) {
      return res
        .status(400)
        .json({ message: "Missing required fields: name, postcode" });
    }

    let constituency = findLocation.constituency;
    let adminDistrict = findLocation.adminDistrict;
    let cordinates = findLocation.cordinates;
    let distance = 0;

    // Update location
    Object.assign(findLocation, {
      name,
      postCode,
      distance,
      constituency,
      adminDistrict,
      cordinates,
    });

    const updatedLocation = await findLocation.save();

    return res.status(200).json(updatedLocation);
  } catch (err) {
    console.error("Error updating location:", err);
    return res.status(500).json({ message: "Server error" });
  }
}
export { createShift, getShift, updateShift, deleteShift, batchShift, updateLocation }