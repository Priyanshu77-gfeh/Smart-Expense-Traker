
/* =====================================
   SMART EXPENSE TRACKER
   LocalStorage Management
===================================== */

// Storage keys
const STORAGE_KEYS = {
    USER: "spendwise_user",
    TRANSACTIONS: "spendwise_transactions",
    BUDGET: "spendwise_budget",
    THEME: "spendwise_theme"
};


// Get today's date
function getTodayDate() {
    return new Date().toISOString().split("T")[0];
}


// Get a date from the current month
function getMonthDate(day) {
    const date = new Date();
    date.setDate(day);

    return date.toISOString().split("T")[0];
}


// Save data into LocalStorage
function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Error saving data:", error);
        return false;
    }
}


// Get data from LocalStorage
function getData(key, defaultValue = null) {
    try {
        const data = localStorage.getItem(key);

        return data ? JSON.parse(data) : defaultValue;

    } catch (error) {
        console.error("Error reading data:", error);
        return defaultValue;
    }
}


// Initialize application data
function initializeStorage() {

    // Create user information
    if (localStorage.getItem(STORAGE_KEYS.USER) === null) {

        saveData(STORAGE_KEYS.USER, {
            name: "Priyanshu",
            currency: "INR",
            locale: "en-IN"
        });
    }


    // Create demo transactions only on first launch
    if (localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) === null) {

        const demoTransactions = [

            {
                id: 1,
                type: "income",
                title: "Monthly Salary",
                category: "Salary",
                amount: 25000,
                date: getMonthDate(2),
                paymentMethod: "Net Banking",
                description: "Monthly salary received"
            },

            {
                id: 2,
                type: "expense",
                title: "Grocery Shopping",
                category: "Food & Groceries",
                amount: 1500,
                date: getMonthDate(4),
                paymentMethod: "UPI",
                description: "Monthly grocery shopping"
            },

            {
                id: 3,
                type: "expense",
                title: "Mobile Recharge",
                category: "Mobile Recharge",
                amount: 299,
                date: getMonthDate(7),
                paymentMethod: "UPI",
                description: "Mobile recharge"
            },

            {
                id: 4,
                type: "income",
                title: "Freelancing",
                category: "Freelancing",
                amount: 3000,
                date: getMonthDate(10),
                paymentMethod: "UPI",
                description: "Freelance project payment"
            },

            {
                id: 5,
                type: "expense",
                title: "College Fees",
                category: "Education",
                amount: 2500,
                date: getMonthDate(13),
                paymentMethod: "Net Banking",
                description: "College education expenses"
            },

            {
                id: 6,
                type: "expense",
                title: "Travel Expenses",
                category: "Transportation",
                amount: 800,
                date: getMonthDate(17),
                paymentMethod: "Cash",
                description: "Daily transportation"
            },

            {
                id: 7,
                type: "expense",
                title: "Electricity Bill",
                category: "Electricity",
                amount: 1200,
                date: getMonthDate(20),
                paymentMethod: "UPI",
                description: "Monthly electricity bill"
            },

            {
                id: 8,
                type: "expense",
                title: "Movie Night",
                category: "Entertainment",
                amount: 600,
                date: getTodayDate(),
                paymentMethod: "Debit Card",
                description: "Movie and snacks"
            }

        ];

        saveData(STORAGE_KEYS.TRANSACTIONS, demoTransactions);
    }


    // Set default monthly budget
    if (localStorage.getItem(STORAGE_KEYS.BUDGET) === null) {

        saveData(STORAGE_KEYS.BUDGET, {
            amount: 20000
        });
    }


    // Set default theme
    if (localStorage.getItem(STORAGE_KEYS.THEME) === null) {

        saveData(STORAGE_KEYS.THEME, "light");
    }

}


// Transaction functions

function getTransactions() {
    return getData(STORAGE_KEYS.TRANSACTIONS, []);
}


function saveTransactions(transactions) {
    return saveData(STORAGE_KEYS.TRANSACTIONS, transactions);
}


// Budget functions

function getBudget() {
    return getData(STORAGE_KEYS.BUDGET, { amount: 0 });
}


function saveBudget(amount) {
    return saveData(STORAGE_KEYS.BUDGET, {
        amount: Number(amount)
    });
}


// User functions

function getUser() {
    return getData(STORAGE_KEYS.USER, {
        name: "Priyanshu",
        currency: "INR",
        locale: "en-IN"
    });
}


// Theme functions

function getTheme() {
    return getData(STORAGE_KEYS.THEME, "light");
}


function saveTheme(theme) {
    return saveData(STORAGE_KEYS.THEME, theme);
}


// Start storage initialization
initializeStorage();

console.log("SpendWise LocalStorage initialized successfully!");
