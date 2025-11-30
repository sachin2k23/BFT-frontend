const API = "http://localhost:8000/api";

function getToken() {
  return localStorage.getItem("finance_token");
}

// ------------------------------
// CREATE a Transaction
// ------------------------------
export async function createTransaction(data) {
  const res = await fetch(`${API}/transactions/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || "Failed to create transaction");
  }

  return res.json();
}

// ------------------------------
// GET all transactions
// ------------------------------
export async function getTransactions() {
  const res = await fetch(`${API}/transactions/`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  if (!res.ok) throw new Error("Unable to fetch transactions");

  return res.json();
}

// ------------------------------
// DELETE a transaction
// ------------------------------
export async function deleteTransaction(id) {
  const res = await fetch(`${API}/transactions/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  if (!res.ok) throw new Error("Failed to delete transaction");

  return true;
}
