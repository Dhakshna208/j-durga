# CarePing – Web-Based Elder Daily Check-In System

## 📁 Project Structure
- **/backend**: Server logic, database connection, and initialization.
  - `server.js`: Main API and Cron job logic.
  - `db.js`: Cloud MySQL connection using SSL.
  - `init_db.js`: Auto-initializer for cloud tables.
- **/public**: The frontend user interface.
  - `index.html`: Entry point & Role selection.
  - `elder/`: Parent's check-in interface.
  - `child/`: Child's monitoring dashboard.
- **/uploads**: Storage for well-being selfies.
- `.env`: System configuration (Mailtrap SMTP, DB credentials).
- `schema.sql`: Database table blueprints.

## 🚀 Quick Setup
1. **Requirements**: Node.js (v18+) installed on your machine.
2. **Clone & Install**: Clone this repo and run `npm install`.
3. **Configure**: Set up the Database and Email Service (see guides below).
4. **Initialize DB**: Run `node backend/init_db.js` to create tables on the cloud.
5. **Start**: Run `npm run dev` (runs both frontend & backend concurrently).
6. **Access**: Open `http://localhost:5000` in your browser.

---

## 🗄️ Database Connection Guide (Aiven Cloud MySQL)

CarePing uses a **cloud-hosted MySQL** database via [Aiven.io](https://aiven.io/) so the data is accessible from anywhere without local MySQL installation.

### Step-by-Step Setup

1. **Create an Aiven Account**
   - Go to [https://aiven.io/](https://aiven.io/) and sign up for a free account.

2. **Create a MySQL Service**
   - From the Aiven Console, click **Create Service**.
   - Select **MySQL** as the service type.
   - Choose the **Free (Hobbyist)** plan.
   - Pick any cloud region close to you and click **Create Service**.
   - Wait for the service status to change to **Running** (usually 1–2 minutes).

3. **Get Your Connection Credentials**
   - Click on your MySQL service to open its **Overview** page.
   - Under the **Connection Information** section, you'll find:
     - **Host** → `DB_HOST`
     - **Port** → `DB_PORT`
     - **User** → `DB_USER`
     - **Password** → `DB_PASS`
     - **Database Name** → `DB_NAME` (usually `defaultdb`)

4. **Update `.env` File**
   - Paste your credentials into the `.env` file:
   ```env
   # Cloud MySQL Credentials
   DB_HOST=your-service-name.aivencloud.com
   DB_PORT=25580
   DB_USER=avnadmin
   DB_PASS=your_password_here
   DB_NAME=defaultdb
   DB_SSL=true
   ```

5. **Initialize the Database**
   - Run the initializer script to create all required tables:
   ```bash
   node backend/init_db.js
   ```
   - This will auto-create the following tables on your cloud DB:
     - `children` — Caregiver accounts
     - `elders` — Elder (parent) profiles linked to a caregiver
     - `checkins` — Daily check-in records with mood & selfie
     - `reminders` — Scheduled reminders set by caregivers
     - `emergency_contacts` — Emergency contact list for each elder
   - It also inserts default test data (Elder: `elder@example.com` / PIN: `1234`).

> **Note:** SSL is enabled by default (`DB_SSL=true`) since Aiven requires encrypted connections. The app uses `rejectUnauthorized: false` to support Aiven's self-signed certificates.

---

## 📧 Email Service Connection Guide (Mailtrap.io)

CarePing uses **Mailtrap SMTP** via **Nodemailer** to send email notifications for missed check-ins, emergency alerts, and scheduled reminders.

### Step-by-Step Setup

1. **Create a Mailtrap Account**
   - Go to [https://mailtrap.io/](https://mailtrap.io/) and sign up for a free account.

2. **Choose Your Mode**

   | Mode | Best For | Host |
   |------|----------|------|
   | **Email Testing** (Sandbox) | Development & testing — emails are captured in your Mailtrap inbox, never actually delivered | `sandbox.smtp.mailtrap.io` |
   | **Email Sending** (Production) | Real delivery to actual recipients | `live.smtp.mailtrap.io` |

3. **Get SMTP Credentials**

   **For Email Testing (Recommended for development):**
   - Go to **Email Testing** → **Inboxes** → click on your inbox.
   - Click **Show Credentials** under the SMTP Settings tab.
   - Copy the **Username** and **Password**.

   **For Email Sending (Production):**
   - Go to **Email Sending** → **SMTP/API Settings**.
   - Copy the **Username** and **Password** (these are API tokens).
   - You must also **verify your sending domain** under Sending Domains.

4. **Update `.env` File**
   ```env
   # Mailtrap SMTP Credentials
   MAILTRAP_HOST=sandbox.smtp.mailtrap.io   # or live.smtp.mailtrap.io for production
   MAILTRAP_PORT=2525                        # or 587 for production
   MAILTRAP_USER=your_smtp_username
   MAILTRAP_PASS=your_smtp_password
   MAIL_SENDER_EMAIL=careping@yourdomain.com
   MAIL_SENDER_NAME=CarePing
   ```

5. **Verify It Works**
   - Start the server: `npm run dev`
   - Trigger an emergency alert or wait for a missed check-in.
   - **Testing mode**: Check your Mailtrap inbox at [https://mailtrap.io/inboxes](https://mailtrap.io/inboxes) to see captured emails.
   - **Production mode**: The email will be delivered to the actual recipient's inbox.

### Emails Sent by CarePing

| Trigger | Subject | Recipient |
|---------|---------|-----------|
| Elder presses Emergency button | `EMERGENCY ALERT: {Elder Name}` | Caregiver's email |
| Elder misses daily check-in (1hr grace) | `MISSED CHECK-IN: {Elder Name}` | Caregiver's email |
| Scheduled reminder time is reached | `Reminder for {Elder Name}` | Caregiver's email |

---

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript.
- **Backend**: Node.js, Express.js.
- **Database**: Cloud MySQL (Aiven).
- **Automation**: node-cron (for reminders & missed check-in monitoring).
- **Email**: Mailtrap SMTP via Nodemailer (for notifications & alerts).

