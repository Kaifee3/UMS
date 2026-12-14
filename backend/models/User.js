const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    /* =====================================================
       BASIC USER INFORMATION
    ===================================================== */

    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    username: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 6
    },


    /* =====================================================
       USER ROLE
       
       admin      = System administrator
       teacher    = Teacher
       student    = Student
    ===================================================== */

    role: {
      type: String,
      enum: [
        "admin",
        "teacher",
        "student"
      ],
      required: true
    },


    /* =====================================================
       CONTACT
    ===================================================== */

    phone: {
      type: String,
      default: "",
      trim: true
    },


    /* =====================================================
       ACCOUNT STATUS
    ===================================================== */

    isActive: {
      type: Boolean,
      default: true
    },


    /* =====================================================
       ACCOUNT CREATED BY
       
       Example:
       
       Admin creates Teacher
       createdBy = Admin User ID
       
       Student account created by Admin
       createdBy = Admin User ID
    ===================================================== */

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },

  {
    timestamps: true
  }
);


/* =========================================================
   PASSWORD HASHING
========================================================= */

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }

  try {
    this.password = await bcrypt.hash(
      this.password,
      10
    );

    next();
  } catch (error) {
    next(error);
  }
});


/* =========================================================
   PASSWORD COMPARISON
========================================================= */

userSchema.methods.comparePassword = async function (
  password
) {
  return bcrypt.compare(
    password,
    this.password
  );
};


/* =========================================================
   MODEL
========================================================= */

module.exports = mongoose.model(
  "User",
  userSchema
);