const User = require("../models/User");
const Student = require("../models/Student");
const mongoose = require("mongoose");

const profileSections = [
  "basicDetails",
  "personalDetails",
  "parentGuardianDetails",
  "academicDetails",
  "medicalDetails",
  "passportVisaDetails",
  "internshipDetails"
];

const sectionAliases = {
  basic: "basicDetails",
  personal: "personalDetails",
  parent: "parentGuardianDetails",
  guardian: "parentGuardianDetails",
  academic: "academicDetails",
  medical: "medicalDetails",
  passport: "passportVisaDetails",
  internship: "internshipDetails"
};

const profileFields = [
  "basicDetails",
  "personalDetails",
  "parentGuardianDetails",
  "academicDetails",
  "achievements",
  "medicalDetails",
  "documents",
  "passportVisaDetails",
  "internshipDetails"
];

const educationLevels = [
  "Graduation",
  "12th",
  "10th"
];

const statusOptions = [
  "Active",
  "Unactive",
  "Debard",
  "Restigated",
  "Terminated"
];

function normalizeEducationRecord(record, level) {
  if (
    !record ||
    typeof record !== "object" ||
    Array.isArray(record)
  ) {
    throw new Error(
      `${level} education data must be an object`
    );
  }

  const normalized = {
    ...record
  };

  const hasMaxMarks =
    normalized.maxMarks !== undefined &&
    normalized.maxMarks !== null &&
    normalized.maxMarks !== "";

  const hasObtainedMarks =
    normalized.obtainedMarks !== undefined &&
    normalized.obtainedMarks !== null &&
    normalized.obtainedMarks !== "";

  if (!hasMaxMarks && !hasObtainedMarks) {
    return normalized;
  }

  if (!hasMaxMarks || !hasObtainedMarks) {
    throw new Error(
      `${level} maxMarks and obtainedMarks are required together`
    );
  }

  const maxMarks = Number(normalized.maxMarks);
  const obtainedMarks = Number(normalized.obtainedMarks);

  if (!Number.isFinite(maxMarks) || maxMarks <= 0) {
    throw new Error(
      `${level} maxMarks must be greater than 0`
    );
  }

  if (
    !Number.isFinite(obtainedMarks) ||
    obtainedMarks < 0 ||
    obtainedMarks > maxMarks
  ) {
    throw new Error(
      `${level} obtainedMarks must be between 0 and maxMarks`
    );
  }

  normalized.maxMarks = maxMarks;
  normalized.obtainedMarks = obtainedMarks;

  normalized.percentage = Number(
    ((obtainedMarks / maxMarks) * 100).toFixed(2)
  );

  if (!normalized.resultStatus) {
    normalized.resultStatus = "Passed";
  }

  return normalized;
}

function normalizeAcademicData(data) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new Error("Academic data must be an object");
  }

  if (!data.education) {
    return data;
  }

  if (
    typeof data.education !== "object" ||
    Array.isArray(data.education)
  ) {
    throw new Error("education must be an object");
  }

  const education = {
    ...data.education
  };

  educationLevels.forEach(level => {
    if (education[level] !== undefined) {
      education[level] =
        normalizeEducationRecord(
          education[level],
          level
        );
    }
  });

  return {
    ...data,
    education
  };
}

function normalizeAdmissionStatus(basicDetails) {
  const normalized = {
    ...(basicDetails || {})
  };

  const status =
    normalized.admissionStatus;

  if (
    status === undefined ||
    status === null ||
    status === ""
  ) {
    if (!normalized.admissionStatus) {
      normalized.admissionStatus = "Active";
    }

    return normalized;
  }

  if (!statusOptions.includes(status)) {
    throw new Error(
      `Invalid admission status. Allowed values: ${statusOptions.join(", ")}`
    );
  }

  normalized.admissionStatus = status;

  return normalized;
}

function withoutDocumentData(document) {
  if (!document) {
    return null;
  }

  const result =
    document.toObject
      ? document.toObject()
      : {
          ...document
        };

  delete result.data;
  delete result.documentId;

  if (result._id) {
    result._id = String(result._id);
  }

  return result;
}

function withoutAchievementCertificate(achievement) {
  if (!achievement) {
    return null;
  }

  const result =
    achievement.toObject
      ? achievement.toObject()
      : {
          ...achievement
        };

  if (
    result.certificate &&
    typeof result.certificate === "object"
  ) {
    delete result.certificate.data;
  }

  if (result.certificateData) {
    delete result.certificateData;
  }

  if (result._id) {
    result._id = String(result._id);
    result.id = String(result._id);
  }

  return result;
}

function getProfile(student) {
  return profileFields.reduce(
    (profile, field) => {
      profile[field] = student[field];
      return profile;
    },
    {}
  );
}

function responseFor(student) {
  const studentData =
    student.toObject
      ? student.toObject()
      : {
          ...student
        };

  studentData.documents = (
    studentData.documents || []
  ).map(document => ({
    ...withoutDocumentData(document),
    educationLevel:
      documentEducationLevel(document)
  }));

  studentData.achievements = (
    studentData.achievements || []
  ).map(withoutAchievementCertificate);

  studentData.profile =
    getProfile(studentData);

  return {
    student: studentData,
    profile: studentData.profile,
    basicDetails:
      studentData.basicDetails || {}
  };
}

function studentByIdentifier(identifier) {
  if (!identifier) {
    return null;
  }

  if (!mongoose.Types.ObjectId.isValid(identifier)) {
    return null;
  }

  return Student.findOne({
    $or: [
      {
        _id: identifier
      },
      {
        user: identifier
      }
    ]
  });
}

function hasProfileValue(value) {
  if (Array.isArray(value)) {
    return value.length > 0;
  }

  if (
    !value ||
    typeof value !== "object"
  ) {
    return (
      value !== "" &&
      value !== null &&
      value !== undefined
    );
  }

  return Object.values(value).some(
    hasProfileValue
  );
}

function calculateCompletion(student) {
  const sections = [
    ...profileSections,
    "achievements",
    "documents"
  ];

  const completed =
    sections.filter(section =>
      hasProfileValue(student[section])
    ).length;

  return Math.round(
    (completed / sections.length) * 100
  );
}

function documentEducationLevel(document) {
  if (!document) {
    return null;
  }

  return (
    document.educationLevel ||
    document.level ||
    null
  );
}

async function createStudent(req, res) {
  try {
    const {
      name,
      email,
      username,
      password,
      phone,
      rollNumber,
      course,
      semester,
      batch,
      department,
      dateOfBirth,
      address
    } = req.body;

    const existing =
      await User.findOne({
        $or: [
          {
            email
          },
          ...(username
            ? [
                {
                  username
                }
              ]
            : [])
        ]
      });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "Email or username already exists"
      });
    }

    const user =
      await User.create({
        name,
        email,
        username,
        password,
        phone,
        role: "student",
        createdBy: req.user._id
      });

    const student =
      await Student.create({
        user: user._id,
        rollNumber,
        course,
        semester,
        batch,
        department,
        dateOfBirth,
        basicDetails: {
          admissionStatus: "Active",
          address: address || ""
        }
      });

    await student.populate(
      "user",
      "name email username phone role isActive"
    );

    return res.status(201).json({
      success: true,
      message:
        "Student created successfully",
      student
    });
  } catch (error) {
    console.error(
      "Create student error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create student",
      error: error.message
    });
  }
}

async function getMyProfile(req, res) {
  try {
    const student =
      await Student.findOne({
        user: req.user._id
      }).populate(
        "user",
        "name email username phone role isActive"
      );

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    return res.json({
      success: true,
      ...responseFor(student)
    });
  } catch (error) {
    console.error(
      "Get my profile error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get student profile",
      error: error.message
    });
  }
}

async function getStudent(req, res) {
  try {
    const identifier =
      req.params.studentId;

    const query =
      studentByIdentifier(identifier);

    if (!query) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const student =
      await query
        .populate(
          "user",
          "name email username phone role isActive"
        );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    return res.json({
      success: true,
      ...responseFor(student)
    });
  } catch (error) {
    console.error(
      "Get student error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to get student",
      error: error.message
    });
  }
}

async function deleteStudent(req, res) {
  try {
    const student =
      await studentByIdentifier(
        req.params.studentId
      );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    await User.findByIdAndDelete(
      student.user
    );

    await student.deleteOne();

    return res.json({
      success: true,
      message:
        "Student deleted successfully"
    });
  } catch (error) {
    console.error(
      "Delete student error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to delete student",
      error: error.message
    });
  }
}

async function updateStudentProfile(req, res) {
  try {
    const student =
      await studentByIdentifier(
        req.params.studentId
      );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const requestedSection =
      req.body?.section;

    const section =
      sectionAliases[
        requestedSection
      ] || requestedSection;

    const data =
      req.body?.data;

    if (requestedSection) {
      if (
        !profileSections.includes(section)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid profile section"
        });
      }

      if (
        !data ||
        Array.isArray(data) ||
        typeof data !== "object"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Section data must be an object"
        });
      }

      try {
        let normalizedData =
          section === "academicDetails"
            ? normalizeAcademicData(data)
            : data;

        if (section === "basicDetails") {
          normalizedData =
            normalizeAdmissionStatus(
              normalizedData
            );
        }

        student.set(
          section,
          normalizedData
        );

        if (section === "basicDetails") {
          student.markModified(
            "basicDetails"
          );
        }
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
    } else if (
      req.body?.profile &&
      typeof req.body.profile === "object"
    ) {
      try {
        for (const field of profileFields) {
          if (
            req.body.profile[field] ===
            undefined
          ) {
            continue;
          }

          let value =
            req.body.profile[field];

          if (
            field === "academicDetails"
          ) {
            value =
              normalizeAcademicData(
                value
              );
          }

          if (
            field === "basicDetails"
          ) {
            value =
              normalizeAdmissionStatus(
                value
              );
          }

          student.set(
            field,
            value
          );

          if (
            field === "basicDetails"
          ) {
            student.markModified(
              "basicDetails"
            );
          }
        }
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message:
          "Provide profile data or a profile section"
      });
    }

    student.completionPercentage =
      calculateCompletion(student);

    await student.save();

    const savedStatus =
      student.basicDetails?.admissionStatus ||
      "Active";

    return res.json({
      success: true,
      message:
        "Student profile updated successfully",
      admissionStatus: savedStatus,
      completionPercentage:
        student.completionPercentage,
      ...responseFor(student)
    });
  } catch (error) {
    console.error(
      "Update student profile error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update student profile",
      error: error.message
    });
  }
}

async function updateMySection(req, res) {
  try {
    const requestedSection =
      req.body?.section ||
      req.params.section;

    const section =
      sectionAliases[
        requestedSection
      ] || requestedSection;

    if (
      !profileSections.includes(section)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid profile section"
      });
    }

    const data =
      req.body?.data ||
      req.body;

    if (
      !data ||
      Array.isArray(data) ||
      typeof data !== "object"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Section data must be an object"
      });
    }

    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    let normalizedData;

    try {
      normalizedData =
        section === "academicDetails"
          ? normalizeAcademicData(data)
          : data;

      if (section === "basicDetails") {
        normalizedData =
          normalizeAdmissionStatus(
            normalizedData
          );
      }
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    student.set(
      section,
      normalizedData
    );

    if (section === "basicDetails") {
      student.markModified(
        "basicDetails"
      );
    }

    student.completionPercentage =
      calculateCompletion(student);

    await student.save();

    return res.json({
      success: true,
      section,
      admissionStatus:
        student.basicDetails
          ?.admissionStatus ||
        "Active",
      completionPercentage:
        student.completionPercentage,
      ...responseFor(student)
    });
  } catch (error) {
    console.error(
      "Update my section error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update profile section",
      error: error.message
    });
  }
}

async function addAchievement(req, res) {
  try {
    const {
      title,
      achievementTitle,
      category,
      description,
      achievementDate,
      issuingOrganization,
      level,
      position,
      positionRank,
      certificateNumber,
      achievementUrl,
      skills,
      teamType,
      teamMembers,
      remarks
    } = req.body;

    const finalTitle =
      title || achievementTitle;

    if (!finalTitle) {
      return res.status(400).json({
        success: false,
        message:
          "Achievement title is required"
      });
    }

    if (!category) {
      return res.status(400).json({
        success: false,
        message:
          "Achievement category is required"
      });
    }

    if (!description) {
      return res.status(400).json({
        success: false,
        message:
          "Achievement description is required"
      });
    }

    if (!achievementDate) {
      return res.status(400).json({
        success: false,
        message:
          "Achievement date is required"
      });
    }

    if (!issuingOrganization) {
      return res.status(400).json({
        success: false,
        message:
          "Issuing organization/institution is required"
      });
    }

    if (!level) {
      return res.status(400).json({
        success: false,
        message:
          "Achievement level is required"
      });
    }

    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    let parsedSkills = [];

    if (Array.isArray(skills)) {
      parsedSkills = skills;
    } else if (typeof skills === "string") {
      try {
        const parsed = JSON.parse(skills);
        parsedSkills = Array.isArray(parsed)
          ? parsed
          : skills
              .split(",")
              .map(item => item.trim())
              .filter(Boolean);
      } catch {
        parsedSkills = skills
          .split(",")
          .map(item => item.trim())
          .filter(Boolean);
      }
    }

    let parsedTeamMembers = [];

    if (Array.isArray(teamMembers)) {
      parsedTeamMembers = teamMembers;
    } else if (typeof teamMembers === "string") {
      try {
        const parsed =
          JSON.parse(teamMembers);

        parsedTeamMembers =
          Array.isArray(parsed)
            ? parsed
            : [];
      } catch {
        parsedTeamMembers = [];
      }
    }

    const achievement = {
      title: finalTitle,
      achievementTitle: finalTitle,
      category,
      description,
      achievementDate,
      issuingOrganization,
      level,
      position:
        position || "",
      positionRank:
        positionRank || "",
      certificateNumber:
        certificateNumber || "",
      achievementUrl:
        achievementUrl || "",
      skills: parsedSkills,
      teamType:
        teamType || "",
      teamMembers:
        parsedTeamMembers,
      remarks:
        remarks || ""
    };

    if (!Array.isArray(student.achievements)) {
      student.achievements = [];
    }

    student.achievements.push(
      achievement
    );

    student.markModified(
      "achievements"
    );

    await student.save();

    return res.status(201).json({
      success: true,
      message:
        "Achievement added successfully",
      achievement:
        student.achievements[
          student.achievements.length - 1
        ]
    });
  } catch (error) {
    console.error(
      "Add achievement error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to add achievement",
      error: error.message
    });
  }
}

async function deleteAchievement(req, res) {
  try {
    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    const achievementId =
      req.params.achievementId;

    const index =
      student.achievements.findIndex(
        achievement =>
          String(achievement._id) ===
          String(achievementId)
      );

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message:
          "Achievement not found"
      });
    }

    student.achievements.splice(
      index,
      1
    );

    student.markModified(
      "achievements"
    );

    await student.save();

    return res.json({
      success: true,
      message:
        "Achievement deleted successfully"
    });
  } catch (error) {
    console.error(
      "Delete achievement error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to delete achievement",
      error: error.message
    });
  }
}

async function uploadDocument(req, res) {
  try {
    console.log("DOCUMENT UPLOAD REQUEST");
    console.log("File:", req.file);
    console.log("Body:", req.body);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Document file is required"
      });
    }

    const student = await Student.findOne({
      user: req.user._id
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    const documentType =
      req.body?.documentType ||
      req.body?.type ||
      req.body?.name ||
      req.file.originalname ||
      "Other";

    const documentTypeText = String(
      documentType
    )
      .trim()
      .toLowerCase();

    let educationLevel = "Other";

    if (
      documentTypeText.includes("graduation") ||
      documentTypeText.includes("graduate") ||
      documentTypeText.includes("degree")
    ) {
      educationLevel = "Graduation";
    } else if (
      documentTypeText.includes("12th") ||
      documentTypeText.includes("twelfth")
    ) {
      educationLevel = "12th";
    } else if (
      documentTypeText.includes("10th") ||
      documentTypeText.includes("tenth")
    ) {
      educationLevel = "10th";
    }

    if (!Array.isArray(student.documents)) {
      student.documents = [];
    }

    const document = {
      name:
        req.body?.name ||
        documentType,

      type:
        req.body?.type ||
        documentType,

      educationLevel,

      url:
        req.body?.url ||
        "",

      originalName:
        req.file.originalname,

      contentType:
        req.file.mimetype,

      size:
        req.file.size,

      data:
        req.file.buffer,

      uploadedAt:
        new Date()
    };

    student.documents.push(document);

    if (
      !student.academicDetails ||
      typeof student.academicDetails !== "object"
    ) {
      student.academicDetails = {};
    }

    if (
      !student.academicDetails.education ||
      typeof student.academicDetails.education !== "object"
    ) {
      student.academicDetails.education = {};
    }

    student.academicDetails.education[
      educationLevel
    ] = {
      ...(student.academicDetails.education[
        educationLevel
      ] || {}),
      documentUploaded: true
    };

    student.markModified("documents");
    student.markModified("academicDetails");

    student.completionPercentage =
      calculateCompletion(student);

    await student.save();

    const savedDocument =
      student.documents[
        student.documents.length - 1
      ];

    return res.status(201).json({
      success: true,
      message:
        "Document uploaded successfully",

      document:
        withoutDocumentData(
          savedDocument
        ),

      educationLevel,

      academicDetails:
        student.academicDetails,

      completionPercentage:
        student.completionPercentage
    });
  } catch (error) {
    console.error(
      "Upload document error:",
      error
    );

    console.error(
      "Error message:",
      error.message
    );

    console.error(
      "Error stack:",
      error.stack
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to upload document",
      error: error.message
    });
  }
}

async function deleteDocument(req, res) {
  try {
    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    const documentId =
      req.params.documentId;

    const index =
      student.documents.findIndex(
        document =>
          String(document._id) ===
          String(documentId)
      );

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message:
          "Document not found"
      });
    }

    student.documents.splice(
      index,
      1
    );

    student.markModified(
      "documents"
    );

    await student.save();

    return res.json({
      success: true,
      message:
        "Document deleted successfully"
    });
  } catch (error) {
    console.error(
      "Delete document error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to delete document",
      error: error.message
    });
  }
}
async function deleteStudentDocument(req, res) {
  try {
    const { studentId, documentId } = req.params;

    if (!studentId || !documentId) {
      return res.status(400).json({
        success: false,
        message: "Student ID and document ID are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID"
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    if (!Array.isArray(student.documents)) {
      return res.status(404).json({
        success: false,
        message: "No documents found"
      });
    }

    const index = student.documents.findIndex(
      document =>
        String(document._id) === String(documentId)
    );

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    const deletedDocument = student.documents[index];

    student.documents.splice(index, 1);

    student.markModified("documents");

    await student.save();

    return res.json({
      success: true,
      message: "Document deleted successfully",
      documentId: String(documentId),
      documentName:
        deletedDocument.name ||
        deletedDocument.originalName ||
        "Document"
    });
  } catch (error) {
    console.error(
      "Admin delete document error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete document",
      error: error.message
    });
  }
}

async function getMyDocument(req, res) {
  try {
    const documentId = String(
      req.params.documentId || ""
    ).trim();

    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID"
      });
    }

    const student = await Student.findOne({
      user: req.user._id
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    const documents = Array.isArray(student.documents)
      ? student.documents
      : [];

    const document = documents.find(
      item =>
        String(item?._id || "") === documentId ||
        String(item?.documentId || "") === documentId
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    if (!document.data) {
      return res.status(404).json({
        success: false,
        message: "Document file data not found"
      });
    }

    const fileData = Buffer.isBuffer(document.data)
      ? document.data
      : Buffer.from(document.data);

    if (fileData.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Document file is empty"
      });
    }

    const contentType =
      document.contentType ||
      document.type ||
      "application/octet-stream";

    const fileName =
      document.originalName ||
      document.name ||
      "document";

    const safeFileName = String(fileName).replace(
      /["\\\r\n]/g,
      ""
    );

    res.status(200);

    res.set({
      "Content-Type": contentType,
      "Content-Length": fileData.length.toString(),
      "Content-Disposition":
        `inline; filename="${safeFileName}"`,
      "Cache-Control":
        "private, no-cache, no-store, must-revalidate",
      "X-Content-Type-Options": "nosniff"
    });

    return res.send(fileData);

  } catch (error) {
    console.error(
      "GET MY DOCUMENT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to load document",
      error: error.message
    });
  }
}
async function uploadProfileImage(req, res) {
  try {
    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message:
          "Profile image is required"
      });
    }

    student.profileImage = {
      data: req.file.buffer,
      contentType:
        req.file.mimetype,
      originalName:
        req.file.originalname
    };

    student.markModified(
      "profileImage"
    );

    await student.save();

    return res.json({
      success: true,
      message:
        "Profile image updated successfully"
    });
  } catch (error) {
    console.error(
      "Upload profile image error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to upload profile image",
      error: error.message
    });
  }
}

async function getProfileImage(req, res) {
  try {
    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    if (
      !student.profileImage ||
      !student.profileImage.data
    ) {
      return res.status(404).json({
        success: false,
        message:
          "Profile image not found"
      });
    }

    res.set({
      "Content-Type":
        student.profileImage.contentType ||
        "image/jpeg",
      "Content-Disposition":
        `inline; filename="${student.profileImage.originalName || "profile-image"}"`,
      "Cache-Control":
        "private, no-cache, no-store, must-revalidate"
    });

    return res.send(
      student.profileImage.data
    );
  } catch (error) {
    console.error(
      "Get profile image error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load profile image",
      error: error.message
    });
  }
}

async function getStudentProfileImage(req, res) {
  try {
    const { studentId } = req.params;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: "Student ID is required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const student = await Student.findById(studentId)
      .select("profileImage");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    if (
      !student.profileImage ||
      !student.profileImage.data
    ) {
      return res.status(404).json({
        success: false,
        message: "Profile image not found"
      });
    }

    const contentType =
      student.profileImage.contentType ||
      "image/jpeg";

    const originalName =
      student.profileImage.originalName ||
      "profile-image";

    res.set({
      "Content-Type": contentType,
      "Content-Disposition":
        `inline; filename="${originalName.replace(
          /["\\\r\n]/g,
          ""
        )}"`,
      "Cache-Control":
        "private, no-cache, no-store, must-revalidate"
    });

    return res.send(
      student.profileImage.data
    );
  } catch (error) {
    console.error(
      "Admin get profile image error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to load profile image",
      error: error.message
    });
  }
}

async function getMyBankDetails(req, res) {
  try {
    const student =
      await Student.findOne({
        user: req.user._id
      }).select("bankDetails");

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    return res.status(200).json({
      success: true,
      bankDetails:
        student.bankDetails || {
          accountHolderName: "",
          bankName: "",
          accountNumber: "",
          ifscCode: "",
          branchName: "",
          accountType: "",
          upiId: ""
        }
    });
  } catch (error) {
    console.error(
      "Get bank details error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get bank details",
      error: error.message
    });
  }
}

async function getStudentDocument(req, res) {
  try {
    const { studentId, documentId } = req.params;

    const cleanStudentId = String(studentId || "").trim();
    const cleanDocumentId = String(documentId || "").trim();

    if (!mongoose.Types.ObjectId.isValid(cleanStudentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(cleanDocumentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID"
      });
    }

    const student = await Student.findOne({
      $or: [
        { _id: cleanStudentId },
        { user: cleanStudentId }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
        studentId: cleanStudentId
      });
    }

    const documents = Array.isArray(student.documents)
      ? student.documents
      : [];

    const document = documents.find(
      item =>
        String(item?._id || "") === cleanDocumentId ||
        String(item?.documentId || "") === cleanDocumentId
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
        studentId: cleanStudentId,
        documentId: cleanDocumentId
      });
    }

    if (!document.data) {
      return res.status(404).json({
        success: false,
        message: "Document file data not found",
        documentId: cleanDocumentId
      });
    }

    const fileData = Buffer.isBuffer(document.data)
      ? document.data
      : Buffer.from(document.data);

    if (fileData.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Document file is empty",
        documentId: cleanDocumentId
      });
    }

    const contentType =
      document.contentType ||
      document.type ||
      "application/octet-stream";

    const fileName =
      document.originalName ||
      document.name ||
      "document";

    const safeFileName = String(fileName).replace(
      /["\\\r\n]/g,
      ""
    );

    res.status(200);

    res.set({
      "Content-Type": contentType,
      "Content-Length": fileData.length.toString(),
      "Content-Disposition": `inline; filename="${safeFileName}"`,
      "Cache-Control": "private, no-cache, no-store, must-revalidate",
      "X-Content-Type-Options": "nosniff"
    });

    return res.send(fileData);

  } catch (error) {
    console.error(
      "GET STUDENT DOCUMENT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to load document",
      error: error.message
    });
  }
}

async function updateMyBankDetails(req, res) {
  try {
    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    const {
      accountHolderName,
      bankName,
      accountNumber,
      ifscCode,
      branchName,
      accountType,
      upiId
    } = req.body;

    student.bankDetails = {
      accountHolderName:
        accountHolderName || "",
      bankName:
        bankName || "",
      accountNumber:
        accountNumber || "",
      ifscCode:
        ifscCode || "",
      branchName:
        branchName || "",
      accountType:
        accountType || "",
      upiId:
        upiId || ""
    };

    await student.save();

    return res.status(200).json({
      success: true,
      message:
        "Bank details updated successfully",
      bankDetails:
        student.bankDetails
    });
  } catch (error) {
    console.error(
      "Update bank details error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update bank details",
      error: error.message
    });
  }
}

module.exports = {
  createStudent,
  getMyProfile,
  getStudent,
  updateStudentProfile,
  deleteStudent,
  updateMySection,

  addAchievement,
  deleteAchievement,

  uploadDocument,
  deleteDocument,
  getMyDocument,

  uploadProfileImage,
  getProfileImage,
  getStudentProfileImage,

  getStudentDocument,
  deleteStudentDocument,

  getMyBankDetails,
  updateMyBankDetails
};