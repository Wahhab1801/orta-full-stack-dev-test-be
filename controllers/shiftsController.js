import userModel from "../models/userModel.js";
import shiftsModel from "../models/shiftsModel.js";
import locationModel from "../models/locationModel.js";

const createShift = async (req, res) => {

    try {
        
        const { title, role, typeOfShift, user, startTime, finishTime, location, date } = req.body;

        // Validate incoming request for required fields
        if (!title || !role || !user || !startTime || !finishTime || !location || !date) {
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

export { createShift };