import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const settings = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 20,
  },

  label: {
    marginTop: 40,
    fontSize: 11,
    color: '#3b82f6',
    fontWeight: '600',
  },

  title: {
    fontSize: 32,
    fontWeight: '700',
    marginTop: 4,
    color: '#1e293b',
  },

  desc: {
    color: '#64748b',
    marginTop: 8,
    lineHeight: 18,
  },

  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginTop: 20,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },

  cardSub: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 12,
  },

  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },

  themeBtn: {
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 20,
    alignItems: 'center',
    marginVertical: 12,
  },

  previewBox: {
    height: 120,
    borderRadius: 12,
    backgroundColor: '#e2e8f0',
  },

  smallCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  smallSub: {
    fontSize: 12,
    color: '#94a3b8',
  },

  link: {
    color: '#3b82f6',
    fontWeight: '600',
  },

  footer: {
    alignItems: 'center',
    marginTop: 40,
  },

  brand: {
    fontWeight: '700',
    color: '#94a3b8',
  },

  subBrand: {
    fontSize: 10,
    color: '#cbd5e1',
    marginTop: 4,
  },

  footerLinks: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
});

const SettingsScreen = ({ navigation }: any) => {
  return (
    <SafeAreaView style={settings.container}>
      <StatusBar style="dark" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <Text style={settings.label}>PERSONALIZE WORKSPACE</Text>
        <Text style={settings.title}>Settings</Text>
        <Text style={settings.desc}>
          Refine your creative environment. Manage your identity, visual
          preferences, and localized experience within the digital atelier.
        </Text>

        {/* ACCOUNT CARD */}
        <View style={settings.card}>
          <Text style={settings.cardTitle}>Akun</Text>
          <Text style={settings.cardSub}>
            Manage your profile and subscription status
          </Text>

          <TouchableOpacity style={settings.item}>
            <Text>Informasi Profil</Text>
            <Text>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={settings.item} onPress={() => navigation.navigate('Security')}>
            <Text>Keamanan</Text>
            <Text>›</Text>
          </TouchableOpacity>
        </View>

        {/* APPEARANCE */}
        <View style={settings.card}>
          <Text style={settings.cardTitle}>Tampilan</Text>
          <Text style={settings.cardSub}>
            Customize themes and typography
          </Text>

          <TouchableOpacity style={settings.themeBtn}>
            <Text style={{ color: '#fff', fontWeight: '600' }}>
              Buka Galeri Tema →
            </Text>
          </TouchableOpacity>

          <View style={settings.previewBox} />
        </View>

        {/* LANGUAGE */}
        <View style={settings.smallCard}>
          <View>
            <Text style={settings.cardTitle}>Bahasa</Text>
            <Text style={settings.smallSub}>Indonesia (ID)</Text>
          </View>
          <Text style={settings.link}>Ubah</Text>
        </View>

        {/* ABOUT */}
        <View style={settings.smallCard}>
          <View>
            <Text style={settings.cardTitle}>Tentang Aplikasi</Text>
            <Text style={settings.smallSub}>
              v2.4.0 • Enterprise Edition
            </Text>
          </View>
          <Text>›</Text>
        </View>

        {/* FOOTER */}
        <View style={settings.footer}>
          <Text style={settings.brand}>SmartNote</Text>
          <Text style={settings.subBrand}>
            DESIGNED FOR DIGITAL CRAFTSMEN
          </Text>

          <View style={settings.footerLinks}>
            <Text style={settings.link}>Privacy</Text>
            <Text style={settings.link}>Terms</Text>
            <Text style={settings.link}>Support</Text>
          </View>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;