import React from 'react';
import { Screen, Header, Body, Card, T, Row, Btn, Stat, Cargando } from '../components';
import { colors } from '../theme';
import { one, useData } from '../db';

export default function PanelAdmin({ ir, salir }) {
  const [d] = useData(async () => ({
    usuarios: (await one(`SELECT COUNT(*) AS n FROM usuarios WHERE rol = 'Usuario'`)).n,
    inter: (await one(`SELECT COUNT(*) AS n FROM intercambios WHERE estatus = 'Completado'`)).n,
    porValidar: (await one(`SELECT COUNT(*) AS n FROM servicios WHERE estatus = 'Pendiente'`)).n,
    quejas: (await one(`SELECT COUNT(*) AS n FROM reportes WHERE estatus <> 'Resuelto'`)).n,
  }), []);
  if (!d) return <Cargando admin title="Panel de administrador" />;
  return (
    <Screen>
      <Header admin title="Panel de administrador" />
      <Body>
        <Row style={{ flexWrap: 'wrap' }}>
          <Stat value={d.usuarios} label="Usuarios" color={colors.primary} />
          <Stat value={d.inter} label="Intercambios completados" color={colors.success} />
        </Row>
        <Row style={{ marginBottom: 12 }}><Btn label="Usuarios" onPress={() => ir('GestionarUsuarios')} /><Btn label="Catálogo" onPress={() => ir('GestionarCatalogo')} /></Row>
        <Row style={{ marginBottom: 20 }}><Btn label="Informes" onPress={() => ir('EstadisticasReportes')} /><Btn kind="danger" label="Cerrar sesión" onPress={salir} /></Row>
        <Card><T>{d.porValidar} servicios por validar</T></Card>
        <Card><T>{d.quejas} reportes sin resolver</T></Card>
      </Body>
    </Screen>
  );
}
