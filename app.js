```javascript
let data = JSON.parse(localStorage.getItem("mp_records") || "[]");
let agents = JSON.parse(localStorage.getItem("mp_agents") || "[]");
let customers = JSON.parse(localStorage.getItem("mp_customers") || "[]");

document.addEventListener("DOMContentLoaded", () => {
  const today = document.getElementById("today");

  if (today) {
    today.textContent = new Date().toLocaleDateString();
  }

  renderAll();
});

function save() {
  localStorage.setItem("mp_records", JSON.stringify(data));
  localStorage.setItem("mp_agents", JSON.stringify(agents));
  localStorage.setItem("mp_customers", JSON.stringify(customers));
}

function showPage(page) {
  document.querySelectorAll("main section").forEach(section => {
    section.classList.add("hidden");
  });

  const target = document.getElementById(page);

  if (target) {
    target.classList.remove("hidden");
  }
}

function addRecord() {
  const person = document.getElementById("person").value.trim();
  const session = document.getElementById("session").value;
  const type = document.getElementById("type").value;
  const amount = Number(document.getElementById("amount").value);
  const note = document.getElementById("note").value.trim();

  if (!person) {
    alert("အမည်ထည့်ပါ");
    return;
  }

  if (!amount || amount <= 0) {
    alert("Amount ထည့်ပါ");
    return;
  }

  data.push({
    id: Date.now(),
    person,
    session,
    type,
    amount,
    note,
    date: new Date().toISOString()
  });

  save();
  renderAll();

  document.getElementById("person").value = "";
  document.getElementById("amount").value = "";
  document.getElementById("note").value = "";

  alert("စာရင်းသိမ်းပြီးပါပြီ");
}

function addPerson(type) {
  let input;

  if (type === "agent") {
    input = document.getElementById("agentName");
  } else {
    input = document.getElementById("customerName");
  }

  const name = input.value.trim();

  if (!name) {
    alert("အမည်ထည့်ပါ");
    return;
  }

  const person = {
    id: Date.now(),
    name,
    date: new Date().toISOString()
  };

  if (type === "agent") {
    agents.push(person);
  } else {
    customers.push(person);
  }

  save();
  renderAll();

  input.value = "";
}

function renderAll() {
  renderRecords();
  renderAgents();
  renderCustomers();
  updateDashboard();
}

function renderRecords() {
  const tbody = document.getElementById("records");

  if (!tbody) return;

  tbody.innerHTML = "";

  data.slice().reverse().forEach(record => {
    const tr = document.createElement("tr");

    const name = document.createElement("td");
    name.textContent = record.person;

    const session = document.createElement("td");
    session.textContent =
      record.session === "Morning" ? "မနက်" : "ည";

    const type = document.createElement("td");
    type.textContent =
      record.type === "Income" ? "ဝင်ငွေ" : "ထွက်ငွေ";

    const amount = document.createElement("td");
    amount.textContent = Number(record.amount).toLocaleString();

    tr.appendChild(name);
    tr.appendChild(session);
    tr.appendChild(type);
    tr.appendChild(amount);

    tbody.appendChild(tr);
  });
}

function renderAgents() {
  const list = document.getElementById("agentList");

  if (!list) return;

  list.innerHTML = "";

  agents.forEach(agent => {
    const div = document.createElement("div");

    div.className = "panel";

    div.innerHTML = `
      <strong>${escapeHTML(agent.name)}</strong>
      <br>
      <small>Agent</small>
    `;

    list.appendChild(div);
  });
}

function renderCustomers() {
  const list = document.getElementById("customerList");

  if (!list) return;

  list.innerHTML = "";

  customers.forEach(customer => {
    const div = document.createElement("div");

    div.className = "panel";

    div.innerHTML = `
      <strong>${escapeHTML(customer.name)}</strong>
      <br>
      <small>Customer</small>
    `;

    list.appendChild(div);
  });
}

function updateDashboard() {
  let income = 0;
  let expense = 0;

  data.forEach(record => {
    if (record.type === "Income") {
      income += Number(record.amount);
    } else {
      expense += Number(record.amount);
    }
  });

  const incomeElement = document.getElementById("income");
  const expenseElement = document.getElementById("expense");
  const agentsElement = document.getElementById("agents");
  const customersElement = document.getElementById("customers");

  if (incomeElement) {
    incomeElement.textContent = income.toLocaleString();
  }

  if (expenseElement) {
    expenseElement.textContent = expense.toLocaleString();
  }

  if (agentsElement) {
    agentsElement.textContent = agents.length;
  }

  if (customersElement) {
    customersElement.textContent = customers.length;
  }

  const reportIncome = document.getElementById("reportIncome");
  const reportExpense = document.getElementById("reportExpense");
  const balance = document.getElementById("balance");

  if (reportIncome) {
    reportIncome.textContent = income.toLocaleString();
  }

  if (reportExpense) {
    reportExpense.textContent = expense.toLocaleString();
  }

  if (balance) {
    balance.textContent = (income - expense).toLocaleString();
  }
}

function exportCSV() {
  if (!data.length) {
    alert("Export လုပ်ရန် စာရင်းမရှိသေးပါ");
    return;
  }

  let csv = "\uFEFF";

  csv += "အမည်,အချိန်,အမျိုးအစား,Amount,မှတ်ချက်,ရက်စွဲ\n";

  data.forEach(record => {
    csv +=
      `"${record.person}",` +
      `"${record.session}",` +
      `"${record.type}",` +
      `"${record.amount}",` +
      `"${record.note}",` +
      `"${record.date}"\n`;
  });

  const blob = new Blob(
    [csv],
    {
      type: "text/csv;charset=utf-8;"
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "ZK-2D-Management-Report.csv";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

async function shareReport() {
  const text = buildReportText();

  if (navigator.share) {
    try {
      await navigator.share({
        title: "ZK 2D Management Pro",
        text: text
      });
    } catch (error) {
      console.log("Share cancelled");
    }
  } else {
    await copyText(text);
    alert("စာရင်းကို Copy လုပ်ပြီးပါပြီ");
  }
}

function buildReportText() {
  let income = 0;
  let expense = 0;

  data.forEach(record => {
    if (record.type === "Income") {
      income += Number(record.amount);
    } else {
      expense += Number(record.amount);
    }
  });

  const balance = income - expense;

  return `ZK 2D Management Pro

ဝင်ငွေ: ${income.toLocaleString()}
ထွက်ငွေ: ${expense.toLocaleString()}
လက်ကျန်: ${balance.toLocaleString()}

စုစုပေါင်းစာရင်း: ${data.length}`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement("textarea");

    textarea.value = text;

    document.body.appendChild(textarea);

    textarea.select();
    document.execCommand("copy");

    textarea.remove();
  }
}

document.addEventListener("change", event => {
  if (event.target.id !== "photo") {
    return;
  }

  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {
    const preview = document.getElementById("preview");

    if (preview) {
      preview.src = e.target.result;
    }
  };

  reader.readAsDataURL(file);
});

function escapeHTML(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
```
