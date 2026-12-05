import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { Screen, Body, Field, Btn, M } from '../components';
import { colors } from '../theme';
import { q } from '../db';

export default function IniciarSesion({ ir, entrar }) {
  const [correo, setCorreo] = useState('');
  const [pass, setPass] = useState('');
  const login = async () => {
    const r = await q('SELECT * FROM usuarios WHERE correo = ? AND contrasena = ?', [correo.trim().toLowerCase(), pass]);
    if (!r.length) return Alert.alert('Datos incorrectos', 'Revisa tu correo y contraseña');
    if (r[0].estatus !== 'Activo') return Alert.alert('Cuenta suspendida', 'Habla con el administrador');
    entrar(r[0]);
  };
  return (
    <Screen>
      <Body>
        <View style={{ alignItems: 'center', marginTop: 50, marginBottom: 25 }}>
          <Text style={{ color: colors.textWhite, fontSize: 30, fontWeight: 'bold' }}>TC</Text>
          <Text style={{ color: colors.textMuted }}>Banco de Tiempo y Talento</Text>
        </View>
        <Text style={{ color: colors.textWhite, fontSize: 20 }}>Bienvenido</Text>
        <Field label="Correo" keyboardType="email-address" autoCapitalize="none" value={correo} onChangeText={setCorreo} />
        <Field label="Contraseña" secureTextEntry value={pass} onChangeText={setPass} />
        <View style={{ marginTop: 25, flexDirection: 'row' }}><Btn label="iniciar sesion" onPress={login} /></View>
        <View style={{ marginTop: 12, flexDirection: 'row' }}><Btn kind="ghost" label="Crear cuenta" onPress={() => ir('CrearCuenta')} /></View>
        <M style={{ marginTop: 20 }}>Pruebas: alain@upq.edu.mx (administrador) o jose@upq.edu.mx (usuario) Contraseña: 123456</M>
      </Body>
    </Screen>
  );
}
