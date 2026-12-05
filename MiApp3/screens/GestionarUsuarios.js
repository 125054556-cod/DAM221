import React, { useState } from 'react';
import { Text, Alert } from 'react-native';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Btn, Field, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, run, useData, hoy } from '../db';

const vacio = { id_usuario: null, nombre: '', correo: '', rol: 'Usuario', estatus: 'Activo' };

export default function GestionarUsuarios() {
  const [tab, setTab] = useState('Activos');
  const [f, setF] = useState(null);
  const [lista, recargar] = useData(() => q('SELECT * FROM usuarios ORDER BY id_usuario'), []);
  if (!lista) return <Cargando admin title="Gestionar usuarios" />;
  const ver = lista.filter((u) => tab === 'Todos' || (tab === 'Activos' ? u.estatus === 'Activo' : u.estatus === 'Suspendido'));
  const guardar = async () => {
    if (!f.nombre || !f.correo) return Alert.alert('Faltan datos', 'Nombre y correo son obligatorios.');
    try {
      if (f.id_usuario) await run('UPDATE usuarios SET nombre=?, correo=?, rol=?, estatus=? WHERE id_usuario=?', [f.nombre, f.correo.toLowerCase(), f.rol, f.estatus, f.id_usuario]);
      else await run('INSERT INTO usuarios (nombre, correo, contrasena, rol, estatus, fecha_registro) VALUES (?,?,?,?,?,?)', [f.nombre, f.correo.toLowerCase(), '123456', f.rol, f.estatus, hoy()]);
      setF(null); recargar();
    } catch (e) { Alert.alert('No se pudo guardar', 'Ese correo ya está registrado.'); }
  };
  const borrar = (u) => Alert.alert('Eliminar usuario', `¿Eliminar a ${u.nombre}?`, [
    { text: 'Cancelar' },
    { text: 'Eliminar', style: 'destructive', onPress: async () => {
      const uso = await one('SELECT (SELECT COUNT(*) FROM servicios WHERE id_usuario=?) + (SELECT COUNT(*) FROM solicitudes WHERE id_solicitante=?) AS n', [u.id_usuario, u.id_usuario]);
      if (uso.n > 0) return Alert.alert('No se puede eliminar', 'Tiene servicios o solicitudes. Mejor márcalo como Suspendido.');
      await run('DELETE FROM creditos WHERE id_usuario=?', [u.id_usuario]);
      await run('DELETE FROM favoritos WHERE id_usuario=?', [u.id_usuario]);
      await run('DELETE FROM usuarios WHERE id_usuario=?', [u.id_usuario]);
      recargar();
    } },
  ]);
  const Opc = ({ k, vals }) => (
    <Row>{vals.map((v) => <Btn key={v} kind={f[k] === v ? 'primary' : 'ghost'} label={v} onPress={() => setF({ ...f, [k]: v })} />)}</Row>
  );
  return (
    <Screen>
      <Header admin title="Gestionar usuarios" />
      <Tabs items={['Activos', 'Inactivos', 'Todos']} active={tab} onChange={setTab} />
      <Body>
        {f ? (
          <>
            <T color={colors.textWhite} style={{ marginTop: 12 }}>{f.id_usuario ? 'Editar usuario' : 'Nuevo usuario'}</T>
            <Field label="Nombre" value={f.nombre} onChangeText={(v) => setF({ ...f, nombre: v })} />
            <Field label="Correo" autoCapitalize="none" value={f.correo} onChangeText={(v) => setF({ ...f, correo: v })} />
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 14, marginBottom: 6 }}>Rol</Text>
            <Opc k="rol" vals={['Usuario', 'Administrador']} />
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 14, marginBottom: 6 }}>Estatus</Text>
            <Opc k="estatus" vals={['Activo', 'Suspendido']} />
            {!f.id_usuario && <M style={{ marginTop: 12 }}>La contraseña inicial será 123456.</M>}
            <Row style={{ marginTop: 22 }}><Btn kind="ghost" label="Cancelar" onPress={() => setF(null)} /><Btn kind="success" label="Guardar" onPress={guardar} /></Row>
          </>
        ) : (
          <>
            <Row style={{ marginVertical: 12 }}><Btn label="+ Nuevo usuario" onPress={() => setF(vacio)} /></Row>
            {ver.map((u) => (
              <Card key={u.id_usuario} dark>
                <Row><T color={colors.textWhite}>{u.nombre}</T><T color={u.estatus === 'Activo' ? colors.success : colors.danger}>{u.estatus}</T></Row>
                <M>{u.correo} · {u.rol} · {u.saldo_creditos} h</M>
                <Row style={{ marginTop: 10 }}><Btn kind="ghost" label="Editar" onPress={() => setF(u)} /><Btn kind="danger" label="Eliminar" onPress={() => borrar(u)} /></Row>
              </Card>
            ))}
          </>
        )}
      </Body>
    </Screen>
  );
}
