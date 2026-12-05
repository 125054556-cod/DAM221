import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Btn, Field, Chips, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData } from '../db';

export default function GestionarCatalogo() {
  const [tab, setTab] = useState('Categorías');
  const [nombre, setNombre] = useState('');
  const [cat, setCat] = useState(null);
  const [edit, setEdit] = useState(null);
  const [d, recargar] = useData(async () => ({
    cats: await q('SELECT c.*, (SELECT COUNT(*) FROM habilidades h WHERE h.id_categoria = c.id_categoria) AS n FROM categorias c ORDER BY nombre'),
    habs: await q('SELECT h.*, c.nombre AS categoria, (SELECT COUNT(*) FROM servicios s WHERE s.id_habilidad = h.id_habilidad) AS n FROM habilidades h INNER JOIN categorias c ON h.id_categoria = c.id_categoria ORDER BY c.nombre'),
  }), []);
  if (!d) return <Cargando admin title="Categorías y habilidades" />;
  const esCat = tab === 'Categorías';
  const limpiar = () => { setNombre(''); setEdit(null); recargar(); };
  const guardar = async () => {
    if (!nombre.trim()) return;
    try {
      if (esCat) edit ? await run('UPDATE categorias SET nombre=? WHERE id_categoria=?', [nombre, edit]) : await run('INSERT INTO categorias (nombre) VALUES (?)', [nombre]);
      else {
        const c = cat || d.cats[0].id_categoria;
        edit ? await run('UPDATE habilidades SET nombre=?, id_categoria=? WHERE id_habilidad=?', [nombre, c, edit]) : await run('INSERT INTO habilidades (id_categoria, nombre) VALUES (?,?)', [c, nombre]);
      }
      limpiar();
    } catch (e) { Alert.alert('No se pudo guardar', 'Ese nombre ya existe.'); }
  };
  const borrar = async (x) => {
    if (x.n > 0) return Alert.alert('No se puede eliminar', esCat ? 'Tiene habilidades asociadas.' : 'Tiene servicios asociados.');
    await run(esCat ? 'DELETE FROM categorias WHERE id_categoria=?' : 'DELETE FROM habilidades WHERE id_habilidad=?', [esCat ? x.id_categoria : x.id_habilidad]);
    recargar();
  };
  const lista = esCat ? d.cats : d.habs;
  return (
    <Screen>
      <Header admin title="Categorías y habilidades" />
      <Tabs items={['Categorías', 'Habilidades']} active={tab} onChange={(t) => { setTab(t); setNombre(''); setEdit(null); }} />
      <Body>
        <Field label={`${edit ? 'Editar' : 'Nueva'} ${esCat ? 'categoría' : 'habilidad'}`} value={nombre} onChangeText={setNombre} />
        {!esCat && <><M style={{ marginTop: 12, marginBottom: 8 }}>Categoría</M><Chips value={cat || d.cats[0].id_categoria} onChange={setCat} items={d.cats.map((c) => ({ k: c.id_categoria, label: c.nombre }))} /></>}
        <Row style={{ marginVertical: 14 }}>
          {edit && <Btn kind="ghost" label="Cancelar" onPress={limpiar} />}
          <Btn label={edit ? 'Guardar cambios' : 'Agregar'} onPress={guardar} />
        </Row>
        {lista.map((x) => (
          <Card key={esCat ? x.id_categoria : x.id_habilidad} dark>
            <T color={colors.textWhite}>{x.nombre}</T>
            <M>{esCat ? `${x.n} habilidades` : `${x.categoria} · ${x.n} servicios`}</M>
            <Row style={{ marginTop: 8 }}>
              <Btn kind="ghost" label="Editar" onPress={() => { setEdit(esCat ? x.id_categoria : x.id_habilidad); setNombre(x.nombre); if (!esCat) setCat(x.id_categoria); }} />
              <Btn kind="danger" label="Eliminar" onPress={() => borrar(x)} />
            </Row>
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
