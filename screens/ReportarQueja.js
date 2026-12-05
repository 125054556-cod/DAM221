import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, Header, Body, Row, Btn, Field, Chips, M, Cargando } from '../components';
import { q, run, useData, hoy } from '../db';

export default function ReportarQueja({ ir, user }) {
  const [quien, setQuien] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [us] = useData(() => q('SELECT id_usuario, nombre FROM usuarios WHERE id_usuario <> ? AND rol = ?', [user.id_usuario, 'Usuario']), []);
  if (!us) return <Cargando title="Reportar queja" />;
  const enviar = async () => {
    if (!quien || !motivo.trim()) return Alert.alert('Faltan datos', 'Elige a quién reportas y cuenta qué pasó.');
    await run('INSERT INTO reportes (id_reportante, id_usuario_reportado, motivo, fecha) VALUES (?,?,?,?)', [user.id_usuario, quien, motivo.trim(), hoy()]);
    Alert.alert('Queja enviada', 'Un administrador la va a revisar.');
    ir('Inicio');
  };
  return (
    <Screen>
      <Header title="Reportar queja" />
      <Body>
        <M style={{ marginBottom: 8 }}>Usuario reportado</M>
        <Chips value={quien} onChange={setQuien} items={us.map((u) => ({ k: u.id_usuario, label: u.nombre }))} />
        <Field label="¿Qué pasó?" multiline value={motivo} onChangeText={setMotivo} style={{ height: 110 }} />
        <Row style={{ marginTop: 25 }}><Btn kind="ghost" label="Cancelar" onPress={() => ir('Inicio')} /><Btn kind="danger" label="Enviar queja" onPress={enviar} /></Row>
      </Body>
    </Screen>
  );
}
