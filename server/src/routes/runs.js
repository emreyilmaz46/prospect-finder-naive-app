const express = require("express");
const { RunController } = require("../controllers/runController");
const { getDb } = require("../config/database");

const router = express.Router();
const runController = new RunController(getDb());

router.post("/", (req, res) => runController.create(req, res));
router.get("/", (req, res) => runController.list(req, res));
router.get("/:id", (req, res) => runController.get(req, res));
router.get("/:id/prospects", (req, res) => runController.getProspects(req, res));
router.patch("/:id/status", (req, res) => runController.updateStatus(req, res));
router.delete("/:id", (req, res) => runController.delete(req, res));

module.exports = router;