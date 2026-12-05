import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Btn, Field, Stars, Chips, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData, hoy } from '../db';

export default function Calificaciones({ user, params }) {
  const me = user.id_usuario;
  const [tab, setTab] = useState(params.id ? 'Calificar' : 'Recibidas');
  const [sel, setSel] = useState(params.id || null);
  const [n, setN] = useState(0);
  const [com, setCom] = useState('');
  const [d, recargar] = useData(async () => ({
    recibidas: await q(
      `SELECT c.*, u.nombre AS de FROM calificaciones c INNER JOIN usuarios u ON u.id_usuario = c.id_evaluador
       WHERE c.id_evaluado = ? ORDER BY c.id_calificacion DESC`, [me]),
    pend: await q(
      `SELECT i.id_intercambio, s.titulo, sol.id_solicitante, s.id_usuario AS prest, us.nombre AS nsol, up.nombre AS nprest
       FROM intercambios i
       INNER JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud
       INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
       INNER JOIN usuarios us ON us.id_usuario = sol.id_solicitante
       INNER JOIN usuarios up ON up.id_usuario = s.id_usuario
       WHERE i.estatus = 'Completado' AND (sol.id_solicitante = ? OR s.id_usuario = ?)
       AND NOT EXISTS (SELECT 1 FROM calificaciones c WHERE c.id_intercambio = i.id_intercambio AND c.id_evaluador = ?)`, [me, me, me]),
  }), []);
  if (!d) return <Cargando title="Calificaciones" />;
  const prom = d.recibidas.length ? (d.recibidas.reduce((a, c) => a + c.puntuacion, 0) / d.recibidas.length).toFixed(1) : '-';
  const enviar = async () => {
    const x = d.pend.find((p) => p.id_intercambio === sel);
    if (!x || !n) return Alert.alert('Falta algo', 'Elige el intercambio y las estrellas.');
    const evaluado = x.id_solicitante === me ? x.prest : x.id_solicitante;
    await run('INSERT INTO calificaciones (id_intercambio, id_evaluador, id_evaluado, puntuacion, comentario, fecha) VALUES (?,?,?,?,?,?)', [sel, me, evaluado, n, com, hoy()]);
    setSel(null); setN(0); setCom(''); setTab('Recibidas'); recargar();
    Alert.alert('Gracias', 'Tu calificación quedó guardada.');
  };
  return (
    <Screen>
      <Header title="Calificaciones" />
      <Tabs items={['Recibidas', 'Calificar']} active={tab} onChange={setTab} />
      <Body>
        {tab === 'Recibidas' ? (
          <>
            <Card style={{ marginTop: 12 }}><M>Tu promedio</M><T color={colors.warning} style={{ fontSize: 26 }}>{prom} / 5</T></Card>
            {d.recibidas.length === 0 && <M>Aún no te han calificado.</M>}
            {d.recibidas.map((r) => (
              <Card key={r.id_calificacion} dark>
                <Row><T color={colors.textWhite}>{r.de}</T><Stars n={r.puntuacion} /></Row>
                <M>{r.comentario}</M>
              </Card>
            ))}
          </>
        ) : d.pend.length === 0 ? (
          <M style={{ marginTop: 20 }}>No tienes intercambios completados por calificar.</M>
        ) : (
          <>
            <M style={{ marginTop: 14, marginBottom: 8 }}>Intercambio a calificar</M>
            <Chips value={sel} onChange={setSel} items={d.pend.map((p) => ({ k: p.id_intercambio, label: `${p.titulo} · ${p.id_solicitante === me ? p.nprest : p.nsol}` }))} />
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 16, marginBottom: 8 }}>Tu puntuación</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <TouchableOpacity key={i} onPress={() => setN(i)}><Text style={{ fontSize: 34, color: i <= n ? colors.warning : colors.border }}>★</Text></TouchableOpacity>
              ))}
            </View>
            <Field label="Comentario" multiline value={com} onChangeText={setCom} style={{ height: 90 }} />
            <Row style={{ marginTop: 20 }}><Btn label="Enviar calificación" onPress={enviar} /></Row>
          </>
        )}
      </Body>
    </Screen>
  );
}
