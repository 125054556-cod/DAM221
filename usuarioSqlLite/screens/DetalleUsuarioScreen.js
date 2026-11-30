import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Alert,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { buscarUsuarioPorId, borrarUsuario } from '../services/usuariosServices';

export default function DetalleUsuarioScreen() {
  const { id, nombre, edad } = useLocalSearchParams();
  const router = useRouter();

  const [usuario, setUsuario] = useState({ id, nombre, edad });
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const recargarDetalle = async () => {
        try {
          const actualizado = await buscarUsuarioPorId(id);
          if (actualizado) {
            setUsuario(actualizado);
          }
        } catch (error) {
          console.error(error);
        }
      };
      recargarDetalle();
    }, [id])
  );

  const confirmarEliminacion = async () => {
    try {
      await borrarUsuario(usuario.id);
      setModalVisible(false);
      router.back();
    } catch (error) {
      setModalVisible(false);
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Detalles del Usuario</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Nombre</Text>
        <Text style={styles.valor}>{usuario.nombre}</Text>

        <Text style={styles.label}>Edad</Text>
        <Text style={styles.valor}>{usuario.edad} años</Text>

        <View style={styles.botonesContainer}>
          <TouchableOpacity
            style={styles.botonActualizar}
            onPress={() =>
              router.push({
                pathname: '/actualizar',
                params: {
                  id: usuario.id,
                  nombre: usuario.nombre,
                  edad: usuario.edad,
                },
              })
            }
          >
            <Text style={styles.textoActualizar}>Actualizar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botonEliminar}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.textoEliminar}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalFondo}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>Confirmar eliminación</Text>
            <Text style={styles.modalMensaje}>
              ¿Estás seguro de que deseas eliminar al usuario {usuario.nombre}?
            </Text>

            <View style={styles.modalBotones}>
              <TouchableOpacity
                style={styles.botonCancelar}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botonConfirmarEliminar}
                onPress={confirmarEliminacion}
              >
                <Text style={styles.textoEliminar}>Sí, eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  label: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  valor: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  botonesContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  botonActualizar: {
    backgroundColor: '#FBBF24',
    paddingVertical: 10,
    width: 140,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  textoActualizar: {
    color: '#111827',
    fontWeight: 'bold',
    fontSize: 15,
  },
  botonEliminar: {
    backgroundColor: '#EF4444',
    paddingVertical: 10,
    width: 140,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoEliminar: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  modalFondo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 22,
    width: '100%',
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 10,
  },
  modalMensaje: {
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalBotones: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  botonCancelar: {
    backgroundColor: '#E5E7EB',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  textoCancelar: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 14,
  },
  botonConfirmarEliminar: {
    backgroundColor: '#EF4444',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
});