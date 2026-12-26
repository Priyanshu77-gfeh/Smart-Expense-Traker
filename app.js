
/* =====================================
   SMART EXPENSE TRACKER
   Main Application JavaScript
===================================== */

// =====================================
// 1. GLOBAL VARIABLES
// =====================================

const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
});

const incomeCategories = [
    "Salary",
    "Freelancing",
    "Business",
    "Scholarship",
    "Other Income"
];

const expenseCategories = [
    "Food & Groceries",
    "Shopping",
    "Transportation",
    "Education",
    "Rent",
    "Electricity",
    "Mobile Recharge",
    "Internet",
    "Healthcare",
    "Entertainment",
    "Travel",
    "Other Expenses"
];

const transactionModalElement =
    document.getElementById("transactionModal");

const transactionModal =
    new bootstrap.Modal(transactionModalElement);


// =====================================
// 2. HELPER FUNCTIONS
// =====================================

// Format amounts in Indian Rupees
function formatCurrency(amount) {
    return currencyFormatter.format(Number(amount) || 0);
}


// Get current date
function getCurrentDate() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Format date for display
function formatDate(dateString) {

    if (!dateString) return "";

    return new Date(dateString + "T00:00:00")
        .toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
}


// Get current month transactions
function getMonthlyTransactions() {

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    return getTransactions().filter(transaction => {

        const date = new Date(transaction.date + "T00:00:00");

        return date.getMonth() === currentMonth &&
               date.getFullYear() === currentYear;

    });
}


// Escape user-entered text before inserting HTML
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });
}


// Show notifications
function showNotification(title, icon = "success") {

    Swal.fire({
        title: title,
        icon: icon,
        timer: 1800,
        showConfirmButton: false
    });

}


// =====================================
// 3. DASHBOARD CALCULATIONS
// =====================================

function updateDashboard() {

    const transactions = getTransactions();

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount), 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0);

    const balance = income - expenses;

    const totalBalance =
        document.getElementById("totalBalance");

    const totalIncome =
        document.getElementById("totalIncome");

    const totalExpenses =
        document.getElementById("totalExpenses");

    const totalSavings =
        document.getElementById("totalSavings");


    totalBalance.textContent = formatCurrency(balance);

    totalIncome.textContent = formatCurrency(income);

    totalExpenses.textContent = formatCurrency(expenses);

    totalSavings.textContent = formatCurrency(balance);


    // Update budget information
    updateBudget();


    // Update recent transactions
    updateRecentTransactions();


    // Update date
    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}


// =====================================
// 4. BUDGET MANAGEMENT
// =====================================

function updateBudget() {

    const budget = getBudget().amount;

    const monthlyExpenses = getMonthlyTransactions()
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0);

    const remaining = budget - monthlyExpenses;

    const percentage = budget > 0
        ? (monthlyExpenses / budget) * 100
        : 0;

    const progress = Math.min(percentage, 100);


    // Dashboard budget
    document.getElementById("monthlyBudget").textContent =
        formatCurrency(budget);

    document.getElementById("budgetSpent").textContent =
        "Spent: " + formatCurrency(monthlyExpenses);

    document.getElementById("budgetRemaining").textContent =
        "Remaining: " + formatCurrency(remaining);


    document.getElementById("budgetProgress").style.width =
        progress + "%";


    // Budget page
    document.getElementById("budgetAmount").value = budget;

    document.getElementById("budgetPageSpent").textContent =
        formatCurrency(monthlyExpenses);

    document.getElementById("budgetPageRemaining").textContent =
        formatCurrency(remaining);

    document.getElementById("budgetPageProgress").style.width =
        progress + "%";


    // Budget progress color
    const progressBars = [
        document.getElementById("budgetProgress"),
        document.getElementById("budgetPageProgress")
    ];

    progressBars.forEach(bar => {

        if (percentage >= 100) {
            bar.style.background = "#ef5350";
        } else if (percentage >= 80) {
            bar.style.background = "#f5a623";
        } else {
            bar.style.background = "#635bff";
        }

    });


    // Budget warning
    if (budget > 0 && percentage >= 100) {

        document.getElementById("budgetRemaining").textContent =
            "Exceeded: " + formatCurrency(Math.abs(remaining));

    }

}


// Save monthly budget
document.getElementById("budgetForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const amount = Number(
            document.getElementById("budgetAmount").value
        );

        if (!Number.isFinite(amount) || amount <= 0) {

            showNotification("Enter a valid budget!", "error");

            return;

        }

        saveBudget(amount);

        updateBudget();

        showNotification("Budget saved successfully!");

    });


// =====================================
// 5. RECENT TRANSACTIONS
// =====================================

function updateRecentTransactions() {

    const container =
        document.getElementById("recentTransactions");

    const transactions = [...getTransactions()]
        .sort((a, b) => b.date.localeCompare(a.date) ||
            Number(b.id) - Number(a.id))
        .slice(0, 5);


    if (transactions.length === 0) {

        container.innerHTML =
            '<p class="empty-message">No transactions yet.</p>';

        return;

    }


    container.innerHTML = transactions.map(item => {

        const isIncome = item.type === "income";

        return `

            <div class="transaction-item">

                <div>
                    <h6>${escapeHTML(item.title)}</h6>
                    <small>
                        ${escapeHTML(item.category)} •
                        ${formatDate(item.date)}
                    </small>
                </div>

                <span class="transaction-amount
                    ${isIncome ? "income-text" : "expense-text"}">

                    ${isIncome ? "+" : "-"}
                    ${formatCurrency(item.amount)}

                </span>

            </div>

        `;

    }).join("");

}


// =====================================
// 6. TRANSACTION CATEGORIES
// =====================================

function updateCategoryOptions(type, selectedCategory = "") {

    const select =
        document.getElementById("transactionCategory");

    const categories = type === "income"
        ? incomeCategories
        : expenseCategories;


    select.innerHTML = categories.map(category => `

        <option value="${escapeHTML(category)}"
            ${category === selectedCategory ? "selected" : ""}>

            ${escapeHTML(category)}

        </option>

    `).join("");

}


// Update categories when transaction type changes
document.getElementById("transactionType")
    .addEventListener("change", function() {

        updateCategoryOptions(this.value);

    });


// =====================================
// 7. OPEN TRANSACTION MODAL
// =====================================

function openTransactionModal(type = "expense") {

    document.getElementById("transactionForm").reset();

    document.getElementById("transactionId").value = "";

    document.getElementById("modalTitle").textContent =
        "Add " + (type === "income" ? "Income" : "Expense");

    document.getElementById("transactionType").value = type;

    document.getElementById("transactionDate").value =
        getCurrentDate();

    updateCategoryOptions(type);

    transactionModal.show();

}


// Open from dashboard button
document.getElementById("openTransactionModal")
    .addEventListener("click", () => {

        openTransactionModal();

    });


// Open from transaction page
document.getElementById("transactionPageAdd")
    .addEventListener("click", () => {

        openTransactionModal();

    });


// Open income or expense modal
document.querySelectorAll("[data-add-type]")
    .forEach(button => {

        button.addEventListener("click", () => {

            openTransactionModal(button.dataset.addType);

        });

    });


// =====================================
// 8. ADD AND EDIT TRANSACTIONS
// =====================================

document.getElementById("transactionForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();


        const id = document.getElementById("transactionId").value;

        const type =
            document.getElementById("transactionType").value;

        const title =
            document.getElementById("transactionTitle").value.trim();

        const category =
            document.getElementById("transactionCategory").value;

        const amount =
            Number(document.getElementById("transactionAmount").value);

        const date =
            document.getElementById("transactionDate").value;

        const paymentMethod =
            document.getElementById("paymentMethod").value;

        const description =
            document.getElementById("transactionDescription").value.trim();


        // Validate transaction
        if (
            !title ||
            !category ||
            !date ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {

            showNotification("Please enter valid details!", "error");

            return;

        }


        const transactions = getTransactions();


        const transaction = {

            id: id ? Number(id) : Date.now(),

            type,

            title,

            category,

            amount,

            date,

            paymentMethod,

            description

        };


        if (id) {

            // Update existing transaction
            const index = transactions.findIndex(
                item => String(item.id) === id
            );

            if (index !== -1) {

                transactions[index] = transaction;

            }

        } else {

            // Add new transaction
            transactions.push(transaction);

        }


        if (!saveTransactions(transactions)) {

            showNotification("Unable to save transaction!", "error");

            return;

        }


        transactionModal.hide();


        // Refresh application data
        refreshApplication();


        showNotification(
            id
                ? "Transaction updated successfully!"
                : "Transaction added successfully!"
        );

    });


// =====================================
// 9. TRANSACTION HISTORY
// =====================================

function updateTransactionHistory() {

    const tbody =
        document.getElementById("transactionTableBody");

    const search =
        document.getElementById("searchTransaction")
            .value.toLowerCase();

    const type =
        document.getElementById("typeFilter").value;

    const category =
        document.getElementById("categoryFilter").value;

    const sort =
        document.getElementById("sortFilter").value;


    let transactions = [...getTransactions()];


    // Search transactions
    transactions = transactions.filter(item => {

        const searchableText = [
            item.title,
            item.category,
            item.description,
            item.paymentMethod
        ].join(" ").toLowerCase();

        return searchableText.includes(search);

    });


    // Filter by type
    if (type !== "all") {

        transactions = transactions.filter(
            item => item.type === type
        );

    }


    // Filter by category
    if (category !== "all") {

        transactions = transactions.filter(
            item => item.category === category
        );

    }


    // Sorting
    if (sort === "newest") {

        transactions.sort((a, b) =>
            b.date.localeCompare(a.date) ||
            Number(b.id) - Number(a.id)
        );

    } else if (sort === "oldest") {

        transactions.sort((a, b) =>
            a.date.localeCompare(b.date) ||
            Number(a.id) - Number(b.id)
        );

    } else if (sort === "high") {

        transactions.sort((a, b) => b.amount - a.amount);

    } else if (sort === "low") {

        transactions.sort((a, b) => a.amount - b.amount);

    }


    // Empty state
    if (transactions.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    No transactions found.
                </td>
            </tr>
        `;

        return;

    }


    // Display transactions
    tbody.innerHTML = transactions.map(item => {

        const isIncome = item.type === "income";

        return `

            <tr>

                <td>
                    <strong>${escapeHTML(item.title)}</strong>
                </td>

                <td>${escapeHTML(item.category)}</td>

                <td>${formatDate(item.date)}</td>

                <td>
                    <span class="${isIncome ? "income-text" : "expense-text"}">
                        ${isIncome ? "Income" : "Expense"}
                    </span>
                </td>

                <td class="${isIncome ? "income-text" : "expense-text"}">
                    <strong>
                        ${isIncome ? "+" : "-"}
                        ${formatCurrency(item.amount)}
                    </strong>
                </td>

                <td>
                    <button class="btn btn-sm btn-outline-primary me-1"
                        data-action="edit"
                        data-id="${item.id}"
                        title="Edit">

                        <i class="bi bi-pencil"></i>

                    </button>

                    <button class="btn btn-sm btn-outline-danger"
                        data-action="delete"
                        data-id="${item.id}"
                        title="Delete">

                        <i class="bi bi-trash"></i>

                    </button>
                </td>

            </tr>

        `;

    }).join("");

}


// Update category filter options
function updateFilterCategories() {

    const select =
        document.getElementById("categoryFilter");

    const selected = select.value;

    const categories = [
        ...new Set(getTransactions().map(item => item.category))
    ].sort();


    select.innerHTML = `
        <option value="all">All Categories</option>

        ${categories.map(category => `
            <option value="${escapeHTML(category)}">
                ${escapeHTML(category)}
            </option>
        `).join("")}
    `;


    if (categories.includes(selected)) {

        select.value = selected;

    }

}


// Search and filter listeners
document.getElementById("searchTransaction")
    .addEventListener("input", updateTransactionHistory);

document.getElementById("typeFilter")
    .addEventListener("change", updateTransactionHistory);

document.getElementById("categoryFilter")
    .addEventListener("change", updateTransactionHistory);

document.getElementById("sortFilter")
    .addEventListener("change", updateTransactionHistory);


// =====================================
// 10. EDIT AND DELETE TRANSACTIONS
// =====================================

function editTransaction(id) {

    const transaction = getTransactions().find(
        item => String(item.id) === String(id)
    );

    if (!transaction) return;


    document.getElementById("transactionId").value =
        transaction.id;

    document.getElementById("transactionType").value =
        transaction.type;

    document.getElementById("modalTitle").textContent =
        "Edit Transaction";

    document.getElementById("transactionTitle").value =
        transaction.title;

    document.getElementById("transactionAmount").value =
        transaction.amount;

    document.getElementById("transactionDate").value =
        transaction.date;

    document.getElementById("paymentMethod").value =
        transaction.paymentMethod || "UPI";

    document.getElementById("transactionDescription").value =
        transaction.description || "";


    updateCategoryOptions(
        transaction.type,
        transaction.category
    );


    transactionModal.show();

}


async function deleteTransaction(id) {

    const result = await Swal.fire({

        title: "Delete Transaction?",

        text: "This transaction will be permanently deleted.",

        icon: "warning",

        showCancelButton: true,

        confirmButtonColor: "#ef5350",

        cancelButtonColor: "#858ba0",

        confirmButtonText: "Yes, delete it!"

    });


    if (!result.isConfirmed) return;


    const transactions = getTransactions().filter(
        item => String(item.id) !== String(id)
    );


    if (!saveTransactions(transactions)) {

        showNotification("Unable to delete transaction!", "error");

        return;

    }


    refreshApplication();

    showNotification("Transaction deleted!");

}


// Handle edit and delete buttons
document.addEventListener("click", function(event) {

    const button = event.target.closest("[data-action]");

    if (!button) return;


    const id = button.dataset.id;

    if (button.dataset.action === "edit") {

        editTransaction(id);

    }

    if (button.dataset.action === "delete") {

        deleteTransaction(id);

    }

});


// =====================================
// 11. INCOME AND EXPENSE PAGES
// =====================================

function updateIncomeList() {

    const container = document.getElementById("incomeList");

    const transactions = getTransactions()
        .filter(item => item.type === "income")
        .sort((a, b) => b.date.localeCompare(a.date));


    renderManagementList(container, transactions);

}


function updateExpenseList() {

    const container = document.getElementById("expenseList");

    const transactions = getTransactions()
        .filter(item => item.type === "expense")
        .sort((a, b) => b.date.localeCompare(a.date));


    renderManagementList(container, transactions);

}


function renderManagementList(container, transactions) {

    if (transactions.length === 0) {

        container.innerHTML = `
            <p class="empty-message">
                No transactions available.
            </p>
        `;

        return;

    }


    container.innerHTML = transactions.map(item => {

        const isIncome = item.type === "income";

        return `

            <div class="transaction-item">

                <div>
                    <h6>${escapeHTML(item.title)}</h6>

                    <small>
                        ${escapeHTML(item.category)} •
                        ${formatDate(item.date)} •
                        ${escapeHTML(item.paymentMethod || "Other")}
                    </small>
                </div>

                <div class="d-flex align-items-center gap-3">

                    <strong class="transaction-amount
                        ${isIncome ? "income-text" : "expense-text"}">

                        ${isIncome ? "+" : "-"}
                        ${formatCurrency(item.amount)}

                    </strong>

                    <button class="btn btn-sm btn-outline-primary"
                        data-action="edit"
                        data-id="${item.id}">

                        <i class="bi bi-pencil"></i>

                    </button>

                    <button class="btn btn-sm btn-outline-danger"
                        data-action="delete"
                        data-id="${item.id}">

                        <i class="bi bi-trash"></i>

                    </button>

                </div>

            </div>

        `;

    }).join("");

}


// =====================================
// 12. SIDEBAR NAVIGATION
// =====================================

function showPage(pageId) {

    const pages = document.querySelectorAll(".page-section");

    const links = document.querySelectorAll(".sidebar-menu .nav-link");


    // Hide all pages
    pages.forEach(page => {

        page.classList.remove("active");

    });


    // Remove active navigation
    links.forEach(link => {

        link.classList.remove("active");

    });


    // Show selected page
    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) return;

    selectedPage.classList.add("active");


    // Activate selected link
    const activeLink = document.querySelector(
        `.sidebar-menu .nav-link[data-page="${pageId}"]`
    );

    if (activeLink) {

        activeLink.classList.add("active");

    }


    // Refresh charts when navigating
    if (typeof updateAllCharts === "function") {

        updateAllCharts();

    }


    // Close mobile sidebar
    document.getElementById("sidebar").classList.remove("show");

}


// Sidebar navigation
document.querySelectorAll(".sidebar-menu [data-page]")
    .forEach(link => {

        link.addEventListener("click", function(event) {

            event.preventDefault();

            showPage(this.dataset.page);

        });

    });


// Dashboard buttons
document.querySelectorAll("[data-page-link]")
    .forEach(button => {

        button.addEventListener("click", function() {

            showPage(this.dataset.pageLink);

        });

    });


// Mobile sidebar
document.getElementById("menuToggle")
    .addEventListener("click", function() {

        document.getElementById("sidebar")
            .classList.toggle("show");

    });


// =====================================
// 13. DARK AND LIGHT MODE
// =====================================

function applyTheme() {

    const theme = getTheme();

    document.body.classList.toggle(
        "dark-mode",
        theme === "dark"
    );


    const icon = document.querySelector("#themeToggle i");

    icon.className = theme === "dark"
        ? "bi bi-sun"
        : "bi bi-moon-stars";

}


document.getElementById("themeToggle")
    .addEventListener("click", function() {

        const currentTheme = getTheme();

        const newTheme = currentTheme === "dark"
            ? "light"
            : "dark";


        saveTheme(newTheme);

        applyTheme();

    });


// =====================================
// 14. EXPORT TRANSACTIONS TO CSV
// =====================================

document.getElementById("exportCSV")
    .addEventListener("click", function() {

        const transactions = getTransactions();


        if (transactions.length === 0) {

            showNotification("No transactions to export!", "info");

            return;

        }


        const headers = [
            "Title",
            "Type",
            "Category",
            "Amount (INR)",
            "Date",
            "Payment Method",
            "Description"
        ];


        const rows = transactions.map(item => [

            item.title,

            item.type,

            item.category,

            item.amount,

            item.date,

            item.paymentMethod,

            item.description || ""

        ]);


        // Escape CSV values
        const csvValue = value => {

            return '"' + String(value ?? "").replace(/"/g, '""') + '"';

        };


        const csvContent = [
            headers,
            ...rows
        ].map(row => row.map(csvValue).join(",")).join("\n");


        // Add UTF-8 BOM for Excel compatibility
        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );


        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "smart-expense-tracker.csv";

        link.click();

        URL.revokeObjectURL(url);


        showNotification("CSV exported successfully!");

    });


// =====================================
// 15. REFRESH APPLICATION
// =====================================

function refreshApplication() {

    updateDashboard();

    updateTransactionHistory();

    updateIncomeList();

    updateExpenseList();

    updateFilterCategories();

    updateAllCharts();

}


// =====================================
// 16. APPLICATION INITIALIZATION
// =====================================

function startApplication() {

    // Load saved theme
    applyTheme();


    // Set today's date in transaction form
    document.getElementById("transactionDate").value =
        getCurrentDate();


    // Set default transaction categories
    updateCategoryOptions("expense");


    // Load all saved information
    refreshApplication();


    // Show dashboard first
    showPage("dashboard");


    console.log("Smart Expense Tracker is running!");

}


// Start the application
startApplication();
