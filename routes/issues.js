const express = require("express");
const { list, getOne, create, update, upvote, remove } = require("../controllers/issueController");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, list);
router.get("/:id", requireAuth, getOne);
router.post("/", requireAuth, requireRole("citizen"), create);
router.put("/:id", requireAuth, update);
router.post("/:id/upvote", requireAuth, upvote);
router.delete("/:id", requireAuth, remove);

module.exports = router;
