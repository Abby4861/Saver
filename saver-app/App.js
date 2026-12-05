import React, { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

const HELPER_URL = 'http://192.168.0.161:8787';
const AI_URL = Platform.OS === 'web' ? '/api/ask' : `${HELPER_URL}/ask`;

export default function App() {
  const [heartbeat, setHeartbeat] = useState('--');
  const [movement, setMovement] = useState('Waiting');
  const [contact, setContact] = useState('');
  const [savedContact, setSavedContact] = useState('');
  const [question, setQuestion] = useState('Tell me about my physical condition');
  const [answer, setAnswer] = useState('');
  const [thinking, setThinking] = useState(false);
  const [checkIn, setCheckIn] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [escalation, setEscalation] = useState('');

  useEffect(() => { AsyncStorage.getItem('trustedContact').then((value) => { if (value) { setContact(value); setSavedContact(value); } }); }, []);
  useEffect(() => { if (!checkIn || heartbeat === '--') return; const timer = setTimeout(() => setCountdown(30), 5000); return () => clearTimeout(timer); }, [checkIn, heartbeat]);
  useEffect(() => { if (countdown === null) return; if (countdown <= 0) { setEscalation('No response. In a real version, Saver would contact a trusted person or emergency service. This demo does not place calls.'); setCountdown(null); setCheckIn(false); return; } const timer = setTimeout(() => setCountdown((value) => value - 1), 1000); return () => clearTimeout(timer); }, [countdown]);
  const startMonitoring = () => { setHeartbeat('72'); setMovement('Normal'); setCheckIn(true); setCountdown(null); setEscalation(''); setAnswer('Monitoring is a demonstration only. Heartbeat and movement are simulated.'); };
  const confirmOkay = () => { setCheckIn(false); setCountdown(null); setEscalation('You confirmed that you are okay. The demo alert was canceled before help would be contacted.'); };
  const saveContact = async () => { const value = contact.trim(); if (!value) { Alert.alert('Add a trusted contact', 'Enter a phone number first.'); return; } await AsyncStorage.setItem('trustedContact', value); setSavedContact(value); Alert.alert('Saved on this phone', 'Saver will use this trusted contact in the next alert flow.'); };
  const askAI = async () => {
    if (!question.trim()) return; setThinking(true); setAnswer('');
    try { const response = await fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: question.trim(), heartbeat, movement, response: checkIn ? 'User responded' : 'Not checked', location: 'Not available', deviceStatus: 'Phone connected' }) }); const data = await response.json(); if (!response.ok) { const issue = data.error || {}; if (issue.fix) console.error(issue.fix); throw new Error(issue.message || 'The AI helper is unavailable.'); } setAnswer(data.answer || 'I could not answer that safely. Please contact a trusted person or emergency services.'); }
    catch (error) { setAnswer(error.message || 'I cannot reach the AI helper. Check the key, Wi-Fi, and that the helper is running.'); }
    finally { setThinking(false); }
  };
  return <SafeAreaView style={[styles.safe, Platform.OS === 'web' && { alignItems: 'center', backgroundColor: '#e9edf3' }]}><StatusBar style="dark" /><View style={Platform.OS === 'web' ? { width: 400, maxWidth: '100%', height: '100%', backgroundColor: '#f4f7fb' } : { flex: 1 }}><ScrollView contentContainerStyle={styles.container}>
    <Text style={styles.eyebrow}>SAVER • VERSION 1</Text><Text style={styles.title}>A calm safety check for someone living alone.</Text><Text style={styles.intro}>Saver combines a sample heartbeat, movement, and a human check-in. It does not replace emergency services.</Text>
    <View style={styles.card}><Text style={styles.label}>1 · MAIN JOB</Text><Text style={styles.heading}>Watch for a possible emergency</Text><Text style={styles.body}>This demo uses sample readings so you can show the full safety flow without a wearable.</Text><View style={styles.readings}><View><Text style={styles.readingValue}>{heartbeat}</Text><Text style={styles.readingLabel}>BPM sample</Text></View><View><Text style={styles.readingValue}>{movement}</Text><Text style={styles.readingLabel}>movement</Text></View></View><Pressable style={styles.primary} onPress={startMonitoring}><Text style={styles.primaryText}>{checkIn ? 'Monitoring started' : 'Start safety check'}</Text></Pressable></View>
    <View style={[styles.card, styles.warning]}><Text style={styles.label}>SAFETY FIRST</Text><Text style={styles.heading}>{countdown === null ? 'Are you okay?' : `Possible emergency · ${countdown}s left`}</Text><Text style={styles.body}>{countdown === null && checkIn ? 'Saver is watching the sample. If it detects a possible emergency, a 30-second check-in countdown will appear.' : 'Saver checks movement and a response. Do not use heartbeat alone. If someone is badly hurt or having trouble breathing, call 911 immediately.'}</Text>{checkIn && <Pressable style={styles.secondary} onPress={confirmOkay}><Text style={styles.secondaryText}>{countdown === null ? 'Yes, I am okay' : 'Cancel false alarm'}</Text></Pressable>}{countdown !== null ? <Text style={styles.saved}>Tap “Cancel false alarm” before the timer ends to stop this demo escalation.</Text> : null}{escalation ? <Text style={styles.saved}>{escalation}</Text> : null}</View>
    <View style={styles.card}><Text style={styles.label}>3 · TRUSTED CONTACT</Text><Text style={styles.heading}>Save a family member</Text><TextInput value={contact} onChangeText={setContact} placeholder="Phone number" keyboardType="phone-pad" style={styles.input} /><Pressable style={styles.secondary} onPress={saveContact}><Text style={styles.secondaryText}>Save on this phone</Text></Pressable>{savedContact ? <Text style={styles.saved}>Saved: {savedContact}</Text> : null}</View>
    <View style={styles.card}><Text style={styles.label}>4 · AI CHECK</Text><Text style={styles.heading}>Ask a simple question</Text><TextInput value={question} onChangeText={setQuestion} multiline style={styles.input} /><Pressable disabled={thinking} style={[styles.primary, thinking && styles.disabled]} onPress={askAI}><Text style={styles.primaryText}>{thinking ? 'Thinking…' : 'Check'}</Text></Pressable>{answer ? <Text style={styles.answer}>{answer}</Text> : null}</View>
    <Text style={styles.footer}>Prototype only. Sensor data is simulated. Saver may make mistakes. Use emergency services for serious emergencies.</Text>
  </ScrollView></View></SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: '#f4f7fb' }, container: { padding: 22, paddingBottom: 40 }, eyebrow: { color: '#2563eb', fontWeight: '800', letterSpacing: 1.5, marginBottom: 10 }, title: { color: '#17233c', fontSize: 32, fontWeight: '800', lineHeight: 36, marginBottom: 10 }, intro: { color: '#61708a', fontSize: 16, lineHeight: 24, marginBottom: 20 }, card: { backgroundColor: '#fff', borderRadius: 18, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#dbe3ef' }, warning: { backgroundColor: '#fff7f0', borderColor: '#f3c28e' }, label: { color: '#2563eb', fontSize: 12, fontWeight: '800', letterSpacing: 1.2, marginBottom: 8 }, heading: { color: '#17233c', fontSize: 21, fontWeight: '800', marginBottom: 8 }, body: { color: '#61708a', fontSize: 15, lineHeight: 22, marginBottom: 14 }, readings: { flexDirection: 'row', gap: 35, marginBottom: 16 }, readingValue: { color: '#2563eb', fontSize: 34, fontWeight: '800' }, readingLabel: { color: '#61708a' }, primary: { alignItems: 'center', backgroundColor: '#2563eb', borderRadius: 12, padding: 14 }, primaryText: { color: '#fff', fontWeight: '800', fontSize: 16 }, secondary: { alignItems: 'center', borderColor: '#2563eb', borderWidth: 1, borderRadius: 12, padding: 13 }, secondaryText: { color: '#2563eb', fontWeight: '800' }, input: { borderColor: '#dbe3ef', borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 12, color: '#17233c', minHeight: 46 }, saved: { color: '#146c43', marginTop: 10 }, answer: { color: '#17233c', backgroundColor: '#eef5ff', borderRadius: 10, padding: 13, lineHeight: 21, marginTop: 14 }, disabled: { opacity: 0.55 }, footer: { color: '#61708a', fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 2 } });
