const CHILD_ID = 1; // Demo ID

async function fetchDashboardData() {
    try {
        const response = await fetch(`/api/child/status/${CHILD_ID}`);
        const data = await response.json();

        if (data.elder) {
            document.getElementById('elder-name-view').textContent = data.elder.name;
            // Populate settings fields
            document.getElementById('edit-elder-name').value = data.elder.name;
            document.getElementById('edit-elder-email').value = data.elder.email;
            document.getElementById('edit-elder-pin').value = data.elder.pin;

            updateStatus(data.lastCheckin);
            updateSelfie(data.lastCheckin);
            updateHistory(data.history);
            updateContacts(data.elder.id);
            updateReminders(data.elder.id);
            window.currentElderId = data.elder.id;
        }
    } catch (e) { console.error(e); }
}

async function updateElderSettings() {
    const name = document.getElementById('edit-elder-name').value;
    const email = document.getElementById('edit-elder-email').value;
    const pin = document.getElementById('edit-elder-pin').value;

    if (!name || !email || !pin) return alert('All fields required');

    const res = await fetch(`/api/child/elder/${window.currentElderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, pin })
    });
    const data = await res.json();
    if (data.success) {
        alert('Settings updated successfully!');
        fetchDashboardData();
    }
}

async function updateReminders(elderId) {
    const res = await fetch(`/api/elder/reminders/${elderId}`);
    const data = await res.json();
    const list = document.getElementById('mgmt-reminder-list');
    list.innerHTML = data.map(r => `
        <li>
            <span>⏰ ${r.reminder_time.slice(0, 5)} - ${r.message}</span>
            <button onclick="deleteReminder(${r.id})" class="del-btn">Delete</button>
        </li>
    `).join('');
}

async function addReminder() {
    const message = document.getElementById('rem-msg').value;
    const reminder_time = document.getElementById('rem-time').value;
    if (!message || !reminder_time) return alert('Fill all fields');

    await fetch('/api/child/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ elder_id: window.currentElderId, message, reminder_time })
    });
    fetchDashboardData();
}

async function deleteReminder(id) {
    await fetch(`/api/child/reminders/${id}`, { method: 'DELETE' });
    fetchDashboardData();
}

async function addContact() {
    const name = document.getElementById('con-name').value;
    const phone = document.getElementById('con-phone').value;
    const email = document.getElementById('con-email').value;
    if (!name || !phone) return alert('Name and phone required');

    await fetch('/api/child/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ elder_id: window.currentElderId, name, phone, email })
    });
    fetchDashboardData();
}

async function deleteContact(id) {
    await fetch(`/api/child/contacts/${id}`, { method: 'DELETE' });
    fetchDashboardData();
}

function updateStatus(lastCheckin) {
    const statusDiv = document.getElementById('status-display');
    const timeP = document.getElementById('last-checkin-time');

    if (lastCheckin) {
        const date = new Date(lastCheckin.checkin_date).toDateString();
        const today = new Date().toDateString();

        if (date === today) {
            statusDiv.textContent = `OKAY: Checked in with mood ${lastCheckin.mood}`;
            statusDiv.className = 'status-indicator ok';
        } else {
            statusDiv.textContent = 'MISSED: Not checked in yet today';
            statusDiv.className = 'status-indicator missed';
        }
        timeP.textContent = `Last seen: ${date} at ${lastCheckin.checkin_time}`;
    } else {
        statusDiv.textContent = 'No Check-in Data';
        statusDiv.className = 'status-indicator';
    }
}

function updateSelfie(lastCheckin) {
    const container = document.getElementById('selfie-container');
    if (lastCheckin && lastCheckin.selfie_url) {
        container.innerHTML = `<img src="${lastCheckin.selfie_url}" alt="Latest Selfie">`;
    }
}

function updateHistory(history) {
    const tbody = document.querySelector('#history-table tbody');
    tbody.innerHTML = history.map(h => `
        <tr>
            <td>${new Date(h.checkin_date).toLocaleDateString()}</td>
            <td>${h.checkin_time}</td>
            <td>${h.mood}</td>
        </tr>
    `).join('');
}

async function updateContacts(elderId) {
    const res = await fetch(`/api/elder/contacts/${elderId}`);
    const data = await res.json();
    const list = document.getElementById('contacts-list');
    list.innerHTML = data.map(c => `
        <div class="contact-item">
            <div>
                <strong>${c.name}</strong> - ${c.phone} (${c.email})
            </div>
            <button onclick="deleteContact(${c.id})" class="del-btn">Delete</button>
        </div>
    `).join('');
}

// Polling for real-time-ish updates
fetchDashboardData();
setInterval(fetchDashboardData, 30000); // Update every 30 seconds
