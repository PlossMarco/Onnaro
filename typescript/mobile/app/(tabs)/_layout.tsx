import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0A1020',
          borderTopColor: '#1F2A3E',
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: '#E0A33E',
        tabBarInactiveTintColor: '#8A93A6',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <Ionicons name="home" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="stake"
        options={{
          title: 'My Tickets',
          tabBarIcon: ({ color }) => <Ionicons name="ticket" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="winners"
        options={{
          title: 'Winners',
          tabBarIcon: ({ color }) => <Ionicons name="trophy" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <Ionicons name="person" size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}
