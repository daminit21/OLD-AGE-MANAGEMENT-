const express = require('express');
const mysql   = require('mysql2');
const cors    = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ─── MySQL Connection ────────────────────────────────────────────────────────
const db = mysql.createConnection({
  host:     'localhost',
  user:     'root',
  password: '',
  database: 'OldAgeHome'
});

db.connect(err => {
  if (err) {
    console.error('DB connection failed:', err);
    process.exit(1);
  }
  console.log('Connected to MySQL Database');
});

// ─── Root Health Check ───────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.send('Old Age Home API is running');
});

// ─── Login Endpoint ──────────────────────────────────────────────────────────
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.query(
    'SELECT * FROM users WHERE username = ? AND password = ?',
    [username, password],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (result.length > 0) {
        res.json({ success: true, message: 'Login successful!' });
      } else {
        res.json({ success: false, message: 'Invalid username or password' });
      }
    }
  );
});

// ─── Residents (Merged with Guardians) ────────────────────────────────────────
app.get('/residents', (req, res) => {
  db.query('SELECT * FROM Residance', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/residents/:id', (req, res) => {
  db.query('SELECT * FROM Residance WHERE Res_id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results.length) return res.status(404).json({ message: 'Resident not found' });
    res.json(results[0]);
  });
});

app.post('/residents', (req, res) => {
  const {
    Res_name, Date_of_birth, admission_date, gerder,
    guardian_name, relation, email, contact_no, address
  } = req.body;

  db.query(
    `INSERT INTO Residance (Res_name, Date_of_birth, admission_date, gerder,
                            guardian_name, relation, email, contact_no, address)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [Res_name, Date_of_birth, admission_date, gerder, guardian_name, relation, email, contact_no, address],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Resident added', insertId: result.insertId });
    }
  );
});

app.put('/residents/:id', (req, res) => {
  const {
    Res_name, Date_of_birth, admission_date, gerder,
    guardian_name, relation, email, contact_no, address
  } = req.body;

  db.query(
    `UPDATE Residance SET Res_name=?, Date_of_birth=?, admission_date=?, gerder=?,
                          guardian_name=?, relation=?, email=?, contact_no=?, address=?
     WHERE Res_id=?`,
    [Res_name, Date_of_birth, admission_date, gerder, guardian_name, relation, email, contact_no, address, req.params.id],
    err => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Resident updated' });
    }
  );
});

app.delete('/residents/:id', (req, res) => {
  db.query('DELETE FROM Residance WHERE Res_id=?', [req.params.id], err => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Resident deleted' });
  });
});


// ─── Staff Endpoints ─────────────────────────────────────────────────────────
app.get('/staff', (req, res) => {
  db.query(
    `SELECT sttaff_id AS id, s_name AS name, s_role AS role, s_contact AS contact,
            s_salary AS salary, join_date AS joinDate, shift AS shift
     FROM Staff`,
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});
app.get('/staff/:id', (req, res) => {
  db.query(
    `SELECT sttaff_id AS id, s_name AS name, s_role AS role, s_contact AS contact,
            s_salary AS salary, join_date AS joinDate, shift AS shift
     FROM Staff WHERE sttaff_id=?`,
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!results.length) return res.status(404).json({ message: 'Staff not found' });
      res.json(results[0]);
    }
  );
});
app.post('/staff', (req, res) => {
  const { id, name, role, contact, salary, joinDate, shift } = req.body;
  db.query(
    `INSERT INTO Staff (sttaff_id, s_name, s_role, s_contact, s_salary, join_date, shift)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, name, role, contact, salary, joinDate, shift],
    err => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Staff added' });
    }
  );
});
app.put('/staff/:id', (req, res) => {
  const { name, role, contact, salary, joinDate, shift } = req.body;
  db.query(
    `UPDATE Staff SET s_name=?, s_role=?, s_contact=?, s_salary=?, join_date=?, shift=? WHERE sttaff_id=?`,
    [name, role, contact, salary, joinDate, shift, req.params.id],
    err => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Staff updated' });
    }
  );
});
app.delete('/staff/:id', (req, res) => {
  db.query('DELETE FROM Staff WHERE sttaff_id=?', [req.params.id], err => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Staff deleted' });
  });
});

// ─── Room Endpoints ──────────────────────────────────────────────────────────
// ─── Room Endpoints ──────────────────────────────────────────────────────────

// Get all rooms
app.get('/room', (req, res) => {
  db.query(
    `SELECT room_no AS roomNumber, room_capacity AS capacity, current_occ AS currentOccupancy, Res_id AS residentId
     FROM Room`,
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// Get a specific room by room number
app.get('/room/:room_no', (req, res) => {
  db.query(
    `SELECT room_no AS roomNumber, room_capacity AS capacity, current_occ AS currentOccupancy, Res_id AS residentId
     FROM Room WHERE room_no = ?`,
    [req.params.room_no],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!results.length) return res.status(404).json({ message: 'Room not found' });
      res.json(results[0]);
    }
  );
});

// Add a new room
app.post('/room', (req, res) => {
  const { roomNumber, capacity, currentOccupancy, residentId } = req.body;

  const safeResidentId = residentId ? residentId : null;

  db.query(
    `INSERT INTO Room (room_no, room_capacity, current_occ, Res_id) VALUES (?, ?, ?, ?)`,
    [roomNumber, capacity, currentOccupancy, safeResidentId],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Insert failed. Check Res_id or duplicate room_no.' });
      }
      res.json({ message: 'Room added successfully' });
    }
  );
});

// Update a room by room number
app.put('/room/:room_no', (req, res) => {
  const { capacity, currentOccupancy, residentId } = req.body;
  db.query(
    `UPDATE Room SET room_capacity = ?, current_occ = ?, Res_id = ? WHERE room_no = ?`,
    [capacity, currentOccupancy, residentId, req.params.room_no],
    err => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Room updated successfully' });
    }
  );
});

// Delete a room by room number
app.delete('/room/:room_no', (req, res) => {
  db.query('DELETE FROM Room WHERE room_no = ?', [req.params.room_no], err => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Room deleted successfully' });
  });
});
// Medical Records

// Get all medical records
app.get('/medical', (req, res) => {
  db.query('SELECT * FROM medical_record', (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
  });
});

// Add a new medical record
app.post('/medical', (req, res) => {
  const { record_id, doctor_name, perviou_checkup, next_checkup, disease, Res_id } = req.body;
  db.query(
      'INSERT INTO medical_record (record_id, doctor_name, perviou_checkup, next_checkup, disease, Res_id) VALUES (?, ?, ?, ?, ?, ?)',
      [record_id, doctor_name, perviou_checkup, next_checkup, disease, Res_id],
      (err, result) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json({ message: 'Medical record added successfully!' });
      }
  );
});

// Update an existing medical record
app.put('/medical/:id', (req, res) => {
  const { doctor_name, perviou_checkup, next_checkup, disease, Res_id } = req.body;
  db.query(
      'UPDATE medical_record SET doctor_name = ?, perviou_checkup = ?, next_checkup = ?, disease = ?, Res_id = ? WHERE record_id = ?',
      [doctor_name, perviou_checkup, next_checkup, disease, Res_id, req.params.id],
      (err, result) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json({ message: 'Medical record updated successfully!' });
      }
  );
});

// Delete a medical record
app.delete('/medical/:id', (req, res) => {
  db.query('DELETE FROM medical_record WHERE record_id = ?', [req.params.id], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Medical record deleted successfully!' });
  });
});

app.get('/managers', (req, res) => {
  db.query('SELECT * FROM Manager', (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json(result);
  });
});

// Get single manager by ID
app.get('/managers/:id', (req, res) => {
  db.query('SELECT * FROM Manager WHERE Manager_id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.length === 0) return res.status(404).json({ message: "Manager not found" });
    res.json(result[0]);
  });
});

// Add new manager
app.post('/managers', (req, res) => {
  const { Manager_id, Man_Name, e_mail, contact } = req.body;
  db.query('INSERT INTO Manager VALUES (?, ?, ?, ?)', [Manager_id, Man_Name, e_mail, contact], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: "Manager added successfully!" });
  });
});

// Update manager
app.put('/managers/:id', (req, res) => {
  const { Man_Name, e_mail, contact } = req.body;
  db.query(
    'UPDATE Manager SET Man_Name = ?, e_mail = ?, contact = ? WHERE Manager_id = ?',
    [Man_Name, e_mail, contact, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "Manager updated successfully!" });
    }
  );
});

// Delete manager
app.delete('/managers/:id', (req, res) => {
  db.query('DELETE FROM Manager WHERE Manager_id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: "Manager deleted successfully!" });
  });
});



const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
