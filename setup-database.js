
const mysql = require("mysql2/promise")

// Database connection pool
const pool = mysql.createPool({
    host: "localhost",
    port: 4000,
    user: "root",
    password: "root",
    database: "schedule",
})

// Create database tables
async function setupDatabase() {
    try {
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS events (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(128) NOT NULL,
                description TEXT,
                start DATETIME NOT NULL,
                end DATETIME NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    ON UPDATE CURRENT_TIMESTAMP,

                CONSTRAINT chk_event_dates
                CHECK (end > start)
            )
        `)

        console.log("Database tables initialized successfully!")

    } catch (error) {
        console.error("Database setup failed:", error)
        throw error
    }
}

setupDatabase()