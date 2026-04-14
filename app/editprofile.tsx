import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const stylesEP = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 40,
  },

  back: { fontSize: 22 },

  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },

  avatarMini: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#cbd5e1',
  },

  avatarContainer: {
    alignItems: 'center',
    marginTop: 20,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 24,
    backgroundColor: '#1e293b',
  },

  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 110,
    backgroundColor: '#3b82f6',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  member: {
    textAlign: 'center',
    marginTop: 10,
    fontSize: 11,
    color: '#94a3b8',
  },

  recommended: {
    textAlign: 'center',
    fontSize: 11,
    color: '#cbd5e1',
    marginBottom: 20,
  },

  label: {
    fontSize: 11,
    color: '#3b82f6',
    marginBottom: 6,
    marginTop: 12,
    fontWeight: '600',
  },

  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
  },

  row: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },

  smallCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
  },

  smallLabel: {
    fontSize: 10,
    color: '#94a3b8',
    marginBottom: 4,
  },

  footer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  discard: {
    color: '#64748b',
  },

  saveBtn: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },

  saveText: {
    color: '#fff',
    fontWeight: '600',
  },
});

const EditProfileScreen = ({ navigation }: any) => {
  return (
    <SafeAreaView style={stylesEP.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={stylesEP.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={stylesEP.back}>←</Text>
        </TouchableOpacity>

        <Text style={stylesEP.headerTitle}>Edit Profile</Text>

        <View style={stylesEP.avatarMini} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* PROFILE IMAGE */}
        <View style={stylesEP.avatarContainer}>
          <View style={stylesEP.avatar} />
          <View style={stylesEP.cameraBtn}>
            <Text style={{ color: '#fff', fontSize: 12 }}>📷</Text>
          </View>
        </View>

        <Text style={stylesEP.member}>MEMBER SINCE 2023</Text>
        <Text style={stylesEP.recommended}>Recommended: 1000 × 1000px</Text>

        {/* NAME */}
        <Text style={stylesEP.label}>NAMA LENGKAP</Text>
        <View style={stylesEP.input}>
          <Text>Alex Rivers</Text>
        </View>

        {/* EMAIL */}
        <Text style={stylesEP.label}>EMAIL ADDRESS</Text>
        <View style={stylesEP.input}>
          <Text>alex.rivers@atelier.digital</Text>
        </View>

        {/* BIO */}
        <Text style={stylesEP.label}>BIO</Text>
        <View style={[stylesEP.input, { height: 120 }]}>
          <Text>
            Digital Curator & Minimalist Architect. Crafting experiences that
            breathe in the Digital Atelier. Notes are the seeds of tomorrow's
            structures.
          </Text>
        </View>

        {/* ROW */}
        <View style={stylesEP.row}>
          <View style={stylesEP.smallCard}>
            <Text style={stylesEP.smallLabel}>LOCATION</Text>
            <Text>Copenhagen, DK</Text>
          </View>

          <View style={stylesEP.smallCard}>
            <Text style={stylesEP.smallLabel}>THEME</Text>
            <Text>Azure Light</Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FOOTER */}
      <View style={stylesEP.footer}>
        <Text style={stylesEP.discard}>Discard Changes</Text>

        <TouchableOpacity style={stylesEP.saveBtn}>
          <Text style={stylesEP.saveText}>Save Changes</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default EditProfileScreen;