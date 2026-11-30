import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { editarUsuario } from '../services/usuariosServices';

export default function ActualizarUsuarioScreen() {
  const { id, nombre: nombreInicial, edad: edadInicial } = useLocalSearchParams();
  const router = useRouter();

  const [nombre, setNombre] = useState(String(nombreInicial || ''));
  const [edad, setEdad] = useState(String(edadInicial || ''));

  const handleGuardarCambios = async () => {
    try {
      await editarUsuario(id, nombre, edad);
      router.back();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Actualizar Usuario</Text>

      <Text style={styles.label}>Nombre</Text>
      <TextInput
        style={styles.input}
        value={nombre}
        onChangeText={setNombre}
      />

      <Text style={styles.label}>Edad</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={edad}
        onChangeText={setEdad}
      />

      <TouchableOpacity style={styles.botonGuardar} onPress={handleGuardarCambios}>
        <Text style={styles.textoBoton}>Guardar cambios</Text>
      </TouchableOpacity>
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
    marginBottom: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
    marginBottom: 16,
  },
  botonGuardar: {
    backgroundColor: '#FBBF24',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  textoBoton: {
    color: '#111827',
    fontSize: 16,
    fontWeight: 'bold',
  },
});