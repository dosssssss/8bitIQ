import { StyleSheet, Text, View } from 'react-native';
import { BottomNav, Panel, PixelButton, Screen, ScreenHeader } from '../components';
import { colors, font, text } from '../theme';

// Settings screen. Shows who is signed in and has LOG OUT / LOG IN, plus
// shortcuts to the other screens. The music on/off button floats in the top
// right corner of every screen, so it is not repeated here.
export default function SettingsScreen({ player, onLogout, onNavigate }) {
  return (
    <Screen scroll footer={<BottomNav current="settings" onNavigate={onNavigate} />}>
      <ScreenHeader title="SETTINGS" subtitle="Your account and the app" />

      <Panel style={styles.panel}>
        <Text style={text.label}>SIGNED IN AS</Text>
        <Text style={styles.value}>{player ? player.username : 'Guest'}</Text>
        {!player ? <Text style={styles.hint}>Guest runs are not tied to an account. Log in to keep your own Top 10.</Text> : null}
      </Panel>

      <View style={{ alignItems: 'center' }}>
        {player ? (
          <PixelButton label="↶ LOG OUT" variant="secondary" onPress={onLogout} />
        ) : (
          <PixelButton label="LOG IN / SIGN UP" onPress={() => onNavigate('login')} />
        )}
        <PixelButton label="MY ACCOUNT" variant="secondary" onPress={() => onNavigate('profile')} />
        <PixelButton label="HOW TO PLAY" variant="secondary" onPress={() => onNavigate('howToPlay')} />
        <PixelButton label="← BACK" variant="secondary" small onPress={() => onNavigate('home')} />
      </View>

      <Text style={styles.version}>8BITIQ v1.0.0</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { marginBottom: 16 },
  value: { color: colors.accent, fontFamily: font.family, fontSize: 20, fontWeight: 'bold', marginTop: 4 },
  hint: { color: colors.muted, fontFamily: font.family, fontSize: 12, marginTop: 8, lineHeight: 18 },
  version: { color: colors.muted, fontFamily: font.family, fontSize: 11, textAlign: 'center', marginTop: 24 },
});
