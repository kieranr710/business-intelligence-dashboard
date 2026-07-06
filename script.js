const regionFilter = document.getElementById("regionFilter");
const categoryFilter = document.getElementById("categoryFilter");
const monthFilter = document.getElementById("monthFilter");
const resetBtn = document.getElementById("resetBtn");
const exportBtn = document.getElementById("exportBtn");
const darkModeBtn = document.getElementById("darkModeBtn");

const totalRevenueEl = document.getElementById("totalRevenue");
const totalProfitEl = document.getElementById("totalProfit");
const unitsSoldEl = document.getElementById("unitsSold");
const profitMarginEl = document.getElementById("profitMargin");
const insightList = document.getElementById("insightList");
const salesTable = document.getElementById("salesTable");

let monthlyRevenueChart;
let regionChart;
let categoryChart;
let productChart;

const salesData = [
  { month: "January", region: "North", category: "Technology", product: "Laptop", units: 42, revenue: 42000, profit: 10500 },
  { month: "January", region: "South", category: "Furniture", product: "Desk", units: 36, revenue: 10800, profit: 2700 },
  { month: "January", region: "East", category: "Office Supplies", product: "Printer Ink", units: 80, revenue: 5600, profit: 2100 },
  { month: "February", region: "West", category: "Technology", product: "Monitor", units: 55, revenue: 16500, profit: 4950 },
  { month: "February", region: "North", category: "Furniture", product: "Chair", units: 64, revenue: 12800, profit: 3200 },
  { month: "February", region: "South", category: "Office Supplies", product: "Paper", units: 120, revenue: 2400, profit: 900 },
  { month: "March", region: "East", category: "Technology", product: "Tablet", units: 48, revenue: 19200, profit: 5760 },
  { month: "March", region: "West", category: "Furniture", product: "Bookshelf", units: 28, revenue: 8400, profit: 2100 },
  { month: "March", region: "North", category: "Office Supplies", product: "Pens", units: 200, revenue: 3000, profit: 1200 },
  { month: "April", region: "South", category: "Technology", product: "Laptop", units: 50, revenue: 50000, profit: 12500 },
  { month: "April", region: "East", category: "Furniture", product: "Desk", units: 44, revenue: 13200, profit: 3300 },
  { month: "April", region: "West", category: "Office Supplies", product: "Folders", units: 150, revenue: 3750, profit: 1350 },
  { month: "May", region: "North", category: "Technology", product: "Monitor", units: 62, revenue: 18600, profit: 5580 },
  { month: "May", region: "South", category: "Furniture", product: "Chair", units: 70, revenue: 14000, profit: 3500 },
  { month: "May", region: "East", category: "Office Supplies", product: "Printer Ink", units: 95, revenue: 6650, profit: 2520 },
  { month: "June", region: "West", category: "Technology", product: "Tablet", units: 60, revenue: 24000, profit: 7200 },
  { month: "June", region: "North", category: "Furniture", product: "Bookshelf", units: 32, revenue: 9600, profit: 2400 },
  { month: "June", region: "South", category: "Office Supplies", product: "Paper", units: 140, revenue: 2800, profit: 1050 }
];

function formatMoney(value) {
  return `£${value.toLocaleString()}`;
}

function populateFilters() {
  const regions = [...new Set(salesData.map(item => item.region))];
  const categories = [...new Set(salesData.map(item => item.category))];
  const months = [...new Set(salesData.map(item => item.month))];

  regions.forEach(region => {
    regionFilter.innerHTML += `<option value="${region}">${region}</option>`;
  });

  categories.forEach(category => {
    categoryFilter.innerHTML += `<option value="${category}">${category}</option>`;
  });

  months.forEach(month => {
    monthFilter.innerHTML += `<option value="${month}">${month}</option>`;
  });
}

function getFilteredData() {
  return salesData.filter(item => {
    const matchesRegion = regionFilter.value === "all" || item.region === regionFilter.value;
    const matchesCategory = categoryFilter.value === "all" || item.category === categoryFilter.value;
    const matchesMonth = monthFilter.value === "all" || item.month === monthFilter.value;

    return matchesRegion && matchesCategory && matchesMonth;
  });
}

function updateKPIs(data) {
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalProfit = data.reduce((sum, item) => sum + item.profit, 0);
  const unitsSold = data.reduce((sum, item) => sum + item.units, 0);
  const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;

  totalRevenueEl.textContent = formatMoney(totalRevenue);
  totalProfitEl.textContent = formatMoney(totalProfit);
  unitsSoldEl.textContent = unitsSold.toLocaleString();
  profitMarginEl.textContent = `${profitMargin}%`;
}

function groupBy(data, key, valueKey) {
  return data.reduce((result, item) => {
    result[item[key]] = (result[item[key]] || 0) + item[valueKey];
    return result;
  }, {});
}

function updateInsights(data) {
  insightList.innerHTML = "";

  if (data.length === 0) {
    insightList.innerHTML = "<li>No data available for the selected filters.</li>";
    return;
  }

  const revenueByRegion = groupBy(data, "region", "revenue");
  const profitByProduct = groupBy(data, "product", "profit");
  const revenueByCategory = groupBy(data, "category", "revenue");

  const topRegion = Object.entries(revenueByRegion).sort((a, b) => b[1] - a[1])[0];
  const topProduct = Object.entries(profitByProduct).sort((a, b) => b[1] - a[1])[0];
  const topCategory = Object.entries(revenueByCategory).sort((a, b) => b[1] - a[1])[0];

  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalProfit = data.reduce((sum, item) => sum + item.profit, 0);
  const margin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;

  const insights = [
    `${topRegion[0]} is the strongest region with ${formatMoney(topRegion[1])} in revenue.`,
    `${topCategory[0]} is the highest-performing category by revenue.`,
    `${topProduct[0]} generated the most profit at ${formatMoney(topProduct[1])}.`,
    `The current profit margin for this selection is ${margin}%.`
  ];

  insights.forEach(insight => {
    const li = document.createElement("li");
    li.textContent = insight;
    insightList.appendChild(li);
  });
}

function createChart(chartInstance, canvasId, type, labels, data, label) {
  if (chartInstance) {
    chartInstance.destroy();
  }

  return new Chart(document.getElementById(canvasId), {
    type,
    data: {
      labels,
      datasets: [{
        label,
        data
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: type !== "bar"
        }
      }
    }
  });
}

function updateCharts(data) {
  const monthlyRevenue = groupBy(data, "month", "revenue");
  const regionalRevenue = groupBy(data, "region", "revenue");
  const categoryRevenue = groupBy(data, "category", "revenue");
  const productProfit = groupBy(data, "product", "profit");

  monthlyRevenueChart = createChart(
    monthlyRevenueChart,
    "monthlyRevenueChart",
    "line",
    Object.keys(monthlyRevenue),
    Object.values(monthlyRevenue),
    "Revenue"
  );

  regionChart = createChart(
    regionChart,
    "regionChart",
    "bar",
    Object.keys(regionalRevenue),
    Object.values(regionalRevenue),
    "Revenue"
  );

  categoryChart = createChart(
    categoryChart,
    "categoryChart",
    "doughnut",
    Object.keys(categoryRevenue),
    Object.values(categoryRevenue),
    "Revenue"
  );

  productChart = createChart(
    productChart,
    "productChart",
    "bar",
    Object.keys(productProfit),
    Object.values(productProfit),
    "Profit"
  );
}

function updateTable(data) {
  salesTable.innerHTML = "";

  if (data.length === 0) {
    salesTable.innerHTML = `
      <tr>
        <td colspan="7">No records match the selected filters.</td>
      </tr>
    `;
    return;
  }

  data.forEach(item => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${item.month}</td>
      <td>${item.region}</td>
      <td>${item.category}</td>
      <td>${item.product}</td>
      <td>${item.units}</td>
      <td>${formatMoney(item.revenue)}</td>
      <td class="profit">${formatMoney(item.profit)}</td>
    `;

    salesTable.appendChild(row);
  });
}

function updateDashboard() {
  const filteredData = getFilteredData();

  updateKPIs(filteredData);
  updateInsights(filteredData);
  updateCharts(filteredData);
  updateTable(filteredData);
}

function resetFilters() {
  regionFilter.value = "all";
  categoryFilter.value = "all";
  monthFilter.value = "all";
  updateDashboard();
}

function exportCSV() {
  const data = getFilteredData();

  if (data.length === 0) {
    alert("No data to export.");
    return;
  }

  const headers = "Month,Region,Category,Product,Units,Revenue,Profit\n";
  const rows = data
    .map(item => `${item.month},${item.region},${item.category},${item.product},${item.units},${item.revenue},${item.profit}`)
    .join("\n");

  const blob = new Blob([headers + rows], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "business-intelligence-data.csv";
  a.click();

  URL.revokeObjectURL(url);
}

function toggleDarkMode() {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("biDarkMode", isDark);
}

function loadDarkMode() {
  const darkMode = localStorage.getItem("biDarkMode") === "true";

  if (darkMode) {
    document.body.classList.add("dark");
  }
}

regionFilter.addEventListener("change", updateDashboard);
categoryFilter.addEventListener("change", updateDashboard);
monthFilter.addEventListener("change", updateDashboard);
resetBtn.addEventListener("click", resetFilters);
exportBtn.addEventListener("click", exportCSV);
darkModeBtn.addEventListener("click", toggleDarkMode);

populateFilters();
loadDarkMode();
updateDashboard();