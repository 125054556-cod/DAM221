import { getDatabase } from '../database/database';

export const crearUsuario = async (nombre, edad) => {
    const db = await getDatabase();
    const result = await db.runAsync(
        'INSERT INTO usuarios (nombre, edad) VALUES (?, ?);',
        [nombre, edad]
    );
    return result.lastInsertRowId;
};

export const obtenerUsuarios = async () => {
    const db = await getDatabase();
    return await db.getAllAsync('SELECT * FROM usuarios;');
};

export const obtenerUsuarioPorId = async (id) => {
    const db = await getDatabase();
    const filas = await db.getAllAsync('SELECT * FROM usuarios WHERE id = ?;', [id]);
    return filas[0];
};

export const actualizarUsuario = async (id, nombre, edad) => {
    const db = await getDatabase();
    const result = await db.runAsync(
        'UPDATE usuarios SET nombre = ?, edad = ? WHERE id = ?;',
        [nombre, edad, id]
    );
    return result.changes;
};

export const eliminarUsuario = async (id) => {
    const db = await getDatabase();
    const result = await db.runAsync(
        'DELETE FROM usuarios WHERE id = ?;',
        [id]
    );
    return result.changes;
};