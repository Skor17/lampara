/**
 * TabsLayout — navegación inferior (4 pestañas) (§F.5).
 * Barra transparente sobre `fondo`, borde superior 1 pt `borde`.
 * Icono no activo: textoSecundario · activo: acento.
 */
import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTema } from '@/hooks/useTema';
import { ESPACIADO } from '@/theme/tokens';

const ETIQUETAS = {
  leer: 'Leer',
  descubrir: 'Descubrir',
  biblioteca: 'Biblioteca',
  ajustes: 'Ajustes',
} as const;

export default function TabsLayout() {
  const { colores } = useTema();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colores.fondo,
          borderTopWidth: 1,
          borderTopColor: colores.borde,
        },
        tabBarActiveTintColor: colores.acento,
        tabBarInactiveTintColor: colores.textoSecundario,
        tabBarLabelStyle: { fontSize: 10, marginTop: ESPACIADO.xs },
        tabBarIconStyle: { marginBottom: -4 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: ETIQUETAS.leer,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'book' : 'book-outline'} size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="descubrir"
        options={{
          title: ETIQUETAS.descubrir,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'compass' : 'compass-outline'} size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="biblioteca"
        options={{
          title: ETIQUETAS.biblioteca,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'bookmarks' : 'bookmarks-outline'} size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="ajustes"
        options={{
          title: ETIQUETAS.ajustes,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'settings' : 'settings-outline'} size={size ?? 24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
