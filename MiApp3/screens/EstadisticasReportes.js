import React, { useState } from 'react';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Stat, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, useData } from '../db';

export default function EstadisticasReportes() {
  const [tab, setTab] = useState('Abierto');
  const [d] = useData(async () => ({
    usuarios: (await one(`SELECT COUNT(*) AS n FROM usuarios`)).n,
    servicios: (await one(`SELECT COUNT(*) AS n FROM servicios WHERE estatus = 'Validado'`)).n,
    inter: (await one(`SELECT COUNT(*) AS n FROM intercambios WHERE estatus = 'Completado'`)).n,
    prom: (await one(`SELECT ROUND(AVG(puntuacion),1) AS p FROM calificaciones`)).p,
    top: await q(`SELECT u.nombre, ROUND(AVG(c.puntuacion),1) AS p, COUNT(*) AS n FROM calificaciones c INNER JOIN usuarios u ON u.id_usuario = c.id_evaluado GROUP BY u.id_usuario ORDER BY p DESC LIMIT 3`),
    pedidos: await q(`SELECT s.titulo, COUNT(*) AS n FROM solicitudes sol INNER JOIN servicios s ON sol.id_servicio = s.id_servicio GROUP BY s.id_servicio ORDER BY n DESC LIMIT 3`),
    reportes: await q(`SELECT r.*, b.nombre AS contra FROM reportes r INNER JOIN usuarios b ON r.id_usuario_reportado = b.id_usuario`),
  }), []);
  if (!d) return <Cargando admin title="Informes y reportes" />;
  return (
    <Screen>
      <Header admin title="Informes y reportes" />
      <Body>
        <Row style={{ flexWrap: 'wrap' }}>
          <Stat value={d.usuarios} label="Usuarios" color={colors.primary} />
          <Stat value={d.servicios} label="Servicios activos" color={colors.warning} />
          <Stat value={d.inter} label="Intercambios completados" color={colors.success} />
          <Stat value={d.prom ?? '-'} label="Calificación promedio" color={colors.warning} />
        </Row>
        <T color={colors.textWhite} style={{ marginBottom: 8 }}>Mejor calificados</T>
        {d.top.map((t, i) => <Card key={i}><Row><T>{t.nombre}</T><T color={colors.warning}>{t.p} ({t.n})</T></Row></Card>)}
        <T color={colors.textWhite} style={{ marginVertical: 8 }}>Servicios más solicitados</T>
        {d.pedidos.map((t, i) => <Card key={i}><Row><T>{t.titulo}</T><T color={colors.primary}>{t.n}</T></Row></Card>)}
      </Body>
      <Tabs items={['Abierto', 'En revisión', 'Resuelto']} active={tab} onChange={setTab} />
      <Body>
        {d.reportes.filter((r) => r.estatus === tab).map((r) => (
          <Card key={r.id_reporte} dark><T color={colors.textWhite}>{r.motivo}</T><M>Contra {r.contra} · {r.fecha}</M></Card>
        ))}
        {d.reportes.filter((r) => r.estatus === tab).length === 0 && <M>Sin reportes en este estatus.</M>}
      </Body>
    </Screen>
  );
}
