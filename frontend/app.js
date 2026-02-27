const API_BASE_URL = "https://curly-mugs-roll.loca.lt/api";
let currentChart = null;

// Mock data initialization for Yield Chart
document.addEventListener("DOMContentLoaded", () => {
    initYieldChart();
    // Weather loaded on login
});

// Login Logic
function changeLanguage(langCode) {
    currentAppLang = langCode;

    // Sync both dropdowns if they exist
    const loginSelect = document.getElementById('loginLangSelect');
    const globalSelect = document.getElementById('globalLangSelect');

    if (loginSelect) loginSelect.value = langCode;
    if (globalSelect) globalSelect.value = langCode;

    applyTranslations();
}

// Payment Modal Logic
function openPaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.remove('hidden');
    }
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.add('hidden');
        // Reset button state on close
        const payBtn = document.getElementById('payBtn');
        if (payBtn) payBtn.innerHTML = '<i class="ri-lock-2-line mr-1"></i> <span data-translate="pay_secure">Pay ₹999 Securely</span>';
    }
}

function processPayment() {
    const payBtn = document.getElementById('payBtn');
    payBtn.innerHTML = '<i class="ri-loader-4-line" style="animation: spin 1s linear infinite; display:inline-block; margin-right:8px;"></i> Processing...';

    // Simulate Payment Gateway Delay
    setTimeout(() => {
        payBtn.innerHTML = '<i class="ri-check-line mr-1"></i> Payment Successful!';
        payBtn.style.backgroundColor = '#10B981'; // Success Green

        // Hide modal and show success state in UI
        setTimeout(() => {
            closePaymentModal();
            document.getElementById('upgradeProWrapper').style.display = 'none';
            document.getElementById('proActiveState').style.display = 'block';
            document.getElementById('proActiveState').classList.remove('hidden');
        }, 1000);
    }, 2000);
}

function toggleAuthMode(mode) {
    if (mode === 'signup') {
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('signupForm').style.display = 'block';
    } else {
        document.getElementById('signupForm').style.display = 'none';
        document.getElementById('loginForm').style.display = 'block';
    }
}

function registerUser() {
    const regBtn = document.getElementById('registerBtn');
    regBtn.innerHTML = '<i class="ri-loader-4-line" style="animation: spin 1s linear infinite; display:inline-block; margin-right:8px;"></i> Registering...';

    setTimeout(() => {
        document.getElementById('loginScreen').classList.add('fade-out');

        // Initialize heavy APIs after login
        initWeatherAndLocation();

        // Remove from DOM after transition
        setTimeout(() => {
            document.getElementById('loginScreen').style.display = 'none';
        }, 500);
    }, 1500);
}

function authenticateUser() {
    const loginBtn = document.querySelector('.login-card .btn-primary');
    loginBtn.innerHTML = '<i class="ri-loader-4-line" style="animation: spin 1s linear infinite; display:inline-block; margin-right:8px;"></i> Authenticating...';

    setTimeout(() => {
        document.getElementById('loginScreen').classList.add('fade-out');

        // Initialize heavy APIs after login
        initWeatherAndLocation();

        // Remove from DOM after transition
        setTimeout(() => {
            document.getElementById('loginScreen').style.display = 'none';
        }, 500);
    }, 1500);
}

// Routing logic
function navigateTo(screenId, navElement) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    // Show target screen
    document.getElementById(screenId).classList.add('active');

    // Update sidebar active states
    if (navElement) {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        navElement.classList.add('active');
    }

    // Update Page Title based on screen
    const titles = {
        'dashboard': 'Good Afternoon 👋',
        'cropAdvisor': 'Smart Crop Advisor',
        'marketPrices': 'Mandi Prices',
        'alerts': 'Weather & Alerts',
        'voiceAi': 'Voice Intelligence',
        'plantDoctor': 'AI Plant Doctor',
        'schemes': 'Govt. Schemes',
        'fertilizer': 'Fertilizer Guide',
        'profile': 'My Farm Profile'
    };
    document.getElementById('pageTitle').innerText = titles[screenId] || 'KrishiMitra';

    // Dynamically update the body background theme
    document.body.className = ''; // clear all previous themes
    document.body.classList.add(`theme-${screenId}`);

    window.scrollTo(0, 0);
}

// Chart.js initialization for Dashboard
function initYieldChart() {
    const ctx = document.getElementById('yieldChart');
    if (!ctx) return;

    currentChart = new Chart(ctx.getContext('2d'), {
        type: 'bar',
        data: {
            labels: ['Rice', 'Groundnut', 'Cotton', 'Maize', 'Soybean'],
            datasets: [{
                label: 'Yield (q/acre)',
                data: [18, 12, 8, 22, 10],
                backgroundColor: [
                    '#107C10', // Green
                    '#22c55e', // Light green
                    '#3b82f6', // Blue
                    '#f59e0b', // Orange
                    '#fcd34d'  // Yellow
                ],
                borderRadius: 4,
                barThickness: 32
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true, grid: { display: true, color: '#f1f5f9' }, border: { display: false } },
                x: { grid: { display: false }, border: { display: false } }
            }
        }
    });
}

// Weather & Location Logic
async function initWeatherAndLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                await fetchLocationName(lat, lon);
                await fetchWeatherData(lat, lon);
            },
            (error) => {
                console.warn("Geolocation denied or failed.", error);
                // Fallback to default (Hyderabad)
                fetchWeatherData(17.3850, 78.4867);
            }
        );
    } else {
        fetchWeatherData(17.3850, 78.4867);
    }
}

async function fetchLocationName(lat, lon) {
    try {
        // Free reverse geocoding API from Nominatim
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
        const data = await res.json();
        const city = data.address.city || data.address.town || data.address.state_district || "Unknown";
        const state = data.address.state || "Unknown";
        document.getElementById('weatherLocationText').innerText = `${city}, ${state}`;
    } catch (e) { console.error("Could not fetch location name"); }
}

async function fetchWeatherData(lat, lon) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4-second timeout

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16`;
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!res.ok) throw new Error("API returned non-200 status");

        const data = await res.json();
        updateWeatherDashboardWidget(data);
        updateAlertsScreen(data);
    } catch (e) {
        clearTimeout(timeoutId);
        console.warn("Failed to fetch weather data from open-meteo, falling back to mock data.", e);

        // Mock fallback data so UI remains functional
        const mockData = {
            current: {
                temperature_2m: 32,
                relative_humidity_2m: 65,
                apparent_temperature: 35,
                is_day: 1,
                wind_speed_10m: 14
            },
            daily: {
                time: Array.from({ length: 16 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d.toISOString().split('T')[0]; }),
                weather_code: [1, 2, 0, 3, 51, 0, 1, 0, 0, 2, 61, 80, 0, 1, 2, 0],
                temperature_2m_max: [34, 33, 35, 32, 29, 31, 33, 34, 35, 32, 28, 27, 30, 32, 33, 34],
                temperature_2m_min: [24, 23, 22, 24, 22, 21, 22, 23, 24, 23, 21, 20, 21, 22, 23, 24],
                precipitation_probability_max: [10, 20, 0, 40, 80, 10, 5, 0, 0, 30, 90, 70, 10, 5, 20, 0]
            }
        };
        updateWeatherDashboardWidget(mockData);
        updateAlertsScreen(mockData);
    }
}

function getWeatherIcon(weatherCode, isDay = 1) {
    if (weatherCode === 0) return isDay ? 'ri-sun-fill text-yellow-300' : 'ri-moon-clear-fill text-gray-200';
    if (weatherCode >= 1 && weatherCode <= 3) return isDay ? 'ri-sun-cloudy-fill text-yellow-100' : 'ri-moon-cloudy-fill text-gray-200';
    if (weatherCode >= 51 && weatherCode <= 67) return 'ri-rainy-fill text-blue';
    if (weatherCode >= 80 && weatherCode <= 82) return 'ri-showers-fill text-blue';
    if (weatherCode >= 95) return 'ri-thunderstorms-fill text-purple';
    return 'ri-cloud-fill text-gray-200';
}

function getWeatherConditionText(weatherCode) {
    if (weatherCode === 0) return 'Clear';
    if (weatherCode >= 1 && weatherCode <= 3) return 'Partly Cloudy';
    if (weatherCode >= 51 && weatherCode <= 67) return 'Rain';
    if (weatherCode >= 80 && weatherCode <= 82) return 'Showers';
    if (weatherCode >= 95) return 'Thunderstorm';
    return 'Cloudy';
}

function updateWeatherDashboardWidget(data) {
    const current = data.current;

    document.getElementById('currentTempMain').innerText = `${Math.round(current.temperature_2m)}°C`;
    document.getElementById('currentHumidity').innerText = `${current.relative_humidity_2m}%`;
    document.getElementById('currentWind').innerText = `${current.wind_speed_10m} km/h`;
    document.getElementById('currentFeelsLike').innerText = `Feels ${Math.round(current.apparent_temperature)}°C`;

    const iconClass = getWeatherIcon(data.daily.weather_code[0], current.is_day);
    document.getElementById('mainWeatherIcon').className = `${iconClass} text-5xl`;
    document.getElementById('mainWeatherConditionText').innerText = getWeatherConditionText(data.daily.weather_code[0]);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const forecastContainer = document.getElementById('forecastGrid');
    forecastContainer.innerHTML = '';

    for (let i = 0; i < 5; i++) {
        const dateObj = new Date(data.daily.time[i]);
        const dayName = i === 0 ? 'Today' : days[dateObj.getDay()];
        const dailyIcon = getWeatherIcon(data.daily.weather_code[i]);

        forecastContainer.innerHTML += `
            <div class="text-center">
                <p class="text-xs opacity-90">${dayName}</p>
                <i class="${dailyIcon} text-xl my-1 inline-block"></i>
                <p class="font-bold">${Math.round(data.daily.temperature_2m_max[i])}°</p>
                <p class="text-xs opacity-75">${data.daily.precipitation_probability_max[i]}% <i class="ri-drop-fill"></i></p>
            </div>
        `;
    }
}

function updateAlertsScreen(data) {
    const alertsContainer = document.getElementById('alertsContainer');
    if (!alertsContainer) return;

    const current = data.current;
    const daily = data.daily;

    // 15-Day Weather Outlook Generation
    let fifteenDayHTML = '<div class="card p-6 border-light mb-6"><h3 class="font-bold text-lg mb-4 flex items-center"><i class="ri-calendar-event-line text-blue mr-2 text-xl"></i> <span data-translate="outlook_15_days">15-Day Weather Outlook</span></h3><div class="flex gap-4 overflow-x-auto pb-4" style="scrollbar-width: thin;">';

    for (let i = 1; i < 16; i++) {
        if (!daily.time[i]) continue;
        const dateObj = new Date(daily.time[i]);
        const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        const iconInfo = getWeatherIcon(daily.weather_code[i], 1);
        const maxT = Math.round(daily.temperature_2m_max[i]);
        const minT = Math.round(daily.temperature_2m_min[i]);
        const prob = daily.precipitation_probability_max[i];

        fifteenDayHTML += `
            <div class="flex-shrink-0 bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-center min-w-[110px] shadow-sm hover:-translate-y-1 transition-transform">
                <p class="text-xs font-bold text-gray-700 mb-1">${dayName}</p>
                <i class="${iconInfo} text-3xl my-2 inline-block drop-shadow-sm"></i>
                <p class="font-bold text-lg text-main">${maxT}° <span class="text-sm text-muted font-normal">/ ${minT}°</span></p>
                <p class="text-xs text-blue mt-1 font-medium"><i class="ri-drop-fill"></i> ${prob}%</p>
            </div>
        `;
    }
    fifteenDayHTML += '</div></div>';

    alertsContainer.innerHTML = fifteenDayHTML;

    if (current.relative_humidity_2m > 80 && current.temperature_2m > 30) {
        alertsContainer.innerHTML += `
            <div class="alert-panel alert-pulse-orange mb-5 alert-float p-6">
                <div class="flex items-start gap-5 relative z-10">
                    <div class="radar-icon-container text-orange-dark">
                        <i class="ri-bug-fill text-3xl"></i>
                    </div>
                    <div class="flex-1">
                        <h3 class="font-bold text-xl text-orange-400 mb-1">High Pest Risk Warning</h3>
                        <p class="text-sm mt-1 mb-4 text-gray-300 leading-relaxed">Current humidity is ${current.relative_humidity_2m}% and temperature is ${current.temperature_2m}°C. These hot, humid conditions are highly favorable for fungal infections and pest outbreaks.</p>
                        <div class="bg-black/30 p-4 rounded-xl text-sm border border-orange-500/30 shadow-inner backdrop-blur-md">
                            <strong class="text-orange-300"><i class="ri-lightbulb-flash-line"></i> Smart Advisory:</strong> Ensure adequate spacing for airflow. Delay heavy nitrogen fertilization for 2 days. Keep fungicides ready.
                        </div>
                    </div>
                </div>
            </div>`;
    }

    if (daily.precipitation_probability_max[1] > 60 || daily.precipitation_probability_max[2] > 60) {
        alertsContainer.innerHTML += `
            <div class="alert-panel alert-pulse-blue mb-5 alert-float p-6" style="animation-delay: 0.2s;">
                <div class="flex items-start gap-5 relative z-10">
                    <div class="radar-icon-container text-blue-400">
                        <i class="ri-showers-fill text-3xl"></i>
                    </div>
                    <div class="flex-1">
                        <h3 class="font-bold text-xl text-blue-400 mb-1">Rain Predicted in next 48h</h3>
                        <p class="text-sm mt-1 mb-4 text-gray-300 leading-relaxed">High probability of precipitation detected (${daily.precipitation_probability_max[1]}% tomorrow).</p>
                        <div class="bg-black/30 p-4 rounded-xl text-sm border border-blue-500/30 shadow-inner backdrop-blur-md">
                            <strong class="text-blue-300"><i class="ri-lightbulb-flash-line"></i> Smart Advisory:</strong> Pause irrigation immediately. Move any harvested crops indoors. Do not spray topical pesticides or fertilizers as they will wash off.
                        </div>
                    </div>
                </div>
            </div>`;
    }

    if (daily.temperature_2m_max[0] > 40) {
        alertsContainer.innerHTML += `
            <div class="alert-panel alert-pulse-red mb-5 alert-float p-6" style="animation-delay: 0.4s;">
                <div class="flex items-start gap-5 relative z-10">
                    <div class="radar-icon-container text-red-500">
                        <i class="ri-temp-hot-fill text-3xl"></i>
                    </div>
                    <div class="flex-1">
                        <h3 class="font-bold text-xl text-red-400 mb-1">Extreme Heat Wave Warning</h3>
                        <p class="text-sm mt-1 mb-4 text-gray-300 leading-relaxed">Temperatures expected to peak at ${Math.round(daily.temperature_2m_max[0])}°C today.</p>
                        <div class="bg-black/30 p-4 rounded-xl text-sm border border-red-500/30 shadow-inner backdrop-blur-md">
                            <strong class="text-red-300"><i class="ri-lightbulb-flash-line"></i> Smart Advisory:</strong> Irrigate crops during early morning or late evening. Protect young saplings with shade nets. Restrict field worker activities between 12 PM - 4 PM.
                        </div>
                    </div>
                </div>
            </div>`;
    }

    // Force a generic mock alert for demonstration so the feed is never completely empty
    alertsContainer.innerHTML += `
        <div class="alert-panel alert-pulse-purple mb-5 alert-float p-6" style="animation-delay: 0.6s;">
            <div class="flex items-start gap-5 relative z-10">
                <div class="radar-icon-container text-purple-400">
                    <i class="ri-leaf-line text-3xl"></i>
                </div>
                <div class="flex-1">
                    <h3 class="font-bold text-xl text-purple-400 mb-1">AI Crop Advisory</h3>
                    <p class="text-sm mt-1 mb-4 text-gray-300 leading-relaxed">Optimal sowing window for Rabi crops approaches in 12 days based on historical weather patterns for this region.</p>
                    <div class="bg-black/30 p-4 rounded-xl text-sm border border-purple-500/30 shadow-inner backdrop-blur-md">
                        <strong class="text-purple-300"><i class="ri-test-tube-line"></i> Action Item:</strong> Procure certified seeds and arrange for initial phosphorus basal dose. Check Fertilizer tab for exact quantities.
                    </div>
                </div>
            </div>
        </div>`;



    if (alertsContainer.innerHTML === '') {
        alertsContainer.innerHTML = `
            <div class="card p-6 border-light text-center py-12">
                <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-light text-green text-3xl mb-4">
                    <i class="ri-check-line"></i>
                </div>
                <h3 class="font-bold text-lg">Weather looks optimal!</h3>
                <p class="text-muted mt-2">No extreme weather abnormalities or high risk pest patterns detected in your local forecast.</p>
            </div>
        `;
    }
}


// Crop Recommendation API call
async function getRecommendation() {
    const soilType = document.getElementById('soilType').value;
    const landSize = document.getElementById('landSize').value || 5;
    const season = document.getElementById('seasonType').value || 'Kharif';
    const waterLevel = document.getElementById('waterLevel').value || 'Medium';

    const resultsDiv = document.getElementById('recommendationResults');
    const grid = document.getElementById('cropResultsGrid');

    // Show loading state
    resultsDiv.classList.remove('hidden');
    grid.innerHTML = `<div class="p-4 text-center col-span-3 text-muted">Analyzing farm data with Random Forest model...</div>`;

    try {
        const response = await fetch(`${API_BASE_URL}/recommend?soil_type=${soilType}&land_size=${landSize}&season=${season}&water_availability=${waterLevel}`, {
            headers: { 'Bypass-Tunnel-Reminder': 'true' }
        });
        const data = await response.json();

        grid.innerHTML = "";
        data.top_crops.forEach((crop, index) => {
            // Calculate a fake confidence/revenue based on index for the UI clone
            const confidence = [92, 84, 76][index];
            const riskColors = { 'Low': 'bg-green-light text-green', 'Medium': 'bg-orange-light text-orange-dark', 'High': 'bg-red text-white' };
            const badgeClass = riskColors[crop.risk] || 'bg-gray-100 text-gray-600';

            grid.innerHTML += `
                <div class="result-card">
                    <div class="flex justify-between items-start mb-4">
                        <div class="flex items-center gap-3">
                            <div class="action-icon bg-green-light text-green" style="width: 40px; height: 40px; font-size: 20px;">
                                <i class="ri-plant-fill"></i>
                            </div>
                            <h4 class="font-bold text-lg">${crop.name}</h4>
                        </div>
                        <span class="badge ${badgeClass} text-xs font-bold px-2 py-1 rounded-full">${crop.risk} Risk</span>
                    </div>
                    
                    <div class="space-y-2 text-sm text-muted">
                        <div class="flex justify-between border-b pb-2">
                            <span>Expected Yield</span>
                            <span class="font-bold text-main">${crop.expected_yield}</span>
                        </div>
                         <div class="flex justify-between border-b pb-2 pt-2">
                            <span>Water Needs</span>
                            <span class="font-medium">${crop.water_needs}</span>
                        </div>
                        <div class="flex justify-between pt-2">
                            <span>AI Confidence</span>
                            <span class="font-bold text-green">${confidence}%</span>
                        </div>
                    </div>
                </div>
            `;
        });

    } catch (e) {
        console.error("API error", e);
        grid.innerHTML = `<div class="p-4 text-red">Failed to connect to ML Backend. Ensure FastAPI is running on port 8000.</div>`;
    }
}

// Voice Assistant Simulation
// Voice AI Logic - Real Web Speech API (Siri Clone)
let isListening = false;
let recognition = null;
let currentVoiceLang = 'en';

// Initialize Web Speech Recognition
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = function () {
        isListening = true;
        document.getElementById('micIcon').classList.replace('ri-mic-fill', 'ri-stop-fill');
        document.getElementById('micButton').classList.add('bg-red-500');

        document.getElementById('voiceState').innerText = "Listening...";
        document.getElementById('voiceLiveText').style.opacity = '1';
        document.getElementById('voiceLiveText').innerText = "Speak now...";
        document.getElementById('siriAura').style.opacity = '1'; // Show Aura
        document.getElementById('voiceResponseArea').classList.add('hidden');
    };

    recognition.onresult = function (event) {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            } else {
                interimTranscript += event.results[i][0].transcript;
            }
        }

        document.getElementById('voiceLiveText').innerText = finalTranscript || interimTranscript;
    };

    recognition.onerror = function (event) {
        console.error("Speech recognition error", event.error);
        stopListening();
        document.getElementById('voiceState').innerText = "Error listening. Try again.";
    };

    recognition.onend = function () {
        if (isListening) {
            const finalSpokenText = document.getElementById('voiceLiveText').innerText;
            stopListening();
            if (finalSpokenText && finalSpokenText !== "Speak now...") {
                processVoiceQuery(finalSpokenText);
            } else {
                document.getElementById('voiceState').innerText = "Didn't catch that. Tap to retry.";
                document.getElementById('voiceLiveText').style.opacity = '0';
            }
        }
    };
}

function setVoiceLang(lang, element) {
    currentVoiceLang = lang;
    if (recognition) {
        if (lang === 'en') recognition.lang = 'en-IN';
        if (lang === 'te') recognition.lang = 'te-IN';
        if (lang === 'hi') recognition.lang = 'hi-IN';
    }

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.className = "badge bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs cursor-pointer hover:bg-gray-200 lang-btn";
    });
    element.className = "badge bg-green text-white px-3 py-1 rounded-full text-xs cursor-pointer lang-btn";
}

function toggleListening() {
    if (!recognition) {
        alert("Speech recognition isn't supported in this browser. Try Chrome.");
        return;
    }

    if (isListening) {
        recognition.stop();
        stopListening();
    } else {
        // Set language right before starting
        if (currentVoiceLang === 'en') recognition.lang = 'en-IN';
        if (currentVoiceLang === 'te') recognition.lang = 'te-IN';
        if (currentVoiceLang === 'hi') recognition.lang = 'hi-IN';
        recognition.start();
    }
}

function stopListening() {
    isListening = false;
    document.getElementById('micIcon').classList.replace('ri-stop-fill', 'ri-mic-fill');
    document.getElementById('micButton').classList.remove('bg-red-500');
    document.getElementById('siriAura').style.opacity = '0'; // Hide Aura
}

function processVoiceQuery(spokenText) {
    const state = document.getElementById('voiceState');
    const responseArea = document.getElementById('voiceResponseArea');
    const responseText = document.getElementById('voiceText');

    state.innerText = "Processing...";

    setTimeout(() => {
        state.innerText = "Tap microphone to speak again";
        responseArea.classList.remove('hidden');
        responseArea.classList.replace('scale-95', 'scale-100'); // Pop animation

        let responseString = "";
        let speechLang = "en-IN";

        // Logic routing based on active language
        if (currentVoiceLang === 'en') {
            responseString = "Based on current market trends and your latest soil report, I recommend sowing Cotton. The expected APMC price is trending 6% upwards.";
            speechLang = "en-IN";
        } else if (currentVoiceLang === 'te') {
            responseString = "ప్రస్తుత మార్కెట్ ట్రెండ్స్ మరియు మీ తాజా మట్టి నివేదిక ఆధారంగా, పత్తి వేయాలని నేను సిఫార్సు చేస్తున్నాను.";
            speechLang = "te-IN";
        } else if (currentVoiceLang === 'hi') {
            responseString = "वर्तमान बाजार के रुझान और आपकी नवीनतम मिट्टी रिपोर्ट के आधार पर, मैं कपास बोने की सलाह देता हूं।";
            speechLang = "hi-IN";
        }

        // Easter eggs
        const searchPhrase = spokenText.toLowerCase();
        if (searchPhrase.includes("weather") || searchPhrase.includes("rain") || searchPhrase.includes("climate")) {
            if (currentVoiceLang === 'en') responseString = "There is a 60% chance of showers tomorrow afternoon. Wait to spray pesticides.";
            if (currentVoiceLang === 'hi') responseString = "कल दोपहर बौछारें पड़ने की 60% संभावना है। कीटनाशकों का छिड़काव करने के लिए प्रतीक्षा करें।";
            if (currentVoiceLang === 'te') responseString = "రేపు మధ్యాహ్నం 60% జల్లులు పడే అవకాశం ఉంది. పురుగుమందులు చల్లడానికి వేచి ఉండండి.";
        } else if (searchPhrase.includes("scheme") || searchPhrase.includes("loan") || searchPhrase.includes("money")) {
            if (currentVoiceLang === 'en') responseString = "You might be eligible for PM-Kisan Samman Nidhi. You can check your eligibility in the Schemes tab.";
            if (currentVoiceLang === 'hi') responseString = "आप पीएम-किसान सम्मान निधि के लिए पात्र हो सकते हैं। आप योजना टैब में अपनी पात्रता जांच सकते हैं।";
            if (currentVoiceLang === 'te') responseString = "మీరు PM-కిసాన్ సమ్మాన్ నిధికి అర్హులు కావచ్చు. మీరు స్కీమ్‌ల ట్యాబ్‌లో మీ అర్హతను తనిఖీ చేయవచ్చు.";
        }

        responseText.innerText = responseString;
        document.getElementById('voiceLiveText').style.opacity = '0'; // Fade out transcript text

        // Speak the response aloud
        try {
            window.speechSynthesis.cancel(); // Stop any current speech
            const utterance = new SpeechSynthesisUtterance(responseString);
            utterance.lang = speechLang;
            utterance.pitch = 1.1; // Slightly higher tech sounding voice
            window.speechSynthesis.speak(utterance);
        } catch (e) { console.error("Speech synthesis failed", e); }

    }, 800); // Fast mock processing speed
}

// Fertilizer Logic

const fertilizerData = {
    cotton: {
        veg: { urea: 45, dap: 20, mop: 15 },
        flowering: { urea: 30, dap: 10, mop: 20 },
        fruit: { urea: 15, dap: 0, mop: 25 }
    },
    wheat: {
        veg: { urea: 50, dap: 25, mop: 0 },
        flowering: { urea: 25, dap: 0, mop: 0 },
        fruit: { urea: 0, dap: 0, mop: 0 }
    },
    rice: {
        veg: { urea: 30, dap: 15, mop: 10 },
        flowering: { urea: 40, dap: 0, mop: 15 },
        fruit: { urea: 20, dap: 0, mop: 0 }
    },
    soybean: {
        veg: { urea: 10, dap: 25, mop: 10 },
        flowering: { urea: 0, dap: 0, mop: 10 },
        fruit: { urea: 0, dap: 0, mop: 0 }
    },
    sugarcane: {
        veg: { urea: 60, dap: 30, mop: 20 },
        flowering: { urea: 60, dap: 0, mop: 20 },
        fruit: { urea: 40, dap: 0, mop: 20 }
    }
};

function updateFertilizerData() {
    const crop = document.getElementById('fertCrop').value;
    const stage = document.getElementById('fertStage').value;

    if (fertilizerData[crop] && fertilizerData[crop][stage]) {
        const data = fertilizerData[crop][stage];
        document.getElementById('fertUrea').innerText = data.urea;
        document.getElementById('fertDap').innerText = data.dap;
        document.getElementById('fertMop').innerText = data.mop;
    }
}

// Translations Logic
const translations = {
    en: {
        // Login Screen
        login_desc: "Welcome back. Login to your farm intelligence dashboard.",
        phone_number: "Phone Number",
        pin_code: "Farmer PIN",
        login_btn: "Secure Login",
        no_account: "Don't have an account?",
        create_account: "Create one",
        signup_desc: "Create a new account to access farm intelligence.",
        full_name: "Full Name",
        create_pin: "Create PIN (4 digits)",
        signup_btn: "Register Account",
        has_account: "Already have an account?",
        login_now: "Login now",
        login_terms: "AI-Powered Farming Assistant",
        // Pro Checkout
        pro_checkout: "KrishiMitra Pro Checkout",
        pro_desc_pay: "1-Year Subscription • Access APMC Historical Trends & Advanced Disease Scans",
        total_amt: "Total Amount",
        card_name: "Name on Card",
        card_num: "Card Number",
        expiry: "Expiry (MM/YY)",
        cvv: "CVV",
        pay_secure: "Pay ₹999 Securely",
        nav_dashboard: "Dashboard",
        nav_crop_advisor: "Crop Advisor",
        nav_market_prices: "Market Prices",
        nav_alerts: "Alerts",
        nav_voice_ai: "Voice AI",
        nav_schemes: "Schemes",
        nav_fertilizer: "Fertilizer",
        nav_profile: "Profile",
        outlook_15_days: "15-Day Weather Outlook",
        fertilizer_subtitle: "Stage-based plant nutrition planning",
        generate_plan: "Generate Nutrition Plan",
        target_crop: "Target Crop",
        growth_stage: "Growth Stage",
        btn_calculate_npk: "Calculate NPK Requirement",
        recommended_dosage: "Recommended Dosage",
        urea_label: "Urea (Nitrogen)",
        dap_label: "DAP (Phosphorus)",
        mop_label: "MOP (Potassium)",
        kg_ac: "kg / ac",
        fert_note: "Apply during evening hours when soil is moist to prevent nitrogen volatilization.",
        dash_subtitle: "Here's your farm intelligence for today",
        alert_humidity_title: "High Humidity Levels Predicted",
        alert_humidity_desc: "Ensure adequate spacing between plants to improve airflow. Consider applying fungicides to protect crops if conditions remain moist for extended periods.",
        action_crop: "Crop Advice",
        action_prices: "Mandi Prices",
        action_weather: "Weather",
        action_voice: "Voice AI",
        action_fert: "Fertilizer",
        action_schemes: "Schemes",
        stat_active: "Active Crops",
        stat_active_sub: "Kharif Season",
        stat_water: "Water Status",
        stat_water_val: "Good",
        stat_water_sub: "Next irrigation: 2d",
        stat_price: "Best Price",
        stat_price_sub: "Cotton",
        stat_alerts: "Alerts",
        stat_alerts_sub: "Active warnings",
        weather_title: "Current Weather",
        yield_title: "Yield Prediction",
        yield_sub: "AI Linear Regression Model • quintals/acre",
        crop_adv_sub: "AI-powered recommendations using Random Forest Classifier",
        farm_details: "Enter Your Farm Details",
        soil_type: "Soil Type",
        season_type: "Season",
        water_avail: "Water Availability",
        land_size: "Land Size (Acres)",
        get_recommendation: "Get AI Recommendation",
        top_recommendations: "Top Recommendations",
        model_accuracy: "Model Accuracy: 87%",
        market_sub: "Live APMC Mandi trends & AI predictions",
        apmc_trend: "30-Day APMC Trend",
        apmc_desc: "Detailed historical trend analysis available for premium users.",
        upgrade_pro: "Upgrade to KrishiMitra Pro",
        alerts_sub: "Location-based weather and pest risk alerts",
        refresh_btn: "Refresh",
        locating_farm: "Locating farm and fetching meteorological data...",
        voice_ai_sub: "Speak to KrishiMitra in your language",
        tap_mic: "Tap microphone to speak",
        schemes_sub: "Government subsidies, insurances and crop loans",
        scheme_pmkisan: "PM-Kisan Samman Nidhi",
        scheme_pmkisan_desc: "Financial support of ₹6,000 per year in three equal installments to small and marginal farmers.",
        check_eligibility: "Check Eligibility",
        scheme_pmfby: "Pradhan Mantri Fasal Bima",
        scheme_pmfby_desc: "Comprehensive crop insurance coverage against non-preventable natural risks from pre-sowing to post-harvest.",
        view_details: "View Details",
        scheme_soil: "Soil Health Card",
        scheme_soil_desc: "Get crop-wise recommendations of nutrients and fertilizers required for your individual farm.",
        apply_now: "Apply Now",
        scheme_kcc: "Kisan Credit Card (KCC)",
        scheme_kcc_desc: "Short-term formal credit to farmers for agriculture and allied activities with subsidized interest rates.",
        apply_loan: "Apply for Loan",
        scheme_pmksy: "PM Krishi Sinchayee Yojana",
        scheme_pmksy_desc: "National scheme providing heavy subsidies on micro-irrigation systems (drip & sprinkler).",
        get_specs: "Get Equipment Specs",
        scheme_enam: "e-NAM Registration",
        scheme_enam_desc: "Access the pan-India electronic trading portal to sell your produce at the best nationwide prices.",
        register_seller: "Register as Seller",
        plant_doc_sub: "AI-Powered Crop Disease Diagnostics",
        upload_leaf: "Upload Leaf Image",
        plant_doc_desc: "Take a clear picture of the infected crop leaf and our Gemini AI will diagnose the disease and suggest treatments instantly.",
        drag_drop: "Click or Drag & Drop image here",
        supports_img: "Supports JPG, PNG",
        analyze_gemini: "Analyze with Gemini Vision",
        diagnosis_report: "Diagnosis Report",
        ai_analyzing: "AI is analyzing the cellular structure..."
    },
    hi: {
        // Login Screen
        login_desc: "वापसी पर स्वागत है। अपने कृषि डैशबोर्ड में लॉगिन करें।",
        phone_number: "फ़ोन नंबर",
        pin_code: "किसान पिन (PIN)",
        login_btn: "सुरक्षित लॉगिन",
        no_account: "क्या आपके पास खाता नहीं है?",
        create_account: "एक खाता बनाएँ",
        signup_desc: "कृषि डेटा तक पहुंचने के लिए नया खाता बनाएँ।",
        full_name: "पूरा नाम",
        create_pin: "पिन बनाएँ (4 अंक)",
        signup_btn: "खाता पंजीकृत करें",
        has_account: "क्या आपके पास पहले से खाता है?",
        login_now: "अभी लॉगिन करें",
        login_terms: "एआई संचालित कृषि सहायक",
        // Pro Checkout
        pro_checkout: "कृषिमित्र प्रो चेकआउट",
        pro_desc_pay: "1-वर्षीय सदस्यता • APMC ऐतिहासिक रुझान और उन्नत रोग स्कैन तक पहुंच",
        total_amt: "कुल राशि",
        card_name: "कार्ड पर नाम",
        card_num: "कार्ड नंबर",
        expiry: "समाप्ति (माह/वर्ष)",
        cvv: "सीवीवी (CVV)",
        pay_secure: "₹999 सुरक्षित रूप से भुगतान करें",
        nav_dashboard: "डैशबोर्ड",
        nav_crop_advisor: "फसल सलाहकार",
        nav_market_prices: "मंडी भाव",
        nav_alerts: "अलर्ट",
        nav_voice_ai: "वॉयस एआई",
        nav_schemes: "योजनाएं",
        nav_fertilizer: "उर्वरक",
        nav_profile: "प्रोफ़ाइल",
        outlook_15_days: "15-दिवसीय मौसम आउटलुक",
        fertilizer_subtitle: "चरण-आधारित पौध पोषण योजना",
        generate_plan: "पोषण योजना बनाएं",
        target_crop: "लक्षित फसल",
        growth_stage: "विकास का चरण",
        btn_calculate_npk: "NPK आवश्यकता की गणना करें",
        recommended_dosage: "अनुशंसित खुराक",
        urea_label: "यूरिया (नाइट्रोजन)",
        dap_label: "DAP (फास्फोरस)",
        mop_label: "MOP (पोटेशियम)",
        kg_ac: "किग्रा / एकड़",
        fert_note: "नाइट्रोजन के वाष्पीकरण को रोकने के लिए शाम के समय प्रयोग करें जब मिट्टी नम हो।",
        dash_subtitle: "यह रही आज के लिए आपकी कृषि जानकारी",
        alert_humidity_title: "उच्च आर्द्रता का अनुमान",
        alert_humidity_desc: "वायुप्रवाह में सुधार के लिए पौधों के बीच पर्याप्त दूरी सुनिश्चित करें। यदि स्थितियां लंबे समय तक नम रहती हैं तो फसलों की सुरक्षा के लिए कवकनाशी लगाने पर विचार करें।",
        action_crop: "फसल सलाह",
        action_prices: "मंडी भाव",
        action_weather: "मौसम",
        action_voice: "वॉयस एआई",
        action_fert: "उर्वरक",
        action_schemes: "योजनाएं",
        stat_active: "सक्रिय फसलें",
        stat_active_sub: "खरीफ मौसम",
        stat_water: "जल स्थिति",
        stat_water_val: "अच्छा",
        stat_water_sub: "अगली सिंचाई: 2द",
        stat_price: "सर्वश्रेष्ठ मूल्य",
        stat_price_sub: "कपास",
        stat_alerts: "अलर्ट",
        stat_alerts_sub: "सक्रिय चेतावनियाँ",
        weather_title: "वर्तमान मौसम",
        yield_title: "उपज पूर्वानुमान",
        yield_sub: "एआई रेखीय प्रतिगमन मॉडल • क्विंटल/एकड़",
        crop_adv_sub: "रैंडम फॉरेस्ट क्लासिफायर का उपयोग कर एआई-संचालित सिफारिशें",
        farm_details: "अपने खेत का विवरण दर्ज करें",
        soil_type: "मिट्टी का प्रकार",
        season_type: "मौसम",
        water_avail: "पानी की उपलब्धता",
        land_size: "भूमि का आकार (एकड़)",
        get_recommendation: "एआई सिफारिश प्राप्त करें",
        top_recommendations: "शीर्ष सिफारिशें",
        model_accuracy: "मॉडल सटीकता: 87%",
        market_sub: "लाइव एपीएमसी मंडी रुझान और एआई भविष्यवाणियां",
        apmc_trend: "30-दिवसीय एपीएमसी रुझान",
        apmc_desc: "प्रीमियम उपयोगकर्ताओं के लिए विस्तृत ऐतिहासिक रुझान विश्लेषण उपलब्ध है।",
        upgrade_pro: "कृषिमित्र प्रो में अपग्रेड करें",
        alerts_sub: "स्थान-आधारित मौसम और कीट जोखिम अलर्ट",
        refresh_btn: "रीफ्रेश",
        locating_farm: "खेत का पता लगाना और मौसम संबंधी डेटा प्राप्त करना...",
        voice_ai_sub: "अपनी भाषा में कृषिमित्र से बात करें",
        tap_mic: "बोलने के लिए माइक्रोफ़ोन टैप करें",
        schemes_sub: "सरकारी सब्सिडी, बीमा और फसल ऋण",
        scheme_pmkisan: "पीएम-किसान सम्मान निधि",
        scheme_pmkisan_desc: "छोटे और सीमांत किसानों को तीन समान किश्तों में प्रति वर्ष ₹6,000 की वित्तीय सहायता।",
        check_eligibility: "पात्रता जांचें",
        scheme_pmfby: "प्रधानमंत्री फसल बीमा योजना",
        scheme_pmfby_desc: "बुवाई से पहले से लेकर कटाई के बाद तक गैर-रोके जा सकने वाले प्राकृतिक जोखिमों के खिलाफ व्यापक फसल बीमा कवरेज।",
        view_details: "विवरण देखें",
        scheme_soil: "मृदा स्वास्थ्य कार्ड",
        scheme_soil_desc: "अपने व्यक्तिगत खेत के लिए आवश्यक पोषक तत्वों और उर्वरकों की फसल-वार सिफारिशें प्राप्त करें।",
        apply_now: "अभी आवेदन करें",
        scheme_kcc: "किसान क्रेडिट कार्ड (KCC)",
        scheme_kcc_desc: "सब्सिडी वाली ब्याज दरों के साथ कृषि और संबद्ध गतिविधियों के लिए किसानों को अल्पकालिक औपचारिक ऋण।",
        apply_loan: "ऋण के लिए आवेदन करें",
        scheme_pmksy: "प्रधानमंत्री कृषि सिंचाई योजना",
        scheme_pmksy_desc: "सूक्ष्म सिंचाई प्रणालियों (ड्रिप और स्प्रिंकलर) पर भारी सब्सिडी प्रदान करने वाली राष्ट्रीय योजना।",
        get_specs: "उपकरण विनिर्देश प्राप्त करें",
        scheme_enam: "ई-नाम (e-NAM) पंजीकरण",
        scheme_enam_desc: "अपनी उपज को देश भर में सर्वोत्तम कीमतों पर बेचने के लिए अखिल भारतीय इलेक्ट्रॉनिक ट्रेडिंग पोर्टल तक पहुंचें।",
        register_seller: "विक्रेता के रूप में पंजीकरण करें",
        plant_doc_sub: "एआई-संचालित फसल रोग निदान",
        upload_leaf: "पत्ते की छवि अपलोड करें",
        plant_doc_desc: "संक्रमित फसल के पत्ते की एक स्पष्ट तस्वीर लें और हमारा जेमिनी एआई बीमारी का निदान करेगा और तुरंत उपचार का सुझाव देगा।",
        drag_drop: "छवि को यहां क्लिक करें या खींचें और छोड़ें",
        supports_img: "समर्थित प्रारूप: JPG, PNG",
        analyze_gemini: "जेमिनी विजन के साथ विश्लेषण करें",
        diagnosis_report: "निदान रिपोर्ट",
        ai_analyzing: "एआई सेलुलर संरचना का विश्लेषण कर रहा है..."
    },
    te: {
        // Login Screen
        login_desc: "తిరిగి స్వాగతం. మీ వ్యవసాయ డ్యాష్‌బోర్డ్‌కి లాగిన్ అవ్వండి.",
        phone_number: "ఫోన్ నంబర్",
        pin_code: "రైతు పిన్ (PIN)",
        login_btn: "సురక్షిత లాగిన్",
        no_account: "ఖాతా లేదా?",
        create_account: "ఖాతాను సృష్టించండి",
        signup_desc: "వ్యవసాయ ఇంటెలిజెన్స్‌ని యాక్సెస్ చేయడానికి కొత్త ఖాతాను సృష్టించండి.",
        full_name: "పూర్తి పేరు",
        create_pin: "పిన్ సృష్టించండి (4 అంకెలు)",
        signup_btn: "ఖాతా నమోదు చేయండి",
        has_account: "ఇప్పటికే ఖాతా ఉందా?",
        login_now: "ఇప్పుడే లాగిన్ అవ్వండి",
        login_terms: "AI ఆధారిత వ్యవసాయ సహాయకుడు",
        // Pro Checkout
        pro_checkout: "కృషిమిత్ర ప్రో చెక్అవుట్",
        pro_desc_pay: "1-సంవత్సరం చందా • APMC చారిత్రక ధోరణులు & వ్యాధి స్కాన్‌లకు యాక్సెస్",
        total_amt: "మొత్తం రుసుము",
        card_name: "కార్డ్‌పై పేరు",
        card_num: "కార్డ్ సంఖ్య",
        expiry: "గడువు (MM/YY)",
        cvv: "CVV",
        pay_secure: "₹999 సురక్షితంగా చెల్లించండి",
        nav_dashboard: "స్కోర్‌బోర్డు",
        nav_crop_advisor: "పంట సలహాదారు",
        nav_market_prices: "మార్కెట్ ధరలు",
        nav_alerts: "హెచ్చరికలు",
        nav_voice_ai: "వాయిస్ ఏఐ",
        nav_schemes: "పథకాలు",
        nav_fertilizer: "ఎరువులు",
        nav_profile: "ప్రొఫైల్",
        outlook_15_days: "15-రోజుల వాతావరణ దృక్పథం",
        fertilizer_subtitle: "దశ-ఆధారిత మొక్కల పోషకాహార ప్రణాళిక",
        generate_plan: "పోషకాహార ప్రణాళికను రూపొందించండి",
        target_crop: "లక్ష్య పంట",
        growth_stage: "పెరుగుదల దశ",
        btn_calculate_npk: "NPK అవసరాన్ని లెక్కించండి",
        recommended_dosage: "సిఫార్సు చేయబడిన మోతాదు",
        urea_label: "యూరియా (నత్రజని)",
        dap_label: "DAP (భాస్వరం)",
        mop_label: "MOP (పొటాషియం)",
        kg_ac: "కిలో / ఎకరానికి",
        fert_note: "నత్రజని బాష్పీభవనాన్ని నివారించడానికి నేల తేమగా ఉన్నప్పుడు సాయంత్రం వేళల్లో వర్తించండి.",
        dash_subtitle: "ఈ రోజు మీ వ్యవసాయ సమాచారం ఇక్కడ ఉంది",
        alert_humidity_title: "అధిక తేమ స్థాయిలు అంచనా వేయబడ్డాయి",
        alert_humidity_desc: "గాలి ప్రవాహాన్ని మెరుగుపరచడానికి మొక్కల మధ్య తగినంత ఖాళీ ఉండేలా చూసుకోండి. పరిస్థితులు ఎక్కువ కాలం తేమగా ఉంటే పంటలను రక్షించడానికి శిలీంద్ర సంహారిణులను ఉపయోగించడాన్ని పరిగణించండి.",
        action_crop: "పంట సలహా",
        action_prices: "మండి ధరలు",
        action_weather: "వాతావరణం",
        action_voice: "వాయిస్ ఏఐ",
        action_fert: "ఎరువులు",
        action_schemes: "పథకాలు",
        stat_active: "చురుకైన పంటలు",
        stat_active_sub: "ఖరీఫ్ సీజన్",
        stat_water: "నీటి స్థితి",
        stat_water_val: "మంచిది",
        stat_water_sub: "తదుపరి నీటిపారుదల: 2రో",
        stat_price: "ఉత్తమ ధర",
        stat_price_sub: "పత్తి",
        stat_alerts: "హెచ్చరికలు",
        stat_alerts_sub: "చురుకైన హెచ్చరికలు",
        weather_title: "ప్రస్తుత వాతావరణం",
        yield_title: "దిగుబడి అంచనా",
        yield_sub: "AI లీనియర్ రిగ్రెషన్ మోడల్ • క్వింటాళ్లు/ఎకరం",
        crop_adv_sub: "రాండమ్ ఫారెస్ట్ క్లాసిఫైయర్ ఉపయోగించి AI ఆధారిత సిఫార్సులు",
        farm_details: "మీ వ్యవసాయ వివరాలను నమోదు చేయండి",
        soil_type: "మట్టి రకం",
        season_type: "సీజన్",
        water_avail: "నీటి లభ్యత",
        land_size: "భూమి పరిమాణం (ఎకరాలు)",
        get_recommendation: "AI సిఫార్సును పొందండి",
        top_recommendations: "అత్యుత్తమ సిఫార్సులు",
        model_accuracy: "మోడల్ ఖచ్చితత్వం: 87%",
        market_sub: "లక్ష్య APMC మండి ట్రెండ్స్ & AI అంచనాలు",
        apmc_trend: "30-రోజుల APMC ట్రెండ్",
        apmc_desc: "ప్రీమియం వినియోగదారులకు వివరణాత్మక చారిత్రక ట్రెండ్ విశ్లేషణ అందుబాటులో ఉంది.",
        upgrade_pro: "కృషిమిత్ర ప్రోకు అప్‌గ్రేడ్ చేయండి",
        alerts_sub: "స్థల ఆధారిత వాతావరణం మరియు తెగులు ప్రమాద హెచ్చరికలు",
        refresh_btn: "రిఫ్రెష్",
        locating_farm: "పొలాన్ని కనుగొని వాతావరణ డేటాను పొందుతోంది...",
        voice_ai_sub: "మీ భాషలో కృషిమిత్రతో మాట్లాడండి",
        tap_mic: "మాట్లాడటానికి మైక్రోఫోన్‌ను నొక్కండి",
        schemes_sub: "ప్రభుత్వ రాయితీలు, బీమాలు మరియు పంట రుణాలు",
        scheme_pmkisan: "PM-కిసాన్ సమ్మాన్ నిధి",
        scheme_pmkisan_desc: "చిన్న మరియు సన్నకారు రైతులకు మూడు సమాన వాయిదాలలో సంవత్సరానికి ₹6,000 ఆర్థిక సహాయం.",
        check_eligibility: "అర్హతను తనిఖీ చేయండి",
        scheme_pmfby: "ప్రధాన మంత్రి ఫసల్ బీమా",
        scheme_pmfby_desc: "విత్తడానికి ముందు నుండి కోత తర్వాత వరకు నివారించలేని సహజ నష్టాల నుండి సమగ్ర పంట బీమా కవరేజ్.",
        view_details: "వివరాలను చూడండి",
        scheme_soil: "సాయిల్ హెల్త్ కార్డ్",
        scheme_soil_desc: "మీ వ్యక్తిగత పొలానికి అవసరమైన పోషకాలు మరియు ఎరువుల పంట వారీగా సిఫార్సులను పొందండి.",
        apply_now: "ఇప్పుడే దరఖాస్తు చేసుకోండి",
        scheme_kcc: "కిసాన్ క్రెడిట్ కార్డ్ (KCC)",
        scheme_kcc_desc: "రాయితీ వడ్డీ రేట్లతో వ్యవసాయం మరియు అనుబంధ కార్యకలాపాల కోసం రైతులకు స్వల్పకాలిక అధికారిక రుణం.",
        apply_loan: "రుణం కోసం దరఖాస్తు చేసుకోండి",
        scheme_pmksy: "PM కృషి సించాయీ యోజన",
        scheme_pmksy_desc: "సూక్ష్మ సేద్యం వ్యవస్థలపై (డ్రిప్ & స్ప్రింక్లర్) భారీ సబ్సిడీలను అందించే జాతీయ పథకం.",
        get_specs: "పరికరాల స్పెక్స్ పొందండి",
        scheme_enam: "e-NAM నమోదు",
        scheme_enam_desc: "మీ ఉత్పత్తులను దేశవ్యాప్తంగా ఉత్తమ ధరలకు విక్రయించడానికి పాన్-ఇండియా ఎలక్ట్రానిక్ ట్రేడింగ్ పోర్టల్‌ను యాక్సెస్ చేయండి.",
        register_seller: "విక్రేతగా నమోదు చేసుకోండి",
        plant_doc_sub: "AI-ఆధారిత పంట వ్యాధి నిర్ధారణ",
        upload_leaf: "ఆకు చిత్రాన్ని అప్‌లోడ్ చేయండి",
        plant_doc_desc: "వ్యాధి సోకిన పంట ఆకు యొక్క స్పష్టమైన చిత్రాన్ని తీయండి మరియు మా జెమిని AI వ్యాధిని నిర్ధారిస్తుంది మరియు తక్షణమే చికిత్సలను సూచిస్తుంది.",
        drag_drop: "చిత్రాన్ని ఇక్కడ క్లిక్ చేయండి లేదా డ్రాగ్ & డ్రాప్ చేయండి",
        supports_img: "మద్దతు ఉన్నవి: JPG, PNG",
        analyze_gemini: "జెమిని విజన్‌తో విశ్లేషించండి",
        diagnosis_report: "నిర్ధారణ నివేదిక",
        ai_analyzing: "AI సెల్యులార్ నిర్మాణాన్ని విశ్లేషిస్తోంది..."
    }
};

function showToast(message, type = 'success') {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';

    // Icon based on type
    const iconClass = type === 'success' ? 'ri-checkbox-circle-fill text-green' : 'ri-information-fill text-blue';

    toast.innerHTML = `<i class="${iconClass} text-xl"></i> <span>${message}</span>`;

    container.appendChild(toast);

    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, 3000);
}

let currentAppLang = 'en';

function toggleGlobalLanguage() {
    if (currentAppLang === 'en') {
        currentAppLang = 'hi';
    } else if (currentAppLang === 'hi') {
        currentAppLang = 'te';
    } else {
        currentAppLang = 'en';
    }

    applyTranslations();

    // Set voice AI language to match
    const voiceLangMapping = {
        'en': 'en',
        'hi': 'hi',
        'te': 'te'
    };

    // Find matching button to trigger the exact same visual update logic as earlier
    const langBtns = document.querySelectorAll('.lang-btn');
    if (langBtns.length === 3) {
        if (currentAppLang === 'en') setVoiceLang('en', langBtns[0]);
        if (currentAppLang === 'te') setVoiceLang('te', langBtns[1]);
        if (currentAppLang === 'hi') setVoiceLang('hi', langBtns[2]);
    }
}

function applyTranslations() {
    const dict = translations[currentAppLang];
    if (!dict) return;

    const elements = document.querySelectorAll('[data-translate]');
    elements.forEach(el => {
        const key = el.getAttribute('data-translate');
        if (dict[key]) {
            el.innerText = dict[key];
        }
    });
}

// =============== AI PLANT DOCTOR LOGIC ===============
let currentPlantBase64 = null;

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showToast('Image size should be less than 5MB', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        currentPlantBase64 = e.target.result;

        // Update UI
        document.getElementById('uploadPrompt').style.display = 'none';
        const imgPreview = document.getElementById('imagePreview');
        imgPreview.src = currentPlantBase64;
        imgPreview.style.display = 'block';

        // Show Analyze Button
        document.getElementById('analyzeBtn').style.display = 'block';

        // Reset results if any
        document.getElementById('diagnosisResult').style.display = 'none';
    };
    reader.readAsDataURL(file);
}

// Add drag and drop support to the dropZone
document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('dropZone');
    if (dropZone) {
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = 'var(--green)';
            dropZone.style.backgroundColor = 'var(--green-light)';
        });

        dropZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = '#d1d5db';
            dropZone.style.backgroundColor = '#f9fafb';
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = '#d1d5db';
            dropZone.style.backgroundColor = '#f9fafb';

            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                const fileInput = document.getElementById('leafImageInput');
                fileInput.files = e.dataTransfer.files;

                // Trigger the onchange manually
                const ev = new Event('change', { bubbles: true });
                fileInput.dispatchEvent(ev);
            }
        });
    }
});

async function analyzeLeafImage() {
    if (!currentPlantBase64) {
        showToast("Please upload a leaf image first.", "error");
        return;
    }

    // Show loading UI
    const resultCard = document.getElementById('diagnosisResult');
    const resultContent = document.getElementById('diagnosisContent');

    resultCard.style.display = 'block';
    document.getElementById('analyzeBtn').disabled = true;
    document.getElementById('analyzeBtn').innerHTML = '<i class="ri-loader-4-line mr-2" style="animation: spin 1s linear infinite;"></i> Processing...';

    resultContent.innerHTML = `
        <div class="flex items-center justify-center py-4">
            <i class="ri-loader-4-line text-3xl text-green" style="animation: spin 1s linear infinite;"></i>
            <span class="ml-3 font-medium text-muted">AI is analyzing the cellular structure...</span>
        </div>
    `;

    try {
        const response = await fetch(`${API_BASE_URL}/plant_doctor`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Bypass-Tunnel-Reminder': 'true'
            },
            // Send the full data URL (e.g., "data:image/jpeg;base64,...")
            body: JSON.stringify({ image_base64: currentPlantBase64 })
        });

        const data = await response.json();

        if (response.ok) {
            // Format the markdown-like response to basic HTML
            let formattedDiagnosis = data.diagnosis
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/\n/g, '<br>');

            resultContent.innerHTML = `<div class="p-4 bg-green-light rounded-lg text-green-dark text-sm sm:text-base border border-green/20">${formattedDiagnosis}</div>`;
            showToast("Analysis complete!", "success");
        } else {
            resultContent.innerHTML = `<div class="p-4 bg-red-100 text-red-800 rounded-lg border border-red-300">Error: ${data.detail || 'Could not analyze image'}</div>`;
            showToast("Failed to analyze image.", "error");
        }
    } catch (error) {
        console.error("Diagnosis Error:", error);
        resultContent.innerHTML = `<div class="p-4 bg-red-100 text-red-800 rounded-lg border border-red-300">Network error connecting to AI server. Make sure the backend is running.</div>`;
    } finally {
        document.getElementById('analyzeBtn').disabled = false;
        document.getElementById('analyzeBtn').innerHTML = '<i class="ri-magic-line mr-2"></i> Analyze with Gemini Vision';
    }
}

// --- FLOATING CHATBOT LOGIC ---
document.addEventListener('DOMContentLoaded', () => {
    const fab = document.getElementById('chatbotFab');
    const chatbot = document.getElementById('supportChatbot');
    const closeBtn = document.getElementById('closeChatBtn');
    const sendBtn = document.getElementById('chatSendBtn');
    const input = document.getElementById('chatInput');
    const messages = document.getElementById('chatMessages');

    if (!fab || !chatbot) return;

    // Toggle Chat Window
    const toggleChat = () => {
        const isOpen = chatbot.classList.contains('open');
        if (isOpen) {
            chatbot.classList.remove('open');
            chatbot.style.opacity = '0';
            chatbot.style.transform = 'scale(0.95)';
            chatbot.style.pointerEvents = 'none';
        } else {
            chatbot.classList.add('open');
            chatbot.style.opacity = '1';
            chatbot.style.transform = 'scale(1)';
            chatbot.style.pointerEvents = 'auto';
            input.focus();
        }
    };

    fab.addEventListener('click', toggleChat);
    closeBtn.addEventListener('click', toggleChat);

    // Initial Bot Greeting
    const botGreeting = {
        en: "Namaste! I'm your Krishi Assistant. How can I help you today?",
        hi: "नमस्ते! मैं आपका कृषि सहायक हूँ। आज मैं आपकी कैसे मदद कर सकता हूँ?",
        te: "నమస్తే! నేను మీ కృషి అసిస్టెంట్. నేను మీకు ఎలా సహాయం చేయగలను?"
    };

    // Keyword Logic Responses
    const botResponses = {
        weather: {
            en: "The weather currently looks good for farming. You can check the 'Weather & Alerts' tab for a detailed 15-day forecast.",
            hi: "मौसम वर्तमान में खेती के लिए अच्छा लग रहा है। आप विस्तृत 15-दिवसीय पूर्वानुमान के लिए 'मौसम और अलर्ट' टैब देख सकते हैं।",
            te: "వ్యవసాయానికి వాతావరణం ప్రస్తుతం అనుకూలంగా ఉంది. మీరు వివరణాత్మక 15-రోజుల సూచన కోసం 'వాతావరణం & హెచ్చరికలు' ట్యాబ్‌ను తనిఖీ చేయవచ్చు."
        },
        loan: {
            en: "We offer several schemes like the Kisan Credit Card (KCC) for short-term subsidized credit. Check the 'Govt. Schemes' tab!",
            hi: "हम अल्पकालिक रियायती ऋण के लिए किसान क्रेडिट कार्ड (KCC) जैसी कई योजनाएं प्रदान करते हैं। 'सरकारी योजनाएं' टैब देखें!",
            te: "మేము స్వల్పకాలిక రాయితీ క్రెడిట్ కోసం కిసాన్ క్రెడిట్ కార్డ్ (KCC) వంటి అనేక పథకాలను అందిస్తాము. 'ప్రభుత్వ పథకాలు' ట్యాబ్‌ను తనిఖీ చేయండి!"
        },
        fertilizer: {
            en: "You can generate a custom NPK nutrition plan based on your crop's growth stage in the 'Fertilizer Guide' tab.",
            hi: "आप 'उर्वरक गाइड' टैब में अपनी फसल के विकास के चरण के आधार पर एक कस्टम एनपीके (NPK) पोषण योजना बना सकते हैं।",
            te: "మీరు 'ఎరువుల గైడ్' ట్యాబ్‌లో మీ పంట పెరుగుదల దశ ఆధారంగా అనుకూల NPK పోషకాహార ప్రణాళికను రూపొందించవచ్చు."
        },
        price: {
            en: "To see live APMC Mandi trends and AI predictions for your crops, please visit the 'Market Prices' module.",
            hi: "अपनी फसलों के लिए लाइव एपीएमसी (APMC) मंडी रुझान और एआई भविष्यवाणियां देखने के लिए, कृपया 'मंडी भाव' मॉड्यूल पर जाएं।",
            te: "మీ పంటల కోసం లైవ్ APMC మండి ట్రెండ్స్ మరియు AI అంచనాలను చూడటానికి, దయచేసి 'మార్కెట్ ధరలు' మాడ్యూల్‌ని సందర్శించండి."
        },
        default: {
            en: "I'm still learning! Could you ask me about 'weather', 'loans', 'fertilizers', or 'prices'?",
            hi: "मैं अभी भी सीख रहा हूँ! क्या आप मुझसे 'मौसम', 'ऋण', 'उर्वरक', या 'कीमतों' के बारे में पूछ सकते हैं?",
            te: "నేను ఇంకా నేర్చుకుంటున్నాను! మీరు నన్ను 'వాతావరణం', 'రుణాలు', 'ఎరువులు' లేదా 'ధరల' గురించి అడగగలరా?"
        }
    };

    const addMessage = (text, isUser = false) => {
        const div = document.createElement('div');
        div.className = isUser
            ? 'user-msg max-w-[85%] bg-gradient-to-r from-green to-teal-500 text-white p-3 rounded-2xl rounded-tr-sm shadow-md self-end'
            : 'bot-msg max-w-[85%] bg-gray-100/80 backdrop-blur border border-white text-gray-800 p-3 rounded-2xl rounded-tl-sm shadow-sm self-start';
        div.innerText = text;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    };

    const handleSend = () => {
        const text = input.value.trim();
        if (!text) return;

        // Add user message
        addMessage(text, true);
        input.value = '';

        // Determine bot response based on keywords
        const lowerText = text.toLowerCase();
        let replyKey = 'default';

        if (lowerText.includes('weather') || lowerText.includes('rain') || lowerText.includes('मौसम') || lowerText.includes('వాతావరణం')) replyKey = 'weather';
        else if (lowerText.includes('loan') || lowerText.includes('scheme') || lowerText.includes('pm') || lowerText.includes('ऋण') || lowerText.includes('రుణం')) replyKey = 'loan';
        else if (lowerText.includes('fertilizer') || lowerText.includes('urea') || lowerText.includes('npk') || lowerText.includes('उर्वरक') || lowerText.includes('ఎరువులు')) replyKey = 'fertilizer';
        else if (lowerText.includes('price') || lowerText.includes('mandi') || lowerText.includes('market') || lowerText.includes('कीमत') || lowerText.includes('ధర')) replyKey = 'price';

        // Add mock delay for realism
        setTimeout(() => {
            const lang = currentAppLang || 'en';
            addMessage(botResponses[replyKey][lang]);
        }, 600);
    };

    sendBtn.addEventListener('click', handleSend);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });

    // Handle translation update for the initial greeting
    const greetingNode = messages.querySelector('.bot-msg span');
    if (greetingNode) {
        // Overwrite the greeting text when the language changes globally
        const originalApplyTranslations = window.applyTranslations;
        window.applyTranslations = () => {
            if (originalApplyTranslations) originalApplyTranslations();
            greetingNode.innerText = botGreeting[currentAppLang || 'en'];
        };
    }
});
