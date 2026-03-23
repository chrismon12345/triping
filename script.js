const supabaseUrl = "https://hwmcwnjmsloojevhfifx.supabase.co";
const supabaseKey = "sb_publishable_XX7sythirSsdof94TstFaQ_YWzxK_T9";

const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

/**
 * Google OAuth redirects back here. It must be an http(s) URL that matches
 * Supabase → Authentication → URL Configuration (Site URL + Redirect URLs).
 *
 * Leave "" to use this tab’s address. If Google sends you to 127.0.0.1 and the
 * page says "refused to connect", either start a local server on that port or set
 * this to the server you actually use (no trailing slash), e.g.:
 *   "http://127.0.0.1:8080"
 */
const APP_PUBLIC_URL = "https://cute-sprinkles-e25b3a.netlify.app";

function getOAuthRedirectUrl() {
    const base = (APP_PUBLIC_URL || "").trim().replace(/\/+$/, "");
    let url;
    if (base.startsWith("http://") || base.startsWith("https://")) {
        const path = window.location.pathname || "/";
        url = base + path;
    } else if (window.location.protocol === "http:" || window.location.protocol === "https:") {
        url = `${window.location.origin}${window.location.pathname}`;
    } else {
        return "";
    }
    try {
        return new URL(url).href;
    } catch {
        return "";
    }
}

/** Edit these values to match your fleet / support contact information. */
const CONTACT_DETAILS = {
    email: "evelinshajufleetpro@gmail.com",
    phoneDisplay: "9061573576",
    phoneTel: "+919061573576",
    addressHtml: "1200 Fleet Plaza, Suite 400<br>Chicago, IL 60601",
    hours: "Mon–Fri 8:00 AM – 6:00 PM (CT)",
};

function applyContactDetails() {
    const { email, phoneDisplay, phoneTel, addressHtml, hours } = CONTACT_DETAILS;

    const emailLink = document.getElementById("contactDisplayEmail");
    const phoneLink = document.getElementById("contactDisplayPhone");
    const addrEl = document.getElementById("contactDisplayAddress");
    const hoursEl = document.getElementById("contactDisplayHours");
    const loginEmail = document.getElementById("loginContactEmail");
    const loginPhone = document.getElementById("loginContactPhone");

    if (emailLink) {
        emailLink.href = `mailto:${email}`;
        emailLink.textContent = email;
    }
    if (phoneLink) {
        phoneLink.href = `tel:${phoneTel}`;
        phoneLink.textContent = phoneDisplay;
    }
    if (addrEl) addrEl.innerHTML = addressHtml;
    if (hoursEl) hoursEl.textContent = hours;
    if (loginEmail) {
        loginEmail.href = `mailto:${email}`;
        loginEmail.textContent = email;
    }
    if (loginPhone) {
        loginPhone.href = `tel:${phoneTel}`;
        loginPhone.textContent = phoneDisplay;
    }
}

// Check if user is already logged in
window.addEventListener('load', async () => {
    applyContactDetails();
    initParticles();
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session?.user) {
        showApp(session.user);
        return;
    }
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (user) {
        showApp(user);
    }
});

// PARTICLE BACKGROUND ANIMATION
function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const particles = [];

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 0.1;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
            this.opacity = Math.random() * 0.5;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > width) this.speedX *= -1;
            if (this.y < 0 || this.y > height) this.speedY *= -1;
        }
        draw() {
            ctx.fillStyle = `rgba(165, 180, 252, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Number of particles based on screen width
    const particleCount = width > 768 ? 60 : 30;
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        requestAnimationFrame(animate);
    }
    animate();
}

// TOAST NOTIFICATIONS
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';

    toast.innerHTML = `
        <i class="fas ${icon} toast-icon"></i>
        <span class="toast-message">${message}</span>
        <div class="toast-progress"></div>
    `;

    container.appendChild(toast);

    // Remove toast after animation
    const timeout = setTimeout(() => {
        toast.classList.add('toast-out');
        setTimeout(() => toast.remove(), 300);
    }, 4000);

    toast.addEventListener('click', () => {
        clearTimeout(timeout);
        toast.classList.add('toast-out');
        setTimeout(() => toast.remove(), 300);
    });
}

// LOGIN
async function handleLogin() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const loginBtn = document.getElementById("loginBtn");

    if (!email || !password) {
        showToast("Please enter email and password", "error");
        return;
    }

    // Button loading state
    const originalText = loginBtn.innerHTML;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
    loginBtn.disabled = true;

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email, password
        });

        if (error) {
            showToast(error.message, "error");
        } else if (data.user) {
            showToast("Login successful!", "success");
            setTimeout(() => showApp(data.user), 500);
        }
    } catch (err) {
        showToast(err.message, "error");
    } finally {
        loginBtn.innerHTML = originalText;
        loginBtn.disabled = false;
    }
}

// REGISTER
async function handleRegister() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const registerBtn = document.getElementById("registerBtn");

    if (!email || !password) {
        showToast("Please enter email and password", "error");
        return;
    }

    if (password.length < 6) {
        showToast("Password must be at least 6 characters", "error");
        return;
    }

    // Button loading state
    const originalText = registerBtn.innerHTML;
    registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registering...';
    registerBtn.disabled = true;

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email, password
        });

        if (error) {
            showToast(error.message, "error");
        } else if (data.user) {
            showToast("Registration successful! Please log in.", "success");
            document.getElementById("loginPassword").value = "";
        }
    } catch (err) {
        showToast(err.message, "error");
    } finally {
        registerBtn.innerHTML = originalText;
        registerBtn.disabled = false;
    }
}

// GOOGLE LOGIN
async function handleGoogleLogin() {
    const googleBtn = document.getElementById("googleLoginBtn");
    const originalHtml = googleBtn ? googleBtn.innerHTML : "";
    const resetGoogleBtn = () => {
        if (googleBtn) {
            googleBtn.disabled = false;
            googleBtn.innerHTML = originalHtml;
        }
    };

    if (googleBtn) {
        googleBtn.disabled = true;
        googleBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connecting...';
    }

    const redirectTo = getOAuthRedirectUrl();
    if (!redirectTo) {
        showToast(
            "Google sign-in needs the app opened from a web address (http://), not as a file. Run start-server.bat or: python -m http.server 8080 — then open http://127.0.0.1:8080/ and use the same URL in Supabase → Authentication → URL Configuration.",
            "error"
        );
        resetGoogleBtn();
        return;
    }

    try {
        showToast("Redirecting to Google...", "info");
        const { error } = await supabaseClient.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: 'https://fleetpro-eosin.vercel.app'
            },
        });

        if (error) {
            showToast(error.message, "error");
            resetGoogleBtn();
        }
    } catch (err) {
        showToast(err.message, "error");
        resetGoogleBtn();
    }
}

// LOGOUT
async function handleLogout() {
    try {
        const { error } = await supabaseClient.auth.signOut();
        if (error) {
            showToast("Logout error: " + error.message, "error");
        } else {
            showToast("Logged out successfully", "success");
            document.getElementById("loginSection").style.display = "block";
            document.getElementById("appSection").style.display = "none";
            document.getElementById("loginEmail").value = "";
            document.getElementById("loginPassword").value = "";
            document.getElementById("authMessage").innerHTML = "";
        }
    } catch (err) {
        showToast("Error: " + err.message, "error");
    }
}

// Show app after login
function showApp(user) {
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("appSection").style.display = "block";
    document.getElementById("userEmail").textContent = user.email;
    document.getElementById("authMessage").innerHTML = "";
    const contactEmailInput = document.getElementById("contactEmail");
    if (contactEmailInput && user.email) {
        contactEmailInput.value = user.email;
    }
}

function showTab(tabId) {
    let contents = document.querySelectorAll(".tab-content");
    contents.forEach(content => content.classList.remove("active"));

    let buttons = document.querySelectorAll(".tab-btn");
    buttons.forEach(btn => btn.classList.remove("active"));

    document.getElementById(tabId).classList.add("active");
    document.querySelector(`[data-tab="${tabId}"]`).classList.add("active");
}

function submitContactMessage() {
    const name = document.getElementById("contactName")?.value.trim() ?? "";
    const email = document.getElementById("contactEmail")?.value.trim() ?? "";
    const subject = document.getElementById("contactSubject")?.value.trim() ?? "";
    const message = document.getElementById("contactMessage")?.value.trim() ?? "";
    const btn = document.getElementById("contactSubmitBtn");

    if (!name || !email || !message) {
        showToast("Please enter your name, email, and a message.", "error");
        return;
    }

    const to = CONTACT_DETAILS.email;
    const bodyLines = [
        `From: ${name} <${email}>`,
        "",
        message,
    ];
    const mailto = `mailto:${to}?subject=${encodeURIComponent(subject || "Fleet app message")}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

    const originalHtml = btn ? btn.innerHTML : "";
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Opening email…';
    }

    window.location.href = mailto;
    showToast("Opening your email app. If nothing opens, use the address under Contact details.", "info");
    setTimeout(() => {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = originalHtml;
        }
    }, 600);
}

// VEHICLE
async function addVehicle() {
    let name = document.getElementById("vname").value;
    let type = document.getElementById("vtype").value;

    if (!name || !type) {
        showToast("Please fill in both Vehicle Name and Type", "error");
        return;
    }

    try {
        const { data, error } = await supabaseClient
            .from('vehicles')
            .insert([{ vehicle_name: name, vehicle_type: type }]);

        if (error) {
            console.error("Supabase Error:", error);
            showToast("Error: " + error.message, "error");
        } else {
            showToast("Vehicle saved successfully!", "success");
            document.getElementById("vname").value = "";
            document.getElementById("vtype").value = "";
        }
    } catch (err) {
        console.error("Catch Error:", err);
        showToast("Error: " + err.message, "error");
    }
}

// DRIVER
async function addDriver() {
    let name = document.getElementById("dname").value;
    let license = document.getElementById("dlicense").value;

    if (!name || !license) {
        showToast("Please fill in both Driver Name and License Number", "error");
        return;
    }

    try {
        const { data, error } = await supabaseClient.from('drivers')
            .insert([{ driver_name: name, license: license }]);

        if (error) {
            console.error("Supabase Error:", error);
            showToast("Error: " + error.message, "error");
        } else {
            showToast("Driver saved successfully!", "success");
            document.getElementById("dname").value = "";
            document.getElementById("dlicense").value = "";
        }
    } catch (err) {
        console.error("Catch Error:", err);
        showToast("Error: " + err.message, "error");
    }
}

// TRIP
async function addTrip() {
    let vehicle = document.getElementById("tripVehicle").value;
    let driver = document.getElementById("tripDriver").value;
    let from = document.getElementById("tripFrom").value;
    let to = document.getElementById("tripTo").value;
    let distance = document.getElementById("tripDistance").value;
    let fuel = document.getElementById("tripFuel").value;

    if (!vehicle || !driver || !from || !to || !distance || !fuel) {
        showToast("Please fill in all trip details", "error");
        return;
    }

    const distanceNum = parseFloat(distance);
    const fuelNum = parseFloat(fuel);
    if (Number.isNaN(distanceNum) || Number.isNaN(fuelNum)) {
        showToast("Distance and fuel must be valid numbers.", "error");
        return;
    }

    try {
        const { data, error } = await supabaseClient.from('trips')
            .insert([{
                vehicle_id: vehicle,
                driver_name: driver,
                route: from + " to " + to,
                distance_travelled: distanceNum,
                fuel_consumption: fuelNum
            }]);

        if (error) {
            console.error("Supabase Error:", error);
            showToast("Error: " + error.message, "error");
        } else {
            showToast("Trip saved successfully!", "success");
            document.getElementById("tripVehicle").value = "";
            document.getElementById("tripDriver").value = "";
            document.getElementById("tripFrom").value = "";
            document.getElementById("tripTo").value = "";
            document.getElementById("tripDistance").value = "";
            document.getElementById("tripFuel").value = "";
        }
    } catch (err) {
        console.error("Catch Error:", err);
        showToast("Error: " + err.message, "error");
    }
}