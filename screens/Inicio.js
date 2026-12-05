import React from 'react';
import { Screen, Header, Body, Card, T, M, Row, Btn, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, useData } from '../db';

export default function Inicio({ ir, user }) {
  const [d] = useData(async () => ({
    saldo: (await one('SELECT saldo_creditos AS s FROM usuarios WHERE id_usuario = ?', [user.id_usuario])).s,
    movs: await q('SELECT tipo, cantidad, fecha FROM creditos WHERE id_usuario = ? ORDER BY id_credito DESC LIMIT 5', [user.id_usuario]),
  }), []);
  if (!d) return <Cargando title="Inicio" />;
  return (
    <Screen>
      <Header title={`Bienvenido, ${user.nombre}`} />
      <Body>
        <Card><M>Créditos disponibles</M><T color={colors.primary} style={{ fontSize: 26 }}>{d.saldo} h</T></Card>
        <Row style={{ marginBottom: 12 }}><Btn label="Explorar servicios" onPress={() => ir('Catalogo')} /><Btn label="Favoritos" onPress={() => ir('Favoritos')} /></Row>
        <Row style={{ marginBottom: 12 }}><Btn label="Intercambios" onPress={() => ir('IntercambioCreditos')} /><Btn label="Calificaciones" onPress={() => ir('Calificaciones')} /></Row>
        <Row style={{ marginBottom: 20 }}><Btn label="Ofrecer servicio" onPress={() => ir('RegistrarServicio')} /><Btn kind="danger" label="Reportar" onPress={() => ir('ReportarQueja')} /></Row>
        <T color={colors.textWhite} style={{ marginBottom: 10 }}>Últimas transacciones</T>
        {d.movs.map((m, i) => (
          <Card key={i}>
            <Row><T>{m.tipo}</T><T color={m.tipo === 'Gastado' ? colors.danger : colors.success}>{m.tipo === 'Gastado' ? '-' : '+'}{m.cantidad} h</T></Row>
            <M>{m.fecha}</M>
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
