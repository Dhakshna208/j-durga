import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import cron from 'node-cron';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import pool from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure we find the .env file at the root
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
app.use(cors());
app.use(express.json());

// Fixed relative paths because server.js is now in /backend
app.use(express.static(path.join(__dirname, '../public')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

const storage = multer.diskStorage({
    destination: path.join(__dirname, '../uploads/'),
    filename: (req, file, cb) => {
        cb(null, 'selfie-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Mailtrap SMTP transporter
const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: parseInt(process.env.MAILTRAP_PORT) || 587,
    auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASS
    }
});

async function sendNotification(toEmail, subject, text) {
    if (!process.env.MAILTRAP_USER || !process.env.MAILTRAP_PASS) {
        console.warn('Mailtrap credentials missing. Notification skipped:', subject);
        return;
    }
    try {
        const info = await transporter.sendMail({
            from: `"${process.env.MAIL_SENDER_NAME}" <${process.env.MAIL_SENDER_EMAIL}>`,
            to: toEmail,
            subject: subject,
            text: text
        });
        console.log('Mailtrap Result: Message sent, ID:', info.messageId);
    } catch (error) {
        console.error('Mailtrap Error:', error);
    }
}

// Elder Login
app.post('/api/elder/login', async (req, res) => {
    const { email, pin } = req.body;
    try {
        const [rows] = await pool.query('SELECT * FROM elders WHERE email = ? AND pin = ?', [email, pin]);
        if (rows.length > 0) {
            res.json({ success: true, elder: rows[0] });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Elder Check-in
app.post('/api/elder/checkin', upload.single('selfie'), async (req, res) => {
    const { elder_id, mood } = req.body;
    const selfie_url = req.file ? `/uploads/${req.file.filename}` : null;
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = now.toTimeString().split(' ')[0];

    try {
        await pool.query(
            'INSERT INTO checkins (elder_id, mood, selfie_url, checkin_date, checkin_time) VALUES (?, ?, ?, ?, ?)',
            [elder_id, mood, selfie_url, date, time]
        );
        res.json({ success: true, message: 'Check-in successful' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/elder/emergency', async (req, res) => {
    const { elder_id } = req.body;
    try {
        const [elders] = await pool.query('SELECT e.name, c.email FROM elders e JOIN children c ON e.child_id = c.id WHERE e.id = ?', [elder_id]);
        if (elders.length > 0) {
            const { name, email } = elders[0];
            await sendNotification(email, `EMERGENCY ALERT: ${name}`, `Your parent ${name} has triggered an emergency alert! Please check on them immediately.`);
            res.json({ success: true });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/elder/reminders/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM reminders WHERE elder_id = ? AND is_sent = 0', [req.params.id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json(error);
    }
});

app.get('/api/elder/contacts/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM emergency_contacts WHERE elder_id = ?', [req.params.id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json(error);
    }
});

app.get('/api/child/status/:id', async (req, res) => {
    try {
        const [elder] = await pool.query('SELECT * FROM elders WHERE child_id = ?', [req.params.id]);
        if (elder.length === 0) return res.status(404).json({ message: 'No elder found' });

        const [checkins] = await pool.query('SELECT * FROM checkins WHERE elder_id = ? ORDER BY id DESC LIMIT 1', [elder[0].id]);
        const [history] = await pool.query('SELECT * FROM checkins WHERE elder_id = ? ORDER BY id DESC', [elder[0].id]);

        res.json({ elder: elder[0], lastCheckin: checkins[0], history });
    } catch (error) {
        res.status(500).json(error);
    }
});

app.post('/api/child/reminders', async (req, res) => {
    const { elder_id, message, reminder_time } = req.body;
    try {
        await pool.query('INSERT INTO reminders (elder_id, message, reminder_time) VALUES (?, ?, ?)', [elder_id, message, reminder_time]);
        res.json({ success: true });
    } catch (error) { res.status(500).json(error); }
});

app.delete('/api/child/reminders/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM reminders WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) { res.status(500).json(error); }
});

app.post('/api/child/contacts', async (req, res) => {
    const { elder_id, name, phone, email } = req.body;
    try {
        await pool.query('INSERT INTO emergency_contacts (elder_id, name, phone, email) VALUES (?, ?, ?, ?)', [elder_id, name, phone, email]);
        res.json({ success: true });
    } catch (error) { res.status(500).json(error); }
});

app.delete('/api/child/contacts/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM emergency_contacts WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) { res.status(500).json(error); }
});

// Update Elder Settings (by Child)
app.patch('/api/child/elder/:id', async (req, res) => {
    const { name, email, pin } = req.body;
    try {
        await pool.query('UPDATE elders SET name = ?, email = ?, pin = ? WHERE id = ?', [name, email, pin, req.params.id]);
        res.json({ success: true });
    } catch (error) { res.status(500).json(error); }
});

cron.schedule('* * * * *', async () => {
    const nowTime = new Date().toTimeString().split(' ')[0].slice(0, 5);
    try {
        const [reminders] = await pool.query(`
            SELECT r.*, e.name as elder_name, c.email as child_email 
            FROM reminders r 
            JOIN elders e ON r.elder_id = e.id 
            JOIN children c ON e.child_id = c.id 
            WHERE DATE_FORMAT(r.reminder_time, '%H:%i') = ? AND r.is_sent = 0
        `, [nowTime]);

        for (const r of reminders) {
            await sendNotification(r.child_email, `Reminder for ${r.elder_name}`, `Scheduled Reminder: ${r.message}`);
        }
    } catch (error) { console.error('Reminder Cron Error:', error); }
});

cron.schedule('0 * * * *', async () => {
    console.log('Running Missed Check-in Monitor...');
    const [elders] = await pool.query('SELECT e.*, c.email as child_email FROM elders e JOIN children c ON e.child_id = c.id');
    const today = new Date().toISOString().split('T')[0];

    for (const elder of elders) {
        const [checkin] = await pool.query('SELECT * FROM checkins WHERE elder_id = ? AND checkin_date = ?', [elder.id, today]);
        const now = new Date();
        const checkinThreshold = new Date();
        const [h, m, s] = elder.checkin_time.split(':');
        checkinThreshold.setHours(h, m, s);
        checkinThreshold.setHours(checkinThreshold.getHours() + 1);

        if (checkin.length === 0 && now > checkinThreshold) {
            await sendNotification(elder.child_email, `MISSED CHECK-IN: ${elder.name}`, `Your parent ${elder.name} has missed their daily check-in.`);
        }
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`CarePing Backend running on port ${PORT}`));
