const PORT = 3000

const mysql = require("mysql2/promise")
const pool = mysql.createPool({
    host: "localhost",
    port: 4000,
    user: "root",
    password: "root",
    database: "schedule",
})

const express = require("express")
const app = express()

app.use(express.urlencoded({ extended: true }));

app.set("view engine", "ejs")

app.get("/", async (req, res)=>{
    try {
        // const [rows] = await pool.query("SELECT * FROM events WHERE `end` > NOW() ORDER BY `start` ASC")
        const [rows] = await pool.query("SELECT * FROM events ORDER BY `start` ASC")
        console.log(rows)
        res.render("index", {events: rows})
    } catch (error) {
        console.error(error)
        res.status(500).send("Database error")
    }
})

app.post("/add-event", async (req, res)=>{
    try {
        const { name, description, start, end } = req.body;

        if (!name || !start || !end || end <= start) {
            return res.status(400).send('Invalid event information');
        }

        await pool.execute(
            `INSERT INTO events (name, description, start, end)
             VALUES (?, ?, ?, ?)`,
            [
                name,
                description || null,
                start.replace('T', ' ') + ':00',
                end.replace('T', ' ') + ':00'
            ]
        );

        res.redirect('/');

    } catch (error) {
        console.error(error);
        res.status(500).send('Could not create event');
    }
})

app.post("/delete-event/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validate event ID
        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).send("Invalid event ID");
        }

        // Delete event from database
        const [result] = await pool.execute(
            "DELETE FROM events WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).send("Event not found");
        }

        res.redirect("/");

    } catch (error) {
        console.error("Could not delete event:", error);
        res.status(500).send("Could not delete event");
    }
});

// Helper to format a MySQL DATETIME into the format required by datetime-local (YYYY-MM-DDTHH:mm)
function formatDatetimeLocal(dateInput) {
    const d = new Date(dateInput);
    const pad = (n) => String(n).padStart(2, '0');
    const year = d.getFullYear();
    const month = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// Route to render the Edit page
app.get("/edit-event/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).send("Invalid event ID");
        }

        const [rows] = await pool.execute("SELECT * FROM events WHERE id = ?", [id]);
        if (rows.length === 0) {
            return res.status(404).send("Event not found");
        }

        res.render("edit", { event: rows[0], formatDatetimeLocal });
    } catch (error) {
        console.error(error);
        res.status(500).send("Database error");
    }
});

// Route to handle the Edit form submission
app.post("/edit-event/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).send("Invalid event ID");
        }

        const { name, description, start, end } = req.body;

        if (!name || !start || !end || end <= start) {
            return res.status(400).send('Invalid event information');
        }

        const [result] = await pool.execute(
            `UPDATE events 
             SET name = ?, description = ?, start = ?, end = ? 
             WHERE id = ?`,
            [
                name,
                description || null,
                start.replace('T', ' ') + ':00',
                end.replace('T', ' ') + ':00',
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).send("Event not found");
        }

        res.redirect('/');
    } catch (error) {
        console.error("Could not update event:", error);
        res.status(500).send('Could not update event');
    }
});

app.listen(3000, () => {
    console.log("Server is running on http://localhost"+PORT+":")
})