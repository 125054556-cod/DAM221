import React from 'react';
import { Alert } from 'react-native';
import { Screen, Header, Body, Card, T, M, Row, Btn, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, run, useData, hoy } from '../db';

export default function SolicitarServicio({ ir, user, params }) {
  const s = params.servicio;
  const [saldo] = useData(async () => (await one('SELECT saldo_creditos AS s FROM usuarios WHERE id_usuario = ?', [user.id_usuario])).s, []);
  if (!s) return <Screen><Header title="Solicitar servicio" /><Body><M>Elige un servicio desde el catálogo.</M><Btn label="Ir al catálogo" onPress={() => ir('Catalogo')} /></Body></Screen>;
  if (saldo === null) return <Cargando title="Solicitar servicio" />;
  const confirmar = async () => {
    if (saldo < s.horas_credito) return Alert.alert('Saldo insuficiente', `Necesitas ${s.horas_credito} h y tienes ${saldo} h.`);
    const rep = await q(`SELECT 1 FROM solicitudes WHERE id_servicio = ? AND id_solicitante = ? AND estatus = 'Pendiente'`, [s.id_servicio, user.id_usuario]);
    if (rep.length) return Alert.alert('Ya la enviaste', 'Esa solicitud sigue pendiente.');
    await run('INSERT INTO solicitudes (id_servicio, id_solicitante, fecha_solicitud, horas) VALUES (?,?,?,?)', [s.id_servicio, user.id_usuario, hoy(), s.horas_credito]);
    Alert.alert('Solicitud enviada', `${s.por} la revisará pronto.`);
    ir('Solicitudes');
  };
  return (
    <Screen>
      <Header title="Solicitar servicio" />
      <Body>
        <Card><M>Servicio seleccionado</M><T color={colors.primary}>{s.titulo}</T><M>Ofrecido por {s.por}</M></Card>
        <Card>
          <T>Detalles</T>
          <M>Categoría: {s.categoria}</M>
          <M>Duración: {s.horas_credito} h</M>
          <T color={colors.success} style={{ marginTop: 8 }}>Tu saldo: {saldo} h</T>
        </Card>
        <Card dark><T color={colors.textWhite}>¿Estás seguro?</T><M>Los créditos se descuentan cuando el intercambio se complete.</M></Card>
        <Row><Btn kind="ghost" label="Cancelar" onPress={() => ir('Catalogo')} /><Btn label="Enviar solicitud" onPress={confirmar} /></Row>
      </Body>
    </Screen>
  );
}
