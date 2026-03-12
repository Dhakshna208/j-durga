# CarePing – User Manual

Welcome to the **CarePing** User Manual. This guide explains how to use the different sections of the application for both Elders (Parents) and Children (Caregivers).

## 1. Landing Page
When you open `http://localhost:5000`, you will see two main choices:
- **I AM AN ELDER**: For the parent to check in and view reminders.
- **I AM A CHILD**: For the caregiver to monitor the parent's well-being.

---

## 2. Elder (Parent) Guide
### 🔑 Logging In
- Enter the **Email** and **PIN** provided in the database (Default: `elder@example.com` / `1234`).
- Click **LOG IN** to access your dashboard.
- **Persistence**: Once logged in, the app will remember you. You won't need to log in again unless you explicitly sign out.

### 🚪 Signing Out (Safety Feature)
- To prevent accidental sign-outs, clicking the **SIGN OUT** button at the bottom requires you to re-enter your **PIN**.
- If correct, your session is cleared and you return to the login screen.

### ✅ Daily Check-in
1. **Mood Selector**: Select how you are feeling (Good, Okay, or Not Good).
2. **Selfie (Optional)**: Click the file input to take a photo or upload a selfie for well-being verification.
3. **Check-in**: Click the big **"I'M OKAY TODAY"** button. This will record your status and notify your caregiver.

### ⏰ Reminders & Contacts
- **Reminders**: View any scheduled tasks or meds set by your caregiver.
- **Emergency Contacts**: Click on any contact name to automatically trigger a phone call (mobile) or see their info.
- **Emergency Alert**: Click the big red button to send an **immediate email alert** to your caregiver.

---

## 3. Child (Caregiver) Guide
### 📊 Monitoring Dashboard
- **Status Indicator**: 
  - **Green (OKAY)**: Means your parent has already checked in today.
  - **Red (MISSED)**: Means the check-in time has passed without an update.
- **Selfie Gallery**: See the latest photo uploaded by your parent to visually confirm they are safe.
- **Mood History**: A table showing the mood and time of past check-ins to track health patterns.

### ⚙️ Management
- **Elder Settings**: You can now update your parent's **Name, Email, and PIN** directly from the dashboard. This is useful for resetting a forgotten PIN or updating contact info.
- **Add Reminders**: Enter a message (e.g., "Drink water") and a time. The system will track this and notify you if needed.
- **Emergency Contacts**: Add or remove contact information that your parent can see on their side.

---

## 4. Automated Alerts
The system works for you even when you aren't looking:
- **Missed Check-in**: If your parent forgets to check in by their set time (plus a 1-hour grace period), you will receive an automatic email via **Mailtrap SMTP**.
- **Reminder notifications**: Scheduled messages are handled by the backend cron system.

---

## 🔧 Troubleshooting

- **Database Connection Failed**: Ensure your internet is active as the MySQL database is hosted on the cloud (Aiven). Verify the `DB_HOST`, `DB_PORT`, `DB_USER`, and `DB_PASS` values in your `.env` file match the credentials shown on your Aiven service dashboard.
- **Email Not Received**:
  - Check if `MAILTRAP_USER` and `MAILTRAP_PASS` in the `.env` file are correct.
  - If using **Email Testing** mode, emails won't arrive in real inboxes — check [mailtrap.io/inboxes](https://mailtrap.io/inboxes) instead.
  - If using **Email Sending** mode, ensure your sender domain is verified and `MAIL_SENDER_EMAIL` uses that domain.
- **Server Won't Start**: Make sure you've run `npm install` and that the `.env` file exists in the project root.
- **Tables Not Created**: Run `node backend/init_db.js` manually. Check the terminal output for any connection errors.

---

## 📎 Appendix: Service Setup Reference

### A. Aiven Cloud MySQL Setup
1. Sign up at [aiven.io](https://aiven.io/).
2. Create a **MySQL** service (Free / Hobbyist plan).
3. Wait for status → **Running**.
4. Copy credentials from the service **Overview** page.
5. Paste into `.env`:

| Aiven Dashboard Field | `.env` Variable |
|----------------------|-----------------|
| Host                 | `DB_HOST`       |
| Port                 | `DB_PORT`       |
| User                 | `DB_USER`       |
| Password             | `DB_PASS`       |
| Database Name        | `DB_NAME`       |

6. Keep `DB_SSL=true` (required by Aiven).
7. Run `node backend/init_db.js` to create tables.

### B. Mailtrap Email Service Setup
1. Sign up at [mailtrap.io](https://mailtrap.io/).
2. For **testing**: Go to **Email Testing** → **Inboxes** → **SMTP Settings**.
   For **production**: Go to **Email Sending** → **SMTP/API Settings** (verify your domain first).
3. Copy credentials and paste into `.env`:

| Mailtrap Dashboard Field | `.env` Variable  | Testing Value              | Production Value           |
|-------------------------|------------------|----------------------------|----------------------------|
| Host                    | `MAILTRAP_HOST`  | `sandbox.smtp.mailtrap.io` | `live.smtp.mailtrap.io`    |
| Port                    | `MAILTRAP_PORT`  | `2525`                     | `587`                      |
| Username                | `MAILTRAP_USER`  | *(from inbox settings)*    | *(from API settings)*      |
| Password                | `MAILTRAP_PASS`  | *(from inbox settings)*    | *(from API settings)*      |

4. Set `MAIL_SENDER_EMAIL` to a valid sender address (must match your verified domain in production).
5. Set `MAIL_SENDER_NAME` to `CarePing` (or any display name you prefer).

