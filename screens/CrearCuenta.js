import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { Screen, Header, Body, Field, Btn } from '../components';
import { q, run, hoy } from '../db';

export default function CrearCuenta({ ir }) {
  const [f, setF] = useState({ nombre: '', telefono: '', correo: '', pass: '', pass2: '' });
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const crear = async () => {
    const correo = f.correo.trim().toLowerCase();
    if (!f.nombre || !correo || !f.pass) return Alert.alert('Faltan datos', 'Llena nombre, correo y contraseña.');
    if (f.pass !== f.pass2) return Alert.alert('Contraseñas incorrectas', 'deben coincidir');
    if ((await q('SELECT 1 FROM usuarios WHERE correo = ?', [correo])).length) return Alert.alert('Correo repetido', 'Ya existe una cuenta con ese correo.');
    const r = await run('INSERT INTO usuarios (nombre, correo, contrasena, telefono, fecha_registro) VALUES (?,?,?,?,?)', [f.nombre, correo, f.pass, f.telefono, hoy()]);
    await run(`INSERT INTO creditos (id_usuario, tipo, cantidad, fecha) VALUES (?, 'Bono', 2, ?)`, [r.lastInsertRowId, hoy()]);
    Alert.alert('Cuenta creada', 'Ya puedes iniciar sesión. Te dimos 2 créditos de bienvenida.');
    ir('IniciarSesion');
  };
  return (
    <Screen>
      <Header title="Crear cuenta" />
      <Body>
        <Field label="Nombre completo" value={f.nombre} onChangeText={set('nombre')} />
        <Field label="Teléfono" keyboardType="phone-pad" value={f.telefono} onChangeText={set('telefono')} />
        <Field label="Correo" keyboardType="email-address" autoCapitalize="none" value={f.correo} onChangeText={set('correo')} />
        <Field label="Contraseña" secureTextEntry value={f.pass} onChangeText={set('pass')} />
        <Field label="Confirmar contraseña" secureTextEntry value={f.pass2} onChangeText={set('pass2')} />
        <View style={{ marginTop: 25, flexDirection: 'row', gap: 10 }}>
          <Btn kind="ghost" label="Volver" onPress={() => ir('IniciarSesion')} />
          <Btn label="Crear cuenta" onPress={crear} />
        </View>
      </Body>
    </Screen>
  );
}
