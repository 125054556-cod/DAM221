import React, { useState } from 'react';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Btn, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData, hoy } from '../db';

const color = { Aceptada: colors.success, Pendiente: colors.warning, Rechazada: colors.danger, Cancelada: colors.textMuted };

export default function Solicitudes({ ir, user }) {
  const [tab, setTab] = useState('Enviadas');
  const [lista, recargar] = useData(() => q(
    `SELECT sol.*, s.titulo, u.nombre AS otro
     FROM solicitudes sol
     INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
     INNER JOIN usuarios u ON u.id_usuario = ${tab === 'Enviadas' ? 's.id_usuario' : 'sol.id_solicitante'}
     WHERE ${tab === 'Enviadas' ? 'sol.id_solicitante' : 's.id_usuario'} = ?
     ORDER BY sol.id_solicitud DESC`, [user.id_usuario]), [tab]);
  const estado = async (id, e) => { await run('UPDATE solicitudes SET estatus = ? WHERE id_solicitud = ?', [e, id]); recargar(); };
  const aceptar = async (x) => {
    await estado(x.id_solicitud, 'Aceptada');
    await run(`INSERT INTO intercambios (id_solicitud, fecha_intercambio, horas_realizadas) VALUES (?,?,?)`, [x.id_solicitud, hoy(), x.horas]);
  };
  return (
    <Screen>
      <Header title="Solicitudes" />
      <Tabs items={['Enviadas', 'Recibidas']} active={tab} onChange={setTab} />
      <Body>
        {!lista && <Cargando title="Solicitudes" />}
        {lista && lista.length === 0 && <M style={{ marginTop: 20 }}>Aquí aparecerán tus solicitudes {tab.toLowerCase()}.</M>}
        {lista && lista.map((x) => (
          <Card key={x.id_solicitud} dark style={{ marginTop: 12 }}>
            <Row><T color={colors.textWhite}>{x.titulo}</T><T color={color[x.estatus]}>{x.estatus}</T></Row>
            <M>{tab === 'Enviadas' ? 'Pedido a' : 'Solicitado por'} {x.otro} · {x.horas} h · {x.fecha_solicitud}</M>
            {x.estatus === 'Pendiente' && tab === 'Enviadas' && <Row style={{ marginTop: 10 }}><Btn kind="danger" label="Cancelar solicitud" onPress={() => estado(x.id_solicitud, 'Cancelada')} /></Row>}
            {x.estatus === 'Pendiente' && tab === 'Recibidas' && (
              <Row style={{ marginTop: 10 }}>
                <Btn kind="success" label="Aceptar" onPress={() => aceptar(x)} />
                <Btn kind="danger" label="Rechazar" onPress={() => estado(x.id_solicitud, 'Rechazada')} />
              </Row>
            )}
            {x.estatus === 'Aceptada' && <Row style={{ marginTop: 10 }}><Btn kind="success" label="Ver intercambio" onPress={() => ir('IntercambioCreditos')} /></Row>}
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
