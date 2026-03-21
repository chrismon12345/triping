const supabaseUrl = "https://hwmcwnjmsloojevhfifx.supabase.co";
const supabaseKey = "sb_publishable_XX7sythirSsdof94TstFaQ_YWzxK_T9";

const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

// Check if user is already logged in
window.addEventListener('load', async () => {
    initParticles();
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
    try {
        showToast("Redirecting to Google...", "info");
        const { data, error } = await supabaseClient.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin + window.location.pathname
            }
        });

        if (error) {
            showToast(error.message, "error");
        }
    } catch (err) {
        showToast(err.message, "error");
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
}

function showTab(tabId) {
    let contents = document.querySelectorAll(".tab-content");
    contents.forEach(content => content.classList.remove("active"));
    
    let buttons = document.querySelectorAll(".tab-btn");
    buttons.forEach(btn => btn.classList.remove("active"));
    
    document.getElementById(tabId).classList.add("active");
    document.querySelector(`[data-tab="${tabId}"]`).classList.add("active");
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

    try {
        const { data, error } = await supabaseClient.from('trips')
            .insert([{ 
                vehicle_id: vehicle, 
                driver_name: driver, 
                route: from + " to " + to,
                distance_travelled: parseFloat(distance),
                fuel_consumption: parseFloat(fuel)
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