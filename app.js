// ===============================
// Currency Converter
// ===============================

const API_KEY = "49ae4a9cb6a3ebd771d4ebea";
const BASE_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest`;

const dropdowns = document.querySelectorAll(".dropdown select");
const amountInput = document.querySelector("#amountInput");
const fromCurrency = document.querySelector(".from select");
const toCurrency = document.querySelector(".to select");
const convertBtn = document.querySelector(".convert-btn");
const swapBtn = document.querySelector(".swap");
const message = document.querySelector(".msg");
const loader = document.querySelector(".loader");
const historyList = document.querySelector("#historyList");
const clearHistoryBtn = document.querySelector("#clearHistory");
const themeBtn = document.querySelector("#themeBtn");

let history = JSON.parse(localStorage.getItem("currencyHistory")) || [];

// ===============================
// Create Currency Dropdowns
// ===============================

dropdowns.forEach((select) => {

    for (let code in countryList) {

        const option = document.createElement("option");

        option.value = code;
        option.innerText = code;

        if (select.name === "from" && code === "USD") {
            option.selected = true;
        }

        if (select.name === "to" && code === "INR") {
            option.selected = true;
        }

        select.append(option);
    }

    select.addEventListener("change", (e) => {
        updateFlag(e.target);
    });

});

// ===============================
// Update Flag
// ===============================

function updateFlag(element) {

    const countryCode = countryList[element.value];

    const img = element.parentElement.querySelector("img");

    img.src = `https://flagsapi.com/${countryCode}/flat/64.png`;

}

// ===============================
// Show Loader
// ===============================

function showLoader() {
    loader.classList.remove("hidden");
}

function hideLoader() {
    loader.classList.add("hidden");
}

// ===============================
// Currency Conversion
// ===============================

async function convertCurrency() {

    let amount = Number(amountInput.value);

    if (!amount || amount <= 0) {
        amount = 1;
        amountInput.value = 1;
    }

    showLoader();

    message.innerHTML = "Fetching latest exchange rate...";

    try {

        const response = await fetch(`${BASE_URL}/${fromCurrency.value}`);

        const data = await response.json();

        const rate = data.conversion_rates[toCurrency.value];

        const convertedAmount = (amount * rate).toFixed(2);

        message.innerHTML = `
            <strong>${amount}</strong> ${fromCurrency.value}
            =
            <strong>${convertedAmount}</strong> ${toCurrency.value}
        `;

        saveHistory(`${amount} ${fromCurrency.value} → ${convertedAmount} ${toCurrency.value}`);

    }

    catch (error) {

        console.log(error);

        message.innerHTML = "❌ Something went wrong. Please try again.";

    }

    hideLoader();

}

// ===============================
// Swap Currency
// ===============================

swapBtn.addEventListener("click", () => {

    let temp = fromCurrency.value;

    fromCurrency.value = toCurrency.value;

    toCurrency.value = temp;

    updateFlag(fromCurrency);
    updateFlag(toCurrency);

    convertCurrency();

});

// ===============================
// Save History
// ===============================

function saveHistory(text) {

    history.unshift(text);

    if (history.length > 5) {
        history.pop();
    }

    localStorage.setItem("currencyHistory", JSON.stringify(history));

    displayHistory();

}

// ===============================
// Display History
// ===============================

function displayHistory() {

    historyList.innerHTML = "";

    if (history.length === 0) {

        historyList.innerHTML = `
            <li class="empty-history">
                No conversions yet.
            </li>
        `;

        return;
    }

    history.forEach((item) => {

        const li = document.createElement("li");

        li.innerText = item;

        historyList.append(li);

    });

}

// ===============================
// Clear History
// ===============================

clearHistoryBtn.addEventListener("click", () => {

    history = [];

    localStorage.removeItem("currencyHistory");

    displayHistory();

});

// ===============================
// Dark Mode
// ===============================

if (localStorage.getItem("theme") === "dark") {

    document.body.classList.add("dark");

    themeBtn.innerHTML = `<i class="fa-solid fa-sun"></i>`;

}

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const darkMode = document.body.classList.contains("dark");

    localStorage.setItem("theme", darkMode ? "dark" : "light");

    themeBtn.innerHTML = darkMode
        ? `<i class="fa-solid fa-sun"></i>`
        : `<i class="fa-solid fa-moon"></i>`;

});

// ===============================
// Events
// ===============================

convertBtn.addEventListener("click", (e) => {

    e.preventDefault();

    convertCurrency();

});

window.addEventListener("load", () => {

    updateFlag(fromCurrency);
    updateFlag(toCurrency);

    displayHistory();

    convertCurrency();

});