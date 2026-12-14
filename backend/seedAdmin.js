const dotenv = require("dotenv");
const connectDB = require("./config/db");
const User = require("./models/User");

dotenv.config();

async function seed() {
  await connectDB();

  const email = process.env.ADMIN_EMAIL || "admin@indra-ums.local";
  const password = process.env.ADMIN_PASSWORD || "Admin@12345";

  const exists = await User.findOne({ email });
  if (exists) {
    console.log("Admin already exists:", email);
    process.exit(0);
  }

  await User.create({
    name: "System Administrator",
    email,
    username: "admin",
    password,
    role: "admin"
  });

  console.log(`Admin created: ${email} / ${password}`);
  process.exit(0);
}

seed();
