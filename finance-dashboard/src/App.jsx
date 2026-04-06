import { useState, useMemo, useEffect } from "react";

const defaultData = [
  { id: 1, date: "2026-04-01", amount: 5000, category: "Salary", type: "income" },
  { id: 2, date: "2026-04-02", amount: 1200, category: "Food", type: "expense" },
  { id: 3, date: "2026-04-03", amount: 800, category: "Shopping", type: "expense" },
  { id: 4, date: "2026-04-04", amount: 2000, category: "Freelance", type: "income" }
];

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [role, setRole] = useState("viewer");
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);

  const [newDate, setNewDate] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newType, setNewType] = useState("expense");

  // ✅ API INTEGRATION
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("https://jsonplaceholder.typicode.com/posts");
        const data = await res.json();

        const formatted = data.slice(0, 10).map((item) => ({
          id: item.id,
          date: "2026-04-0" + (item.id % 9 + 1),
          amount: Math.floor(Math.random() * 3000) + 500,
          category: item.id % 2 === 0 ? "Food" : "Shopping",
          type: item.id % 3 === 0 ? "income" : "expense"
        }));

        setTransactions(formatted);
      } catch (e) {
        console.log("API failed → using default data");
        setTransactions(defaultData);
      } finally {
        setLoading(false);
      }
    };

    const saved = localStorage.getItem("transactions");

    if (saved && JSON.parse(saved).length > 0) {
      setTransactions(JSON.parse(saved));
      setLoading(false);
    } else {
      fetchData();
    }
  }, []);

  // SAVE
  useEffect(() => {
    if (transactions.length > 0) {
      localStorage.setItem("transactions", JSON.stringify(transactions));
    }
  }, [transactions]);

  // Theme
  const isDark = darkMode;
  const bg = isDark ? "#0f172a" : "#f5f7ff";
  const text = isDark ? "#fff" : "#111";
  const card = isDark ? "#1e293b" : "#fff";
  const input = isDark ? "#334155" : "#fff";

  // Calculations
  const income = useMemo(() =>
    transactions.filter(t => t.type === "income").reduce((a, b) => a + b.amount, 0), [transactions]);

  const expense = useMemo(() =>
    transactions.filter(t => t.type === "expense").reduce((a, b) => a + b.amount, 0), [transactions]);

  const balance = income - expense;

  // Trend
  const trendData = transactions.map(t => `${t.date} → ₹${t.amount}`);

  // Category
  const categoryTotals = {};
  transactions.forEach(t => {
    if (t.type === "expense") {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    }
  });

  const highestCategory = Object.keys(categoryTotals).length
    ? Object.keys(categoryTotals).reduce((a, b) =>
        categoryTotals[a] > categoryTotals[b] ? a : b
      )
    : "N/A";

  const totalThisMonth = transactions.reduce((a, b) => a + b.amount, 0);

  // Filter
  const filtered = transactions
    .filter(t =>
      t.category.toLowerCase().includes(search.toLowerCase()) &&
      (filterType === "all" || t.type === filterType)
    )
    .sort((a, b) => sortAsc ? a.amount - b.amount : b.amount - a.amount);

  // Add
  const addTx = () => {
    if (!newDate || !newAmount || !newCategory) return;

    setTransactions([
      ...transactions,
      {
        id: Date.now(),
        date: newDate,
        amount: Number(newAmount),
        category: newCategory,
        type: newType
      }
    ]);

    setNewDate(""); setNewAmount(""); setNewCategory("");
  };

  // Delete
  const deleteTx = id => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  // Export
  const exportCSV = () => {
    const csv = ["Date,Amount,Category,Type"]
      .concat(transactions.map(t => `${t.date},${t.amount},${t.category},${t.type}`))
      .join("\n");

    const blob = new Blob([csv]);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "data.csv";
    link.click();
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(transactions, null, 2)]);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "data.json";
    link.click();
  };

  return (
    <div style={{ background: bg, color: text, minHeight: "100vh", padding: "20px" }}>

      <h1 style={{
        textAlign: "center",
        color: darkMode ? "#ffffff" : "#111827",
        fontWeight: "700",
        fontSize: "36px"
      }}>
        💰 FinSight Dashboard
      </h1>

      {loading && <p style={{ textAlign: "center" }}>Loading data...</p>}

      {/* Role + Theme */}
      <div style={{ textAlign: "center" }}>
        <select onChange={e => setRole(e.target.value)}>
          <option>viewer</option>
          <option>admin</option>
        </select>

        <button onClick={() => setDarkMode(!darkMode)}>Toggle Theme</button>
      </div>

      {/* Summary */}
      <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap" }}>
        <div style={{ background: "green", padding: "10px", margin: "10px", color: "white" }}>Balance ₹{balance}</div>
        <div style={{ background: "blue", padding: "10px", margin: "10px", color: "white" }}>Income ₹{income}</div>
        <div style={{ background: "red", padding: "10px", margin: "10px", color: "white" }}>Expense ₹{expense}</div>
      </div>

      {/* Export */}
      <div style={{ textAlign: "center" }}>
        <button onClick={exportCSV}>Export CSV</button>
        <button onClick={exportJSON}>Export JSON</button>
      </div>

      {/* Trend */}
      <div style={{ background: card, padding: "15px", marginTop: "15px" }}>
        <h3>Spending Trend</h3>
        {trendData.map((t, i) => <p key={i}>{t}</p>)}
      </div>

      {/* Category */}
      <div style={{ background: card, padding: "15px", marginTop: "15px" }}>
        <h3>Category Breakdown</h3>
        {Object.keys(categoryTotals).map(c => <p key={c}>{c}: ₹{categoryTotals[c]}</p>)}
      </div>

      {/* Transactions */}
      <div style={{ background: card, padding: "15px", marginTop: "15px" }}>
        <h3>Transactions</h3>

        <input style={{ background: input }} placeholder="Search" onChange={e => setSearch(e.target.value)} />

        <select onChange={e => setFilterType(e.target.value)}>
          <option value="all">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <button onClick={() => setSortAsc(!sortAsc)}>Sort</button>

        {role === "admin" && (
          <div>
            <h4>Add Transaction</h4>
            <input placeholder="Date" onChange={e => setNewDate(e.target.value)} />
            <input placeholder="Amount" onChange={e => setNewAmount(e.target.value)} />
            <input placeholder="Category" onChange={e => setNewCategory(e.target.value)} />

            <select onChange={e => setNewType(e.target.value)}>
              <option>expense</option>
              <option>income</option>
            </select>

            <button onClick={addTx}>Add</button>
          </div>
        )}

        <table style={{ width: "100%", marginTop: "10px" }}>
          <thead>
            <tr>
              <th>Date</th><th>Amount</th><th>Category</th><th>Type</th>
              {role === "admin" && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan="5">No Data</td></tr>
            ) : filtered.map(t => (
              <tr key={t.id}>
                <td>{t.date}</td>
                <td>₹{t.amount}</td>
                <td>{t.category}</td>
                <td>{t.type}</td>
                {role === "admin" && (
                  <td><button onClick={() => deleteTx(t.id)}>❌</button></td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Insights */}
      <div style={{ background: card, padding: "15px", marginTop: "15px" }}>
        <h3>Insights</h3>
        <p>Highest Category: {highestCategory}</p>
        <p>Total This Month: ₹{totalThisMonth}</p>
        <p>Status: {balance >= 0 ? "Healthy" : "Overspending"}</p>
      </div>

    </div>
  );
}