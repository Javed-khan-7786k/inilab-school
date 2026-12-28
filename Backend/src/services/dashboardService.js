import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import Parent from "../models/Parent.js";
import Event from "../models/Event.js";
import Holiday from "../models/Holiday.js";
import Visitor from "../models/Visitor.js";
import Notice from "../models/Notice.js";
import User from "../models/User.js";

class DashboardService {
  async getDashboardData(role, username) {
    // 1. Fetch user profile, latest notices, and teacher count in parallel
    const [userProfile, dbNotices] = await Promise.all([
      User.findOne({ username }).select("-password").lean(),
      Notice.find({}).sort({ createdAt: -1 }).limit(5).lean(),
    ]);
    const noticesData = dbNotices.map((n) => ({
      id: n._id.toString(),
      title: n.title,
      description: n.notice.length > 50 ? n.notice.slice(0, 50) + ".." : n.notice,
      actionHref: "#",
    }));

    // Dynamic calendar data based on current date
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const now = new Date();
    const currentYear = now.getFullYear();
    const monthIndex = now.getMonth();
    const todayDate = now.getDate();

    const firstDayIndex = new Date(currentYear, monthIndex, 1).getDay();
    const daysInCurrentMonth = new Date(currentYear, monthIndex + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, monthIndex, 0).getDate();

    const calendarWeeks = [];
    let currentWeek = [];

    // Previous month trailing days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      currentWeek.push({ day: daysInPrevMonth - i, isOtherMonth: true });
    }

    // Current month days
    for (let d = 1; d <= daysInCurrentMonth; d++) {
      const isToday = d === todayDate;
      currentWeek.push({ day: d, ...(isToday ? { isToday: true } : {}) });
      if (currentWeek.length === 7) {
        calendarWeeks.push(currentWeek);
        currentWeek = [];
      }
    }

    // Next month leading days
    let nextMonthDay = 1;
    while (currentWeek.length > 0 && currentWeek.length < 7) {
      currentWeek.push({ day: nextMonthDay++, isOtherMonth: true });
    }
    if (currentWeek.length === 7) {
      calendarWeeks.push(currentWeek);
    }

    const calendarData = {
      calendarMonth: monthNames[monthIndex],
      calendarYear: currentYear,
      calendarTodayDate: todayDate,
      calendarDayNames: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      calendarWeeks,
    };

    if (role === "Admin") {
      const [studentCount, teacherCount, userCount, visitorCount] = await Promise.all([
        Student.countDocuments({}),
        Teacher.countDocuments({}),
        User.countDocuments({}),
        Visitor.countDocuments({}),
      ]);

      const infoBoxes = [
        { value: studentCount, label: "Student", icon: "fa-graduation-cap", bgColor: "bg-tealbox" },
        { value: teacherCount, label: "Teacher", icon: "fa-user", bgColor: "bg-orangebox" },
        { value: userCount, label: "User", icon: "fa-users", bgColor: "bg-pinkbox" },
        { value: visitorCount, label: "Visitor Log", icon: "fa-user-secret", bgColor: "bg-purplebox" },
      ];

      return {
        profileUser: {
          name: userProfile?.name || "System Admin",
          role: "Admin",
          avatarUrl: userProfile?.photo || "https://demo.eduking.xyz/uploads/images/default.png",
        },
        profileDetails: [
          { icon: "fa-user", label: "Username", value: userProfile?.username || "admin" },
          { icon: "fa-envelope", label: "Email", value: userProfile?.email || "admin@example.com" },
          { icon: "fa-phone", label: "Phone", value: userProfile?.phone || "+44071 2345 6789" },
          { icon: "fa-globe", label: "Address", value: userProfile?.address || "Main Admin Office, Education Campus" },
        ],
        infoBoxes,
        notices: noticesData.length > 0 ? noticesData : [
          { id: 1, title: "Farewell Ceremony", description: "The most of the words adopted by the Russian langu..", actionHref: "#" }
        ],
        ...calendarData,
      };
    } else if (role === "Receptionist") {
      const [teacherCount, eventCount, holidayCount, visitorCount] = await Promise.all([
        Teacher.countDocuments({}),
        Event.countDocuments({}),
        Holiday.countDocuments({}),
        Visitor.countDocuments({}),
      ]);

      const infoBoxes = [
        { value: teacherCount, label: "Teacher", icon: "fa-user", bgColor: "bg-orangebox" },
        { value: eventCount, label: "Event", icon: "fa-calendar-check-o", bgColor: "bg-tealbox" },
        { value: holidayCount, label: "Holiday", icon: "fa-umbrella", bgColor: "bg-pinkbox" },
        { value: visitorCount, label: "Visitor Information", icon: "fa-user-secret", bgColor: "bg-purplebox" },
      ];

      return {
        profileUser: {
          name: userProfile?.name || "User 2",
          role: "Receptionist",
          avatarUrl: userProfile?.photo || "https://demo.eduking.xyz/uploads/images/default.png",
        },
        profileDetails: [
          { icon: "fa-user", label: "Username", value: userProfile?.username || "receptionist" },
          { icon: "fa-envelope", label: "Email", value: userProfile?.email || "user2@example.com" },
          { icon: "fa-phone", label: "Phone", value: userProfile?.phone || "+44079 0532 3213" },
          { icon: "fa-globe", label: "Address", value: userProfile?.address || "38 Worthy Lane MAVESYN RIDWARE WS15 0QS" },
        ],
        infoBoxes,
        notices: noticesData.length > 0 ? noticesData : [
          { id: 1, title: "Farewell Ceremony", description: "The most of the words adopted by the Russian langu..", actionHref: "#" }
        ],
        ...calendarData,
      };
    } else {
      // Default to Librarian
      const teacherCount = await Teacher.countDocuments({});
      // Librarian specifics (Books, Members, Issue) can be mocked or counted if collections exist.
      const infoBoxes = [
        { value: teacherCount, label: "Teacher", icon: "fa-user", bgColor: "bg-orangebox" },
        { value: 5, label: "Member", icon: "fa-user-plus", bgColor: "bg-tealbox" },
        { value: 5, label: "Books", icon: "fa-graduation-cap", bgColor: "bg-pinkbox" },
        { value: 1, label: "Issue", icon: "fa-shopping-cart", bgColor: "bg-purplebox" },
      ];

      return {
        profileUser: {
          name: userProfile?.name || "User 3",
          role: "Librarian",
          avatarUrl: userProfile?.photo || "https://demo.eduking.xyz/uploads/images/default.png",
        },
        profileDetails: [
          { icon: "fa-user", label: "Username", value: userProfile?.username || "librarian" },
          { icon: "fa-envelope", label: "Email", value: userProfile?.email || "user3@example.com" },
          { icon: "fa-phone", label: "Phone", value: userProfile?.phone || "+44078 0833 2765" },
          { icon: "fa-globe", label: "Address", value: userProfile?.address || "92 Sea Road LAMINGTON ML12 7DA" },
        ],
        infoBoxes,
        notices: noticesData.length > 0 ? noticesData : [
          { id: 1, title: "Farewell Ceremony", description: "The most of the words adopted by the Russian langu..", actionHref: "#" }
        ],
        ...calendarData,
      };
    }
  }
}

export default new DashboardService();
