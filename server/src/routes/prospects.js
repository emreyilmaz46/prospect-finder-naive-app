const express = require("express");
const { ProspectController } = require("../controllers/prospectController");
const { getDb } = require("../config/database");

const router = express.Router();
const prospectController = new ProspectController(getDb());

router.get("/", (req, res) => prospectController.list(req, res));
router.get("/:id", (req, res) => prospectController.get(req, res));
router.patch("/:id", (req, res) => prospectController.update(req, res));

module.exports = router;