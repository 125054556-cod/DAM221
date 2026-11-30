import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { listarUsuarios } from '../services/usuariosServices';

export default function ConsultaUsuariosScreen() {
  const [usuarios, setUsuarios] = useState([]);
  const router = useRouter();

  const cargarUsuarios = async () => {
    try {
      const lista = await listarUsuarios();
      setUsuarios(lista);
    } catch (error) {
      console.error('Error', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargarUsuarios();
    }, [])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Lista de Usuarios</Text>

      <FlatList
        data={usuarios}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <Text style={styles.vacio}>No hay usuarios registrados.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: '/detalle',
                params: {
                  id: item.id,
                  nombre: item.nombre,
                  edad: item.edad,
                },
              })
            }
          >
            <Text style={styles.nombre}>{item.nombre}</Text>
            <Text style={styles.edad}>Edad: {item.edad} años</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 20,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 18,
  },
  vacio: {
    textAlign: 'center',
    color: '#6B7280',
    marginTop: 40,
    fontSize: 15,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  nombre: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 4,
  },
  edad: {
    fontSize: 14,
    color: '#6B7280',
  },
});