import React, { useEffect, useMemo, useState } from "react";

import {
  CalendarDays,
  Clock3,
  UserRound,
  Building2,
  DoorOpen,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Layers3
} from "lucide-react";

import api from "../services/api";

import campusImage from "../public/Indira University Campus Entrance.png";

import "./Timetable.css";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday"
];

const DAY_SHORT = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri"
};

const COLORS = [
  "blue",
  "green",
  "purple",
  "orange",
  "cyan"
];

function getMonday(date) {
  const value = new Date(date);
  const day = value.getDay();
  const difference = day === 0 ? -6 : 1 - day;

  value.setDate(value.getDate() + difference);
  value.setHours(0, 0, 0, 0);

  return value;
}

function formatDate(date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });
}

function formatFullDate(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function formatTime(time) {
  if (!time) {
    return "--";
  }

  const [hours, minutes] = String(time).split(":");

  let hour = Number(hours);

  const minute = minutes || "00";

  const period = hour >= 12 ? "PM" : "AM";

  hour = hour % 12 || 12;

  return `${hour}:${minute} ${period}`;
}

function timeToMinutes(time) {
  if (!time) {
    return 0;
  }

  const [hours, minutes] = String(time)
    .split(":")
    .map(Number);

  return hours * 60 + minutes;
}

function getTeacherName(entry) {
  return (
    entry?.teacher?.name ||
    entry?.teacher?.username ||
    entry?.teacher?.email ||
    "Teacher"
  );
}

function getClassColor(entry, index) {
  const code = String(
    entry?.subjectCode || entry?.subjectName || ""
  );

  let total = 0;

  for (let i = 0; i < code.length; i += 1) {
    total += code.charCodeAt(i);
  }

  return COLORS[(total + index) % COLORS.length];
}

export default function Timetable() {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [academicYear, setAcademicYear] = useState("2026");
  const [semester, setSemester] = useState("Semester 1");

  const [weekStart, setWeekStart] = useState(
    getMonday(new Date())
  );

  useEffect(() => {
    loadTimetable();
  }, []);

  async function loadTimetable() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/timetable/my");

      setTimetable(
        response.data?.timetable || []
      );
    } catch (err) {
      console.error(
        "Timetable loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to load timetable"
      );
    } finally {
      setLoading(false);
    }
  }

  const weekDates = useMemo(() => {
    return DAYS.map((_, index) => {
      const date = new Date(weekStart);

      date.setDate(
        weekStart.getDate() + index
      );

      return date;
    });
  }, [weekStart]);

  const weekLabel = `${formatDate(
    weekDates[0]
  )} - ${formatDate(weekDates[weekDates.length - 1])}`;

  const sortedTimetable = useMemo(() => {
    return [...timetable].sort(
      (a, b) =>
        timeToMinutes(a.startTime) -
        timeToMinutes(b.startTime)
    );
  }, [timetable]);

  const timeSlots = useMemo(() => {
    const slots = [];

    sortedTimetable.forEach((entry) => {
      const key = `${entry.startTime}-${entry.endTime}`;

      if (
        entry.startTime &&
        entry.endTime &&
        !slots.some(
          (slot) => slot.key === key
        )
      ) {
        slots.push({
          key,
          startTime: entry.startTime,
          endTime: entry.endTime
        });
      }
    });

    return slots.sort(
      (a, b) =>
        timeToMinutes(a.startTime) -
        timeToMinutes(b.startTime)
    );
  }, [sortedTimetable]);

  const groupedTimetable = useMemo(() => {
    const result = {};

    DAYS.forEach((day) => {
      result[day] = timetable
        .filter(
          (item) =>
            String(item.day).toLowerCase() ===
            day.toLowerCase()
        )
        .sort(
          (a, b) =>
            timeToMinutes(a.startTime) -
            timeToMinutes(b.startTime)
        );
    });

    return result;
  }, [timetable]);

  const todayName = new Date().toLocaleDateString(
    "en-US",
    {
      weekday: "long"
    }
  );

  const todayClasses =
    groupedTimetable[todayName] || [];

  const upcomingClasses = useMemo(() => {
    const allClasses = DAYS.flatMap(
      (day) =>
        groupedTimetable[day].map(
          (entry) => ({
            ...entry,
            classDay: day
          })
        )
    );

    return allClasses
      .filter(
        (entry) =>
          timeToMinutes(entry.startTime) >=
          timeToMinutes(
            new Date().toTimeString().slice(0, 5)
          )
      )
      .slice(0, 4);
  }, [groupedTimetable]);

  function previousWeek() {
    setWeekStart((current) => {
      const date = new Date(current);

      date.setDate(
        date.getDate() - 7
      );

      return date;
    });
  }

  function nextWeek() {
    setWeekStart((current) => {
      const date = new Date(current);

      date.setDate(
        date.getDate() + 7
      );

      return date;
    });
  }

  function getEntryForSlot(day, slot) {
    return (
      groupedTimetable[day]?.find(
        (entry) =>
          entry.startTime ===
            slot.startTime &&
          entry.endTime ===
            slot.endTime
      ) || null
    );
  }

  if (loading) {
    return (
      <section className="timetable-page">
        <header className="timetable-hero">
          <img
            className="timetable-hero-image"
            src={campusImage}
            alt=""
            aria-hidden="true"
          />

          <div className="timetable-hero-overlay" />

          <div className="timetable-hero-content">
            <div className="timetable-hero-icon">
              <CalendarDays size={42} />
            </div>

            <div>
              <span className="timetable-kicker">
                ACADEMIC SCHEDULE
              </span>

              <h1>TimeTable</h1>

              <p>
                Your weekly class schedule.
              </p>
            </div>
          </div>
        </header>

        <div className="timetable-loading">
          <RefreshCw
            size={25}
            className="timetable-loading-icon"
          />

          <span>
            Loading timetable...
          </span>
        </div>
      </section>
    );
  }

  return (
    <section className="timetable-page">

      <header className="timetable-hero">

        <img
          className="timetable-hero-image"
          src={campusImage}
          alt=""
          aria-hidden="true"
        />

        <div className="timetable-hero-overlay" />

        <div className="timetable-hero-content">

          <div className="timetable-hero-icon">
            <CalendarDays size={42} />
          </div>

          <div className="timetable-hero-copy">

            <span className="timetable-kicker">
              ACADEMIC SCHEDULE
            </span>

            <h1>
              TimeTable
            </h1>

            <p>
              Your weekly class schedule.
            </p>

          </div>

        </div>

      </header>

      {error && (
        <div className="timetable-error">
          <span>{error}</span>

          <button
            type="button"
            onClick={loadTimetable}
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      )}

      {!error && timetable.length === 0 && (
        <div className="timetable-empty">
          <div className="timetable-empty-icon">
            <CalendarDays size={38} />
          </div>

          <h3>
            No Timetable Available
          </h3>

          <p>
            The timetable has not been created yet.
          </p>
        </div>
      )}

      {timetable.length > 0 && (
        <>
          <div className="timetable-filter-grid">

            <div className="timetable-filter-card">

              <div className="filter-icon">
                <CalendarDays size={24} />
              </div>

              <div className="filter-content">

                <span>
                  Academic Year
                </span>

                <select
                  value={academicYear}
                  onChange={(event) =>
                    setAcademicYear(
                      event.target.value
                    )
                  }
                >
                  <option value="2026">
                    2026
                  </option>

                  <option value="2025">
                    2025
                  </option>

                  <option value="2027">
                    2027
                  </option>
                </select>

              </div>

            </div>

            <div className="timetable-filter-card">

              <div className="filter-icon">
                <Layers3 size={24} />
              </div>

              <div className="filter-content">

                <span>
                  Semester
                </span>

                <select
                  value={semester}
                  onChange={(event) =>
                    setSemester(
                      event.target.value
                    )
                  }
                >
                  <option value="Semester 1">
                    Semester 1
                  </option>

                  <option value="Semester 2">
                    Semester 2
                  </option>

                  <option value="Semester 3">
                    Semester 3
                  </option>

                  <option value="Semester 4">
                    Semester 4
                  </option>

                  <option value="Semester 5">
                    Semester 5
                  </option>

                  <option value="Semester 6">
                    Semester 6
                  </option>

                  <option value="Semester 7">
                    Semester 7
                  </option>

                  <option value="Semester 8">
                    Semester 8
                  </option>
                </select>

              </div>

            </div>

            <div className="timetable-filter-card week-card">

              <div className="filter-icon">
                <CalendarDays size={24} />
              </div>

              <div className="filter-content">

                <span>
                  Week
                </span>

                <strong>
                  This Week
                </strong>

                <small>
                  {weekLabel}
                </small>

              </div>

            </div>

          </div>

          <div className="timetable-layout">

            <div className="weekly-card">

              <div className="weekly-card-header">

                <div className="weekly-title">

                  <div className="weekly-title-icon">
                    <CalendarDays size={24} />
                  </div>

                  <div>
                    <h2>
                      Weekly TimeTable
                    </h2>

                    <p>
                      View your class schedule for the selected week.
                    </p>
                  </div>

                </div>

                <div className="week-navigation">

                  <button
                    type="button"
                    onClick={previousWeek}
                  >
                    <ChevronLeft size={19} />
                  </button>

                  <div className="week-range">
                    <CalendarDays size={17} />

                    <span>
                      {weekLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={nextWeek}
                  >
                    <ChevronRight size={19} />
                  </button>

                </div>

              </div>

              <div className="timetable-table-wrapper">

                <div className="timetable-table">

                  <div className="table-header time-header">
                    Time
                  </div>

                  {DAYS.map((day, index) => (
                    <div
                      className="table-header"
                      key={day}
                    >
                      <strong>
                        {day}
                      </strong>

                      <small>
                        {formatDate(
                          weekDates[index]
                        )}
                      </small>
                    </div>
                  ))}

                  {timeSlots.map((slot) => (

                    <React.Fragment key={slot.key}>

                      <div className="time-cell">
                        <strong>
                          {formatTime(
                            slot.startTime
                          )}
                        </strong>

                        <span>
                          -{" "}
                          {formatTime(
                            slot.endTime
                          )}
                        </span>
                      </div>

                      {DAYS.map((day, dayIndex) => {

                        const entry =
                          getEntryForSlot(
                            day,
                            slot
                          );

                        if (!entry) {
                          return (
                            <div
                              className="class-cell empty"
                              key={`${day}-${slot.key}`}
                            >
                              <span>-</span>
                            </div>
                          );
                        }

                        const color =
                          getClassColor(
                            entry,
                            dayIndex
                          );

                        return (
                          <div
                            className="class-cell"
                            key={`${day}-${slot.key}`}
                          >
                            <div
                              className={`class-block ${color}`}
                            >
                              <strong>
                                {entry.subjectCode ||
                                  "N/A"}
                              </strong>

                              <span>
                                {entry.roomNo
                                  ? `Room ${entry.roomNo}`
                                  : "Room N/A"}
                              </span>
                            </div>
                          </div>
                        );
                      })}

                    </React.Fragment>

                  ))}

                </div>

              </div>

            </div>

            <aside className="timetable-sidebar">

              <div className="today-card">

                <div className="side-card-heading">

                  <div className="side-heading-icon">
                    <CalendarDays size={22} />
                  </div>

                  <div>
                    <h2>
                      Today's Class
                    </h2>

                    <span>
                      {formatFullDate(
                        new Date()
                      )}
                    </span>
                  </div>

                </div>

                {todayClasses.length > 0 ? (

                  <div className="today-class-list">

                    {todayClasses
                      .slice(0, 2)
                      .map((entry, index) => (

                        <div
                          className={`today-class ${
                            COLORS[index % COLORS.length]
                          }`}
                          key={entry._id}
                        >

                          <div className="today-subject">

                            <span>
                              {entry.subjectCode ||
                                "N/A"}
                            </span>

                            <h3>
                              {entry.subjectName ||
                                "Subject"}
                            </h3>

                          </div>

                          <div className="today-details">

                            <div>
                              <Clock3 size={18} />

                              <span>
                                Class Time
                              </span>

                              <strong>
                                {formatTime(
                                  entry.startTime
                                )}
                                {" - "}
                                {formatTime(
                                  entry.endTime
                                )}
                              </strong>
                            </div>

                            <div>
                              <UserRound size={18} />

                              <span>
                                Teacher
                              </span>

                              <strong>
                                {getTeacherName(
                                  entry
                                )}
                              </strong>
                            </div>

                            <div>
                              <Building2 size={18} />

                              <span>
                                Building
                              </span>

                              <strong>
                                {entry.buildingNo ||
                                  "N/A"}
                              </strong>
                            </div>

                            <div>
                              <DoorOpen size={18} />

                              <span>
                                Room
                              </span>

                              <strong>
                                {entry.roomNo ||
                                  "N/A"}
                              </strong>
                            </div>

                          </div>

                        </div>

                      ))}

                  </div>

                ) : (

                  <div className="no-class">
                    <CalendarDays size={27} />

                    <p>
                      No class scheduled for today.
                    </p>
                  </div>

                )}

              </div>

              <div className="upcoming-card">

                <div className="side-card-heading">

                  <div className="upcoming-heading-icon">
                    <Clock3 size={22} />
                  </div>

                  <div>
                    <h2>
                      Upcoming Classes
                    </h2>

                    <span>
                      View your next classes.
                    </span>
                  </div>

                </div>

                <div className="upcoming-list">

                  {(upcomingClasses.length
                    ? upcomingClasses
                    : sortedTimetable.slice(0, 4)
                  )
                    .slice(0, 4)
                    .map((entry, index) => (

                      <div
                        className="upcoming-class"
                        key={
                          entry._id ||
                          `${entry.subjectCode}-${index}`
                        }
                      >

                        <div
                          className={`upcoming-code ${
                            COLORS[
                              index %
                                COLORS.length
                            ]
                          }`}
                        >
                          {entry.subjectCode ||
                            "N/A"}
                        </div>

                        <div className="upcoming-info">

                          <strong>
                            {entry.subjectName ||
                              "Subject"}
                          </strong>

                          <span>
                            <Clock3 size={13} />

                            {formatTime(
                              entry.startTime
                            )}
                            {" - "}
                            {formatTime(
                              entry.endTime
                            )}
                          </span>

                        </div>

                        <small>
                          {entry.roomNo
                            ? `Room ${entry.roomNo}`
                            : "Room N/A"}
                        </small>

                        <ChevronRight
                          size={17}
                        />

                      </div>

                    ))}

                </div>

              </div>

            </aside>

          </div>
        </>
      )}
    </section>
  );
}