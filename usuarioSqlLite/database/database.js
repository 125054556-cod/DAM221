import * as SQLite from 'expo-sqlite';

let db = null;
let inicializada = false;

export const initDatabase = async () => {
    if (!db) {
        db = await SQLite.openDatabaseAsync('usuarios.db');
    }
    if (!inicializada) {
        await db.execAsync(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            edad INTEGER NOT NULL
        );
        `);
        inicializada = true;
    }
    return db;
};

export const getDatabase = async () => {
    return await initDatabase();
};