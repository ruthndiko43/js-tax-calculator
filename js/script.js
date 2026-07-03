// ===============================
// KENPAY PRO - PAYROLL ENGINE
// ===============================

// LIVE CLOCK
function updateClock() {
    const now = new Date();
    document.getElementById("liveTime").innerText =
        now.toLocaleString();
}
setInterval(updateClock, 1000);

// DARK MODE TOGGLE
function toggleTheme() {
    document.body.classList.toggle("dark");
}

// ===============================
// MAIN CALCULATION FUNCTION
// ===============================
function calculatePayroll() {

    let name = document.getElementById("name").value;
    let basic = parseFloat(document.getElementById("basic").value);
    let benefits = parseFloat(document.getElementById("benefits").value);

    if (!basic || !benefits) {
        alert("Please enter valid salary values");
        return;
    }

    // =========================
    // GROSS SALARY
    // =========================
    let gross = basic + benefits;

    // =========================
    // NSSF (6% capped at 18,000)
    // =========================
    let nssfBase = Math.min(gross, 18000);
    let nssf = nssfBase * 0.06;

    // =========================
    // NHDF (1.5%)
    // =========================
    let nhdf = gross * 0.015;

    // =========================
    // NHIF (Simplified Bands)
    // =========================
    let nhif = calculateNHIF(gross);

    // =========================
    // TAXABLE INCOME
    // =========================
    let taxable = gross - (nssf + nhdf + nhif);

    // =========================
    // PAYE (Progressive Kenya Tax)
    // =========================
    let paye = calculatePAYE(taxable);

    // =========================
    // NET SALARY
    // =========================
    let net = gross - (nssf + nhdf + nhif + paye);

    // =========================
    // UPDATE UI
    // =========================
    document.getElementById("gross").innerText = format(gross);
    document.getElementById("nssf").innerText = format(nssf);
    document.getElementById("nhdf").innerText = format(nhdf);
    document.getElementById("nhif").innerText = format(nhif);
    document.getElementById("paye").innerText = format(paye);
    document.getElementById("net").innerText = format(net);

    document.getElementById("summary").innerText =
        `${name} earns a net salary of ${format(net)} after statutory deductions.`;


    // =========================
    // CHART UPDATE
    // =========================
    updateChart(nssf, nhdf, nhif, paye, net);

    // =========================
    // SAVE HISTORY
    // =========================
    saveHistory(name, gross, net, paye + nhif + nssf + nhdf);
}


// ===============================
// NHIF CALCULATION
// ===============================
function calculateNHIF(gross) {

    if (gross <= 5999) return 150;
    else if (gross <= 7999) return 300;
    else if (gross <= 11999) return 400;
    else if (gross <= 14999) return 500;
    else if (gross <= 19999) return 600;
    else if (gross <= 24999) return 750;
    else if (gross <= 29999) return 850;
    else if (gross <= 34999) return 900;
    else if (gross <= 39999) return 950;
    else if (gross <= 44999) return 1000;
    else if (gross <= 49999) return 1100;
    else if (gross <= 59999) return 1200;
    else if (gross <= 69999) return 1300;
    else if (gross <= 79999) return 1400;
    else if (gross <= 89999) return 1500;
    else if (gross <= 99999) return 1600;
    else return 1700;
}


// ===============================
// PAYE CALCULATION (PROGRESSIVE)
// ===============================
function calculatePAYE(taxable) {

    let tax = 0;

    if (taxable <= 24000) {
        tax = taxable * 0.1;
    }
    else if (taxable <= 32333) {
        tax = (24000 * 0.1) + ((taxable - 24000) * 0.25);
    }
    else if (taxable <= 500000) {
        tax = (24000 * 0.1) +
              ((32333 - 24000) * 0.25) +
              ((taxable - 32333) * 0.3);
    }
    else if (taxable <= 800000) {
        tax = (24000 * 0.1) +
              ((32333 - 24000) * 0.25) +
              ((500000 - 32333) * 0.3) +
              ((taxable - 500000) * 0.325);
    }
    else {
        tax = (24000 * 0.1) +
              ((32333 - 24000) * 0.25) +
              ((500000 - 32333) * 0.3) +
              ((800000 - 500000) * 0.325) +
              ((taxable - 800000) * 0.35);
    }

    return tax;
}


// ===============================
// FORMAT CURRENCY
// ===============================
function format(value) {
    return "KSh " + value.toFixed(2);
}


// ===============================
// CHART.JS
// ===============================
let chart;

function updateChart(nssf, nhdf, nhif, paye, net) {

    let ctx = document.getElementById("payrollChart").getContext("2d");

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ["NSSF", "NHDF", "NHIF", "PAYE", "Net Salary"],
            datasets: [{
                data: [nssf, nhdf, nhif, paye, net],
                backgroundColor: [
                    "#0d6efd",
                    "#6f42c1",
                    "#dc3545",
                    "#ffc107",
                    "#28a745"
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}


// ===============================
// SAVE HISTORY (LOCAL STORAGE)
// ===============================
function saveHistory(name, gross, net, deductions) {

    let history = JSON.parse(localStorage.getItem("payroll")) || [];

    history.push({
        name,
        gross,
        net,
        deductions
    });

    localStorage.setItem("payroll", JSON.stringify(history));

    renderHistory();
}


// ===============================
// DISPLAY HISTORY
// ===============================
function renderHistory() {

    let history = JSON.parse(localStorage.getItem("payroll")) || [];

    let table = document.getElementById("history");

    table.innerHTML = "";

    history.forEach(item => {

        table.innerHTML += `
        <tr>
            <td>${item.name}</td>
            <td>${format(item.gross)}</td>
            <td>${format(item.deductions)}</td>
            <td>${format(item.net)}</td>
        </tr>
        `;
    });
}


// INIT HISTORY ON LOAD
renderHistory();

function printPayslip() {

    document.getElementById("p_name").innerText =
        document.getElementById("name").value;

    document.getElementById("p_gross").innerText =
        document.getElementById("gross").innerText;

    document.getElementById("p_nhif").innerText =
        document.getElementById("nhif").innerText;

    document.getElementById("p_nssf").innerText =
        document.getElementById("nssf").innerText;

    document.getElementById("p_nhdf").innerText =
        document.getElementById("nhdf").innerText;

    document.getElementById("p_paye").innerText =
        document.getElementById("paye").innerText;

    document.getElementById("p_net").innerText =
        document.getElementById("net").innerText;

    window.print();
}

function clearHistory() {
    localStorage.removeItem("payroll");
    renderHistory();
}


window.onload = function () {
    setTimeout(() => {
        document.getElementById("loaderScreen").style.display = "none";
    }, 1200);
};



