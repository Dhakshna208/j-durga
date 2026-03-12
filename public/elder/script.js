let currentElder = null;
let selectedMood = 'Good';

// DOM Elements
const loginView = document.getElementById('login-view');
const checkinView = document.getElementById('checkin-view');
const moodBtns = document.querySelectorAll('.mood-btn');
const loginBtn = document.getElementById('login-btn');
const checkinBtn = document.getElementById('checkin-btn');
const emergencyBtn = document.getElementById('emergency-btn');

// Mood Selection
moodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        moodBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedMood = btn.dataset.mood;
    });
});

// Check for persisted session
window.onload = () => {
    const savedElder = localStorage.getItem('careping_elder');
    if (savedElder) {
        currentElder = JSON.parse(savedElder);
        showCheckinView();
    }
};

// Login
loginBtn.addEventListener('click', async () => {
    const email = document.getElementById('email').value;
    const pin = document.getElementById('pin').value;

    try {
        const response = await fetch('/api/elder/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, pin })
        });
        const data = await response.json();
        if (data.success) {
            currentElder = data.elder;
            localStorage.setItem('careping_elder', JSON.stringify(currentElder));
            showCheckinView();
        } else {
            alert(data.message);
        }
    } catch (e) { console.error(e); }
});

// Logout with PIN
function requestLogout() {
    const pin = prompt("Enter PIN to Sign Out:");
    if (pin === currentElder.pin) {
        localStorage.removeItem('careping_elder');
        window.location.reload();
    } else if (pin !== null) {
        alert("Incorrect PIN!");
    }
}

function showCheckinView() {
    loginView.style.display = 'none';
    checkinView.style.display = 'block';
    document.getElementById('elder-name').textContent = currentElder.name;
    document.getElementById('current-date').textContent = new Date().toDateString();
    fetchReminders();
    fetchContacts();
}

async function fetchReminders() {
    const res = await fetch(`/api/elder/reminders/${currentElder.id}`);
    const data = await res.json();
    const list = document.getElementById('reminder-list');
    if (data.length > 0) {
        list.innerHTML = data.map(r => `<li>⏰ ${r.reminder_time.slice(0, 5)} - ${r.message}</li>`).join('');
    }
}

async function fetchContacts() {
    const res = await fetch(`/api/elder/contacts/${currentElder.id}`);
    const data = await res.json();
    const grid = document.getElementById('contacts-list');
    grid.innerHTML = data.map(c => `
        <div class="contact-card" onclick="window.location.href='tel:${c.phone}'">
            <strong>${c.name}</strong><br>
            <small>${c.phone}</small>
        </div>
    `).join('');
}

// Check-in
checkinBtn.addEventListener('click', async () => {
    const formData = new FormData();
    formData.append('elder_id', currentElder.id);
    formData.append('mood', selectedMood);

    const selfieFile = document.getElementById('selfie-input').files[0];
    if (selfieFile) formData.append('selfie', selfieFile);

    try {
        const res = await fetch('/api/elder/checkin', {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        if (data.success) {
            alert('Checked in successfully! Have a great day.');
            checkinBtn.disabled = true;
            checkinBtn.textContent = 'CHECKED IN ✅';
        }
    } catch (e) { console.error(e); }
});

// Emergency
emergencyBtn.addEventListener('click', async () => {
    if (confirm('Trigger Emergency Alert to your family?')) {
        await fetch('/api/elder/emergency', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ elder_id: currentElder.id })
        });
        alert('Alert sent! Help is on the way.');
    }
});
