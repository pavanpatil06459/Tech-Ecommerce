
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { db, auth } = require("./config/firebase");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const paymentRoutes = require("./routes/paymentRoutes");


app.use("/api/payment", paymentRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Tech Space Backend is running!");
});

// Firebase test
app.get("/test-firebase", async (req, res) => {
    try {
        await db.listCollections();
        res.send("Firebase connected successfully!");
    } catch (error) {
        console.error(error);
        res.status(500).send("Firebase connection failed");
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
