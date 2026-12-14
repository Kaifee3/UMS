const router = require("express").Router();
const { protect } = require("../middlewares/authMiddleware");
const { allowRoles } = require("../middlewares/roleMiddleware");
const { summary } = require("../controllers/dashboardController");

router.get("/summary", protect, allowRoles("admin"), summary);

module.exports = router;
