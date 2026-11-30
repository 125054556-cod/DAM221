import {crearUsuario,obtenerUsuarios,obtenerUsuarioPorId,actualizarUsuario,eliminarUsuario,} from '../repositories/usuarioRepository';

const validarDatos = (nombre, edad) => {
    if (!nombre || nombre.trim() === '') {
        throw new Error('El nombre no puede estar vacío.');
    }
const edadNumero = Number(edad);
    if (!edad || isNaN(edadNumero) || !Number.isInteger(edadNumero) || edadNumero <= 0) {
        throw new Error('La edad debe ser mayor a 0');
    }
};

export const registrarUsuario = async (nombre, edad) => {
    validarDatos(nombre, edad);
    return await crearUsuario(nombre.trim(), Number(edad));
};

export const listarUsuarios = async () => {
    return await obtenerUsuarios();
};

export const buscarUsuarioPorId = async (id) => {
    if (!id) throw new Error('ID no válido.');
    return await obtenerUsuarioPorId(Number(id));
};

export const editarUsuario = async (id, nombre, edad) => {
    if (!id) throw new Error('ID no válido.');
    validarDatos(nombre, edad);
    return await actualizarUsuario(Number(id), nombre.trim(), Number(edad));
};

export const borrarUsuario = async (id) => {
    if (!id) throw new Error('ID no válido.');
    return await eliminarUsuario(Number(id));
};