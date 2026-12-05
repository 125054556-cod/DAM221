import React from 'react';
import { Screen, Header, Body, Card, T, M, Row, Btn, Stat, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, useData } from '../db';

export default function Perfil({ ir, user, salir }) {
  const id = user.id_usuario;
  const [d] = useData(async () => ({
    u: await one('SELECT * FROM usuarios WHERE id_usuario = ?', [id]),
    prom: (await one('SELECT ROUND(AVG(puntuacion),1) AS p FROM calificaciones WHERE id_evaluado = ?', [id])).p,
    hechos: (await one(`SELECT COUNT(*) AS n FROM intercambios i INNER JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud INNER JOIN servicios s ON sol.id_servicio = s.id_servicio WHERE i.estatus = 'Completado' AND (sol.id_solicitante = ? OR s.id_usuario = ?)`, [id, id])).n,
    servs: await q('SELECT titulo, horas_credito, estatus FROM servicios WHERE id_usuario = ?', [id]),
  }), []);
  if (!d) return <Cargando title="Mi perfil" />;
  return (
    <Screen>
      <Header title="Mi perfil" />
      <Body>
        <T color={colors.textWhite}>{d.u.nombre}</T>
        <M>{d.u.correo} · Miembro desde {d.u.fecha_registro}</M>
        <Row style={{ flexWrap: 'wrap', marginTop: 15 }}>
          <Stat value={d.prom ?? '-'} label="Calificación" color={colors.warning} />
          <Stat value={d.hechos} label="Intercambios" color={colors.success} />
          <Stat value={`${d.u.saldo_creditos} h`} label="Saldo" color={colors.primary} />
        </Row>
        <Card>
          <T>Servicios que ofreces</T>
          {d.servs.length === 0 && <M>Aún no registras ninguno.</M>}
          {d.servs.map((s, i) => <M key={i}>{s.titulo} ({s.horas_credito} h) · {s.estatus}</M>)}
          <Row style={{ marginTop: 10 }}><Btn kind="ghost" label="+ Agregar servicio" onPress={() => ir('RegistrarServicio')} /></Row>
        </Card>
        <Row style={{ marginBottom: 10 }}><Btn kind="ghost" label="Favoritos" onPress={() => ir('Favoritos')} /><Btn kind="ghost" label="Calificaciones" onPress={() => ir('Calificaciones')} /></Row>
        <Row><Btn kind="danger" label="Reportar" onPress={() => ir('ReportarQueja')} /><Btn kind="danger" label="Cerrar sesión" onPress={salir} /></Row>
      </Body>
    </Screen>
  );
}
