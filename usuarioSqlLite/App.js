import React, { useState, useEffect } from 'react';
import { initDatabase } from './database/database';

import AltaUsuariosScreen from './screens/AltaUsuariosScreen';
import ConsultaUsuariosScreen from './screens/ConsultaUsuariosScreen';

export default function App() {
  const [dbLista, setDbLista] = useState(false);

  useEffect(() => {
    const iniciar = async () => {
      try {
        await initDatabase();
        setDbLista(true);
      } catch (error) {
        console.error('Error al crear la tabla:', error);
      }
    };
    iniciar();
  }, []);

  if (!dbLista) return null;

  return (
    <AltaUsuariosScreen></AltaUsuariosScreen>
  );
}