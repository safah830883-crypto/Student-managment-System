# EduCore — Student Management System

A modern, responsive, zero-dependency **Student Management System** built with clean HTML, CSS, and vanilla JavaScript. All data persists automatically in the browser using `localStorage`, and the app works offline directly from `index.html` or through any local static server.

## Features (10 Complete Modules)

1. **Dashboard** — Live KPI cards (Total Students, Total Teachers, Total Courses, Total Classes), fees & attendance highlights, SVG bar and donut charts, grade distribution, quick actions, pending fee alerts, and recent activities feed.
2. **Students Management** — Full create, view, edit, and delete (CRUD), search, filters (class, status, gender), sortable columns, pagination, tabbed Student Profile modal (Overview, Grades, Attendance, Fees), and CSV export.
3. **Teachers Management** — Manage faculty records, departments, specializations, assigned course/class counts, monthly salaries, filters, CRUD, and CSV export.
4. **Courses Management** — Card & Table view toggle, search & department/status filters, instructor assignment, credits, schedules, and full CRUD.
5. **Classes Management** — Class sections, homeroom teachers, room assignments, live capacity progress bars, student roster modal, and direct attendance links.
6. **Attendance Management** — Mark daily attendance per class & date (`Present`, `Absent`, `Late`, `Excused`), bulk actions (`All Present` / `All Absent`), notes, live counters, cumulative student attendance rates, log history, and CSV export.
7. **Grades & Results** — Record and manage scores with live auto-calculated percentage, letter grade, GPA, and Pass/Fail status, plus printable **Student Report Cards**.
8. **Payments & Fees** — Track school fee invoices, collect full or partial payments, automatic overdue detection, printable **Payment Receipts**, KPI summaries, and CSV export.
9. **Reports & Analytics** — Executive Overview, Academic Standing & Rankings, Class Attendance Report, and Financial Breakdown Report with charts, CSV export, and print support.
10. **Settings** — School profile details, Light/Dark theme toggle, compact table density, customizable grading scale, JSON backup export/import, and Reset Demo Data.

## Project Structure

```text
Student-managment-System/
├── index.html                  # Main app shell, sidebar, topbar, modals, script loader
├── css/
│   └── styles.css              # Design system, light/dark themes, responsive & print styles
├── js/
│   ├── icons.js                # Offline inline SVG icon library
│   ├── store.js                # Data layer, seed data, CRUD helpers, localStorage persistence
│   ├── ui.js                   # Escaping, formatters, badges, modals, confirmations, toasts, CSV
│   ├── charts.js               # Pure SVG bar and donut chart generators
│   ├── app.js                  # Hash router, global search, quick-add menu, notifications
│   └── pages/
│       ├── dashboard.js        # Dashboard module
│       ├── students.js         # Students CRUD & profile module
│       ├── teachers.js         # Teachers CRUD module
│       ├── courses.js          # Courses grid/table module
│       ├── classes.js          # Classes & rosters module
│       ├── attendance.js       # Attendance marking & analytics module
│       ├── grades.js           # Grades & printable report cards module
│       ├── payments.js         # Invoices, payments & receipts module
│       ├── reports.js          # Analytics & exportable reports module
│       └── settings.js         # Configuration, theme & backup module
└── README.md
```

## How to Run

### Option 1: Open directly in your browser (fastest)
Double-click `index.html` in File Explorer (or drag it into Chrome/Edge/Firefox). No build tools or internet connection are required.

### Option 2: Run with a local server
Using VS Code **Live Server**, or from a terminal inside this folder:

```bash
# Python 3
python -m http.server 5500

# or Node.js
npx serve .
```

Then open `http://localhost:5500` in your browser.

## Keyboard Shortcuts & Tips
- Press `/` anywhere (outside an input) to focus **Global Search**.
- Use the **Quick Add** button in the top bar to enroll students, add teachers/courses/classes, take attendance, or create fee invoices from any page.
- Use **Settings → Export JSON Backup** to download a full snapshot of your data anytime.
