const expenseForm = document.getElementById('expense-form');
const expenseIdInput = document.getElementById('expense-id');
const titleInput = document.getElementById('expense-title');
const amountInput = document.getElementById('expense-amount');
const categoryInput = document.getElementById('expense-category');
const dateInput = document.getElementById('expense-date');
const submitBtn = document.getElementById('submit-btn');

const expenseList = document.getElementById('expense-list');
const totalSpendingEl = document.getElementById('total-spending');
const monthlySpendingEl = document.getElementById('monthly-spending');
const searchBar = document.getElementById('search-bar');
const filterCategory = document.getElementById('filter-category');

let allExpenses = [];

// Set default date picker to today
dateInput.value = new Date().toISOString().split('T')[0];

// Fetch expenses from API
async function fetchExpenses() {
    const res = await fetch('/api/expenses');
    allExpenses = await res.json();
    renderExpenses(allExpenses);
}

// Render list and update cards
function renderExpenses(expenses) {
    expenseList.innerHTML = '';
    let total = 0;
    let monthlyTotal = 0;
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    expenses.forEach(exp => {
        const expDate = new Date(exp.date);
        total += exp.amount;
        
        if(expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear) {
            monthlyTotal += exp.amount;
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${exp.title}</td>
            <td><strong>${exp.category}</strong></td>
            <td>${expDate.toLocaleDateString('en-IN')}</td>
            <td>₹${exp.amount}</td>
            <td>
                <button class="btn-edit" onclick="editExpense('${exp._id}', '${exp.title}', ${exp.amount}, '${exp.category}', '${exp.date.split('T')[0]}')">Edit</button>
                <button class="btn-delete" onclick="deleteExpense('${exp._id}')">Delete</button>
            </td>
        `;
        expenseList.appendChild(tr);
    });

    totalSpendingEl.innerText = `₹${total}`;
    monthlySpendingEl.innerText = `₹${monthlyTotal}`;
}

// Add or Update Expense
expenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = expenseIdInput.value;
    const expenseData = {
        title: titleInput.value,
        amount: parseFloat(amountInput.value),
        category: categoryInput.value,
        date: dateInput.value
    };

    if (id) {
        // Update existing expense
        await fetch(`/api/expenses/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(expenseData)
        });
    } else {
        // Create new expense
        await fetch('/api/expenses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(expenseData)
        });
    }

    resetForm();
    fetchExpenses();
});

// Prepare form for editing
function editExpense(id, title, amount, category, date) {
    expenseIdInput.value = id;
    titleInput.value = title;
    amountInput.value = amount;
    categoryInput.value = category;
    dateInput.value = date;
    submitBtn.innerText = "Update Expense";
}

// Delete Expense
async function deleteExpense(id) {
    if (confirm("Are you sure you want to delete this expense?")) {
        await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
        fetchExpenses();
    }
}

// Filter and Search Logic
function filterAndSearch() {
    const query = searchBar.value.toLowerCase();
    const category = filterCategory.value;

    const filtered = allExpenses.filter(exp => {
        const matchesSearch = exp.title.toLowerCase().includes(query);
        const matchesCategory = category === 'All' || exp.category === category;
        return matchesSearch && matchesCategory;
    });

    renderExpenses(filtered);
}

searchBar.addEventListener('input', filterAndSearch);
filterCategory.addEventListener('change', filterAndSearch);

function resetForm() {
    expenseIdInput.value = '';
    expenseForm.reset();
    dateInput.value = new Date().toISOString().split('T')[0];
    submitBtn.innerText = "Add Expense";
}

// Initial Load
fetchExpenses();