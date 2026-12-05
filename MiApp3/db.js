import * as SQLite from 'expo-sqlite';
import { useState, useEffect, useCallback } from 'react';

export const hoy = () => new Date().toISOString().slice(0, 10);

const SCHEMA = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS usuarios (id_usuario INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, correo TEXT NOT NULL UNIQUE, contrasena TEXT NOT NULL, telefono TEXT, rol TEXT NOT NULL DEFAULT 'Usuario', saldo_creditos REAL NOT NULL DEFAULT 2, estatus TEXT NOT NULL DEFAULT 'Activo', fecha_registro TEXT);
CREATE TABLE IF NOT EXISTS categorias (id_categoria INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS habilidades (id_habilidad INTEGER PRIMARY KEY AUTOINCREMENT, id_categoria INTEGER NOT NULL REFERENCES categorias(id_categoria), nombre TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS servicios (id_servicio INTEGER PRIMARY KEY AUTOINCREMENT, id_usuario INTEGER NOT NULL REFERENCES usuarios(id_usuario), id_habilidad INTEGER NOT NULL REFERENCES habilidades(id_habilidad), titulo TEXT NOT NULL, descripcion TEXT, horas_credito REAL NOT NULL, estatus TEXT NOT NULL DEFAULT 'Pendiente');
CREATE TABLE IF NOT EXISTS solicitudes (id_solicitud INTEGER PRIMARY KEY AUTOINCREMENT, id_servicio INTEGER NOT NULL REFERENCES servicios(id_servicio), id_solicitante INTEGER NOT NULL REFERENCES usuarios(id_usuario), fecha_solicitud TEXT, horas REAL NOT NULL, estatus TEXT NOT NULL DEFAULT 'Pendiente');
CREATE TABLE IF NOT EXISTS intercambios (id_intercambio INTEGER PRIMARY KEY AUTOINCREMENT, id_solicitud INTEGER NOT NULL UNIQUE REFERENCES solicitudes(id_solicitud), fecha_intercambio TEXT, horas_realizadas REAL NOT NULL, estatus TEXT NOT NULL DEFAULT 'En proceso');
CREATE TABLE IF NOT EXISTS creditos (id_credito INTEGER PRIMARY KEY AUTOINCREMENT, id_usuario INTEGER NOT NULL REFERENCES usuarios(id_usuario), id_intercambio INTEGER, tipo TEXT NOT NULL, cantidad REAL NOT NULL, fecha TEXT);
CREATE TABLE IF NOT EXISTS calificaciones (id_calificacion INTEGER PRIMARY KEY AUTOINCREMENT, id_intercambio INTEGER NOT NULL, id_evaluador INTEGER NOT NULL, id_evaluado INTEGER NOT NULL, puntuacion INTEGER NOT NULL CHECK (puntuacion BETWEEN 1 AND 5), comentario TEXT, fecha TEXT);
CREATE TABLE IF NOT EXISTS favoritos (id_favorito INTEGER PRIMARY KEY AUTOINCREMENT, id_usuario INTEGER NOT NULL, id_servicio INTEGER NOT NULL, UNIQUE (id_usuario, id_servicio));
CREATE TABLE IF NOT EXISTS reportes (id_reporte INTEGER PRIMARY KEY AUTOINCREMENT, id_reportante INTEGER NOT NULL, id_usuario_reportado INTEGER NOT NULL, id_servicio INTEGER, motivo TEXT NOT NULL, estatus TEXT NOT NULL DEFAULT 'Abierto', fecha TEXT);
`;

let _db = null;
export async function db() {
  if (_db) return _db;
  const d = await SQLite.openDatabaseAsync('banco_tiempo.db');
  await d.execAsync(SCHEMA);
  _db = d;
  return d;
}
export const q = async (sql, p = []) => (await db()).getAllAsync(sql, p);
export const one = async (sql, p = []) => (await db()).getFirstAsync(sql, p);
export const run = async (sql, p = []) => (await db()).runAsync(sql, p);

export function useData(fn, deps = []) {
  const [d, setD] = useState(null);
  const load = useCallback(() => { fn().then(setD).catch((e) => console.log(e)); }, deps);
  useEffect(() => { load(); }, [load]);
  return [d, load];
}

export async function completarIntercambio(id) {
  const d = await db();
  const i = await d.getFirstAsync(
      `SELECT i.estatus, i.horas_realizadas AS horas, sol.id_solicitante AS sol, s.id_usuario AS prest
      FROM intercambios i
      JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud
      JOIN servicios s ON sol.id_servicio = s.id_servicio
      WHERE i.id_intercambio = ?`, [id]);
  if (!i || i.estatus !== 'En proceso') return 'intercambio en proceso';
  const u = await d.getFirstAsync('SELECT saldo_creditos FROM usuarios WHERE id_usuario = ?', [i.sol]);
  if (u.saldo_creditos < i.horas) return 'Saldo de créditos insuficiente';
  await d.withTransactionAsync(async () => {
    await d.runAsync('UPDATE usuarios SET saldo_creditos = saldo_creditos - ? WHERE id_usuario = ?', [i.horas, i.sol]);
    await d.runAsync('UPDATE usuarios SET saldo_creditos = saldo_creditos + ? WHERE id_usuario = ?', [i.horas, i.prest]);
    await d.runAsync(`INSERT INTO creditos (id_usuario, id_intercambio, tipo, cantidad, fecha) VALUES (?,?,'Gastado',?,?),(?,?,'Ganado',?,?)`,
      [i.sol, id, i.horas, hoy(), i.prest, id, i.horas, hoy()]);
    await d.runAsync(`UPDATE intercambios SET estatus = 'Completado' WHERE id_intercambio = ?`, [id]);
  });
  return 'ok';
}