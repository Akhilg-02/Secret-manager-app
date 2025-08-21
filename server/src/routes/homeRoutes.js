const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
    res.json({
        message: "Backend is working!",
        ok: true,
        time: new Date()
    });
});

module.exports = router;


