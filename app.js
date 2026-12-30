let intakeTimer;
function showIntake(root) {
    clearInterval(intakeTimer);
    const slot = root.querySelector("[data-intake]");
    if (!slot) return;
    const start = Date.parse("2027-01-01T00:00:00+05:30");
    const end = Date.parse("2027-02-02T00:00:00+05:30");
    slot.append(document.getElementById("intake-banner").content.cloneNode(true));
    const digits = slot.querySelectorAll("strong");
    const label = slot.querySelector("[data-phase]");
    const link = slot.querySelector("a");
    function tick() {
        const now = Date.now();
        if (now >= end) {
            clearInterval(intakeTimer);
            slot.replaceChildren();
            return;
        }
        const open = now >= start;
        if (label.textContent !== (open ? "Applications close in" : "Applications open in")) {
            label.textContent = open ? "Applications close in" : "Applications open in";
            if (open) {
                link.textContent = "Apply by email";
                link.href = "mailto:info@indrev.in?subject=Franchise%20application%202027&body=Name%3A%20%0ACity%3A%20%0APhone%3A%20";
            }
        }
        const seconds = Math.ceil(((open ? end : start) - now) / 1000);
        [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
            Math.floor(seconds / 60) % 60, seconds % 60].forEach((value, i) => {
            const next = String(value).padStart(2, "0");
            if (digits[i].textContent !== next) digits[i].textContent = next;
        });
    }
    intakeTimer = setInterval(tick, 1000);
    tick();
}

const VALID_ROUTES = new Set(["home", "about", "solutions", "host", "franchise", "partners", "achievements", "faq", "legal"]);

const FAQ_ANSWERS = {
    land: "Our biggest USP is that we can provide prime highway land along with the charging setup, so you do not need to own property to start a franchise conversation.",
    chargers: "We offer AC chargers from 7.4 kW to 22 kW and DC fast chargers from 30 kW up to 240 kW with single and dual gun configurations.",
    host: "We work with commercial property owners, hotel and restaurant operators, mall spaces, and highway landowners with accessible parking locations.",
    cost: "The 44 kW AC dual-gun package is Rs. 5 lakh, the 120 kW DC dual-gun package is Rs. 30 lakh, and the 180 kW DC dual-gun package is Rs. 40 lakh, plus applicable GST. Prices for 22 kW AC single-gun and 60 kW DC dual-gun chargers are available on request. Installation scope and final configuration are confirmed in your site quotation.",
    roi: "The current model highlights profit potential up to roughly Rs. 1.5 lakh or more per month, with a smart royalty model that starts only after stronger monthly revenue is reached.",
    certifications: "Yes. The chargers are positioned as ARAI certified, weather protected, and built around BIS, CEA, and ISO aligned safety expectations.",
    subsidies: "Government incentives may be available for eligible EV charging projects under applicable central and state schemes. Our team can help assess your site's eligibility and guide you through the relevant requirements and approval process. The level of support depends on the scheme, location and project category, and is subject to government approval and available funds.",
    warranty: "The public site currently presents long-term warranty support, installation help, remote monitoring, and post-installation assistance as part of the package."
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
});

document.addEventListener("DOMContentLoaded", () => {
    initChatbot();
    initNavigation();
    initPublicApp();
    initDelhiMap();
});

function initNavigation() {
    const toggle = document.querySelector(".menu-toggle");
    const navigation = document.getElementById("primary-nav");
    const close = () => {
        navigation.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
    };
    toggle.addEventListener("click", () => {
        const open = toggle.getAttribute("aria-expanded") !== "true";
        navigation.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
    navigation.addEventListener("click", (event) => {
        if (event.target.closest("a")) close();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
            close();
            toggle.focus();
        }
    });
    document.addEventListener("click", (event) => {
        if (!event.target.closest("header")) close();
    });
    window.addEventListener("hashchange", close);
    window.matchMedia("(min-width: 851px)").addEventListener("change", close);
}

function initPublicApp() {
    const appContent = document.getElementById("app-content");

    if (!appContent) {
        return;
    }

    if (!location.hash || !VALID_ROUTES.has(location.hash.slice(1))) {
        history.replaceState(null, "", "#home");
    }

    renderRoute();

    document.querySelector(".skip-link").addEventListener("click", (event) => {
        event.preventDefault();
        appContent.focus();
        appContent.scrollIntoView();
    });

    window.addEventListener("hashchange", renderRoute);

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", () => {
            const route = normaliseRoute(link.getAttribute("href"));
            if (route === normaliseRoute(location.hash)) {
                window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 0);
            }
        });
    });
}

function renderRoute() {
    const appContent = document.getElementById("app-content");

    if (!appContent) {
        return;
    }

    const route = normaliseRoute(location.hash);
    const template = document.getElementById(`tmpl-${route}`) || document.getElementById("tmpl-home");

    appContent.innerHTML = template ? template.innerHTML : "";
    appContent.dataset.route = route;
    showIntake(appContent);
    const title = route === "home" ? "Premium Charging Network" : route === "partners" ? "Our Partners" : route === "legal" ? "Credits & Privacy" : route.charAt(0).toUpperCase() + route.slice(1);
    document.title = `INDR EV | ${title}`;
    appContent.querySelectorAll("img:not([alt])").forEach((image) => {
        image.alt = "INDR EV charging infrastructure";
    });
    window.scrollTo(0, 0);
    setActiveNav(route);
    initRouteFeatures(route);
}

function initRouteFeatures(route) {
    if (route === "home") {
        initEcoCalculator();
    }

    if (route === "franchise" || route === "host") {
        initProfitCalculator();
    }
}

function initEcoCalculator() {
    const distanceSlider = document.getElementById("eco-dist");
    const mileageSlider = document.getElementById("eco-mileage");
    const petrolSlider = document.getElementById("eco-petrol");

    if (!distanceSlider || !mileageSlider || !petrolSlider) {
        return;
    }

    const distanceValue = document.getElementById("eco-dist-val");
    const mileageValue = document.getElementById("eco-mileage-val");
    const petrolValue = document.getElementById("eco-petrol-val");
    const iceCost = document.getElementById("eco-ice-cost");
    const evCost = document.getElementById("eco-ev-cost");
    const annualSavings = document.getElementById("eco-annual-savings");
    const co2Value = document.getElementById("eco-co2");

    const render = () => {
        const dailyDistance = Number(distanceSlider.value);
        const mileage = Number(mileageSlider.value);
        const petrolPrice = Number(petrolSlider.value);
        const monthlyDistance = dailyDistance * 30;
        const monthlyPetrolCost = (monthlyDistance / mileage) * petrolPrice;
        const evCostPerKm = 1.80;
        const monthlyEvCost = monthlyDistance * evCostPerKm;
        const annualSavingsValue = (monthlyPetrolCost - monthlyEvCost) * 12;
        const annualPetrolLitres = ((dailyDistance * 365) / mileage);
        const annualCo2Reduction = (annualPetrolLitres * 2.31) / 1000;

        distanceValue.textContent = `${dailyDistance} km`;
        mileageValue.textContent = `${mileage} km/l`;
        petrolValue.textContent = formatCurrency(petrolPrice);
        iceCost.textContent = formatCurrency(monthlyPetrolCost);
        evCost.textContent = formatCurrency(monthlyEvCost);
        annualSavings.textContent = formatCurrency(annualSavingsValue);
        co2Value.textContent = `${annualCo2Reduction.toFixed(1)} Tons`;
    };

    [distanceSlider, mileageSlider, petrolSlider].forEach((slider) => {
        slider.addEventListener("input", render);
    });

    render();
}

function initProfitCalculator() {
    const energySlider = document.getElementById("calc-energy");
    const packageSelect = document.getElementById("calc-package");

    if (!energySlider || !packageSelect) {
        return;
    }

    const packages = {
        "44": { investment: 500000, dailyEnergy: 70, maxEnergy: 1000 },
        "120": { investment: 3000000, dailyEnergy: 420, maxEnergy: 2800 },
        "180": { investment: 4000000, dailyEnergy: 490, maxEnergy: 4300 }
    };
    const energyValue = document.getElementById("calc-energy-val");
    const energyMax = document.getElementById("calc-energy-max");
    const dailyValue = document.getElementById("calc-daily");
    const monthlyValue = document.getElementById("calc-monthly");
    const yearlyValue = document.getElementById("calc-yearly");
    const roiValue = document.getElementById("calc-roi");
    const breakevenValue = document.getElementById("calc-breakeven");

    const render = () => {
        const selectedPackage = packages[packageSelect.value];
        const energy = Number(energySlider.value);
        const dailyProfit = energy * 10;
        const monthlyProfit = dailyProfit * 30;
        const yearlyProfit = monthlyProfit * 12;
        const investment = selectedPackage.investment;
        const roi = (yearlyProfit / investment) * 100;
        const breakEvenMonths = Math.max(1, Math.ceil(investment / monthlyProfit));

        energyValue.textContent = `${energy.toLocaleString("en-IN")} kWh`;
        dailyValue.textContent = formatCurrency(dailyProfit);
        monthlyValue.textContent = formatCurrency(monthlyProfit);
        yearlyValue.textContent = formatCurrency(yearlyProfit);
        roiValue.textContent = `${Math.round(roi)}%`;
        breakevenValue.textContent = `Illustrative simple payback: ${breakEvenMonths} months`;
    };

    const selectPackage = () => {
        const selectedPackage = packages[packageSelect.value];
        energySlider.max = String(selectedPackage.maxEnergy);
        energySlider.value = String(selectedPackage.dailyEnergy);
        energyMax.textContent = `${selectedPackage.maxEnergy.toLocaleString("en-IN")} kWh`;
        render();
    };
    energySlider.addEventListener("input", render);
    packageSelect.addEventListener("change", selectPackage);
    selectPackage();
}

function initChatbot() {
    const chatbotButton = document.getElementById("chatbot-button");
    const chatbotWindow = document.getElementById("chatbot-window");
    const chatbotClose = document.getElementById("chatbot-close");
    const chatbotMessages = document.getElementById("chatbot-messages");

    if (!chatbotButton || !chatbotWindow || !chatbotClose || !chatbotMessages) {
        return;
    }

    chatbotButton.addEventListener("click", () => {
        chatbotWindow.classList.toggle("hidden");
        chatbotButton.setAttribute("aria-expanded", String(!chatbotWindow.classList.contains("hidden")));
        if (!chatbotWindow.classList.contains("hidden")) chatbotClose.focus();
    });

    chatbotClose.addEventListener("click", () => {
        chatbotWindow.classList.add("hidden");
        chatbotButton.setAttribute("aria-expanded", "false");
        chatbotButton.focus();
    });

    chatbotWindow.addEventListener("keydown", (event) => {
        if (event.key === "Escape") chatbotClose.click();
    });

    document.querySelectorAll(".chat-faq-btn").forEach((button) => {
        button.addEventListener("click", () => {
            const key = button.dataset.faq || "";
            appendChatMessage(button.textContent || "", "user");
            appendChatMessage(FAQ_ANSWERS[key] || "I can help with our charging, hosting, investment, and support topics. Please pick another question from the list.", "bot");
        });
    });
}

function appendChatMessage(text, role) {
    const chatbotMessages = document.getElementById("chatbot-messages");

    if (!chatbotMessages) {
        return;
    }

    const message = document.createElement("div");
    message.className = `message ${role}`;
    message.textContent = text;
    chatbotMessages.appendChild(message);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}



async function initDelhiMap() {
    const mapElement = document.getElementById("real-map-bg");

    if (!mapElement || mapElement.dataset.ready === "true") {
        return;
    }

    try {
        const response = await fetch("assets/map/delhi-roads.svg?v=20261020-map1");
        if (!response.ok) throw new Error("Could not load the Delhi map");
        const source = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
        if (source.querySelector("parsererror") || source.documentElement.localName !== "svg") {
            throw new Error("Invalid Delhi map asset");
        }

        const map = document.importNode(source.documentElement, true);
        mapElement.replaceChildren(map);
        mapElement.dataset.ready = "true";

        // Native SVG motion keeps the cars and roads aligned at every screen size.
        const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
        const updateMotion = () => {
            if (document.hidden || motionPreference.matches) map.pauseAnimations();
            else map.unpauseAnimations();
        };
        document.addEventListener("visibilitychange", updateMotion);
        motionPreference.addEventListener("change", updateMotion);
        updateMotion();
    } catch (error) {
        // The site's gradient remains usable if the decorative asset cannot load.
        console.warn("Delhi background unavailable:", error.message);
    }
}

function normaliseRoute(hashValue) {
    const rawValue = String(hashValue || "").replace("#", "").trim().toLowerCase();
    return VALID_ROUTES.has(rawValue) ? rawValue : "home";
}

function formatCurrency(value) {
    return currencyFormatter.format(Math.round(value));
}

function formatDate(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return date.toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function formatDateTime(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return date.toLocaleString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

function escapeHtml(value) {
    return String(value || "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function escapeAttribute(value) {
    return escapeHtml(value);
}

function setActiveNav(route) {
    document.querySelectorAll("header .nav-links a, header nav a").forEach((link) => {
        if (link.getAttribute("href") === `#${route}`) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        } else {
            link.classList.remove("active");
            link.removeAttribute("aria-current");
        }
    });
}

