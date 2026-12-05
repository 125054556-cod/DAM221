import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, Header, Body, Card, T, M, Row, Btn, Field, Chips, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData } from '../db';

export default function RegistrarServicio({ ir, user }) {
  const [f, setF] = useState({ titulo: '', descripcion: '', horas: '', hab: null });
  const [habs] = useData(() => q('SELECT h.*, c.nombre AS categoria FROM habilidades h INNER JOIN categorias c ON h.id_categoria = c.id_categoria ORDER BY c.nombre'), []);
  if (!habs) return <Cargando title="Registrar servicio" />;
  const guardar = async () => {
    const h = parseFloat(f.horas);
    if (!f.titulo || !f.hab || !(h > 0)) return Alert.alert('Faltan datos', 'Pon título, habilidad y horas (mayor a 0).');
    await run('INSERT INTO servicios (id_usuario, id_habilidad, titulo, descripcion, horas_credito) VALUES (?,?,?,?,?)', [user.id_usuario, f.hab, f.titulo, f.descripcion, h]);
    Alert.alert('Servicio registrado', 'Un administrador lo validará antes de publicarlo.');
    ir('Perfil');
  };
  return (
    <Screen>
      <Header title="Registrar servicio" />
      <Body>
        <Field label="Título del servicio" value={f.titulo} onChangeText={(v) => setF({ ...f, titulo: v })} />
        <Field label="Descripción" value={f.descripcion} onChangeText={(v) => setF({ ...f, descripcion: v })} />
        <Field label="Duración (horas)" keyboardType="numeric" value={f.horas} onChangeText={(v) => setF({ ...f, horas: v })} />
        <M style={{ marginTop: 14, marginBottom: 8 }}>Habilidad</M>
        <Chips value={f.hab} onChange={(k) => setF({ ...f, hab: k })} items={habs.map((h) => ({ k: h.id_habilidad, label: `${h.categoria}: ${h.nombre}` }))} />
        <Card dark style={{ marginTop: 20 }}><T color={colors.textWhite}>¿Estás seguro?</T><M>Recibirás los créditos cuando completes el servicio.</M></Card>
        <Row><Btn kind="ghost" label="Cancelar" onPress={() => ir('Perfil')} /><Btn label="Registrar" onPress={guardar} /></Row>
      </Body>
    </Screen>
  );
}
