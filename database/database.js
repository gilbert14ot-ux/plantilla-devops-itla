const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbDirectory = __dirname;
const dbPath = path.join(dbDirectory, 'tasks.db');

// Crear la carpeta si no existe
if (!fs.existsSync(dbDirectory)) {
    fs.mkdirSync(dbDirectory, { recursive: true });
}

// Función para crear conexiones a SQLite
function createDatabase(filename = dbPath) {
    const db = new Database(filename);

    db.exec(`
        CREATE TABLE IF NOT EXISTS tareas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            completada INTEGER NOT NULL DEFAULT 0,
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    return db;
}

// Conexión principal
const db = createDatabase();

module.exports = { db, createDatabase };
