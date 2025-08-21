require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const rateLimit = require("express-rate-limit");
const helmet = require('helmet');;
const { errorHandler, notFound } = require("./middleware/error")

const app = express();

app.use(helmet());
app.use(cors())
app.use(express.json());

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
  })
);


const homeRoutes = require("./routes/homeRoutes");
const secretRoutes = require("./routes/secret");





const PORT = process.env.PORT || 5000;

// Routes
app.use("/api/health", homeRoutes); // For testing backend
app.use("/api/secrets", secretRoutes );

app.use(notFound);
app.use(errorHandler);



//Connect to DB before starting the server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});
