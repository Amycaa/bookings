const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

const conn = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'bookings'
});

// 1. GET /api/hotels – összes hotel + tulajdonos neve, ABC sorrendben
app.get('/api/hotels', (req, res) => {
    const sql = `
        SELECT h.id, h.city, h.name, h.description, h.stars,
               h.image AS hotel_image, h.owner_email,
               c.first_name, c.last_name,
               c.image AS owner_image
        FROM hotels h
        JOIN customers c ON h.owner_email = c.email
        ORDER BY h.name ASC`;
    conn.query(sql, (err, results) => {
        if (err) {
            console.error('Error:', err);
            return res.status(500).json({ error: 'Hiba a hotelek lekérdezésében' });
        }
        res.json(results);
    });
});

// 2. GET /api/bookings/by-hotel/:hotel_id – egy hotel összes foglalása + vendég adatok
app.get('/api/bookings/by-hotel/:hotel_id', (req, res) => {
    const { hotel_id } = req.params;
    const sql = `
        SELECT b.customer_email, b.hotel_id, b.start_date, b.end_date,
               b.adults, b.children, b.boylovers,
               c.first_name, c.last_name,
               c.image AS customer_image
        FROM bookings b
        JOIN customers c ON b.customer_email = c.email
        WHERE b.hotel_id = ?
        ORDER BY b.start_date ASC`;
    conn.query(sql, [hotel_id], (err, results) => {
        if (err) {
            console.error('Error:', err);
            return res.status(500).json({ error: 'Hiba a foglalások lekérdezésében' });
        }
        res.json(results);
    });
});

// 3. GET /api/bookings/by-search/:search_word – keresés vendég neve, hotel neve vagy leírása alapján
app.get('/api/bookings/by-search/:search_word', (req, res) => {
    const word = `%${req.params.search_word}%`;
    const sql = `
        SELECT b.customer_email, c.first_name, c.last_name,
               c.image AS customer_image,
               b.hotel_id, h.name, b.start_date, b.end_date,
               b.adults, b.children, b.boylovers
        FROM bookings b
        JOIN customers c ON b.customer_email = c.email
        JOIN hotels h ON b.hotel_id = h.id
        WHERE CONCAT(c.first_name, ' ', c.last_name) LIKE ?
           OR h.name LIKE ?
           OR h.description LIKE ?
        ORDER BY c.last_name ASC`;
    conn.query(sql, [word, word, word], (err, results) => {
        if (err) {
            console.error('Error:', err);
            return res.status(500).json({ error: 'Hiba a keresésben' });
        }
        res.json(results);
    });
});

// 4. PUT /api/booking – foglalás idejének módosítása
// Body: { customer_email, hotel_id, start_date?, end_date?, adults?, children?, boylovers? }
app.put('/api/booking', (req, res) => {
    const { customer_email, hotel_id, start_date, end_date, adults, children, boylovers } = req.body;

    if (!customer_email || !hotel_id) {
        return res.status(400).json({ error: 'customer_email és hotel_id megadása kötelező' });
    }

    const fields = [];
    const values = [];

    if (start_date !== undefined) { fields.push('start_date = ?'); values.push(start_date); }
    if (end_date !== undefined)   { fields.push('end_date = ?');   values.push(end_date); }
    if (adults !== undefined)     { fields.push('adults = ?');     values.push(adults); }
    if (children !== undefined)   { fields.push('children = ?');   values.push(children); }
    if (boylovers !== undefined)  { fields.push('boylovers = ?');  values.push(boylovers); }

    if (fields.length === 0) {
        return res.status(400).json({ error: 'Nincs módosítandó adat' });
    }

    values.push(customer_email, hotel_id);
    const sql = `UPDATE bookings SET ${fields.join(', ')} WHERE customer_email = ? AND hotel_id = ?`;

    conn.query(sql, values, (err, results) => {
        if (err) {
            console.error('Error:', err);
            return res.status(500).json({ error: 'Hiba a foglalás módosításában' });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Nem található ilyen foglalás' });
        }
        res.json({ message: 'Sikeresen módosítva.', affectedRows: results.affectedRows });
    });
});

// 5. POST /api/customer – új vendég felvétele
// Body: { email, first_name, last_name, phone?, birthday?, image? }
app.post('/api/customer', (req, res) => {
    const { email, first_name, last_name, phone, birthday, image } = req.body;
    if (!email || !first_name || !last_name) {
        return res.status(400).json({ error: 'email, first_name és last_name megadása kötelező' });
    }
    const sql = 'INSERT INTO customers (email, first_name, last_name, phone, birthday, image) VALUES (?, ?, ?, ?, ?, ?)';
    conn.query(sql, [email, first_name, last_name, phone || null, birthday || null, image || null], (err, results) => {
        if (err) {
            console.error('Error:', err);
            return res.status(500).json({ error: 'Hiba a vendég felvételében' });
        }
        res.status(201).json({ message: 'Vendég sikeresen felvéve.', email });
    });
});

// 6. POST /api/booking – új foglalás
// Body: { customer_email, hotel_id, start_date, end_date, adults?, children?, boylovers? }
app.post('/api/booking', (req, res) => {
    const { customer_email, hotel_id, start_date, end_date, adults, children, boylovers } = req.body;
    if (!customer_email || !hotel_id || !start_date || !end_date) {
        return res.status(400).json({ error: 'customer_email, hotel_id, start_date, end_date megadása kötelező' });
    }
    const sql = 'INSERT INTO bookings (customer_email, hotel_id, start_date, end_date, adults, children, boylovers) VALUES (?, ?, ?, ?, ?, ?, ?)';
    conn.query(sql, [customer_email, hotel_id, start_date, end_date, adults || 1, children || 0, boylovers || 0], (err, results) => {
        if (err) {
            console.error('Error:', err);
            return res.status(500).json({ error: 'Hiba a foglalás felvételében' });
        }
        res.status(201).json({ message: 'Foglalás sikeresen felvéve.' });
    });
});

// 7. GET /api/bookings/from/:from_date/to/:to_date – felnőttek, gyerekek, fiúszeretők összesítve két dátum között
app.get('/api/bookings/from/:from_date/to/:to_date', (req, res) => {
    const { from_date, to_date } = req.params;
    const sql = `
        SELECT
            SUM(adults)    AS adults,
            SUM(children)  AS children,
            SUM(boylovers) AS boylovers
        FROM bookings
        WHERE start_date <= ? AND end_date >= ?`;
    conn.query(sql, [to_date, from_date], (err, results) => {
        if (err) {
            console.error('Error:', err);
            return res.status(500).json({ error: 'Hiba a dátum-szűrésben' });
        }
        res.json(results[0]);
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Szerver fut: http://localhost:${PORT}`);
});
