const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const multer = require("multer");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// ================= ROOT (IMPORTANT FIX) =================
app.get("/", (req, res) => {
  res.send("Backend running successfully");
});

// ================= DB CONNECTION =================
const db = mysql.createConnection({
  host: "mysql-26c138b0-sarakhan100706-649d.f.aivencloud.com",
  port: 21852,
  user: "avnadmin",
  password: process.env.DB_PASSWORD,,
  database: "defaultdb",
  ssl: { rejectUnauthorized: false }
});

db.connect((err) => {
  if (err) {
    console.log("DB ERROR:", err);
  } else {
    console.log("MySQL Connected");
  }
});

// ================= REGISTER =================
app.post("/register", (req, res) => {
  const { name, email, password, role, department, year_of_study } = req.body;

  const sql = `
    INSERT INTO users (name, email, password, role, department, year_of_study)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [name, email, password, role, department, year_of_study], (err) => {
    if (err) {
      console.log(err);

      if (err.code === "ER_DUP_ENTRY") {
        res.send("Email already exists");
      } else {
        res.send("Server error");
      }
    } else {
      res.send("User registered successfully");
    }
  });
});

// ================= LOGIN =================
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  // First check if the email exists
  db.query(
    "SELECT * FROM users WHERE email=?",
    [email],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.send("Server error");
      }

      if (result.length === 0) {
        return res.send("User not found. Please register first.");
      }

      // Email exists, now check password
      if (result[0].password === password) {
        res.send("Login successful");
      } else {
        res.send("Invalid password");
      }
    }
  );
});

// ================= MARKETPLACE =================

// ADD ITEM
app.post("/add-item", (req, res) => {

    const {
        name,
        action,
        price,
        condition,
        posted_by
    } = req.body;

    const sql = `
        INSERT INTO marketplace
        (item_name, action_type, price, item_condition, posted_by)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, action, price, condition, posted_by],
        (err) => {

            if (err) {
                console.log(err);
                res.send("Error adding item");
            }
            else {
                res.send("Item added successfully");
            }

        }
    );

});


// GET ALL ITEMS
app.get("/items", (req, res) => {

    const sql = `
        SELECT
            id,
            item_name,
            action_type,
            price,
            item_condition,
            posted_by
        FROM marketplace
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            res.send([]);
        }
        else {
            res.send(result);
        }

    });

});

// ================= FILE UPLOAD =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({ storage });

// ================= NOTES =================
app.post("/upload-note", upload.single("file"), (req, res) => {
  const { title, course, semester, uploaded_by } = req.body;
  const file = req.file.filename;

  db.query(
    "INSERT INTO notes (title, course, semester, file, uploaded_by) VALUES (?, ?, ?, ?, ?)",
    [title, course, semester, file, uploaded_by],
    (err) => {
      if (err) {
        console.log(err);
        res.send("Error uploading note");
      } else {
        res.send("Note uploaded successfully");
      }
    }
  );
});

app.get("/notes", (req, res) => {
  db.query("SELECT * FROM notes", (err, result) => {
    if (err) res.send([]);
    else res.send(result);
  });
});

// ================= DOUBTS =================

// ================= DOUBTS =================

// POST DOUBT
app.post("/add-doubt", (req, res) => {

  const { question, course, asked_by } = req.body;

  db.query(
    "INSERT INTO doubts (question, course, asked_by) VALUES (?, ?, ?)",
    [question, course, asked_by],
    (err) => {

      if (err) {
        console.log(err);
        res.send("Error adding doubt");
      } else {
        res.send("Doubt posted successfully");
      }

    }
  );

});

// GET ALL DOUBTS
app.get("/doubts", (req, res) => {

  db.query(
    "SELECT * FROM doubts ORDER BY id DESC",
    (err, result) => {

      if (err) {
        console.log(err);
        res.send([]);
      } else {
        res.send(result);
      }

    }
  );

});

// ANSWER DOUBT
app.post("/answer-doubt", (req, res) => {

  const { id, answer } = req.body;

  db.query(
    "SELECT asked_by, question FROM doubts WHERE id=?",
    [id],
    (err, result) => {

      if (err || result.length === 0) {
        return res.send("Error finding doubt");
      }

      const username = result[0].asked_by;
      const question = result[0].question;

      db.query(
        "UPDATE doubts SET answer=? WHERE id=?",
        [answer, id],
        (err2) => {

          if (err2) {
            return res.send("Error saving answer");
          }

          const message = `Your doubt "${question}" has been answered.`;

          db.query(
            "INSERT INTO notifications (username, message) VALUES (?, ?)",
            [username, message],
            (err3) => {

              if (err3) {
                console.log(err3);
              }

              res.send("Answer submitted");

            }
          );

        }
      );

    }
  );

});
// ================= GET NOTIFICATIONS =================
// ================= GET NOTIFICATIONS =================
app.get("/notifications/:username", (req, res) => {

    const username = req.params.username;

    db.query(
        "SELECT * FROM notifications WHERE username=? AND is_read=FALSE ORDER BY created_at DESC",
        [username],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.send([]);
            } 
                res.send(result);

        }
    );

});


// ================= MARK NOTIFICATIONS AS READ =================
app.post("/notifications/read", (req, res) => {

    const { username } = req.body;

    db.query(
        "UPDATE notifications SET is_read = TRUE WHERE username=?",
        [username],
        (err) => {

            if (err) {
                console.log(err);
                return res.send("Error");
            }

            res.send("Updated");

        }
    );

});
// ================= MARKETPLACE REQUEST =================
app.post("/marketplace-request", (req, res) => {

    const { itemId, buyerName, action } = req.body;

    // Find the owner and item name
    db.query(
        "SELECT posted_by, item_name FROM marketplace WHERE id=?",
        [itemId],
        (err, result) => {

            if (err || result.length === 0) {
                return res.send("Item not found");
            }

            const owner = result[0].posted_by;
            const item = result[0].item_name;

            const message = `${buyerName} wants to ${action.toLowerCase()} your item "${item}".`;

            db.query(
                "INSERT INTO notifications (username, message) VALUES (?, ?)",
                [owner, message],
                (err2) => {

                    if (err2) {
                        console.log(err2);
                        return res.send("Error");
                    }

                    res.send("Request sent successfully");

                }
            );

        }
    );

});
// ================= START SERVER =================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("Server running on port 5000");
});
