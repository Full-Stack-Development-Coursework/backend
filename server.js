// load the values from the .env file
require("dotenv").config()

const path = require('path');
const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const app = express();


// let the frontend talk to this server
app.use(cors());

// lets us read JSON data sent in the request body which is needed later for orders
app.use(express.json());

// logger middleware: prints every request that hits the server
// it runs first, writes one line, then passes the request on with next()
app.use((req, res, next) => {
  const time = new Date().toISOString();
  console.log(time + " - " + req.method + " " + req.url);
  next();
});

// set up the database client 
const client = new MongoClient(process.env.MONGODB_URI);
let db;

// serve the lesson pictures from the images folder
app.use('/images', express.static(path.join(__dirname, 'images')));

// if the picture was not found above, the request lands here
app.use('/images', (req, res) => {
  res.status(404).json({ error: 'image not found' });
});

// home route, just to check the server is alive
app.get("/", (req, res) => {
  res.send("After school API is running");
});

// GET /lessons - send back every lesson as JSON
app.get("/lessons", async (req, res) => {
  try {
    const lessons = await db.collection("lessons").find({}).toArray();
    res.json(lessons);
  } catch (err) {
    console.log("Error getting lessons:", err.message);
    res.status(500).json({ error: "Could not get lessons" });
  }
});

// Render gives us a port in process.env.PORT, locally we use 3000
const PORT = process.env.PORT || 3000;

// connect to the database first, then start listening for requests
async function start() {
  try {
    await client.connect();
    db = client.db("afterschool");
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log("Server running on port " + PORT);
    });
  } catch (err) {
    console.log("Could not start the server:", err.message);
  }
}

start();