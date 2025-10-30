import * as Permissions from 'expo-permissions';
import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Voice from 'react-native-voice';

export default function App() {
  const [state, setState] = useState('Idle'); 
  const [text, setText] = useState('');
  const wakeWord = 'hey thworks';
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // mic permission
  useEffect(() => {
    Permissions.askAsync(Permissions.AUDIO_RECORDING);
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechError = onSpeechError;

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const startListening = async () => {
    try {
      setState('Listening');
      animatePulse();
      await Voice.start('en-US');
    } catch (e) {
      console.log(e);
      setState('Error');
    }
  };

const onSpeechResults = (e: any) => {
  const result = e.value?.[0]?.toLowerCase() || '';
    console.log('Heard:', result);

    if (state === 'Listening' && result.includes(wakeWord)) {
      setState('Awake');
      Speech.speak('I am awake');
    } else if (state === 'Awake') {
      setText(result);
      setState('Result');
      Speech.speak('Got it');
    }
  };

  const onSpeechError = (err: any) => {
  console.log('Speech error:', err);
  setState('Error');
};


  const reset = () => {
    setState('Idle');
    setText('');
  };

  const animatePulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Voice Wake-Up Assistant</Text>
      <Text style={styles.subtitle}>State: {state}</Text>

      {state === 'Idle' && (
        <TouchableOpacity style={styles.btn} onPress={startListening}>
          <Text style={styles.btnText}>Start Listening</Text>
        </TouchableOpacity>
      )}

      {state === 'Listening' && (
        <Animated.View style={[styles.circle, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={styles.listeningText}>🎤 Listening...</Text>
        </Animated.View>
      )}

      {state === 'Awake' && (
        <Text style={styles.awakeText}>👂 I'm Awake — say your command!</Text>
      )}

      {state === 'Result' && (
        <View style={styles.resultBox}>
          <Text style={styles.resultLabel}>You said:</Text>
          <Text style={styles.resultText}>{text}</Text>
          <TouchableOpacity style={styles.btn} onPress={reset}>
            <Text style={styles.btnText}>Reset</Text>
          </TouchableOpacity>
        </View>
      )}

      {state === 'Error' && (
        <>
          <Text style={{ color: 'red' }}>Something went wrong.</Text>
          <TouchableOpacity style={styles.btn} onPress={reset}>
            <Text style={styles.btnText}>Retry</Text>
          </TouchableOpacity>
        </>
      )}

      {state === 'Listening' && <ActivityIndicator style={{ marginTop: 20 }} size="small" />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fefefe' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, color: '#222' },
  subtitle: { fontSize: 16, marginBottom: 20, color: '#666' },
  btn: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 10,
  },
  btnText: { color: 'white', fontSize: 16 },
  circle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#cce7ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  listeningText: { fontSize: 16, fontWeight: '500', color: '#007AFF' },
  awakeText: { fontSize: 18, color: '#333', marginTop: 10 },
  resultBox: { alignItems: 'center', marginTop: 20 },
  resultLabel: { fontSize: 16, color: '#555' },
  resultText: { fontSize: 18, fontWeight: '600', marginVertical: 10 },
});
