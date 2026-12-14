import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  FileText,
  Plus,
  Trash2,
  Upload,
  X,
  UserRound,
  UsersRound,
  GraduationCap,
  Trophy,
  HeartPulse,
  Plane,
  BriefcaseBusiness,
  ChevronRight,
  Camera,
  Pencil,
  CalendarDays,
  ShieldCheck
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./StudentProfile.css";
import campusImage from "../public/Indira University Campus Entrance.png";

const sections = [
  "Basic Details",
  "Personal Details",
  "Parent/Guardian Details",
  "Academic Details",
  "Achievements",
  "Medical Details",
  "Passport/Visa Details",
  "Internship Details"
];

const sectionKeys = {
  "Basic Details": "basicDetails",
  "Personal Details": "personalDetails",
  "Parent/Guardian Details": "parentGuardianDetails",
  "Academic Details": "academicDetails",
  Achievements: "achievements",
  "Medical Details": "medicalDetails",
  "Passport/Visa Details": "passportVisaDetails",
  "Internship Details": "internshipDetails"
};

const fields = {
  "Basic Details": [
    ["firstName", "First Name"],
    ["middleName", "Middle Name"],
    ["lastName", "Last Name"],
    ["dateOfBirth", "Date of Birth"],
    ["academicSession", "Academic Session"],
    ["admissionQuotaType", "Admission Quota Type"],
    ["admissionCategory", "Admission Category"],
    ["admissionStatus", "Admission Status"],
    ["studentUniqueId", "Student Unique ID"],
    ["course", "Select Program"],
    ["currentAcademicSession", "Current Academic Session"],
    ["semester", "Current Semester"],
    ["section", "Section/Division"],
    ["dateOfAdmission", "Date of Admission"]
  ],

  "Personal Details": [
    ["title", "Title"],
    ["firstName", "First Name"],
    ["middleName", "Middle Name"],
    ["lastName", "Last Name"],
    ["eligibilityName", "Name as per Eligibility"],
    ["officialEmail", "Official Mail ID"],
    ["personalEmail", "Personal Mail ID"],
    ["bloodGroup", "Blood Group"],
    ["maritalStatus", "Marital Status"],
    ["domicile", "Domicile"],
    ["reservation", "Reservation"],
    ["subCaste", "Sub-Caste"],
    ["nationality", "Nationality"],
    ["religion", "Religion"],
    ["caste", "Caste"],
    ["aadharNumber", "Aadhar Card No."],
    ["countryCode", "Country Code"],
    ["mobile", "Mobile No."],
    ["permanentAddress", "Permanent Address"],
    ["permanentState", "Permanent Address State"],
    ["permanentCity", "Permanent Address City"],
    ["permanentLandmark", "Permanent Address Landmark"],
    ["currentAddress", "Current Address"],
    ["currentState", "Current Address State"],
    ["currentCity", "Current Address City"],
    ["currentLandmark", "Current Address Landmark"]
  ],

  "Parent/Guardian Details": [
    ["fatherName", "Father Full Name"],
    ["fatherContact", "Father Contact No."],
    ["fatherOccupation", "Father Occupation"],
    ["fatherDesignation", "Father Designation"],
    ["fatherIncome", "Father Annual Income"],
    ["fatherEmail", "Father Email ID"],
    ["motherName", "Mother Full Name"],
    ["motherContact", "Mother Contact No."],
    ["motherOccupation", "Mother Occupation"],
    ["motherDesignation", "Mother Designation"],
    ["motherIncome", "Mother Annual Income"],
    ["motherEmail", "Mother Email ID"],
    ["address", "Residential Address"],
    ["country", "Country"],
    ["state", "State"],
    ["city", "City"],
    ["pinCode", "Pin-Code"]
  ],

  "Medical Details": [
    ["dateOfBirth", "Date of Birth"],
    ["bloodGroup", "Blood Group"],
    ["ailmentStatus", "Present Status of Ailment"],
    ["identificationMarks", "Identification Marks"],
    ["familyHistory", "Family History"],
    ["physicalDisability", "Physical Disability"]
  ],

  "Passport/Visa Details": [
    ["passportName", "Name As Per Passport"],
    ["passportNumber", "Passport No."],
    ["passportCountry", "Passport Issuing Country"],
    ["passportIssuedDate", "Passport Issued Date"],
    ["passportExpiryDate", "Passport Expiry Date"],
    ["visaNumber", "Visa No."],
    ["visaCountry", "Visa Issuing Country"],
    ["visaIssuedDate", "Visa Issued Date"],
    ["visaExpiryDate", "Visa Expiry Date"]
  ],

  "Internship Details": [
    ["companyName", "Company Name"],
    ["jobProfile", "Job Profile"],
    ["designation", "Designation"],
    ["startDate", "Start Date"],
    ["endDate", "End Date"],
    ["timePeriodMonths", "Time Period (Months)"]
  ]
};

const educationTypes = [
  "Graduation",
  "12th",
  "10th"
];

const resultStatuses = [
  "Passed",
  "Awaited",
  "Failed",
  "Compartment",
  "Not Applicable"
];

const achievementCategories = [
  "Academic",
  "Technical",
  "Certification",
  "Competition",
  "Research",
  "Internship / Professional",
  "Cultural",
  "Sports",
  "Leadership",
  "Volunteering / Social Service",
  "Hackathon",
  "Seminar / Workshop",
  "Publication",
  "Other"
];

const achievementLevels = [
  "University / College",
  "Department",
  "District",
  "State",
  "National",
  "International"
];

const yearOptions = Array.from(
  { length: 21 },
  (_, index) => String(new Date().getFullYear() - 10 + index)
);

const selectOptions = {
  academicSession: yearOptions,

  admissionQuotaType: [
    "General",
    "Management",
    "NRI",
    "Other"
  ],

  admissionCategory: [
    "General",
    "OBC",
    "SC",
    "ST",
    "EWS"
  ],

  admissionStatus: [
    "Active",
    "Unactive",
    "Debard",
    "Restigated",
    "Terminated"
  ],

  course: [
    "MCA",
    "MBA",
    "BCA",
    "BBA",
    "M.Tech"
  ],

  currentAcademicSession: [
    "2026",
    "2027",
    "2028",
    "2029"
  ],

  semester: [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6"
  ],

  section: [
    "1",
    "2",
    "3",
    "A",
    "B",
    "C"
  ],

  title: [
    "Mr.",
    "Ms.",
    "Mrs.",
    "Dr."
  ],

  bloodGroup: [
    "A+",
    "A-",
    "B+",
    "B-",
    "AB+",
    "AB-",
    "O+",
    "O-"
  ],

  maritalStatus: [
    "Single",
    "Married",
    "Other"
  ],

  domicile: [
    "Bihar",
    "Delhi",
    "Uttar Pradesh",
    "Maharashtra",
    "West Bengal",
    "Other"
  ],

  reservation: [
    "General",
    "OBC",
    "SC",
    "ST",
    "EWS"
  ],

  nationality: [
    "Indian",
    "Other"
  ],

  religion: [
    "Hindu",
    "Muslim",
    "Christian",
    "Sikh",
    "Buddhist",
    "Jain",
    "Other"
  ],

  physicalDisability: [
    "Yes",
    "No"
  ],

  ailmentStatus: [
    "Healthy",
    "Under Treatment",
    "Recovered",
    "Other"
  ]
};

const dateFields = new Set([
  "dateOfBirth",
  "dateOfAdmission",
  "passportIssuedDate",
  "passportExpiryDate",
  "visaIssuedDate",
  "visaExpiryDate",
  "startDate",
  "endDate"
]);

const emptyAchievement = {
  title: "",
  category: "",
  description: "",
  achievementDate: "",
  issuingOrganization: "",
  level: "",
  positionRank: "",
  certificateNumber: "",
  achievementUrl: "",
  skills: [],
  teamType: "",
  teamMembers: "",
  remarks: "",
  certificateFile: null
};

function sectionSlug(section) {
  return section
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function sectionFromHash() {
  const hash = window.location.hash
    .replace(/^#/, "")
    .toLowerCase();

  return (
    sections.find(
      section => sectionSlug(section) === hash
    ) || "Basic Details"
  );
}

function normalizeProfileState(student) {
  const nestedProfile =
    student?.profile &&
    typeof student.profile === "object"
      ? student.profile
      : {};

  const merged = {
    ...(student || {}),
    ...nestedProfile
  };

  merged.documents = Array.isArray(merged.documents)
    ? merged.documents.map(document => ({
        ...document,
        _id: document?._id
          ? String(document._id)
          : ""
      }))
    : [];

  return merged;
}

function dateInputValue(value) {
  if (!value) return "";

  const text = String(value);

  if (/^\d{2}[-/]\d{2}[-/]\d{4}$/.test(text)) {
    const [day, month, year] =
      text.split(/[-/]/);

    return `${year}-${month}-${day}`;
  }

  return text.slice(0, 10);
}

function getDocumentId(document) {
  if (!document?._id) {
    return "";
  }

  return String(document._id).trim();
}

function getEducationLevel(document) {
  if (!document) {
    return null;
  }

  const values = [
    document.educationLevel,
    document.documentType,
    document.type,
    document.name,
    document.originalName
  ]
    .filter(Boolean)
    .map(value =>
      String(value)
        .trim()
        .toLowerCase()
    );

  const value = values.join(" ");

  if (
    value.includes("graduation") ||
    value.includes("graduate") ||
    value.includes("degree")
  ) {
    return "Graduation";
  }

  if (
    value.includes("12th") ||
    value.includes("12 th") ||
    value.includes("twelfth") ||
    value.includes("higher secondary") ||
    value.includes("intermediate")
  ) {
    return "12th";
  }

  if (
    value.includes("10th") ||
    value.includes("10 th") ||
    value.includes("tenth") ||
    value.includes("matriculation") ||
    value.includes("high school")
  ) {
    return "10th";
  }

  return null;
}

function EditableField({
  fieldKey,
  label,
  value,
  onChange
}) {
  const options = selectOptions[fieldKey];

  const statusField =
    fieldKey === "admissionStatus";

  const fieldIcons = {
    firstName: UserRound,
    middleName: UserRound,
    lastName: UserRound,
    dateOfBirth: CalendarDays,
    gender: UserRound,
    bloodGroup: ShieldCheck,
    academicSession: GraduationCap,
    admissionCategory: FileText,
    admissionQuotaType: FileText,
    admissionStatus: ShieldCheck,
    studentUniqueId: FileText,
    course: GraduationCap,
    currentAcademicSession: GraduationCap,
    semester: CalendarDays,
    section: FileText,
    dateOfAdmission: CalendarDays,
    officialEmail: FileText,
    personalEmail: FileText,
    mobile: FileText,
    nationality: FileText
  };

  const FieldIcon = fieldIcons[fieldKey] || FileText;

  return (
    <label className="profile-field">
      <span className="profile-field-label">
        <FieldIcon size={16} strokeWidth={2} />
        <span>{label}</span>

        {statusField && (
          <small className="locked-field">
            Admin only
          </small>
        )}
      </span>

      {options ? (
        <select
          className="profile-input profile-select"
          value={value || ""}
          disabled={statusField}
          onChange={event =>
            onChange(event.target.value)
          }
        >
          <option value="">
            Select {label}
          </option>

          {options.map(option => (
            <option
              key={option}
              value={option}
            >
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          className="profile-input"
          type={
            dateFields.has(fieldKey)
              ? "date"
              : "text"
          }
          value={
            dateFields.has(fieldKey)
              ? dateInputValue(value)
              : value ?? ""
          }
          placeholder={`Enter ${label.toLowerCase()}`}
          onChange={event =>
            onChange(event.target.value)
          }
        />
      )}
    </label>
  );
}

function UploadCard({
  label,
  onUpload,
  uploading
}) {
  return (
    <div className="upload-field">
      <span>
        {label} <b>*</b>
      </span>

      <div className="upload-card">
        <div className="upload-preview">
          <FileText size={30} />
        </div>

        <label className="upload-button">
          <Upload size={16} />

          {uploading
            ? "Uploading..."
            : "Upload"}

          <input
            type="file"
            accept=".jpg,.jpeg,.png,.jfif,.pdf"
            disabled={uploading}
            onChange={event => {
              const file =
                event.target.files?.[0];

              if (file) {
                onUpload(file, label);
              }

              event.target.value = "";
            }}
          />
        </label>

        <small>
          Accepted formats:
          .jpg, .jpeg, .png, .jfif, .pdf
          <br />
          Size: 20KB - 500KB
        </small>
      </div>
    </div>
  );
}

function DeleteConfirmationCard({
  open,
  title,
  description,
  onCancel,
  onConfirm,
  deleting
}) {
  if (!open) return null;

  return (
    <div
      className="delete-modal-overlay"
      onClick={event => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onCancel();
        }
      }}
    >
      <div className="delete-modal-card">
        <div className="delete-modal-icon">
          <Trash2 size={22} />
        </div>

        <h3>{title}</h3>

        <p>{description}</p>

        <div className="delete-modal-actions">
          <button
            type="button"
            className="delete-cancel-btn"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>

          <button
            type="button"
            className="delete-confirm-btn"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting
              ? "Deleting..."
              : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

function AcademicDetails({
  form,
  documents,
  update,
  uploadDocument,
  requestDeleteDocument,
  viewDocument,
  uploading
}) {
  const [
    activeEducation,
    setActiveEducation
  ] = useState("Graduation");

  const education =
    form.education || {};

  const current =
    education[activeEducation] || {};

  const percentage =
    current.maxMarks !== undefined &&
    current.maxMarks !== "" &&
    current.obtainedMarks !== undefined &&
    current.obtainedMarks !== "" &&
    Number(current.maxMarks) > 0
      ? (
          Number(current.obtainedMarks) /
          Number(current.maxMarks)
        ) * 100
      : "";

  function updateEducation(
    key,
    value
  ) {
    const nextEducation = {
      ...current,
      [key]: value
    };

    if (
      key === "maxMarks" ||
      key === "obtainedMarks"
    ) {
      const maxMarks =
        Number(nextEducation.maxMarks);

      const obtainedMarks =
        Number(nextEducation.obtainedMarks);

      if (
        maxMarks > 0 &&
        obtainedMarks >= 0 &&
        obtainedMarks <= maxMarks
      ) {
        nextEducation.percentage =
          Number(
            (
              (obtainedMarks /
                maxMarks) *
              100
            ).toFixed(2)
          );
      }
    }

    update("education", {
      ...education,
      [activeEducation]:
        nextEducation
    });
  }

  const academicDocuments = (
    Array.isArray(documents)
      ? documents
      : []
  ).filter(document => {
    return getEducationLevel(document) === activeEducation;
  });

  return (
    <div className="academic-details-editor">

      <div className="education-tabs">
        {educationTypes.map(type => (
          <button
            type="button"
            key={type}
            className={
              activeEducation === type
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveEducation(type)
            }
          >
            {type}
          </button>
        ))}
      </div>

      <h3 className="education-heading">
        {activeEducation} Details
      </h3>

      <div className="profile-grid two">

        <EditableField
          fieldKey="universityName"
          label={
            activeEducation ===
            "Graduation"
              ? "University Name"
              : "School Name"
          }
          value={
            current.universityName ||
            current.schoolName ||
            ""
          }
          onChange={value =>
            updateEducation(
              activeEducation ===
                "Graduation"
                ? "universityName"
                : "schoolName",
              value
            )
          }
        />

        <EditableField
          fieldKey="boardName"
          label="Board Name"
          value={
            current.boardName || ""
          }
          onChange={value =>
            updateEducation(
              "boardName",
              value
            )
          }
        />

        <EditableField
          fieldKey="yearOfPassing"
          label="Year of Passing"
          value={
            current.yearOfPassing || ""
          }
          onChange={value =>
            updateEducation(
              "yearOfPassing",
              value
            )
          }
        />

        <EditableField
          fieldKey="maxMarks"
          label="Max Marks"
          value={
            current.maxMarks ?? ""
          }
          onChange={value =>
            updateEducation(
              "maxMarks",
              value
            )
          }
        />

        <EditableField
          fieldKey="obtainedMarks"
          label="Obtained Marks"
          value={
            current.obtainedMarks ?? ""
          }
          onChange={value =>
            updateEducation(
              "obtainedMarks",
              value
            )
          }
        />

        <label className="profile-field">
          <span>Percentage</span>

          <input
            className="profile-input calculated-field"
            readOnly
            value={
              percentage !== ""
                ? Number(
                    percentage
                  ).toFixed(2)
                : current.percentage ||
                  ""
            }
            placeholder="Auto calculated"
          />
        </label>

        <label className="profile-field">
          <span>Result Status</span>

          <select
            className="profile-input profile-select"
            value={
              current.resultStatus ||
              ""
            }
            onChange={event =>
              updateEducation(
                "resultStatus",
                event.target.value
              )
            }
          >
            <option value="">
              Select Result Status
            </option>

            {resultStatuses.map(
              status => (
                <option
                  key={status}
                  value={status}
                >
                  {status}
                </option>
              )
            )}
          </select>
        </label>

        <label className="profile-field">
          <span>Document Status</span>

          <input
            className="profile-input"
            readOnly
            value={
              current.documentUploaded
                ? "Uploaded"
                : "Not uploaded"
            }
          />
        </label>

      </div>

      <div className="education-upload">
        <UploadCard
          label={`${activeEducation} Document`}
          onUpload={uploadDocument}
          uploading={uploading}
        />
      </div>

      <div className="academic-uploaded-documents">

        <div className="academic-documents-heading">
          <div>
            <h3>
              {activeEducation} Certificates
            </h3>

            <p>
              Only {activeEducation} certificates
              are displayed here.
            </p>
          </div>
        </div>

        {academicDocuments.length ? (
          <div className="saved-documents-list">
            {academicDocuments.map(
              document => (
                <div
                  className="saved-document"
                  key={getDocumentId(
                    document
                  )}
                >
                  <div className="document-icon">
                    <FileText size={20} />
                  </div>

                  <div className="document-info">
                    <strong>
                      {document.name ||
                        `${activeEducation} Document`}
                    </strong>

                    <small>
                      {document.originalName ||
                        "Uploaded certificate"}
                    </small>
                  </div>

                  <div className="document-actions">
                    <button
                      type="button"
                      className="document-view-button"
                      onClick={() =>
                        viewDocument(
                          document
                        )
                      }
                    >
                      View
                    </button>

                    <button
                      type="button"
                      className="document-delete-button"
                      onClick={() =>
                        requestDeleteDocument(
                          document
                        )
                      }
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="empty-document-card">
            <FileText size={28} />

            <strong>
              No {activeEducation}
              {" "}certificate uploaded
            </strong>

            <span>
              Upload the {activeEducation}
              certificate using the upload
              button above.
            </span>
          </div>
        )}

      </div>
    </div>
  );
}

function AchievementForm({
  value,
  setValue,
  onSave,
  onCancel,
  saving
}) {
  const [
    skillInput,
    setSkillInput
  ] = useState("");

  function update(
    field,
    fieldValue
  ) {
    setValue(current => ({
      ...current,
      [field]: fieldValue
    }));
  }

  function addSkill() {
    const skill =
      skillInput.trim();

    if (!skill) return;

    const skills =
      value.skills || [];

    if (
      skills.some(
        item =>
          item.toLowerCase() ===
          skill.toLowerCase()
      )
    ) {
      setSkillInput("");
      return;
    }

    update("skills", [
      ...skills,
      skill
    ]);

    setSkillInput("");
  }

  function removeSkill(skill) {
    update(
      "skills",
      (value.skills || []).filter(
        item => item !== skill
      )
    );
  }

  return (
    <div className="achievement-form-card">

      <div className="achievement-form-header">
        <div>
          <h3>
            Add Achievement
          </h3>

          <p>
            Enter complete achievement
            details below.
          </p>
        </div>

        <button
          type="button"
          className="achievement-close-btn"
          onClick={onCancel}
        >
          <X size={18} />
        </button>
      </div>

      <div className="profile-grid two">

        <label className="profile-field">
          <span>
            Achievement Title <b>*</b>
          </span>

          <input
            className="profile-input"
            value={value.title}
            onChange={event =>
              update(
                "title",
                event.target.value
              )
            }
          />
        </label>

        <label className="profile-field">
          <span>
            Achievement Category <b>*</b>
          </span>

          <select
            className="profile-input profile-select"
            value={value.category}
            onChange={event =>
              update(
                "category",
                event.target.value
              )
            }
          >
            <option value="">
              Select Category
            </option>

            {achievementCategories.map(
              category => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              )
            )}
          </select>
        </label>

        <label className="profile-field full-width">
          <span>
            Description <b>*</b>
          </span>

          <textarea
            className="profile-textarea"
            rows="4"
            value={value.description}
            onChange={event =>
              update(
                "description",
                event.target.value
              )
            }
          />
        </label>

        <label className="profile-field">
          <span>
            Achievement Date <b>*</b>
          </span>

          <input
            className="profile-input"
            type="date"
            value={
              dateInputValue(
                value.achievementDate
              )
            }
            onChange={event =>
              update(
                "achievementDate",
                event.target.value
              )
            }
          />
        </label>

        <label className="profile-field">
          <span>
            Issuing Organization /
            Institution <b>*</b>
          </span>

          <input
            className="profile-input"
            value={
              value.issuingOrganization
            }
            onChange={event =>
              update(
                "issuingOrganization",
                event.target.value
              )
            }
          />
        </label>

        <label className="profile-field">
          <span>
            Level <b>*</b>
          </span>

          <select
            className="profile-input profile-select"
            value={value.level}
            onChange={event =>
              update(
                "level",
                event.target.value
              )
            }
          >
            <option value="">
              Select Level
            </option>

            {achievementLevels.map(
              level => (
                <option
                  key={level}
                  value={level}
                >
                  {level}
                </option>
              )
            )}
          </select>
        </label>

        <label className="profile-field">
          <span>
            Position / Rank
          </span>

          <input
            className="profile-input"
            value={
              value.positionRank
            }
            onChange={event =>
              update(
                "positionRank",
                event.target.value
              )
            }
          />
        </label>

        <label className="profile-field">
          <span>
            Certificate Number / ID
          </span>

          <input
            className="profile-input"
            value={
              value.certificateNumber
            }
            onChange={event =>
              update(
                "certificateNumber",
                event.target.value
              )
            }
          />
        </label>

        <label className="profile-field">
          <span>
            Achievement URL
          </span>

          <input
            className="profile-input"
            type="url"
            value={
              value.achievementUrl
            }
            onChange={event =>
              update(
                "achievementUrl",
                event.target.value
              )
            }
          />
        </label>

        <label className="profile-field">
          <span>
            Team / Individual
          </span>

          <select
            className="profile-input profile-select"
            value={
              value.teamType
            }
            onChange={event =>
              update(
                "teamType",
                event.target.value
              )
            }
          >
            <option value="">
              Select
            </option>

            <option value="Individual">
              Individual
            </option>

            <option value="Team">
              Team
            </option>
          </select>
        </label>

        <label className="profile-field">
          <span>
            Team Members
          </span>

          <input
            className="profile-input"
            value={
              value.teamMembers
            }
            onChange={event =>
              update(
                "teamMembers",
                event.target.value
              )
            }
          />
        </label>

        <div className="profile-field full-width">
          <span>
            Skills / Technologies Used
          </span>

          <div className="achievement-tag-area">

            <div className="achievement-tags">
              {(value.skills || []).map(
                skill => (
                  <span
                    className="achievement-tag"
                    key={skill}
                  >
                    {skill}

                    <button
                      type="button"
                      onClick={() =>
                        removeSkill(skill)
                      }
                    >
                      <X size={12} />
                    </button>
                  </span>
                )
              )}
            </div>

            <div className="skill-input-row">

              <input
                className="profile-input"
                value={skillInput}
                placeholder="Type skill and press Enter"
                onChange={event =>
                  setSkillInput(
                    event.target.value
                  )
                }
                onKeyDown={event => {
                  if (
                    event.key ===
                    "Enter"
                  ) {
                    event.preventDefault();
                    addSkill();
                  }
                }}
              />

              <button
                type="button"
                className="add-skill-btn"
                onClick={addSkill}
              >
                Add
              </button>

            </div>
          </div>
        </div>

        <label className="profile-field full-width">
          <span>
            Certificate / Document
          </span>

          <input
            className="profile-input"
            type="file"
            accept=".jpg,.jpeg,.png,.jfif,.pdf"
            onChange={event =>
              update(
                "certificateFile",
                event.target.files?.[0] ||
                  null
              )
            }
          />

          <small>
            Optional / Recommended
          </small>
        </label>

        <label className="profile-field full-width">
          <span>
            Remarks
          </span>

          <textarea
            className="profile-textarea"
            rows="4"
            value={
              value.remarks
            }
            onChange={event =>
              update(
                "remarks",
                event.target.value
              )
            }
          />
        </label>

      </div>

      <div className="achievement-form-actions">

        <button
          type="button"
          className="achievement-cancel-btn"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>

        <button
          type="button"
          className="achievement-save-btn"
          onClick={onSave}
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : "Save Achievement"}
        </button>

      </div>
    </div>
  );
}

function AchievementsSection({
  achievements,
  onAdd,
  onDelete,
  showForm,
  setShowForm,
  achievement,
  setAchievement,
  saving
}) {
  return (
    <div className="achievement-section">

      {!showForm && (
        <div className="profile-table-toolbar">
          <button
            type="button"
            className="add-row"
            onClick={() =>
              setShowForm(true)
            }
          >
            <Plus size={18} />
            ADD AWARD
          </button>
        </div>
      )}

      {showForm && (
        <AchievementForm
          value={achievement}
          setValue={setAchievement}
          onSave={onAdd}
          onCancel={() =>
            setShowForm(false)
          }
          saving={saving}
        />
      )}

      <div className="profile-table">

        <header>
          <span>Sr.No.</span>
          <span>Award Name</span>
          <span>
            Achievement Type
          </span>
          <span>
            Achievement Level
          </span>
          <span>Year</span>
          <span>Settings</span>
        </header>

        {!achievements?.length ? (
          <div className="table-empty">

            <strong>
              No Data Available
            </strong>

            <span>
              There are no records to
              display at this time.
            </span>

          </div>
        ) : (
          achievements.map(
            (item, index) => (
              <div
                className="achievement-row"
                key={
                  item._id ||
                  item.id ||
                  index
                }
              >
                <span>
                  {index + 1}
                </span>

                <div>
                  <strong>
                    {item.title || "-"}
                  </strong>

                  <small>
                    {item.issuingOrganization ||
                      ""}
                  </small>
                </div>

                <span>
                  {item.category || "-"}
                </span>

                <span>
                  {item.level || "-"}
                </span>

                <span>
                  {item.achievementDate
                    ? dateInputValue(
                        item.achievementDate
                      ).slice(0, 4)
                    : "-"}
                </span>

                <button
                  type="button"
                  className="small-delete-btn"
                  onClick={() =>
                    onDelete(item)
                  }
                >
                  <Trash2 size={15} />
                  Delete
                </button>

              </div>
            )
          )
        )}

      </div>
    </div>
  );
}

function ProfileSection({
  section,
  form,
  documents,
  update,
  uploadDocument,
  requestDeleteDocument,
  viewDocument,
  uploading,
  achievementProps
}) {
  if (
    section === "Achievements"
  ) {
    return (
      <AchievementsSection
        {...achievementProps}
      />
    );
  }

  if (
    section === "Academic Details"
  ) {
    return (
      <AcademicDetails
        form={form}
        documents={documents}
        update={update}
        uploadDocument={uploadDocument}
        requestDeleteDocument={requestDeleteDocument}
        viewDocument={viewDocument}
        uploading={uploading}
      />
    );
  }

  const sectionFields =
    fields[section] || [];

  return (
    <div
      className={`profile-grid ${
        sectionFields.length > 16
          ? "four"
          : sectionFields.length > 10
          ? "three"
          : "two"
      }`}
    >
      {sectionFields.map(
        ([key, label]) => (
          <EditableField
            key={key}
            fieldKey={key}
            label={label}
            value={form[key]}
            onChange={value =>
              update(
                key,
                value
              )
            }
          />
        )
      )}
    </div>
  );
}

export default function StudentProfile() {
  const { user } = useAuth();

  const [
    activeSection,
    setActiveSection
  ] = useState(
    sectionFromHash()
  );

  const [
    student,
    setStudent
  ] = useState({});

  const [
    profile,
    setProfile
  ] = useState({});

  const [
    basicDetails,
    setBasicDetails
  ] = useState({});

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    saving,
    setSaving
  ] = useState(false);

  const [
    message,
    setMessage
  ] = useState("");

  const [
    error,
    setError
  ] = useState("");

  const [
    uploading,
    setUploading
  ] = useState(false);

  const [
    profileImage,
    setProfileImage
  ] = useState(null);

  const [
    profileImageUploading,
    setProfileImageUploading
  ] = useState(false);

  const [
    preview,
    setPreview
  ] = useState(null);

  const [
    documentToDelete,
    setDocumentToDelete
  ] = useState(null);

  const [
    deletingDocument,
    setDeletingDocument
  ] = useState(false);

  const [
    achievementToDelete,
    setAchievementToDelete
  ] = useState(null);

  const [
    deletingAchievement,
    setDeletingAchievement
  ] = useState(false);

  const [
    showAchievementForm,
    setShowAchievementForm
  ] = useState(false);

  const [
    savingAchievement,
    setSavingAchievement
  ] = useState(false);

  const [
    achievement,
    setAchievement
  ] = useState(
    emptyAchievement
  );

  async function loadProfile() {
    try {
      const response =
        await api.get(
          "/students/me"
        );

      const loaded =
        response.data.student ||
        {};

      setStudent(loaded);

      setProfile(
        normalizeProfileState(
          loaded
        )
      );

      setBasicDetails(
        loaded.basicDetails ||
        loaded.profile?.basicDetails ||
        {}
      );
    } catch (requestError) {
      console.error(
        "Profile loading error:",
        requestError
      );

      setError(
        requestError.response?.data?.message ||
        "Unable to load profile data."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadProfileImage() {
    try {
      const response =
        await api.get(
          "/students/me/profile-image",
          {
            responseType: "blob"
          }
        );

      if (
        !response.data ||
        response.data.size === 0
      ) {
        setProfileImage(null);
        return;
      }

      const imageUrl =
        URL.createObjectURL(
          response.data
        );

      setProfileImage(
        currentImage => {
          if (currentImage) {
            URL.revokeObjectURL(
              currentImage
            );
          }

          return imageUrl;
        }
      );
    } catch (imageError) {
      if (
        imageError.response?.status ===
        404
      ) {
        setProfileImage(null);
      } else {
        console.error(
          "Profile image error:",
          imageError
        );
      }
    }
  }

  useEffect(() => {
    loadProfile();
    loadProfileImage();

    return () => {
      setProfileImage(
        currentImage => {
          if (currentImage) {
            URL.revokeObjectURL(
              currentImage
            );
          }

          return null;
        }
      );
    };
  }, []);

  const activeSectionKey =
    sectionKeys[
      activeSection
    ];

  const form =
    activeSectionKey ===
    "basicDetails"
      ? basicDetails
      : profile[
          activeSectionKey
        ] || {};

  const displayName =
    useMemo(
      () =>
        student.user?.name ||
        student.name ||
        user?.name ||
        "Student",
      [student, user]
    );

  function selectSection(
    section
  ) {
    setActiveSection(
      section
    );

    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#${sectionSlug(
        section
      )}`
    );

    setMessage("");
    setError("");
  }

  function update(
    key,
    value
  ) {
    if (
      activeSectionKey ===
      "basicDetails"
    ) {
      setBasicDetails(
        current => ({
          ...current,
          [key]: value
        })
      );
    }

    setProfile(
      current => ({
        ...current,
        [activeSectionKey]: {
          ...(current[
            activeSectionKey
          ] || {}),
          [key]: value
        }
      })
    );

    setMessage("");
  }

  async function saveSection() {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const sectionData =
        activeSectionKey ===
        "basicDetails"
          ? basicDetails
          : profile[
              activeSectionKey
            ] || {};

      const response =
        await api.put(
          "/students/me/profile",
          {
            section:
              activeSectionKey,
            data: sectionData
          }
        );

      const result =
        response.data;

      const savedStudent =
        result.student;

      if (savedStudent) {
        setStudent(
          savedStudent
        );

        setProfile(
          normalizeProfileState(
            savedStudent
          )
        );

        setBasicDetails(
          savedStudent.basicDetails ||
          savedStudent.profile
            ?.basicDetails ||
          sectionData
        );
      }

      setMessage(
        `${activeSection} saved successfully.`
      );
    } catch (saveError) {
      console.error(
        "Save profile error:",
        saveError
      );

      setError(
        saveError.response
          ?.data?.message ||
        "Could not save profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function uploadProfileImage(
    file
  ) {
    if (!file) return;

    if (
      !file.type.startsWith(
        "image/"
      )
    ) {
      setError(
        "Please select a valid image file."
      );
      return;
    }

    if (
      file.size >
      10 * 1024 * 1024
    ) {
      setError(
        "Profile image must be smaller than 10MB."
      );
      return;
    }

    setProfileImageUploading(
      true
    );

    setMessage("");
    setError("");

    try {
      const body =
        new FormData();

      body.append(
        "profileImage",
        file
      );

      await api.post(
        "/students/me/profile-image",
        body
      );

      await loadProfileImage();

      setMessage(
        "Profile image uploaded successfully."
      );
    } catch (uploadError) {
      console.error(
        "Profile image upload error:",
        uploadError
      );

      setError(
        uploadError.response
          ?.data?.message ||
        "Could not upload profile image."
      );
    } finally {
      setProfileImageUploading(
        false
      );
    }
  }

  async function uploadDocument(file, documentType) {
    if (!file) {
      setError("Please select a document.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/jfif",
      "application/pdf"
    ];

    const fileType = String(file.type || "").toLowerCase();

    if (
      fileType &&
      !allowedTypes.includes(fileType)
    ) {
      setError(
        "Accepted formats are JPG, JPEG, PNG, JFIF and PDF."
      );
      return;
    }

    if (
      file.size < 20 * 1024 ||
      file.size > 500 * 1024
    ) {
      setError(
        "Certificate size must be between 20KB and 500KB."
      );
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    try {
      const body = new FormData();

      body.append("file", file, file.name);
      body.append("documentType", documentType);
      body.append("name", documentType);
      body.append("type", documentType);
      body.append("educationLevel", documentType);

      const response = await api.post(
        "/students/me/documents",
        body
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
          "Document upload failed."
        );
      }

      await loadProfile();

      setMessage(
        `${documentType} uploaded successfully.`
      );
    } catch (uploadError) {
      console.error(
        "Document upload error:",
        uploadError
      );

      console.error(
        "Backend response:",
        uploadError.response?.data
      );

      setError(
        uploadError.response?.data?.error ||
        uploadError.response?.data?.message ||
        uploadError.message ||
        "Could not upload document."
      );
    } finally {
      setUploading(false);
    }
  }

  function requestDeleteDocument(
    document
  ) {
    setDocumentToDelete(
      document
    );
  }

  async function confirmDeleteDocument() {
    if (!documentToDelete) {
      return;
    }

    const documentId =
      getDocumentId(documentToDelete);

    if (!documentId) {
      setError(
        "Document ID is missing."
      );
      return;
    }

    setDeletingDocument(true);
    setMessage("");
    setError("");

    try {
      const response = await api.delete(
        `/students/me/documents/${encodeURIComponent(
          documentId
        )}`
      );

      await loadProfile();

      setDocumentToDelete(null);

      setMessage(
        response.data?.message ||
        "Certificate deleted successfully."
      );
    } catch (deleteError) {
      console.error(
        "Document delete error:",
        deleteError
      );

      setError(
        deleteError.response?.data?.message ||
        "Could not delete certificate."
      );
    } finally {
      setDeletingDocument(false);
    }
  }

  async function viewDocument(document) {
    setError("");
    setMessage("");

    if (!document) {
      setError(
        "Document information is unavailable."
      );
      return;
    }

    const documentId =
      getDocumentId(document);

    if (!documentId) {
      setError(
        "This document has no valid ID."
      );
      return;
    }

    try {
      const response =
        await api.get(
          `/students/me/documents/${encodeURIComponent(
            documentId
          )}`,
          {
            responseType: "blob"
          }
        );

      if (
        !response.data ||
        response.data.size === 0
      ) {
        throw new Error(
          "The server returned an empty document."
        );
      }

      if (
        response.data.type ===
        "application/json"
      ) {
        const text =
          await response.data.text();

        let payload = {};

        try {
          payload = JSON.parse(text);
        } catch {
          payload = {};
        }

        throw new Error(
          payload.message ||
          "Document could not be loaded."
        );
      }

      const fileUrl =
        URL.createObjectURL(
          response.data
        );

      setPreview({
        url: fileUrl,
        name:
          document.name ||
          document.originalName ||
          "Document",
        temporary: true,
        isImage:
          response.data.type.startsWith(
            "image/"
          )
      });
    } catch (viewError) {
      console.error(
        "Document view error:",
        viewError
      );

      setError(
        viewError.response?.data?.message ||
        viewError.message ||
        "Could not open this document."
      );
    }
  }

  async function saveAchievement() {
    const required = [
      ["title", "Achievement Title"],
      [
        "category",
        "Achievement Category"
      ],
      [
        "description",
        "Description"
      ],
      [
        "achievementDate",
        "Achievement Date"
      ],
      [
        "issuingOrganization",
        "Issuing Organization / Institution"
      ],
      [
        "level",
        "Level"
      ]
    ];

    for (
      const [field, label]
      of required
    ) {
      if (
        !achievement[field] ||
        String(
          achievement[field]
        ).trim() === ""
      ) {
        setError(
          `${label} is required.`
        );
        return;
      }
    }

    setSavingAchievement(
      true
    );

    setMessage("");
    setError("");

    try {
      const body =
        new FormData();

      body.append(
        "title",
        achievement.title
      );

      body.append(
        "category",
        achievement.category
      );

      body.append(
        "description",
        achievement.description
      );

      body.append(
        "achievementDate",
        achievement.achievementDate
      );

      body.append(
        "issuingOrganization",
        achievement.issuingOrganization
      );

      body.append(
        "level",
        achievement.level
      );

      body.append(
        "positionRank",
        achievement.positionRank
      );

      body.append(
        "certificateNumber",
        achievement.certificateNumber
      );

      body.append(
        "achievementUrl",
        achievement.achievementUrl
      );

      body.append(
        "skills",
        JSON.stringify(
          achievement.skills || []
        )
      );

      body.append(
        "teamType",
        achievement.teamType
      );

      body.append(
        "teamMembers",
        achievement.teamMembers
      );

      body.append(
        "remarks",
        achievement.remarks
      );

      if (
        achievement.certificateFile
      ) {
        body.append(
          "certificate",
          achievement.certificateFile
        );
      }

      await api.post(
        "/students/me/achievements",
        body
      );

      await loadProfile();

      setAchievement(
        emptyAchievement
      );

      setShowAchievementForm(
        false
      );

      setMessage(
        "Achievement added successfully."
      );
    } catch (saveError) {
      console.error(
        "Achievement save error:",
        saveError
      );

      setError(
        saveError.response
          ?.data?.message ||
        "Could not save achievement."
      );
    } finally {
      setSavingAchievement(
        false
      );
    }
  }

  function requestDeleteAchievement(
    item
  ) {
    setAchievementToDelete(
      item
    );
  }

  async function confirmDeleteAchievement() {
    if (
      !achievementToDelete
    ) {
      return;
    }

    const id =
      achievementToDelete._id ||
      achievementToDelete.id;

    if (!id) {
      setError(
        "Achievement ID is missing."
      );
      return;
    }

    setDeletingAchievement(
      true
    );

    setMessage("");
    setError("");

    try {
      await api.delete(
        `/students/me/achievements/${id}`
      );

      await loadProfile();

      setAchievementToDelete(
        null
      );

      setMessage(
        "Achievement deleted successfully."
      );
    } catch (deleteError) {
      console.error(
        "Achievement delete error:",
        deleteError
      );

      setError(
        deleteError.response
          ?.data?.message ||
        "Could not delete achievement."
      );
    } finally {
      setDeletingAchievement(
        false
      );
    }
  }

  function closePreview() {
    if (
      preview?.temporary
    ) {
      URL.revokeObjectURL(
        preview.url
      );
    }

    setPreview(null);
  }

  if (loading) {
    return (
      <div className="student-profile-loading">
        <div className="student-profile-spinner" />
        <span>Loading your profile...</span>
      </div>
    );
  }

  const completion = Math.min(
    100,
    Math.max(0, Number(student.completionPercentage ?? 0))
  );

  /* Circular progress ring */
  const ringRadius = 42;
  const ringLength = 2 * Math.PI * ringRadius;
  const ringOffset = ringLength * (1 - completion / 100);

  const sidebarIcons = {
    "Basic Details": UserRound,
    "Personal Details": FileText,
    "Parent/Guardian Details": UsersRound,
    "Academic Details": GraduationCap,
    Achievements: Trophy,
    "Medical Details": HeartPulse,
    "Passport/Visa Details": Plane,
    "Internship Details": BriefcaseBusiness
  };

  const firstName =
    form.firstName ||
    displayName.split(" ")[0] ||
    "Student";

  const courseName =
    student.course ||
    form.course ||
    student.program ||
    "Student";

  const studentId =
    form.studentUniqueId ||
    student.studentUniqueId ||
    student.admissionNumber ||
    student.registrationNumber ||
    "—";

  return (
    <>
      <section className="student-profile-page">
        <div className="student-profile-layout">

          <aside className="student-profile-sidebar">
            <button
              type="button"
              className="student-profile-back"
              onClick={() => window.history.back()}
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>

            <div className="student-profile-sidebar-heading">
              <div className="student-profile-sidebar-avatar">
                <UserRound size={24} />
              </div>
              <div>
                <h2>MY PROFILE</h2>
                <p>Manage your personal and academic information</p>
              </div>
            </div>

            <nav className="student-profile-section-nav" aria-label="Profile sections">
              {sections.map(section => {
                const Icon = sidebarIcons[section] || FileText;
                const active = activeSection === section;

                return (
                  <button
                    type="button"
                    key={section}
                    className={`student-profile-nav-item ${active ? "active" : ""}`}
                    onClick={() => selectSection(section)}
                  >
                    <span className="student-profile-nav-icon">
                      <Icon size={20} strokeWidth={2} />
                    </span>
                    <span className="student-profile-nav-label">{section}</span>
                    <ChevronRight
                      size={18}
                      className="student-profile-nav-arrow"
                    />
                  </button>
                );
              })}
            </nav>
          </aside>

          <main className="student-profile-main">
            {activeSection === "Basic Details" && (
              <section className="student-profile-hero">
                <img
                  className="student-profile-hero-image"
                  src={campusImage}
                  alt=""
                  aria-hidden="true"
                />
                <div className="student-profile-hero-overlay" />

                <div className="student-profile-hero-content">
                  <div className="student-profile-identity">
                    <div className="student-profile-photo-wrap">
                      <div className="student-profile-photo">
                        {profileImage ? (
                          <img
                            src={profileImage}
                            alt={`${displayName} profile`}
                          />
                        ) : (
                          <span>
                            {displayName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <label
                        className="student-profile-camera"
                        title="Change profile photo"
                      >
                        <Camera size={17} />
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/jpg,image/webp"
                          disabled={profileImageUploading}
                          onChange={event => {
                            const file = event.target.files?.[0];

                            if (file) {
                              uploadProfileImage(file);
                            }

                            event.target.value = "";
                          }}
                        />
                      </label>
                    </div>

                    <div className="student-profile-identity-copy">
                      <h1>{displayName}</h1>

                      <div className="student-profile-meta">
                        <span>
                          <GraduationCap size={17} />
                          {courseName}
                        </span>

                        <span>
                          <FileText size={16} />
                          {studentId}
                        </span>
                      </div>

                      <div className="student-profile-hero-actions">
                        <span className="student-profile-admission-status">
                          <Check size={15} />
                          Admission Status:{" "}
                          {form.admissionStatus || "Active"}
                        </span>

                        <label className="student-profile-change-photo">
                          <Upload size={15} />
                          {profileImageUploading
                            ? "Uploading..."
                            : profileImage
                            ? "Change Photo"
                            : "Upload Photo"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/jpg,image/webp"
                            disabled={profileImageUploading}
                            onChange={event => {
                              const file = event.target.files?.[0];

                              if (file) {
                                uploadProfileImage(file);
                              }

                              event.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="student-profile-completion">
                    <div className="student-profile-ring">
                      <svg viewBox="0 0 100 100" aria-hidden="true">
                        <circle
                          className="student-profile-ring-track"
                          cx="50"
                          cy="50"
                          r={ringRadius}
                        />
                        <circle
                          className="student-profile-ring-progress"
                          cx="50"
                          cy="50"
                          r={ringRadius}
                          strokeDasharray={ringLength}
                          strokeDashoffset={ringOffset}
                        />
                      </svg>
                      <span className="student-profile-ring-value">
                        {completion}%
                      </span>
                    </div>

                    <span className="student-profile-completion-label">
                      PROFILE COMPLETION
                    </span>
                  </div>
                </div>
              </section>
            )}

            <section className="student-profile-content-card">
              <div className="student-profile-card-heading">
                <div className="student-profile-card-title">
                  <span className="student-profile-title-icon">
                    {(() => {
                      const Icon =
                        sidebarIcons[activeSection] || UserRound;
                      return <Icon size={22} />;
                    })()}
                  </span>
                  <div>
                    <h2>{activeSection}</h2>
                    <p>
                      {activeSection === "Basic Details"
                        ? "Personal and admission information"
                        : `Manage your ${activeSection.toLowerCase()}.`}
                    </p>
                  </div>
                </div>

                {activeSection !== "Achievements" && (
                  <button
                    type="button"
                    className="student-profile-edit-button"
                    onClick={() => {
                      const input =
                        document.querySelector(".student-profile-content-card .profile-input");
                      input?.focus();
                    }}
                  >
                    <Pencil size={16} />
                    Edit
                  </button>
                )}
              </div>

              <ProfileSection
                section={activeSection}
                form={form}
                documents={
                  Array.isArray(profile.documents)
                    ? profile.documents
                    : Array.isArray(student.documents)
                    ? student.documents
                    : []
                }
                update={update}
                uploadDocument={uploadDocument}
                requestDeleteDocument={requestDeleteDocument}
                viewDocument={viewDocument}
                uploading={uploading}
                achievementProps={{
                  achievements: student.achievements || [],
                  onAdd: saveAchievement,
                  onDelete: requestDeleteAchievement,
                  showForm: showAchievementForm,
                  setShowForm: setShowAchievementForm,
                  achievement,
                  setAchievement,
                  saving: savingAchievement
                }}
              />

              <div className="profile-save-row student-profile-save-row">
                <div className="profile-feedback">
                  {message && (
                    <span className="save-message">{message}</span>
                  )}

                  {error && (
                    <span className="save-error">{error}</span>
                  )}
                </div>

                {activeSection !== "Achievements" && (
                  <button
                    type="button"
                    className="save-btn student-profile-save-button"
                    onClick={saveSection}
                    disabled={saving}
                  >
                    <Check size={17} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                )}
              </div>
            </section>
          </main>
        </div>
      </section>
      <DeleteConfirmationCard
        open={
          !!documentToDelete
        }
        title="Delete Certificate?"
        description={`Are you sure you want to delete "${
          documentToDelete?.name ||
          documentToDelete?.originalName ||
          "this certificate"
        }"? This action cannot be undone.`}
        onCancel={() =>
          setDocumentToDelete(
            null
          )
        }
        onConfirm={
          confirmDeleteDocument
        }
        deleting={
          deletingDocument
        }
      />

      <DeleteConfirmationCard
        open={
          !!achievementToDelete
        }
        title="Delete Achievement?"
        description={`Are you sure you want to delete "${
          achievementToDelete?.title ||
          "this achievement"
        }"? This action cannot be undone.`}
        onCancel={() =>
          setAchievementToDelete(
            null
          )
        }
        onConfirm={
          confirmDeleteAchievement
        }
        deleting={
          deletingAchievement
        }
      />

      {preview && (
        <div
          className="document-preview-overlay"
          role="dialog"
          aria-modal="true"
          onClick={event => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closePreview();
            }
          }}
        >

          <div className="document-preview-modal">

            <div className="document-preview-header">

              <strong>
                {preview.name}
              </strong>

              <button
                type="button"
                onClick={
                  closePreview
                }
              >
                <X size={20} />
              </button>

            </div>

            <div className="document-preview-body">

              {preview.isImage ? (
                <img
                  className="document-preview-image"
                  src={preview.url}
                  alt={preview.name}
                />
              ) : (
                <iframe
                  title={preview.name}
                  src={preview.url}
                />
              )}

            </div>

          </div>

        </div>
      )}
    </>
  );
}