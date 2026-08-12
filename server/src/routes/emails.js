const express = require("express");
const { EmailController } = require("../controllers/emailController");
const { getDb } = require("../config/database");

const router = express.Router();
const emailController = new EmailController(getDb());

router.post("/generate", (req, res) => emailController.generate(req, res));
router.get("/:prospectId", (req, res) => emailController.getByProspect(req, res));
router.post("/send", (req, res) => emailController.send(req, res));

module.exports = router;