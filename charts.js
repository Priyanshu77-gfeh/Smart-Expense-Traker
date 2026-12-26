
/* =====================================
   SMART EXPENSE TRACKER
   Chart Management
===================================== */

// Store chart instances
let incomeExpenseChart = null;
let categoryChart = null;
let weeklyChart = null;
let savingsChart = null;


// Indian Currency Formatter
function formatChartCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}


// Get all transactions
function getChartTransactions() {
    return getTransactions();
}


// Get current month transactions
function getCurrentMonthTransactions() {

    const now = new Date();

    return getChartTransactions().filter(transaction => {

        const date = new Date(transaction.date + "T00:00:00");

        return date.getMonth() === now.getMonth() &&
               date.getFullYear() === now.getFullYear();

    });
}


// Get monthly income and expenses
function getMonthlyChartData() {

    const transactions = getCurrentMonthTransactions();

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount), 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0);

    return { income, expenses };
}


// =====================================
// 1. INCOME VS EXPENSE CHART
// =====================================

function createIncomeExpenseChart() {

    const canvas = document.getElementById("incomeExpenseChart");

    if (!canvas) return;

    const data = getMonthlyChartData();

    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }

    incomeExpenseChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: ["Income", "Expenses"],

            datasets: [{

                label: "Amount (₹)",

                data: [data.income, data.expenses],

                backgroundColor: [
                    "#16a36a",
                    "#ef5350"
                ],

                borderRadius: 8,

                barThickness: 45

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {

                    callbacks: {

                        label: function(context) {
                            return formatChartCurrency(context.raw);
                        }

                    }

                }

            },

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {

                        callback: function(value) {
                            return "₹" + value.toLocaleString("en-IN");
                        }

                    }

                },

                x: {
                    grid: {
                        display: false
                    }
                }

            }

        }

    });

}


// =====================================
// 2. EXPENSE CATEGORY CHART
// =====================================

function createCategoryChart() {

    const canvas = document.getElementById("categoryChart");

    if (!canvas) return;

    const transactions = getCurrentMonthTransactions()
        .filter(item => item.type === "expense");

    const categoryTotals = {};

    transactions.forEach(item => {

        const category = item.category;

        categoryTotals[category] =
            (categoryTotals[category] || 0) + Number(item.amount);

    });

    const labels = Object.keys(categoryTotals);

    const values = Object.values(categoryTotals);

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: labels.length ? labels : ["No Expenses"],

            datasets: [{

                data: values.length ? values : [1],

                backgroundColor: [
                    "#635bff",
                    "#16a36a",
                    "#ef5350",
                    "#f5a623",
                    "#36a2eb",
                    "#ff6384",
                    "#9966ff",
                    "#4bc0c0",
                    "#ff9f40"
                ],

                borderWidth: 2

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            cutout: "65%",

            plugins: {

                legend: {

                    position: "bottom",

                    labels: {
                        padding: 15,
                        usePointStyle: true
                    }

                },

                tooltip: {

                    callbacks: {

                        label: function(context) {

                            return context.label + ": " +
                                   formatChartCurrency(context.raw);

                        }

                    }

                }

            }

        }

    });

}


// =====================================
// 3. WEEKLY SPENDING CHART
// =====================================

function createWeeklyChart() {

    const canvas = document.getElementById("weeklyChart");

    if (!canvas) return;

    const transactions = getChartTransactions();

    const today = new Date();

    const labels = [];

    const values = [];

    for (let i = 6; i >= 0; i--) {

        const date = new Date(today);

        date.setDate(today.getDate() - i);

        const dateString =
            date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0") + "-" +
            String(date.getDate()).padStart(2, "0");

        const dailyExpense = transactions
            .filter(item =>
                item.type === "expense" &&
                item.date === dateString
            )
            .reduce((total, item) => total + Number(item.amount), 0);

        labels.push(date.toLocaleDateString("en-IN", {
            weekday: "short"
        }));

        values.push(dailyExpense);

    }

    if (weeklyChart) {
        weeklyChart.destroy();
    }

    weeklyChart = new Chart(canvas, {

        type: "line",

        data: {

            labels: labels,

            datasets: [{

                label: "Daily Expenses",

                data: values,

                borderColor: "#635bff",

                backgroundColor: "rgba(99, 91, 255, 0.12)",

                fill: true,

                tension: 0.4,

                pointRadius: 4

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {

                    callbacks: {

                        label: function(context) {
                            return formatChartCurrency(context.raw);
                        }

                    }

                }

            },

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {

                        callback: function(value) {
                            return "₹" + value.toLocaleString("en-IN");
                        }

                    }

                }

            }

        }

    });

}


// =====================================
// 4. MONTHLY SAVINGS CHART
// =====================================

function createSavingsChart() {

    const canvas = document.getElementById("savingsChart");

    if (!canvas) return;

    const transactions = getChartTransactions();

    const months = [];

    const savings = [];

    const currentDate = new Date();

    for (let i = 5; i >= 0; i--) {

        const date = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - i,
            1
        );

        const month = date.getMonth();

        const year = date.getFullYear();

        const monthTransactions = transactions.filter(item => {

            const itemDate = new Date(item.date + "T00:00:00");

            return itemDate.getMonth() === month &&
                   itemDate.getFullYear() === year;

        });

        const income = monthTransactions
            .filter(item => item.type === "income")
            .reduce((total, item) => total + Number(item.amount), 0);

        const expenses = monthTransactions
            .filter(item => item.type === "expense")
            .reduce((total, item) => total + Number(item.amount), 0);

        months.push(date.toLocaleDateString("en-IN", {
            month: "short"
        }));

        savings.push(income - expenses);

    }

    if (savingsChart) {
        savingsChart.destroy();
    }

    savingsChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: months,

            datasets: [{

                label: "Monthly Savings",

                data: savings,

                backgroundColor: "#16a36a",

                borderRadius: 7

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {

                    callbacks: {

                        label: function(context) {
                            return formatChartCurrency(context.raw);
                        }

                    }

                }

            },

            scales: {

                y: {

                    ticks: {

                        callback: function(value) {
                            return "₹" + value.toLocaleString("en-IN");
                        }

                    }

                }

            }

        }

    });

}


// =====================================
// UPDATE ALL CHARTS
// =====================================

function updateAllCharts() {

    createIncomeExpenseChart();

    createCategoryChart();

    createWeeklyChart();

    createSavingsChart();

}
