import dotenv from "dotenv";
dotenv.config(); // ✅ MUST BE FIRST

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import Users from "./module/UserSchema.js";

const App = express();

App.use(express.json());
App.use(cors());

const PORT = process.env.PORT || 3000;

// ✅ Start server only AFTER DB connects
const startServer = async () => {
    try {
        await connectDB();

        App.listen(PORT, () => {
            console.log(`server is purring at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server start error:", error.message);
    }
};

startServer();

// 🔹 GET USERS
App.get("/users", async (req, res) => {
    try {
        const users = await Users.find();
        res.status(200).json({
            success: true,
            data: users,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// 🔹 SIGNUP
App.post("/signup", async (req, res) => {
    try {
        console.log("REQ BODY:", req.body);

        const { name, email, password } = req.body;

        // basic validation
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        // check existing user
        const existingUser = await Users.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already exists",
            });
        }

        const newUser = new Users({ name, email, password });
        await newUser.save();

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: newUser,
        });

    } catch (error) {
        console.error("Signup error:", error.message);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});