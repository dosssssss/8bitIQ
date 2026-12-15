import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { BackHandler, StyleSheet, View } from 'react-native';
import HomeScreen from './src/screens/HomeScreen';
import GameScreen from './src/screens/GameScreen';
import GameOverScreen from './src/screens/GameOverScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import HowToPlayScreen from './src/screens/HowToPlayScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import { colors } from './src/theme';
import MusicToggle from './src/components/MusicToggle';
import GameTransitionScreen from './src/components/GameTransitionScreen';
import { SoundEffectsProvider } from './src/audio/SoundEffectsProvider';

// Simple screen switcher. Every screen can be reached from here and has a way back:
//   welcome -> login or register, or -> home ("play as guest")
//   login <-> register, login / register -> home after logging in
//   home -> game -> game over -> leaderboard
//   home / bottom bar -> leaderboard, profile, settings, how to play
// Logged-out players (no account and not a guest) always land on welcome,
// which asks whether to log in or play as a guest.
const AUTH_SCREENS = ['welcome', 'login', 'register'];

export default function App() {
  const [screen, setScreen] = useState('welcome');
  const [lastResult, setLastResult] = useState(null);
  const [gameKey, setGameKey] = useState(0); // new key = fresh game
  // { id, username } after login or register. null for logged-out players and guests.
  const [player, setPlayer] = useState(null);
  const [guest, setGuest] = useState(false); // chose "play as guest" on the welcome screen
  const [transitioning, setTransitioning] = useState(false);

  const signedIn = Boolean(player) || guest;
  // Until the player logs in or picks guest, only welcome, login and register can show.
  // Once in, welcome is skipped (there is nothing left to choose).
  let current = screen;
  if (!signedIn && !AUTH_SCREENS.includes(screen)) current = 'welcome';
  if (signedIn && screen === 'welcome') current = 'home';

  function play() {
    setGameKey((k) => k + 1);
    setScreen('game');
    setTransitioning(true);
  }

  function navigate(next) {
    if (next === 'play') play();
    else setScreen(next);
  }

  // Called by the login and register screens with the server reply { user, token }.
  function login(user) {
    setPlayer(user);
    setGuest(false);
    setScreen('home');
  }

  function playAsGuest() {
    setGuest(true);
    setScreen('home');
  }

  function logout() {
    setPlayer(null);
    setGuest(false);
    setLastResult(null);
    setScreen('welcome');
  }

  // Android back button: login and register go back to where the player came
  // from (welcome before choosing, home for guests who opened them from
  // Account), every other screen goes back to home, and welcome/home close the app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (current === 'welcome' || current === 'home') return false;
      if (current === 'login' || current === 'register') {
        setScreen(signedIn ? 'home' : 'welcome');
        return true;
      }
      setScreen('home');
      return true;
    });
    return () => sub.remove();
  }, [current, signedIn]);

  let content;
  const backFromAuth = () => setScreen(signedIn ? 'home' : 'welcome');
  if (current === 'welcome') {
    content = (
      <WelcomeScreen
        onLogin={() => setScreen('login')}
        onRegister={() => setScreen('register')}
        onGuest={playAsGuest}
      />
    );
  } else if (current === 'login') {
    content = <LoginScreen onLogin={login} onRegister={() => setScreen('register')} onBack={backFromAuth} />;
  } else if (current === 'register') {
    content = <RegisterScreen onRegistered={login} onLogin={() => setScreen('login')} onBack={backFromAuth} />;
  } else if (current === 'game') {
    content = (
      <GameScreen
        key={gameKey}
        playerId={player?.id ?? null}
        onGameOver={(result) => {
          setLastResult(result);
          setScreen('gameOver');
        }}
        onQuit={() => setScreen('home')}
      />
    );
  } else if (current === 'gameOver' && lastResult) {
    content = (
      <GameOverScreen
        result={lastResult}
        player={player}
        onPlayAgain={play}
        onLeaderboard={() => setScreen('leaderboard')}
        onHome={() => setScreen('home')}
      />
    );
  } else if (current === 'leaderboard') {
    content = <LeaderboardScreen player={player} onPlay={play} onNavigate={navigate} />;
  } else if (current === 'profile') {
    content = <ProfileScreen player={player} onLogout={logout} onNavigate={navigate} />;
  } else if (current === 'settings') {
    content = <SettingsScreen player={player} onLogout={logout} onNavigate={navigate} />;
  } else if (current === 'howToPlay') {
    content = <HowToPlayScreen onPlay={play} onNavigate={navigate} />;
  } else {
    content = <HomeScreen player={player} onPlay={play} onNavigate={navigate} />;
  }

  return (
    <SoundEffectsProvider>
      <View style={styles.app}>
        <View style={styles.frame}>
          {content}
          <MusicToggle screen={current} transitioning={transitioning} />
          {transitioning ? (
            <GameTransitionScreen
              onComplete={() => {
                setTransitioning(false);
              }}
            />
          ) : null}
          <StatusBar style="light" />
        </View>
      </View>
    </SoundEffectsProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.background, alignItems: 'center' },
  frame: { flex: 1, width: '100%', maxWidth: 460 },
});
