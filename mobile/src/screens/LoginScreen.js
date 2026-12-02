import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as api from '../api';
import { Panel, PixelButton, Screen, TextField } from '../components';
import { colors, font } from '../theme';

// Login screen (Figma LOGIN frame). Logged-out players land here.
// Calls POST /api/login through api.login, then hands { user, token } to App.
//   onLogin(user, token)  login worked
//   onRegister()          go to the sign-up screen
//   onGuest()             play without an account (leaderboard runs show as "Guest")
//   onBack()              only passed when the player is already in the app
//                         (for example guest -> Account -> Log in)
export default function LoginScreen({ onLogin, onRegister, onGuest, onBack }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const passwordRef = useRef(null);

  async function submit() {
    if (busy) return;
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const data = await api.login(username.trim(), password);
      onLogin(data.user, data.token);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.logoRow}>
        <Text style={styles.logo}>8it</Text>
        <Text style={[styles.logo, styles.logoI]}>I</Text>
        <Text style={styles.logo}>Q</Text>
      </View>
      <Text style={styles.subtitle}>LOG IN TO SAVE YOUR SCORES</Text>

      <Panel style={styles.panel}>
        <TextField
          label="USERNAME"
          value={username}
          onChangeText={setUsername}
          placeholder="playerone"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
          blurOnSubmit={false}
          maxLength={20}
          editable={!busy}
        />
        <TextField
          label="PASSWORD"
          inputRef={passwordRef}
          value={password}
          onChangeText={setPassword}
          placeholder="8+ characters"
          secureTextEntry
          returnKeyType="go"
          onSubmitEditing={submit}
          maxLength={72}
          editable={!busy}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </Panel>

      <PixelButton label={busy ? 'LOGGING IN...' : 'LOGIN'} onPress={submit} disabled={busy} />
      <PixelButton label="SIGN UP" variant="secondary" onPress={onRegister} disabled={busy} />
      <PixelButton label="PLAY AS GUEST" variant="secondary" onPress={onGuest} disabled={busy} />
      {onBack ? <PixelButton label="← BACK" variant="secondary" small onPress={onBack} disabled={busy} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', paddingTop: 72, paddingBottom: 40 },
  logoRow: { flexDirection: 'row', alignItems: 'flex-end' },
  logo: {
    color: colors.text,
    fontFamily: font.family,
    fontSize: 56,
    fontWeight: '900',
    textShadowColor: colors.pixelBlue,
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 0,
  },
  logoI: { color: colors.accent },
  subtitle: {
    color: colors.border,
    fontFamily: font.family,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginTop: 12,
    marginBottom: 24,
  },
  panel: { alignSelf: 'stretch', marginBottom: 12 },
  error: { color: colors.bad, fontFamily: font.family, marginTop: 4 },
});
