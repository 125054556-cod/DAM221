import React from 'react';
import { Alert } from 'react-native';
import { Screen, Header, Body, Card, T, M, Row, Btn, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, run, useData, completarIntercambio } from '../db';

const col = { Bono: colors.primary, Ganado: colors.success, Gastado: colors.danger };

export default function IntercambioCreditos({ ir, user }) {
  const id = user.id_usuario;
  const [d, recargar] = useData(async () => ({
    saldo: (await one('SELECT saldo_creditos AS s FROM usuarios WHERE id_usuario = ?', [id])).s,
    inter: await q(
      `SELECT i.*, s.titulo, sol.id_solicitante, s.id_usuario AS prestador, us.nombre AS nsol, up.nombre AS nprest
       FROM intercambios i
       INNER JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud
       INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
       INNER JOIN usuarios us ON us.id_usuario = sol.id_solicitante
       INNER JOIN usuarios up ON up.id_usuario = s.id_usuario
       WHERE sol.id_solicitante = ? OR s.id_usuario = ? ORDER BY i.id_intercambio DESC`, [id, id]),
    hist: await q('SELECT * FROM creditos WHERE id_usuario = ? ORDER BY id_credito DESC LIMIT 10', [id]),
  }), []);
  if (!d) return <Cargando title="Intercambios" />;
  const completar = async (x) => {
    const r = await completarIntercambio(x.id_intercambio);
    Alert.alert(r === 'ok' ? 'Intercambio completado' : 'No se pudo completar', r === 'ok' ? 'Los créditos ya se movieron.' : r);
    recargar();
  };
  const cancelar = async (x) => { await run(`UPDATE intercambios SET estatus = 'Cancelado' WHERE id_intercambio = ?`, [x.id_intercambio]); recargar(); };
  return (
    <Screen>
      <Header title="Intercambio de créditos" />
      <Body>
        <Card><M>Tu saldo actual</M><T color={colors.primary} style={{ fontSize: 28 }}>{d.saldo} h</T></Card>
        <T color={colors.textWhite} style={{ marginVertical: 8 }}>Mis intercambios</T>
        {d.inter.length === 0 && <M>Todavía no tienes intercambios.</M>}
        {d.inter.map((x) => {
          const soyCliente = x.id_solicitante === id;
          return (
            <Card key={x.id_intercambio} dark>
              <Row><T color={colors.textWhite}>{x.titulo}</T><T color={x.estatus === 'Completado' ? colors.success : x.estatus === 'Cancelado' ? colors.danger : colors.warning}>{x.estatus}</T></Row>
              <M>{soyCliente ? `Con ${x.nprest}` : `Para ${x.nsol}`} · {x.horas_realizadas} h</M>
              {x.estatus === 'En proceso' && (
                <Row style={{ marginTop: 10 }}>
                  {soyCliente ? <Btn kind="success" label="Completar" onPress={() => completar(x)} /> : <M>Esperando que el solicitante lo complete</M>}
                  <Btn kind="danger" label="Cancelar" onPress={() => cancelar(x)} />
                </Row>
              )}
              {x.estatus === 'Completado' && <Row style={{ marginTop: 10 }}><Btn kind="ghost" label="Calificar" onPress={() => ir('Calificaciones', { id: x.id_intercambio })} /></Row>}
            </Card>
          );
        })}
        <T color={colors.textWhite} style={{ marginVertical: 8 }}>Historial de créditos</T>
        {d.hist.map((h) => (
          <Card key={h.id_credito}><Row><T color={col[h.tipo]}>{h.tipo}</T><T color={col[h.tipo]}>{h.tipo === 'Gastado' ? '-' : '+'}{h.cantidad} h</T></Row><M>{h.fecha}</M></Card>
        ))}
      </Body>
    </Screen>
  );
}
