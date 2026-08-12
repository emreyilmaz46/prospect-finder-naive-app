const express = require("express");
const { SearchController } = require("../controllers/searchController");
const { getDb } = require("../config/database");

const router = express.Router();
const searchController = new SearchController(getDb());

router.post("/", (req, res) => searchController.startSearch(req, res));
router.get("/status/:jobId", (req, res) => searchController.getJobStatus(req, res));
router.get("/jobs", (req, res) => searchController.listJobs(req, res));

module.exports = router;