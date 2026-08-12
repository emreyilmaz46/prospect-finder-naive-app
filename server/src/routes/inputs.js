const express = require("express");
const { InputController } = require("../controllers/inputController");
const { getDb } = require("../config/database");

const router = express.Router();
const inputController = new InputController(getDb());

router.post("/", (req, res) => inputController.create(req, res));
router.get("/", (req, res) => inputController.list(req, res));
router.get("/:id", (req, res) => inputController.get(req, res));
router.put("/:id", (req, res) => inputController.update(req, res));
router.delete("/:id", (req, res) => inputController.delete(req, res));

module.exports = router;