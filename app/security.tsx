import { Activity, Bell, ChevronRight, Database, Laptop, Lock, ShieldCheck, Smartphone } from "lucide-react-native";
import React from "react";
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SecurityCenter() {
  const [is2FAEnabled, setIs2FAEnabled] = React.useState(true);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Pusat Keamanan</Text>
          <Text style={styles.subtitle}>
            Lindungi akun dan info kartu Anda dengan protokol keamanan tingkat lanjut.
          </Text>
        </View>

        {/* Change Password */}
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Lock size={18} color="#2563EB" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Ubah Kata Sandi</Text>
              <Text style={styles.cardDesc}>
                Terakhir diperbarui 3 bulan yang lalu
              </Text>
              <Text style={styles.link}>Perbarui Sekarang</Text>
            </View>
          </View>
        </View>

        {/* 2FA */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.row}>
              <View style={styles.iconBox}>
                <ShieldCheck size={18} color="#2563EB" />
              </View>
              <View style={{ maxWidth: "80%" }}>
                <Text style={styles.cardTitle}>Otentikasi Dua Faktor (2FA)</Text>
                <Text style={styles.cardDesc}>
                  Tambahkan lapisan keamanan ekstra ke akun Anda
                </Text>
              </View>
            </View>
            <Switch
              value={is2FAEnabled}
              onValueChange={setIs2FAEnabled}
              trackColor={{ false: "#E5E7EB", true: "#2563EB" }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Devices */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Perangkat Terhubung</Text>
            <Text style={styles.danger}>Keluar dari Semua</Text>
          </View>

          <View style={styles.deviceRow}>
            <View style={styles.row}>
              <Laptop size={18} color="#374151" />
              <View>
                <Text style={styles.deviceTitle}>MacBook Pro</Text>
                <Text style={styles.deviceDesc}>Jakarta, Indonesia · Safari</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#9CA3AF" />
          </View>

          <View style={styles.divider} />

          <View style={styles.deviceRow}>
            <View style={styles.row}>
              <Smartphone size={18} color="#374151" />
              <View>
                <Text style={styles.deviceTitle}>iPhone 15 Pro</Text>
                <Text style={styles.deviceDesc}>Aktif sekarang</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#9CA3AF" />
          </View>

          <View style={styles.divider} />

          <TouchableOpacity>
            <Text style={styles.link}>Lihat Semua Perangkat</Text>
          </TouchableOpacity>
        </View>

        {/* Other Settings */}
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuRow}>
            <Activity size={18} color="#374151" />
            <Text style={styles.menuText}>Log Aktivitas</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.menuRow}>
            <Database size={18} color="#374151" />
            <Text style={styles.menuText}>Enkripsi Data</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.menuRow}>
            <Bell size={18} color="#374151" />
            <Text style={styles.menuText}>Notifikasi Login</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.btnOutline}>
            <Text style={styles.btnOutlineText}>Pusat Bantuan</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnPrimary}>
            <Text style={styles.btnPrimaryText}>Kontak Support</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 6,
    lineHeight: 18,
  },
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  cardDesc: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  link: {
    fontSize: 12,
    color: "#2563EB",
    marginTop: 6,
    fontWeight: "500",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  danger: {
    fontSize: 12,
    color: "#DC2626",
    fontWeight: "500",
  },
  deviceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
  },
  deviceTitle: {
    fontSize: 13,
    fontWeight: "500",
    color: "#111827",
  },
  deviceDesc: {
    fontSize: 11,
    color: "#6B7280",
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 4,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  menuText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: "#111827",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 10,
  },
  btnOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: "center",
  },
  btnOutlineText: {
    fontSize: 13,
    color: "#111827",
    fontWeight: "500",
  },
  btnPrimary: {
    flex: 1,
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: "center",
  },
  btnPrimaryText: {
    fontSize: 13,
    color: "#FFFFFF",
    fontWeight: "600",
  },
});