const User = require("../models/User");
const Student = require("../models/Student");
const Result = require("../models/Result");

async function summary(req, res) {
  const [students, teachers, results] = await Promise.all([
    User.countDocuments({ role: "student" }),
    User.countDocuments({ role: "teacher" }),
    Result.countDocuments()
  ]);

  const average = await Result.aggregate([
    { $group: { _id: null, average: { $avg: "$percentage" } } }
  ]);

  res.json({
    success: true,
    stats: {
      students,
      teachers,
      results,
      averageResult: Number((average[0]?.average || 0).toFixed(2))
    }
  });
}

module.exports = { summary };
