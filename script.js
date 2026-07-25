/**
 * Student Management System - Core ES6 Vanilla JavaScript Engine
 */

// Initial Sample Data for First-Time Users
const SAMPLE_STUDENTS = [
    {
        id: "STU-1001",
        rollNumber: "101",
        fullName: "Aarav Sharma",
        profilePhoto: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
        gender: "Male",
        dob: "2006-05-14",
        age: 18,
        studentClass: "10-A",
        section: "A",
        email: "aarav.s@example.com",
        phone: "9876543210",
        address: "12 MG Road, Mumbai",
        parentName: "Rajesh Sharma",
        parentContact: "9876543211",
        marks: { math: 92, science: 88, english: 85, social: 90, computer: 95 },
        totalMarks: 450,
        percentage: 90.0,
        grade: "A+"
    },
    {
        id: "STU-1002",
        rollNumber: "102",
        fullName: "Ananya Iyer",
        profilePhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
        gender: "Female",
        dob: "2006-08-22",
        age: 17,
        studentClass: "10-A",
        section: "A",
        email: "ananya.i@example.com",
        phone: "9812345678",
        address: "45 Anna Salai, Chennai",
        parentName: "Srinivasan Iyer",
        parentContact: "9812345679",
        marks: { math: 78, science: 82, english: 75, social: 80, computer: 85 },
        totalMarks: 400,
        percentage: 80.0,
        grade: "A"
    }
];

class StudentManagementSystem {
    constructor() {
        this.students = this.loadLocalStorageData();
        this.currentPage = 1;
        this.rowsPerPage = 5;
        this.deleteTargetId = null;
        this.chartInstance = null;

        this.initDOM();
        this.initEvents();
        this.render();
    }

    // ----------------------------------------------------------------------
    // Storage & Initialization
    // ----------------------------------------------------------------------
    loadLocalStorageData() {
        const saved = localStorage.getItem("edu_students_data");
        return saved ? JSON.parse(saved) : SAMPLE_STUDENTS;
    }

    saveLocalStorageData() {
        localStorage.setItem("edu_students_data", JSON.stringify(this.students));
    }

    initDOM() {
        // Core Components
        this.tableBody = document.getElementById("studentTableBody");
        this.emptyState = document.getElementById("emptyState");

        // Modals
        this.studentModal = document.getElementById("studentModal");
        this.detailModal = document.getElementById("detailModal");
        this.confirmModal = document.getElementById("confirmModal");
        this.studentForm = document.getElementById("studentForm");

        // Filter & Controls
        this.searchInput = document.getElementById("searchInput");
        this.filterClass = document.getElementById("filterClass");
        this.filterGender = document.getElementById("filterGender");
        this.sortBy = document.getElementById("sortBy");

        // Pagination
        this.prevPageBtn = document.getElementById("prevPageBtn");
        this.nextPageBtn = document.getElementById("nextPageBtn");
        this.currentPageNum = document.getElementById("currentPageNum");
        this.paginationInfo = document.getElementById("paginationInfo");

        // Theme Toggle
        this.themeToggleBtn = document.getElementById("themeToggleBtn");
    }

    initEvents() {
        // Add Student Navigation
        document.getElementById("addStudentNavBtn").addEventListener("click", () => this.openAddModal());

        // Modal Close Buttons
        document.getElementById("closeModalBtn").addEventListener("click", () => this.closeModal(this.studentModal));
        document.getElementById("cancelModalBtn").addEventListener("click", () => this.closeModal(this.studentModal));
        document.getElementById("closeDetailModalBtn").addEventListener("click", () => this.closeModal(this.detailModal));
        document.getElementById("cancelDeleteBtn").addEventListener("click", () => this.closeModal(this.confirmModal));

        // Delete Execution
        document.getElementById("confirmDeleteBtn").addEventListener("click", () => this.executeDelete());

        // Form Submit
        this.studentForm.addEventListener("submit", (e) => this.handleFormSubmit(e));

        // Filtering & Sorting Live Events
        this.searchInput.addEventListener("input", () => this.resetPaginationAndRender());
        this.filterClass.addEventListener("change", () => this.resetPaginationAndRender());
        this.filterGender.addEventListener("change", () => this.resetPaginationAndRender());
        this.sortBy.addEventListener("change", () => this.render());

        // Export & Print
        document.getElementById("exportCsvBtn").addEventListener("click", () => this.exportToCSV());
        document.getElementById("printReportBtn").addEventListener("click", () => window.print());

        // Theme Toggle
        this.themeToggleBtn.addEventListener("click", () => this.toggleTheme());

        // Pagination Buttons
        this.prevPageBtn.addEventListener("click", () => {
            if (this.currentPage > 1) { this.currentPage--; this.render(); }
        });
        this.nextPageBtn.addEventListener("click", () => {
            const totalPages = Math.ceil(this.getFilteredStudents().length / this.rowsPerPage);
            if (this.currentPage < totalPages) { this.currentPage++; this.render(); }
        });
    }

    // ----------------------------------------------------------------------
    // Core Calculations & Grade Logic
    // ----------------------------------------------------------------------
    calculateGrade(percentage) {
        if (percentage >= 90) return "A+";
        if (percentage >= 80) return "A";
        if (percentage >= 70) return "B";
        if (percentage >= 60) return "C";
        if (percentage >= 50) return "D";
        return "F";
    }

    calculateAge(dobString) {
        const dob = new Date(dobString);
        const diff = Date.now() - dob.getTime();
        const ageDate = new Date(diff);
        return Math.abs(ageDate.getUTCFullYear() - 1970);
    }

    // ----------------------------------------------------------------------
    // Filtering, Sorting & Data Processing
    // ----------------------------------------------------------------------
    getFilteredStudents() {
        const query = this.searchInput.value.trim().toLowerCase();
        const selectedClass = this.filterClass.value;
        const selectedGender = this.filterGender.value;

        return this.students.filter(student => {
            const matchesQuery = student.fullName.toLowerCase().includes(query) ||
                                 student.rollNumber.toLowerCase().includes(query) ||
                                 student.studentClass.toLowerCase().includes(query);

            const matchesClass = selectedClass === "ALL" || student.studentClass === selectedClass;
            const matchesGender = selectedGender === "ALL" || student.gender === selectedGender;

            return matchesQuery && matchesClass && matchesGender;
        });
    }

    getSortedStudents(studentList) {
        const sortOption = this.sortBy.value;
        return [...studentList].sort((a, b) => {
            switch (sortOption) {
                case "name-asc": return a.fullName.localeCompare(b.fullName);
                case "name-desc": return b.fullName.localeCompare(a.fullName);
                case "marks-desc": return b.percentage - a.percentage;
                case "marks-asc": return a.percentage - b.percentage;
                case "age-asc": return a.age - b.age;
                default: return 0;
            }
        });
    }

    resetPaginationAndRender() {
        this.currentPage = 1;
        this.render();
    }

    // ----------------------------------------------------------------------
    // Main Render Pipeline
    // ----------------------------------------------------------------------
    render() {
        const filtered = this.getFilteredStudents();
        const sorted = this.getSortedStudents(filtered);

        this.renderTable(sorted);
        this.renderStats();
        this.renderChart();
        this.renderTopPerformer();
    }

    renderTable(data) {
        this.tableBody.innerHTML = "";

        if (data.length === 0) {
            this.emptyState.classList.remove("hidden");
            this.paginationInfo.textContent = "Showing 0 of 0 students";
            this.prevPageBtn.disabled = true;
            this.nextPageBtn.disabled = true;
            return;
        }

        this.emptyState.classList.add("hidden");

        // Pagination Calculations
        const start = (this.currentPage - 1) * this.rowsPerPage;
        const end = start + this.rowsPerPage;
        const paginatedData = data.slice(start, end);
        const totalPages = Math.ceil(data.length / this.rowsPerPage);

        paginatedData.forEach(student => {
            const avatar = student.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.fullName)}&background=random`;
            
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${student.id}</strong></td>
                <td>${student.rollNumber}</td>
                <td>
                    <div class="user-cell">
                        <img src="${avatar}" class="avatar-sm" alt="Avatar">
                        <span>${student.fullName}</span>
                    </div>
                </td>
                <td>${student.studentClass}</td>
                <td>${student.section}</td>
                <td>${student.gender}</td>
                <td>${student.phone}</td>
                <td><strong>${student.percentage.toFixed(1)}%</strong></td>
                <td><span class="badge badge-${student.grade.replace('+', '')}">${student.grade}</span></td>
                <td>
                    <div class="actions-cell">
                        <button class="btn-action btn-view" onclick="sms.viewStudent('${student.id}')" title="View Details"><i class="fa-solid fa-eye"></i></button>
                        <button class="btn-action btn-edit" onclick="sms.openEditModal('${student.id}')" title="Edit Record"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-action btn-delete" onclick="sms.promptDelete('${student.id}')" title="Delete Record"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            `;
            this.tableBody.appendChild(tr);
        });

        // Pagination UI update
        this.currentPageNum.textContent = this.currentPage;
        this.paginationInfo.textContent = `Showing ${start + 1} to ${Math.min(end, data.length)} of ${data.length} students`;
        this.prevPageBtn.disabled = this.currentPage === 1;
        this.nextPageBtn.disabled = this.currentPage >= totalPages;
    }

    renderStats() {
        const total = this.students.length;
        const male = this.students.filter(s => s.gender === "Male").length;
        const female = this.students.filter(s => s.gender === "Female").length;
        const avgPercentage = total > 0 ? (this.students.reduce((acc, s) => acc + s.percentage, 0) / total).toFixed(1) : 0;

        document.getElementById("statTotalStudents").textContent = total;
        document.getElementById("statMaleStudents").textContent = male;
        document.getElementById("statFemaleStudents").textContent = female;
        document.getElementById("statAvgMarks").textContent = `${avgPercentage}%`;
    }

    renderTopPerformer() {
        const container = document.getElementById("topPerformerContent");
        if (this.students.length === 0) {
            container.innerHTML = `<p class="text-muted">No student data available</p>`;
            return;
        }

        const topStudent = [...this.students].sort((a, b) => b.percentage - a.percentage)[0];
        const avatar = topStudent.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(topStudent.fullName)}&background=random`;

        container.innerHTML = `
            <img src="${avatar}" class="avatar-lg" alt="Top Student">
            <div>
                <h4>${topStudent.fullName}</h4>
                <p class="text-muted">Class ${topStudent.studentClass} | Roll No: ${topStudent.rollNumber}</p>
                <p><strong>Score: ${topStudent.percentage.toFixed(1)}% (${topStudent.grade})</strong></p>
            </div>
        `;
    }

    renderChart() {
        const ctx = document.getElementById("performanceChart").getContext("2d");
        
        const maleCount = this.students.filter(s => s.gender === "Male").length;
        const femaleCount = this.students.filter(s => s.gender === "Female").length;
        const otherCount = this.students.filter(s => s.gender === "Other").length;

        if (this.chartInstance) {
            this.chartInstance.destroy();
        }

        this.chartInstance = new Chart(ctx, {
            type: "doughnut",
            data: {
                labels: ["Male Students", "Female Students", "Other"],
                datasets: [{
                    data: [maleCount, femaleCount, otherCount],
                    backgroundColor: ["#4f46e5", "#db2777", "#f59e0b"]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: "bottom" }
                }
            }
        });
    }

    // ----------------------------------------------------------------------
    // Form Validation & Operations
    // ----------------------------------------------------------------------
    validateForm() {
        let isValid = true;

        const clearError = (input) => {
            input.classList.remove("invalid");
            const err = input.parentElement.querySelector(".error-msg");
            if (err) err.textContent = "";
        };

        const setError = (input, message) => {
            input.classList.add("invalid");
            const err = input.parentElement.querySelector(".error-msg");
            if (err) err.textContent = message;
            isValid = false;
        };

        // Text & Select Inputs Validation
        const requiredFields = ["fullName", "rollNumber", "gender", "dob", "studentClass", "section", "email", "phone", "parentName", "parentContact", "address"];
        requiredFields.forEach(id => {
            const input = document.getElementById(id);
            clearError(input);
            if (!input.value.trim()) {
                setError(input, "This field is required");
            }
        });

        // Email Validation
        const email = document.getElementById("email");
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email.value && !emailRegex.test(email.value)) {
            setError(email, "Enter a valid email address");
        }

        // Phone Validation (10 Digits)
        const phone = document.getElementById("phone");
        if (phone.value && !/^\d{10}$/.test(phone.value.trim())) {
            setError(phone, "Enter a valid 10-digit number");
        }

        // Roll Number Uniqueness Check
        const currentId = document.getElementById("studentId").value;
        const rollNumber = document.getElementById("rollNumber").value.trim();
        const duplicateRoll = this.students.find(s => s.rollNumber === rollNumber && s.id !== currentId);
        if (duplicateRoll) {
            setError(document.getElementById("rollNumber"), "Roll number already exists");
        }

        return isValid;
    }

    handleFormSubmit(e) {
        e.preventDefault();
        if (!this.validateForm()) return;

        const id = document.getElementById("studentId").value || `STU-${Date.now().toString().slice(-4)}`;
        const marks = {
            math: parseFloat(document.getElementById("markMath").value) || 0,
            science: parseFloat(document.getElementById("markScience").value) || 0,
            english: parseFloat(document.getElementById("markEnglish").value) || 0,
            social: parseFloat(document.getElementById("markSocial").value) || 0,
            computer: parseFloat(document.getElementById("markComputer").value) || 0,
        };

        const totalMarks = Object.values(marks).reduce((a, b) => a + b, 0);
        const percentage = totalMarks / 5;
        const grade = this.calculateGrade(percentage);

        const studentData = {
            id,
            rollNumber: document.getElementById("rollNumber").value.trim(),
            fullName: document.getElementById("fullName").value.trim(),
            profilePhoto: document.getElementById("profilePhoto").value.trim(),
            gender: document.getElementById("gender").value,
            dob: document.getElementById("dob").value,
            age: this.calculateAge(document.getElementById("dob").value),
            studentClass: document.getElementById("studentClass").value,
            section: document.getElementById("section").value.trim().toUpperCase(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            address: document.getElementById("address").value.trim(),
            parentName: document.getElementById("parentName").value.trim(),
            parentContact: document.getElementById("parentContact").value.trim(),
            marks,
            totalMarks,
            percentage,
            grade
        };

        const existingIndex = this.students.findIndex(s => s.id === id);
        if (existingIndex > -1) {
            this.students[existingIndex] = studentData;
            this.showToast("Student updated successfully!", "success");
            this.logActivity(`Updated record for ${studentData.fullName}`);
        } else {
            this.students.push(studentData);
            this.showToast("New student added successfully!", "success");
            this.logActivity(`Added new student: ${studentData.fullName}`);
        }

        this.saveLocalStorageData();
        this.closeModal(this.studentModal);
        this.render();
    }

    // ----------------------------------------------------------------------
    // Modal Open/Close Controls
    // ----------------------------------------------------------------------
    openAddModal() {
        this.studentForm.reset();
        document.getElementById("studentId").value = "";
        document.getElementById("modalTitle").innerHTML = `<i class="fa-solid fa-user-plus"></i> Add New Student`;
        this.studentModal.classList.remove("hidden");
    }

    openEditModal(id) {
        const student = this.students.find(s => s.id === id);
        if (!student) return;

        document.getElementById("studentId").value = student.id;
        document.getElementById("fullName").value = student.fullName;
        document.getElementById("rollNumber").value = student.rollNumber;
        document.getElementById("gender").value = student.gender;
        document.getElementById("dob").value = student.dob;
        document.getElementById("studentClass").value = student.studentClass;
        document.getElementById("section").value = student.section;
        document.getElementById("email").value = student.email;
        document.getElementById("phone").value = student.phone;
        document.getElementById("parentName").value = student.parentName;
        document.getElementById("parentContact").value = student.parentContact;
        document.getElementById("address").value = student.address;
        document.getElementById("profilePhoto").value = student.profilePhoto || "";

        document.getElementById("markMath").value = student.marks.math;
        document.getElementById("markScience").value = student.marks.science;
        document.getElementById("markEnglish").value = student.marks.english;
        document.getElementById("markSocial").value = student.marks.social;
        document.getElementById("markComputer").value = student.marks.computer;

        document.getElementById("modalTitle").innerHTML = `<i class="fa-solid fa-user-pen"></i> Edit Student Information`;
        this.studentModal.classList.remove("hidden");
    }

    viewStudent(id) {
        const student = this.students.find(s => s.id === id);
        if (!student) return;

        const avatar = student.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.fullName)}&background=random`;

        document.getElementById("detailContent").innerHTML = `
            <div class="detail-grid">
                <div class="detail-card-sidebar">
                    <img src="${avatar}" class="detail-avatar" alt="Student Profile">
                    <h3>${student.fullName}</h3>
                    <p class="text-muted">ID: ${student.id} | Roll: ${student.rollNumber}</p>
                    <div style="margin-top:1rem;">
                        <span class="badge badge-${student.grade.replace('+', '')}" style="font-size:1rem; padding: 0.4rem 1rem;">
                            Grade: ${student.grade} (${student.percentage.toFixed(1)}%)
                        </span>
                    </div>
                </div>
                <div>
                    <h4>Personal Information</h4>
                    <p><strong>Class & Section:</strong> ${student.studentClass} (${student.section})</p>
                    <p><strong>Gender:</strong> ${student.gender} | <strong>Age:</strong> ${student.age} yrs</p>
                    <p><strong>Date of Birth:</strong> ${student.dob}</p>
                    <p><strong>Email:</strong> ${student.email}</p>
                    <p><strong>Phone:</strong> ${student.phone}</p>
                    <p><strong>Address:</strong> ${student.address}</p>
                    <hr style="margin: 1rem 0; border-color: var(--border-color);">
                    <h4>Parent/Guardian Details</h4>
                    <p><strong>Name:</strong> ${student.parentName}</p>
                    <p><strong>Contact:</strong> ${student.parentContact}</p>
                    <hr style="margin: 1rem 0; border-color: var(--border-color);">
                    <h4>Academic Breakdown</h4>
                    <ul style="list-style:none; display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
                        <li><strong>Math:</strong> ${student.marks.math}/100</li>
                        <li><strong>Science:</strong> ${student.marks.science}/100</li>
                        <li><strong>English:</strong> ${student.marks.english}/100</li>
                        <li><strong>Social Studies:</strong> ${student.marks.social}/100</li>
                        <li><strong>Computer:</strong> ${student.marks.computer}/100</li>
                    </ul>
                </div>
            </div>
        `;
        this.detailModal.classList.remove("hidden");
    }

    promptDelete(id) {
        this.deleteTargetId = id;
        this.confirmModal.classList.remove("hidden");
    }

    executeDelete() {
        if (!this.deleteTargetId) return;
        
        const student = this.students.find(s => s.id === this.deleteTargetId);
        this.students = this.students.filter(s => s.id !== this.deleteTargetId);
        
        this.saveLocalStorageData();
        this.closeModal(this.confirmModal);
        this.showToast("Student record deleted", "danger");
        if (student) this.logActivity(`Deleted student: ${student.fullName}`);
        
        this.deleteTargetId = null;
        this.render();
    }

    closeModal(modal) {
        modal.classList.add("hidden");
    }

    // ----------------------------------------------------------------------
    // System Utilities
    // ----------------------------------------------------------------------
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const targetTheme = currentTheme === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", targetTheme);
        this.themeToggleBtn.innerHTML = targetTheme === "dark" ? `<i class="fa-solid fa-sun"></i>` : `<i class="fa-solid fa-moon"></i>`;
    }

    showToast(message, type = "info") {
        const container = document.getElementById("toastContainer");
        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    logActivity(text) {
        const list = document.getElementById("activityList");
        const li = document.createElement("li");
        li.className = "activity-item";
        li.textContent = `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${text}`;
        list.prepend(li);
        
        if (list.children.length > 5) list.removeChild(list.lastChild);
    }

    exportToCSV() {
        if (this.students.length === 0) {
            this.showToast("No data available to export", "danger");
            return;
        }

        const headers = ["ID", "Roll No", "Full Name", "Gender", "Class", "Section", "Email", "Phone", "Percentage", "Grade"];
        const rows = this.students.map(s => [
            s.id, s.rollNumber, `"${s.fullName}"`, s.gender, s.studentClass, s.section, s.email, s.phone, s.percentage.toFixed(1), s.grade
        ]);

        const csvContent = "data:text/csv;charset=utf-8," 
            + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Students_Report_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Instantiate App on Load
let sms;
document.addEventListener("DOMContentLoaded", () => {
    sms = new StudentManagementSystem();
});