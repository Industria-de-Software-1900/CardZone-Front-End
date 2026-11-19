import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ErrorMessage } from '../../../../components/ErrorMessage';
import { Logotipo } from '../../../../components/Logotipo';
import { PasswordField } from '../../../../components/PasswordField';
import { PrimaryButton } from '../../../../components/PrimaryButton';
import { SelectField } from '../../../../components/SelectField';
import { TextField } from '../../../../components/TextField';
import type { AuthStackParamList } from '../../../../navigation/types';
import { colors, fontSizes, fonts, MIN_TOUCH, radius, spacing } from '../../../../theme/tokens';
import { normalizarDigitosTelefono } from '../../domain/validation/reglasRegistro';
import { PasswordRequirements } from '../components/PasswordRequirements';
import { useDependenciasAuth } from '../DependenciasAuth';
import { formatearTelefono } from '../format';
import { useCiudades } from '../hooks/useCiudades';
import { useRegistroForm } from '../hooks/useRegistroForm';

type Props = NativeStackScreenProps<AuthStackParamList, 'Registro'>;

export function RegistroScreen({ navigation }: Props) {
  const { registrarCuenta, listarCiudades } = useDependenciasAuth();

  // replace: al terminar no se puede volver al formulario con la contraseña escrita
  const irAConfirmacion = useCallback(() => navigation.replace('ConfirmacionCuenta'), [navigation]);
  const form = useRegistroForm(registrarCuenta, irAConfirmacion);
  const ciudades = useCiudades(listarCiudades);

  const correoRef = useRef<TextInput>(null);
  const telefonoRef = useRef<TextInput>(null);
  const contrasenaRef = useRef<TextInput>(null);
  const confirmarRef = useRef<TextInput>(null);

  return (
    <KeyboardAvoidingView
      style={styles.pantalla}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <View style={styles.cabecera}>
            <Logotipo />
          </View>

          <View style={styles.tarjeta}>
            <Text style={styles.titulo} accessibilityRole="header">
              Crear cuenta
            </Text>
            <Text style={styles.subtitulo}>Para comprar y vender en CardZone</Text>

            <View style={styles.campos}>
              <TextField
                label="Nombre de usuario"
                value={form.datos.usuario}
                onChangeText={(t) => form.cambiar('usuario', t)}
                onBlur={() => form.alSalir('usuario')}
                error={form.errores.usuario}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => correoRef.current?.focus()}
              />

              <TextField
                ref={correoRef}
                label="Correo electrónico"
                value={form.datos.correo}
                onChangeText={(t) => form.cambiar('correo', t)}
                onBlur={() => form.alSalir('correo')}
                error={form.errores.correo}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => telefonoRef.current?.focus()}
              />

              <TextField
                ref={telefonoRef}
                label="Teléfono"
                prefix="+504"
                placeholder="9999-1234"
                value={formatearTelefono(form.datos.telefono)}
                onChangeText={(t) => form.cambiar('telefono', normalizarDigitosTelefono(t))}
                onBlur={() => form.alSalir('telefono')}
                error={form.errores.telefono}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => contrasenaRef.current?.focus()}
              />

              <SelectField
                label="Ciudad"
                placeholder="Seleccione su ciudad"
                valorId={form.datos.ciudad?.id}
                opciones={ciudades.ciudades.map((c) => ({
                  id: c.id,
                  etiqueta: c.nombre,
                  descripcion: c.departamento,
                }))}
                onSeleccionar={(id) => form.cambiar('ciudad', ciudades.ciudades.find((c) => c.id === id) ?? null)}
                onCerrar={() => form.alSalir('ciudad')}
                error={form.errores.ciudad}
                cargando={ciudades.cargando}
                errorCarga={ciudades.error}
                onReintentar={ciudades.recargar}
              />

              <View>
                <PasswordField
                  ref={contrasenaRef}
                  label="Contraseña"
                  value={form.datos.contrasena}
                  onChangeText={(t) => form.cambiar('contrasena', t)}
                  onBlur={() => form.alSalir('contrasena')}
                  error={form.errores.contrasena}
                  autoComplete="password-new"
                  textContentType="newPassword"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  onSubmitEditing={() => confirmarRef.current?.focus()}
                />
                <PasswordRequirements contrasena={form.datos.contrasena} />
              </View>

              <PasswordField
                ref={confirmarRef}
                label="Confirmar contraseña"
                value={form.datos.confirmarContrasena}
                onChangeText={(t) => form.cambiar('confirmarContrasena', t)}
                onBlur={() => form.alSalir('confirmarContrasena')}
                error={form.errores.confirmarContrasena}
                autoComplete="password-new"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={form.enviar}
              />
            </View>

            <ErrorMessage message={form.errorGeneral} />

            <View style={styles.accion}>
              <PrimaryButton
                title="Crear cuenta"
                loadingLabel="Creando cuenta"
                loading={form.enviando}
                onPress={form.enviar}
              />
            </View>
          </View>

          <View style={styles.pie}>
            <Text style={styles.pieTexto}>¿Ya tiene una cuenta?</Text>
            <Pressable
              onPress={() => navigation.navigate('Login')}
              accessibilityRole="link"
              style={styles.enlace}
            >
              <Text style={styles.enlaceTexto}>Inicie sesión</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.lg },
  columna: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  cabecera: { alignItems: 'center', paddingVertical: spacing.xl },
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
  },
  titulo: { color: colors.text, fontFamily: fonts.display, fontSize: fontSizes.title },
  subtitulo: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.label,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  campos: { gap: spacing.lg },
  accion: { marginTop: spacing.xl },
  pie: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
  pieTexto: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: fontSizes.label },
  enlace: { minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: spacing.xs },
  enlaceTexto: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSizes.label },
});
