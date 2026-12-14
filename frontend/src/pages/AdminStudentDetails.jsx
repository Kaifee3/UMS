import React, { useEffect, useState } from "react";

import {
  ArrowLeft,
  Eye,
  FileText,
  Pencil,
  Save,
  Trash2,
  X,
  Image as ImageIcon,
  UserRound,
  GraduationCap,
  Mail,
  ShieldCheck
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

import api from "../services/api";

import "./AdminStudentDetails.css";

import campusImage from "../public/Indira University Campus Entrance.png";

const sectionLabels = {
  basicDetails: "Basic Details",
  personalDetails: "Personal Details",
  parentGuardianDetails: "Parent / Guardian Details",
  academicDetails: "Academic Details",
  achievements: "Achievements",
  medicalDetails: "Medical Details",
  documents: "Documents",
  passportVisaDetails: "Passport / Visa Details",
  internshipDetails: "Internship Details"
};

const statusOptions = [
  "Active",
  "Unactive",
  "Debard",
  "Restigated",
  "Terminated"
];

function formatLabel(key) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, char => char.toUpperCase());
}

function editableProfile(student) {
  const profile = structuredClone(student);

  delete profile.profileImage;
  delete profile._id;
  delete profile.__v;
  delete profile.user;

  if (Array.isArray(profile.documents)) {
    profile.documents = profile.documents.map(document => {
      const { data, ...metadata } = document;
      return metadata;
    });
  }

  return profile;
}

function getCurrentStatus(data) {
  return data?.basicDetails?.admissionStatus || "Active";
}

function getDocumentId(document, index) {
  return (
    document?._id ||
    document?.id ||
    document?.documentId ||
    document?.fileId ||
    `document-${index}`
  );
}

function getDocumentName(document) {
  if (!document) {
    return "Document";
  }

  if (typeof document === "string") {
    return "Document";
  }

  return (
    document.name ||
    document.originalName ||
    document.fileName ||
    document.filename ||
    "Document"
  );
}

function getDocumentUrl(document) {
  if (!document) {
    return "";
  }

  if (typeof document === "string") {
    return document;
  }

  return (
    document.url ||
    document.fileUrl ||
    document.fileURL ||
    document.path ||
    document.location ||
    document.secure_url ||
    ""
  );
}

function getStudentName(student) {
  if (student?.user?.name) {
    return student.user.name;
  }

  if (student?.name) {
    return student.name;
  }

  const basic =
    student?.basicDetails ||
    student?.profile?.basicDetails ||
    {};

  const fullName = [
    basic.firstName,
    basic.middleName,
    basic.lastName
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || "Student";
}

function getInitials(name) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map(word => word.charAt(0))
      .join("")
      .toUpperCase() || "ST"
  );
}

function DetailValue({
  value,
  editable,
  path,
  onChange
}) {
  if (Array.isArray(value)) {
    if (!value.length) {
      return (
        <span className="admin-empty">
          No records
        </span>
      );
    }

    return (
      <div className="admin-array">
        {value.map((item, index) => (
          <div
            className="admin-array-item"
            key={
              item?._id ||
              item?.id ||
              index
            }
          >
            {typeof item === "object" &&
            item !== null ? (
              <DetailObject
                data={item}
                editable={editable}
                path={`${path}.${index}`}
                onChange={onChange}
              />
            ) : (
              <span className="admin-array-text">
                {String(item)}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (
    value &&
    typeof value === "object"
  ) {
    return (
      <DetailObject
        data={value}
        editable={editable}
        path={path}
        onChange={onChange}
      />
    );
  }

  if (
    editable &&
    path === "basicDetails.admissionStatus"
  ) {
    return (
      <select
        className="admin-edit-input admin-status-select"
        value={value || "Active"}
        onChange={event =>
          onChange(
            path,
            event.target.value
          )
        }
      >
        {statusOptions.map(option => (
          <option
            key={option}
            value={option}
          >
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return (
      <span className="admin-empty">
        Not provided
      </span>
    );
  }

  if (editable) {
    return (
      <input
        className="admin-edit-input"
        value={String(value)}
        onChange={event =>
          onChange(
            path,
            event.target.value
          )
        }
      />
    );
  }

  return (
    <strong className="admin-value">
      {String(value)}
    </strong>
  );
}

function DetailObject({
  data,
  editable,
  path = "",
  onChange
}) {
  if (
    !data ||
    typeof data !== "object"
  ) {
    return null;
  }

  return (
    <div className="admin-detail-grid">
      {Object.entries(data)
        .filter(
          ([key]) =>
            ![
              "_id",
              "__v",
              "user",
              "profileImage",
              "data"
            ].includes(key)
        )
        .map(([key, value]) => {
          const fieldPath = path
            ? `${path}.${key}`
            : key;

          return (
            <div
              className="admin-detail-item"
              key={fieldPath}
            >
              <span className="admin-detail-label">
                {formatLabel(key)}
              </span>

              <div className="admin-detail-value">
                <DetailValue
                  value={value}
                  editable={editable}
                  path={fieldPath}
                  onChange={onChange}
                />
              </div>
            </div>
          );
        })}
    </div>
  );
}

export default function AdminStudentDetails() {
  const { studentId } = useParams();

  const [student, setStudent] =
    useState(null);

  const [draft, setDraft] =
    useState(null);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [editing, setEditing] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [profileImage, setProfileImage] =
    useState("");

  const [imageLoading, setImageLoading] =
    useState(false);

  const [deletingDocument, setDeletingDocument] =
    useState("");

  useEffect(() => {
    loadStudent();
  }, [studentId]);

  useEffect(() => {
    if (studentId) {
      loadProfileImage();
    }

    return () => {
      setProfileImage(current => {
        if (
          current &&
          current.startsWith("blob:")
        ) {
          URL.revokeObjectURL(current);
        }

        return "";
      });
    };
  }, [studentId]);

  async function loadStudent() {
    try {
      setError("");

      let response;

      try {
        response = await api.get(
          `/students/${studentId}`
        );
      } catch (requestError) {
        if (
          requestError.response?.status ===
          404
        ) {
          response = await api.get(
            `/users/students/${studentId}`
          );
        } else {
          throw requestError;
        }
      }

      const studentData =
        response.data?.student ||
        response.data;

      if (!studentData.basicDetails) {
        studentData.basicDetails = {};
      }

      if (
        !studentData.basicDetails
          .admissionStatus
      ) {
        studentData.basicDetails.admissionStatus =
          "Active";
      }

      setStudent(studentData);
    } catch (requestError) {
      console.error(
        "Unable to load student:",
        requestError
      );

      setError(
        requestError.response?.data?.message ||
        "Unable to load this student's details."
      );
    }
  }

  async function loadProfileImage() {
    try {
      setImageLoading(true);

      const response = await api.get(
        `/students/${studentId}/profile-image`,
        {
          responseType: "blob"
        }
      );

      if (
        !response.data ||
        response.data.size === 0
      ) {
        return;
      }

      const imageUrl =
        URL.createObjectURL(
          response.data
        );

      setProfileImage(imageUrl);
    } catch (imageError) {
      if (
        imageError.response?.status !==
        404
      ) {
        console.error(
          "Unable to load profile image:",
          imageError
        );
      }
    } finally {
      setImageLoading(false);
    }
  }

  function updateDraft(path, value) {
    setDraft(current => {
      const next =
        structuredClone(current);

      const keys = path.split(".");
      let target = next;

      for (
        let i = 0;
        i < keys.length - 1;
        i++
      ) {
        if (
          !target[keys[i]] ||
          typeof target[keys[i]] !==
            "object"
        ) {
          target[keys[i]] = {};
        }

        target =
          target[keys[i]];
      }

      target[
        keys[keys.length - 1]
      ] = value;

      return next;
    });

    setMessage("");
    setError("");
  }

  function startEditing() {
    const copy =
      structuredClone(student);

    if (!copy.basicDetails) {
      copy.basicDetails = {};
    }

    if (
      !copy.basicDetails.admissionStatus
    ) {
      copy.basicDetails.admissionStatus =
        "Active";
    }

    setDraft(copy);
    setEditing(true);
    setError("");
    setMessage("");
  }

  function cancelEditing() {
    setDraft(null);
    setEditing(false);
    setError("");
    setMessage("");
  }

  async function saveChanges() {
    if (!draft) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const profile =
        editableProfile(draft);

      if (!profile.basicDetails) {
        profile.basicDetails = {};
      }

      const selectedStatus =
        draft.basicDetails
          ?.admissionStatus ||
        "Active";

      profile.basicDetails.admissionStatus =
        selectedStatus;

      const response =
        await api.put(
          `/students/${studentId}/profile`,
          {
            profile
          }
        );

      const savedStudent =
        response.data?.student ||
        response.data;

      if (!savedStudent.basicDetails) {
        savedStudent.basicDetails = {};
      }

      savedStudent.basicDetails.admissionStatus =
        selectedStatus;

      setStudent(savedStudent);
      setDraft(null);
      setEditing(false);

      setMessage(
        `Admission status updated to "${selectedStatus}".`
      );
    } catch (saveError) {
      console.error(
        "Unable to save student:",
        saveError
      );

      setError(
        saveError.response?.data?.message ||
        "Unable to update student details."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteStudent() {
    const confirmed =
      window.confirm(
        "Delete this student and all profile data? This cannot be undone."
      );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await api.delete(
        `/students/${studentId}`
      );

      window.location.assign(
        "/students"
      );
    } catch (deleteError) {
      setError(
        deleteError.response?.data?.message ||
        "Unable to delete this student."
      );
    }
  }

  async function deleteDocument(
    document,
    index
  ) {
    const documentId =
      getDocumentId(
        document,
        index
      );

    const documentName =
      getDocumentName(document);

    if (
      !documentId ||
      String(documentId).startsWith(
        "document-"
      )
    ) {
      setError(
        "Document ID is missing. This document cannot be deleted."
      );

      return;
    }

    const confirmed =
      window.confirm(
        `Delete "${documentName}"? This action cannot be undone.`
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingDocument(
        String(documentId)
      );

      setError("");
      setMessage("");

      await api.delete(
        `/students/${studentId}/documents/${documentId}`
      );

      setStudent(current => {
        if (!current) {
          return current;
        }

        return {
          ...current,
          documents:
            Array.isArray(
              current.documents
            )
              ? current.documents.filter(
                  (
                    item,
                    itemIndex
                  ) =>
                    String(
                      getDocumentId(
                        item,
                        itemIndex
                      )
                    ) !==
                    String(documentId)
                )
              : []
        };
      });

      setDraft(current => {
        if (!current) {
          return current;
        }

        return {
          ...current,
          documents:
            Array.isArray(
              current.documents
            )
              ? current.documents.filter(
                  (
                    item,
                    itemIndex
                  ) =>
                    String(
                      getDocumentId(
                        item,
                        itemIndex
                      )
                    ) !==
                    String(documentId)
                )
              : []
        };
      });

      setMessage(
        "Document deleted successfully."
      );
    } catch (deleteError) {
      setError(
        deleteError.response?.data?.message ||
        "Unable to delete this document."
      );
    } finally {
      setDeletingDocument("");
    }
  }

  async function viewDocument(
    document,
    index
  ) {
    const documentId =
      getDocumentId(
        document,
        index
      );

    if (
      !documentId ||
      String(documentId).startsWith(
        "document-"
      )
    ) {
      setError(
        "Document ID is missing. This document cannot be opened."
      );

      return;
    }

    try {
      setError("");
      setMessage("");

      const response =
        await api.get(
          `/students/${studentId}/documents/${documentId}`,
          {
            responseType: "blob"
          }
        );

      if (
        !response.data ||
        response.data.size === 0
      ) {
        setError(
          "The document file is empty."
        );

        return;
      }

      const contentType =
        response.headers[
          "content-type"
        ] ||
        document?.contentType ||
        "application/octet-stream";

      if (
        contentType.includes(
          "application/json"
        )
      ) {
        const errorText =
          await response.data.text();

        try {
          const errorData =
            JSON.parse(errorText);

          setError(
            errorData.message ||
            errorData.error ||
            "Unable to open this document."
          );
        } catch {
          setError(
            "Unable to open this document."
          );
        }

        return;
      }

      const blob = new Blob(
        [response.data],
        {
          type: contentType
        }
      );

      const blobUrl =
        URL.createObjectURL(blob);

      const newWindow =
        window.open(
          "",
          "_blank"
        );

      if (!newWindow) {
        URL.revokeObjectURL(
          blobUrl
        );

        setError(
          "Unable to open the document. Please allow pop-ups for this website."
        );

        return;
      }

      newWindow.document.title =
        document?.originalName ||
        document?.name ||
        "Student Document";

      newWindow.location.href =
        blobUrl;

      setTimeout(() => {
        URL.revokeObjectURL(
          blobUrl
        );
      }, 60000);
    } catch (viewError) {
      console.error(
        "Unable to view document:",
        viewError
      );

      setError(
        viewError.response?.data?.message ||
        viewError.message ||
        "Unable to open this document."
      );
    }
  }

  if (error && !student) {
    return (
      <section className="admin-student-details">
        <div className="admin-error-card">
          <div className="admin-error-icon">
            <X size={24} />
          </div>

          <div>
            <h3>
              Unable to load student
            </h3>

            <p>{error}</p>
          </div>
        </div>

        <Link
          className="admin-back-button"
          to="/students"
        >
          <ArrowLeft size={17} />
          Back to students
        </Link>
      </section>
    );
  }

  if (!student) {
    return (
      <section className="admin-student-details">
        <div className="admin-loading-card">
          <div className="admin-loader" />

          <span>
            Loading student details...
          </span>
        </div>
      </section>
    );
  }

  const displayStudent =
    editing && draft
      ? draft
      : student;

  const name =
    getStudentName(
      displayStudent
    );

  const basic =
    displayStudent.basicDetails ||
    {};

  const course =
    displayStudent.course ||
    basic.course ||
    "Course not provided";

  const semester =
    displayStudent.semester ||
    basic.semester;

  const email =
    displayStudent.user?.email ||
    displayStudent.email ||
    "Email not provided";

  const currentStatus =
    getCurrentStatus(
      displayStudent
    );

  const initials =
    getInitials(name);

  const sections =
    Object.entries(
      sectionLabels
    );

  return (
    <section className="admin-student-details">

      {/* =================================================
          STUDENT HERO
      ================================================= */}

      <div
        className="admin-student-hero"
        style={{
          backgroundImage: `url("${campusImage}")`
        }}
      >
        <div className="admin-hero-overlay" />

        <div className="admin-hero-content">

          <div className="admin-profile-photo">

            {imageLoading ? (
              <div className="admin-photo-fallback">
                <ImageIcon size={30} />
              </div>
            ) : profileImage ? (
              <img
                src={profileImage}
                alt={`${name} profile`}
                className="admin-profile-image"
                onError={event => {
                  event.currentTarget.style.display =
                    "none";

                  const fallback =
                    event.currentTarget
                      .nextElementSibling;

                  if (fallback) {
                    fallback.style.display =
                      "flex";
                  }
                }}
              />
            ) : null}

            <span
              className="admin-avatar-fallback"
              style={{
                display:
                  profileImage &&
                  !imageLoading
                    ? "none"
                    : "flex"
              }}
            >
              {initials}
            </span>

            <div className="admin-camera-badge">
              <ImageIcon size={18} />
            </div>

          </div>

          <div className="admin-hero-student">

            <h2>
              {name}
            </h2>

            <div className="admin-hero-meta">

              <span>
                <GraduationCap
                  size={22}
                />

                {course}
              </span>

              {semester && (
                <>
                  <span className="admin-meta-dot">
                    •
                  </span>

                  <span>
                    Semester{" "}
                    {semester}
                  </span>
                </>
              )}

            </div>

            <div className="admin-hero-email">
              <Mail size={20} />
              {email}
            </div>

            <div
              className={`admin-admission-badge ${
                currentStatus ===
                "Active"
                  ? "active"
                  : "inactive"
              }`}
            >
              <ShieldCheck size={19} />

              Admission Status:

              <strong>
                {currentStatus}
              </strong>
            </div>

          </div>

        </div>
      </div>

      {/* =================================================
          ACTIONS
      ================================================= */}

      <div className="admin-page-actions">

        <Link
          className="admin-back-button"
          to="/students"
        >
          <ArrowLeft size={18} />
          Back
        </Link>

        {editing ? (
          <>
            <button
              className="admin-primary-button"
              type="button"
              onClick={saveChanges}
              disabled={saving}
            >
              <Save size={18} />

              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>

            <button
              className="admin-danger-button"
              type="button"
              onClick={cancelEditing}
              disabled={saving}
            >
              <X size={18} />
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              className="admin-primary-button"
              type="button"
              onClick={startEditing}
            >
              <Pencil size={18} />
              Edit Details
            </button>

            <button
              className="admin-danger-button"
              type="button"
              onClick={deleteStudent}
            >
              <Trash2 size={18} />
              Delete Student
            </button>
          </>
        )}

      </div>

      {/* =================================================
          MESSAGES
      ================================================= */}

      {message && (
        <div className="admin-alert success">
          <ShieldCheck size={18} />
          {message}
        </div>
      )}

      {error && (
        <div className="admin-alert error">
          <X size={18} />
          {error}
        </div>
      )}

      {/* =================================================
          PROFILE SECTIONS
      ================================================= */}

      <div className="admin-profile-sections">

        {sections.map(
          ([key, label]) => {

            const data =
              displayStudent?.[key];

            const isDocuments =
              key === "documents";

            const documentCount =
              Array.isArray(data)
                ? data.length
                : 0;

            return (
              <article
                className={`admin-profile-section ${
                  isDocuments
                    ? "documents-section"
                    : ""
                }`}
                key={key}
              >

                <div className="admin-section-heading">

                  <div className="admin-section-title">

                    <div className="admin-section-icon">

                      {isDocuments ? (
                        <FileText
                          size={22}
                        />
                      ) : (
                        <UserRound
                          size={22}
                        />
                      )}

                    </div>

                    <div>

                      <h3>
                        {label}
                      </h3>

                      <span>
                        {isDocuments
                          ? `${documentCount} file${
                              documentCount !==
                              1
                                ? "s"
                                : ""
                            }`
                          : "Profile Data"}
                      </span>

                    </div>

                  </div>

                  {!isDocuments &&
                    !editing && (
                      <button
                        className="admin-section-edit"
                        type="button"
                        onClick={
                          startEditing
                        }
                      >
                        <Pencil
                          size={18}
                        />
                        Edit
                      </button>
                    )}

                </div>

                {isDocuments ? (
                  Array.isArray(data) &&
                  data.length > 0 ? (
                    <div className="admin-document-list">

                      {data.map(
                        (
                          document,
                          index
                        ) => {

                          const documentId =
                            getDocumentId(
                              document,
                              index
                            );

                          const documentUrl =
                            getDocumentUrl(
                              document
                            );

                          const documentName =
                            getDocumentName(
                              document
                            );

                          const isDeleting =
                            deletingDocument ===
                            String(
                              documentId
                            );

                          return (
                            <div
                              className="admin-document-item"
                              key={String(
                                documentId
                              )}
                            >

                              <div className="admin-document-icon">
                                <FileText
                                  size={23}
                                />
                              </div>

                              <div className="admin-document-info">

                                <strong>
                                  {documentName}
                                </strong>

                                <span>
                                  Student Document
                                </span>

                              </div>

                              <div className="admin-document-actions">

                                <button
                                  type="button"
                                  className="admin-document-view"
                                  onClick={() =>
                                    viewDocument(
                                      document,
                                      index
                                    )
                                  }
                                  disabled={
                                    isDeleting
                                  }
                                >
                                  <Eye
                                    size={16}
                                  />
                                  View
                                </button>

                                {documentUrl && (
                                  <button
                                    type="button"
                                    className="admin-document-direct"
                                    onClick={() =>
                                      window.open(
                                        documentUrl,
                                        "_blank",
                                        "noopener,noreferrer"
                                      )
                                    }
                                    disabled={
                                      isDeleting
                                    }
                                  >
                                    <Eye
                                      size={16}
                                    />
                                    Direct View
                                  </button>
                                )}

                                <button
                                  type="button"
                                  className="admin-document-delete"
                                  disabled={
                                    isDeleting
                                  }
                                  onClick={() =>
                                    deleteDocument(
                                      document,
                                      index
                                    )
                                  }
                                >
                                  <Trash2
                                    size={16}
                                  />

                                  {isDeleting
                                    ? "Deleting..."
                                    : "Delete"}
                                </button>

                              </div>

                            </div>
                          );
                        }
                      )}

                    </div>
                  ) : (
                    <div className="admin-empty-box">

                      <div className="admin-empty-icon">
                        <FileText
                          size={28}
                        />
                      </div>

                      <strong>
                        No documents
                      </strong>

                      <span>
                        No documents have been
                        uploaded for this student.
                      </span>

                    </div>
                  )
                ) : (
                  <DetailValue
                    value={data}
                    editable={editing}
                    path={key}
                    onChange={
                      updateDraft
                    }
                  />
                )}

              </article>
            );
          }
        )}

      </div>

    </section>
  );
}