import { useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import * as api from '../api';
import { Panel, PixelButton, Screen, ScreenHeader, TextField } from '../components';
import { colors, font } from '../theme';

// Register screen (Figma SIGN UP frame). Calls POST /api/register through
// api.register. The server logs the new player in right away (it returns a
// token), so onRegistered works like a login.
//   onRegistered(user, token)
//   onBack()   back to the login screen
export default function RegisterScreen({ onRegistered, onBack }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  // Same rules as the server (backend/utils/validate.js), so most mistakes
  // are caught before a request is sent. The server still has the last word.
  function check() {
    const name = username.trim();
    if (name.length < 3) return 'Username must be at least 3 characters.';
    if (!/^[A-Za-z0-9_]+$/.test(name)) return 'Username can only use letters, numbers and underscores.';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password !== confirm) return 'The two passwords do not match.';
    return null;
  }

  async function submit() {
    if (busy) return;
    const problem = check();
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const data = await api.register(username.trim(), password);
      onRegistered(data.user, data.token);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <Screen scroll contentStyle={styles.content}>
      <ScreenHeader title="SIGN UP" subtitle="Create your BitIQ account" />

      <Panel style={styles.panel}>
        <TextField
          label="USERNAME"
          value={username}
          onChangeText={setUsername}
          placeholder="3-20 letters, numbers or _"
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
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
          blurOnSubmit={false}
          maxLength={72}
          editable={!busy}
        />
        <TextField
          label="CONFIRM PASSWORD"
          inputRef={confirmRef}
          value={confirm}
          onChangeText={setConfirm}
          placeholder="Type it again"
          secureTextEntry
          returnKeyType="go"
          onSubmitEditing={submit}
          maxLength={72}
          editable={!busy}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </Panel>

      <PixelButton label={busy ? 'CREATING...' : 'CREATE ACCOUNT'} onPress={submit} disabled={busy} />
      <PixelButton label="← BACK TO LOGIN" variant="secondary" onPress={onBack} disabled={busy} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', paddingBottom: 40 },
  panel: { alignSelf: 'stretch', marginBottom: 12 },
  error: { color: colors.bad, fontFamily: font.family, marginTop: 4 },
});
