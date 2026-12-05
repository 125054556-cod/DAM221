import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, Header, Body, Card, T, M, Row, Btn, Chips, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData } from '../db';

export default function Catalogo({ ir, user }) {
  const [cat, setCat] = useState(0);
  const [d] = useData(async () => ({
    cats: await q('SELECT * FROM categorias ORDER BY nombre'),
    lista: await q(
      `SELECT s.*, u.nombre AS por, h.nombre AS habilidad, c.nombre AS categoria, c.id_categoria
       FROM servicios s
       INNER JOIN usuarios u ON s.id_usuario = u.id_usuario
       INNER JOIN habilidades h ON s.id_habilidad = h.id_habilidad
       INNER JOIN categorias c ON h.id_categoria = c.id_categoria
       WHERE s.estatus = 'Validado' AND s.id_usuario <> ? AND u.estatus = 'Activo'`, [user.id_usuario]),
  }), []);
  if (!d) return <Cargando title="Servicios" />;
  const fav = async (s) => {
    await run('INSERT OR IGNORE INTO favoritos (id_usuario, id_servicio) VALUES (?,?)', [user.id_usuario, s.id_servicio]);
    Alert.alert('Guardado', `"${s.titulo}" está en tus favoritos.`);
  };
  const ver = d.lista.filter((s) => cat === 0 || s.id_categoria === cat);
  return (
    <Screen>
      <Header title="Servicios disponibles" />
      <Body>
        <Chips value={cat} onChange={setCat} items={[{ k: 0, label: 'Todas' }, ...d.cats.map((c) => ({ k: c.id_categoria, label: c.nombre }))]} />
        {ver.length === 0 && <M style={{ marginTop: 20 }}>No hay servicios en esta categoría todavía.</M>}
        {ver.map((s) => (
          <Card key={s.id_servicio} dark style={{ marginTop: 14 }}>
            <T color={colors.textWhite}>{s.titulo}</T>
            <M>Por {s.por} · {s.categoria} · {s.habilidad}</M>
            <M>{s.descripcion}</M>
            <T color={colors.success} style={{ marginTop: 4 }}>{s.horas_credito} h</T>
            <Row style={{ marginTop: 10 }}>
              <Btn label="Solicitar" onPress={() => ir('SolicitarServicio', { servicio: s })} />
              <Btn kind="ghost" label=" Favorito" onPress={() => fav(s)} />
            </Row>
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
