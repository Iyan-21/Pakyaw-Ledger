import { useEffect, useMemo, useState } from 'react';
import {
  AppState,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import LocationMap from '../components/LocationMap';
import { SERVICE_AREAS, type ServiceArea } from '../constants/serviceAreas';

type Role = 'homeowner' | 'worker';
type Trade = 'Plumber' | 'Electrician' | 'Aircon cleaner' | 'Carpenter';
type LocationMode = 'static' | 'live';
type Availability = 'available' | 'busy' | 'off';
type Screen = 'role' | 'welcome' | 'account' | 'worker' | 'location' | 'home';
type WorkerListing = { user_id: string; display_name: string; trade: string; skills: string; price_range: string; introduction: string; availability: Availability; service_area: ServiceArea | null };

const COLORS = {
  ink: '#14201E', muted: '#54675F', line: '#D3DFDA', paper: '#FFFFFF', canvas: '#E8F0ED',
  teal: '#0F6B63', tealLight: '#DAEFEA', green: '#1B7F47', amber: '#B87D00', blue: '#2A78A8',
  cyan: '#0B8A96', brown: '#8A5A33', red: '#B3261E',
};
const TRADES: { label: Trade; icon: string; color: string }[] = [
  { label: 'Plumber', icon: '🔧', color: COLORS.blue },
  { label: 'Electrician', icon: '⚡', color: COLORS.amber },
  { label: 'Aircon cleaner', icon: '❄️', color: COLORS.cyan },
  { label: 'Carpenter', icon: '🪚', color: COLORS.brown },
];

export default function OnboardingScreen() {
  const [screen, setScreen] = useState<Screen>('role');
  const [role, setRole] = useState<Role>('homeowner');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [trade, setTrade] = useState<Trade>('Plumber');
  const [skills, setSkills] = useState('Repairs, installation');
  const [price, setPrice] = useState('₱500 – ₱2,000');
  const [bio, setBio] = useState('');
  const [locationMode, setLocationMode] = useState<LocationMode>('static');
  const [serviceArea, setServiceArea] = useState<ServiceArea | null>(null);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [availability, setAvailability] = useState<Availability>('available');
  const [authMode, setAuthMode] = useState<'sign-up' | 'sign-in'>('sign-up');
  const [authMessage, setAuthMessage] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [workerListings, setWorkerListings] = useState<WorkerListing[]>([]);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [listingsError, setListingsError] = useState('');
  const [liveSessionExpiresAt, setLiveSessionExpiresAt] = useState<string | null>(null);
  const [liveSessionMessage, setLiveSessionMessage] = useState('');
  const [liveSessionLoading, setLiveSessionLoading] = useState(false);

  const tradeColor = useMemo(() => TRADES.find((item) => item.label === trade)?.color ?? COLORS.teal, [trade]);

  async function loadWorkerListings() {
    if (!supabase) return;
    setListingsLoading(true);
    setListingsError('');
    const { data, error } = await supabase
      .from('worker_profiles')
      .select('user_id, display_name, trade, skills, price_range, introduction, availability, service_area')
      .in('availability', ['available', 'busy'])
      .order('display_name');
    if (error) {
      setListingsError(error.message);
      setWorkerListings([]);
    } else {
      setWorkerListings(data as WorkerListing[]);
    }
    setListingsLoading(false);
  }

  useEffect(() => {
    if (screen === 'home' && role === 'homeowner') void loadWorkerListings();
  }, [screen, role]);

  useEffect(() => {
    if (!supabase || !liveSessionExpiresAt) return;
    const stopForBackground = () => {
      void supabase.rpc('stop_worker_live_session').then(({ error }) => {
        if (!error) {
          setLiveSessionExpiresAt(null);
          setLiveSessionMessage('Session stopped because the app went to the background. No GPS was used.');
        }
      });
    };
    if (Platform.OS === 'web') {
      const listener = () => { if (document.hidden) stopForBackground(); };
      document.addEventListener('visibilitychange', listener);
      return () => document.removeEventListener('visibilitychange', listener);
    }
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') stopForBackground();
    });
    return () => subscription.remove();
  }, [liveSessionExpiresAt]);

  useEffect(() => {
    if (!liveSessionExpiresAt) return;
    const delay = Math.max(0, new Date(liveSessionExpiresAt).getTime() - Date.now());
    const timer = setTimeout(() => {
      if (supabase) {
        void supabase.rpc('stop_worker_live_session');
      }
      setLiveSessionExpiresAt(null);
      setLiveSessionMessage('Session expired automatically. No GPS was used.');
    }, delay);
    return () => clearTimeout(timer);
  }, [liveSessionExpiresAt]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void (async () => {
      const { data: authData } = await supabase.auth.getUser();
      if (!active || !authData.user) return;
      const { data: profile } = await supabase.from('profiles')
        .select('role, display_name')
        .eq('id', authData.user.id)
        .maybeSingle();
      if (!active || !profile) return;
      setRole(profile.role as Role);
      setName(profile.display_name);
      if (profile.role === 'worker') {
        const { data: workerProfile } = await supabase.from('worker_profiles')
          .select('trade, skills, price_range, introduction, availability, service_area')
          .eq('user_id', authData.user.id)
          .maybeSingle();
        if (!active) return;
        if (workerProfile) {
          setTrade(workerProfile.trade as Trade);
          setSkills(workerProfile.skills);
          setPrice(workerProfile.price_range);
          setBio(workerProfile.introduction);
          setAvailability(workerProfile.availability as Availability);
          setServiceArea(workerProfile.service_area as ServiceArea | null);
          const { data: locationSettings } = await supabase.from('worker_location_settings')
            .select('mode')
            .eq('user_id', authData.user.id)
            .maybeSingle();
          if (active) setLocationMode(locationSettings?.mode === 'live_opt_in' ? 'live' : 'static');
          setScreen('home');
        } else {
          setScreen('worker');
        }
      } else {
        setScreen('home');
      }
    })();
    return () => { active = false; };
  }, []);

  async function ensureAccountProfile(userId: string, accountRole: Role, displayName: string) {
    if (!supabase) return;
    const { data: existing, error: readError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle();
    if (readError) throw readError;
    if (!existing) {
      const { error } = await supabase.from('profiles').insert({
        id: userId,
        role: accountRole,
        display_name: displayName.trim(),
      });
      if (error) throw error;
    }
  }

  async function createDemoAccount() {
    if (authLoading) return;
    setAuthLoading(true);
    try {
      await submitAccount();
    } catch (error) {
      setAuthMessage(`Request failed: ${error instanceof Error ? error.message : 'Check your connection and try again.'}`);
    } finally {
      setAuthLoading(false);
    }
  }

  async function submitAccount() {
    if ((authMode === 'sign-up' && !name.trim()) || !email.includes('@') || password.length < 8) {
      setAuthMessage(authMode === 'sign-up' ? 'Enter your name, a valid email, and a password with at least 8 characters.' : 'Enter a valid email and your password (at least 8 characters).');
      return;
    }
    setAuthMessage('');
    if (supabase) {
      if (authMode === 'sign-up') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { role, display_name: name.trim() } },
        });
        if (error) {
          setAuthMessage(`Could not create account: ${error.message}`);
          return;
        }
        if (!data.session || !data.user) {
          setAuthMessage('Signup request received. If this is a new address, confirm it from your email before signing in. If it is already registered, Supabase will not create a duplicate account—use Sign in instead. Check spam if you expected a confirmation email.');
          setAuthMode('sign-in');
          return;
        }
        try {
          await ensureAccountProfile(data.user.id, role, name);
        } catch (profileError) {
          setAuthMessage(`Account created, but profile setup failed: ${profileError instanceof Error ? profileError.message : 'Try signing in again.'}`);
          return;
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error || !data.user) {
          setAuthMessage(`Could not sign in: ${error?.message ?? 'Please try again.'}`);
          return;
        }
        const accountRole = data.user.user_metadata?.role === 'worker' ? 'worker' : 'homeowner';
        const accountName = String(data.user.user_metadata?.display_name ?? name.trim() ?? '');
        try {
          await ensureAccountProfile(data.user.id, accountRole, accountName || 'Neighbor');
        } catch (profileError) {
          setAuthMessage(`Profile setup failed: ${profileError instanceof Error ? profileError.message : 'Please try again.'}`);
          return;
        }
        setRole(accountRole);
        setName(accountName || 'Neighbor');
        if (accountRole === 'worker') {
          const { data: workerProfile, error: workerReadError } = await supabase
            .from('worker_profiles')
            .select('trade, skills, price_range, introduction, availability, service_area')
            .eq('user_id', data.user.id)
            .maybeSingle();
          if (workerReadError) {
            setAuthMessage(`Could not load worker profile: ${workerReadError.message}`);
            return;
          }
          if (workerProfile) {
            setTrade(workerProfile.trade as Trade);
            setSkills(workerProfile.skills);
            setPrice(workerProfile.price_range);
            setBio(workerProfile.introduction);
            setAvailability(workerProfile.availability as Availability);
            setServiceArea(workerProfile.service_area as ServiceArea | null);
            const { data: locationSettings } = await supabase
              .from('worker_location_settings')
              .select('mode')
              .eq('user_id', data.user.id)
              .maybeSingle();
            setLocationMode(locationSettings?.mode === 'live_opt_in' ? 'live' : 'static');
            setScreen('home');
          } else {
            setScreen('worker');
          }
        } else {
          setScreen('home');
        }
        return;
      }
    }
    setScreen(role === 'worker' ? 'worker' : 'home');
  }

  function continueToLocation() {
    if (!bio.trim()) {
      Alert.alert('Add a short introduction', 'Tell neighbors a little about your work.');
      return;
    }
    setScreen('location');
  }

  async function finishWorkerSetup() {
    if (!serviceArea && locationMode === 'static') {
      Alert.alert('Choose your service area', 'Select a broad service area on the map. No exact pin or coordinates are saved.');
      return;
    }
    if (!privacyAccepted) {
      Alert.alert('Privacy confirmation needed', 'Review and accept the location privacy notice to continue.');
      return;
    }
    if (supabase) {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        Alert.alert('Sign in required', 'Your session ended. Sign in again to finish your worker profile.');
        setScreen('account');
        setAuthMode('sign-in');
        return;
      }
      const { error: workerError } = await supabase.from('worker_profiles').upsert({
        user_id: authData.user.id,
        display_name: name.trim(),
        trade,
        skills: skills.trim(),
        price_range: price.trim(),
        introduction: bio.trim(),
        availability,
        service_area: serviceArea,
      }, { onConflict: 'user_id' });
      if (workerError) {
        Alert.alert('Could not save worker profile', workerError.message);
        return;
      }
      const locationModeForDatabase = availability === 'off' ? 'fixed_area' : locationMode === 'static' ? 'fixed_area' : 'live_opt_in';
      const { error: locationError } = await supabase.from('worker_location_settings').upsert({
        user_id: authData.user.id,
        mode: locationModeForDatabase,
        consented_at: locationModeForDatabase === 'live_opt_in' ? new Date().toISOString() : null,
      }, { onConflict: 'user_id' });
      if (locationError) {
        Alert.alert('Profile saved, location choice not saved', locationError.message);
        return;
      }
    }
    setScreen('home');
  }

  function reset() {
    setScreen('role');
    setRole('homeowner');
    setName('');
    setEmail('');
    setPassword('');
    setTrade('Plumber');
    setSkills('Repairs, installation');
    setPrice('₱500 – ₱2,000');
    setBio('');
    setLocationMode('static');
    setPrivacyAccepted(false);
    setServiceArea(null);
    setAvailability('available');
    setAuthMode('sign-up');
    setWorkerListings([]);
    setListingsError('');
    setLiveSessionExpiresAt(null);
    setLiveSessionMessage('');
  }

  async function signOut() {
    if (supabase) {
      if (liveSessionExpiresAt) {
        const { error: sessionError } = await supabase.rpc('stop_worker_live_session');
        if (sessionError) {
          Alert.alert('Could not stop the privacy session', sessionError.message);
          return;
        }
        setLiveSessionExpiresAt(null);
      }
      const { error } = await supabase.auth.signOut();
      if (error) {
        Alert.alert('Could not sign out', error.message);
        return;
      }
    }
    reset();
  }

  async function changeAvailability(status: Availability) {
    if (supabase) {
      if (status === 'off' && liveSessionExpiresAt) {
        const { error: sessionError } = await supabase.rpc('stop_worker_live_session');
        if (sessionError) {
          Alert.alert('Could not stop the privacy session', sessionError.message);
          return;
        }
        setLiveSessionExpiresAt(null);
      }
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        Alert.alert('Sign in required', 'Sign in again to update availability.');
        return;
      }
      const { error } = await supabase.from('worker_profiles')
        .update({ availability: status })
        .eq('user_id', authData.user.id);
      if (error) {
        Alert.alert('Availability was not updated', error.message);
        return;
      }
      if (status === 'off') {
        const { error: locationError } = await supabase.from('worker_location_settings').upsert({
          user_id: authData.user.id,
          mode: 'fixed_area',
          consented_at: null,
        }, { onConflict: 'user_id' });
        if (locationError) {
          Alert.alert('Availability changed, but location preference was not reset', locationError.message);
        }
        setLocationMode('static');
      }
    }
    setAvailability(status);
  }

  async function startPrivacyControlSession() {
    if (!supabase || liveSessionLoading) return;
    setLiveSessionLoading(true);
    setLiveSessionMessage('');
    const { data, error } = await supabase.rpc('start_worker_live_session', { p_duration_minutes: 1 });
    if (error) {
      setLiveSessionMessage(`Could not start session: ${error.message}`);
    } else {
      setLiveSessionExpiresAt(String(data));
      setLiveSessionMessage('One-minute control test active. No GPS or location data is collected.');
    }
    setLiveSessionLoading(false);
  }

  async function stopPrivacyControlSession() {
    if (!supabase || liveSessionLoading) return;
    setLiveSessionLoading(true);
    const { error } = await supabase.rpc('stop_worker_live_session');
    if (error) {
      setLiveSessionMessage(`Could not stop session: ${error.message}`);
    } else {
      setLiveSessionExpiresAt(null);
      setLiveSessionMessage('Session stopped. No GPS was used.');
    }
    setLiveSessionLoading(false);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.topbar}>
          <View style={styles.brandMark}><Text style={styles.brandIcon}>P</Text></View>
          <View style={styles.brandCopy}><Text style={styles.brand}>Pakyaw Ledger</Text><Text style={styles.demo}>TEAM DEMO · ENGLISH</Text></View>
          {screen !== 'role' && screen !== 'home' ? <Pressable onPress={() => setScreen(screen === 'location' ? 'worker' : screen === 'worker' ? 'account' : screen === 'account' ? 'welcome' : 'role')}><Text style={styles.back}>Back</Text></Pressable> : null}
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {screen === 'role' && <>
            <Text style={styles.eyebrow}>LOCAL SKILLS. REAL TRUST.</Text>
            <Text style={styles.title}>Good work starts{ '\n' }with a fair deal.</Text>
            <Text style={styles.lead}>Find a trusted neighborhood worker, or build a record that shows what you can do.</Text>
            <View style={styles.heroCard}>
              <View style={styles.heroHouse}><Text style={styles.heroIcon}>⌂</Text><View style={styles.heroPin}><Text>✦</Text></View></View>
              <View style={styles.heroMeta}><Text style={styles.heroTag}>PAKYAW · FIXED JOB PRICE</Text><Text style={styles.heroTitle}>A fair price. Proof of good work.</Text><Text style={styles.smallMuted}>Built for homeowners and skilled workers in Cebu.</Text></View>
            </View>
            <Text style={styles.sectionTitle}>How will you use the app?</Text>
            <RoleCard active={role === 'homeowner'} icon="⌂" title="Homeowner" subtitle="Find help for your home" onPress={() => setRole('homeowner')} />
            <RoleCard active={role === 'worker'} icon="✦" title="Worker" subtitle="Show your skills and past jobs" onPress={() => setRole('worker')} />
            <Button label="Get started" onPress={() => setScreen('welcome')} />
            <Text style={styles.fine}>Demo only · No real account or location is saved.</Text>
          </>}

          {screen === 'welcome' && <>
            <Text style={styles.eyebrow}>WELCOME TO PAKYAW LEDGER</Text>
            <Text style={styles.title}>A safer way to{ '\n' }get work done.</Text>
            <Text style={styles.lead}>{role === 'homeowner' ? 'See clear price ranges and proof of completed jobs before you invite someone to your home.' : 'Build a simple profile that helps nearby customers see your skills, fair prices, and finished work.'}</Text>
            <View style={styles.promiseCard}><Text style={styles.promiseIcon}>🛡️</Text><View style={styles.flex}><Text style={styles.cardTitle}>Your privacy comes first</Text><Text style={styles.smallMuted}>Your location is private by default. Live sharing is optional, temporary, and always in your control.</Text></View></View>
            <View style={styles.promiseCard}><Text style={styles.promiseIcon}>📷</Text><View style={styles.flex}><Text style={styles.cardTitle}>Trust built on proof</Text><Text style={styles.smallMuted}>Completed jobs can be confirmed by the customer before they appear on a worker profile.</Text></View></View>
            <Button label="Create an account" onPress={() => setScreen('account')} />
            <Button label="Choose a different role" secondary onPress={() => setScreen('role')} />
          </>}

          {screen === 'account' && <>
            <Progress step={role === 'worker' ? 1 : 1} total={role === 'worker' ? 3 : 2} />
            <Text style={styles.eyebrow}>{authMode === 'sign-in' ? 'WELCOME BACK' : role === 'worker' ? 'WORKER · STEP 1 OF 3' : 'HOMEOWNER · STEP 1 OF 2'}</Text>
            <Text style={styles.title}>{authMode === 'sign-in' ? <>Sign in to{ '\n' }your account.</> : <>Let’s set up{ '\n' }your account.</>}</Text>
            <Text style={styles.lead}>{supabase ? authMode === 'sign-in' ? 'Sign in with the email and password for your Pakyaw Ledger account.' : 'Create a real account with Supabase Auth.' : 'Demo mode: account details stay on this screen and are not uploaded or stored.'}</Text>
            {authMode === 'sign-up' ? <Field label="Your name" value={name} onChangeText={setName} placeholder="e.g. Maria Santos" autoCapitalize="words" /> : null}
            <Field label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
            <Field label="Password" value={password} onChangeText={setPassword} placeholder={authMode === 'sign-in' ? 'Your password' : 'At least 8 characters'} secureTextEntry />
            {!supabase ? <View style={styles.notice}><Text style={styles.noticeIcon}>ℹ</Text><Text style={styles.noticeText}>Supabase is not configured. This will continue in local demo mode.</Text></View> : null}
            <Button label={authLoading ? authMode === 'sign-in' ? 'Signing in…' : 'Creating account…' : authMode === 'sign-in' ? 'Sign in' : 'Create account'} onPress={createDemoAccount} disabled={authLoading} />
            {authMessage ? <View style={styles.notice}><Text style={styles.noticeText}>{authMessage}</Text></View> : null}
            {supabase ? <Button label={authMode === 'sign-in' ? 'Need an account? Sign up' : 'Already have an account? Sign in'} secondary disabled={authLoading} onPress={() => { setAuthMessage(''); setAuthMode(authMode === 'sign-in' ? 'sign-up' : 'sign-in'); }} /> : null}
          </>}

          {screen === 'worker' && <>
            <Progress step={2} total={3} />
            <Text style={styles.eyebrow}>WORKER · STEP 2 OF 3</Text>
            <Text style={styles.title}>Tell neighbors{ '\n' }what you do.</Text>
            <Text style={styles.lead}>Keep it short. You can add more skills and photos later.</Text>
            <Text style={styles.label}>Choose your main trade</Text>
            <View style={styles.tradeGrid}>{TRADES.map((item) => <Pressable key={item.label} onPress={() => setTrade(item.label)} style={[styles.tradeOption, trade === item.label && { borderColor: item.color, backgroundColor: '#F4F8F6' }]}><Text style={styles.tradeIcon}>{item.icon}</Text><Text style={styles.tradeText}>{item.label}</Text></Pressable>)}</View>
            <Field label="Skills" value={skills} onChangeText={setSkills} placeholder="Repairs, installation" />
            <Field label="Typical job price range" value={price} onChangeText={setPrice} placeholder="₱500 – ₱2,000" />
            <Field label="Short introduction" value={bio} onChangeText={setBio} placeholder="What work do you do best?" multiline />
            <Button label="Continue to location privacy" onPress={continueToLocation} color={tradeColor} />
          </>}

          {screen === 'location' && <>
            <Progress step={3} total={3} />
            <Text style={styles.eyebrow}>WORKER · STEP 3 OF 3</Text>
            <Text style={styles.title}>Choose how customers{ '\n' }can find you.</Text>
            <Text style={styles.lead}>Fixed service area is selected by default. This build does not use GPS or share a live location.</Text>
            <View style={styles.privacyCard}><Text style={styles.privacyTitle}>Location privacy, in plain language</Text><Text style={styles.smallMuted}>Your selected broad zone is saved. The app does not save a pin or latitude/longitude. Homeowners see only the zone name; live tracking is not implemented.</Text><Text style={styles.privacyLegal}>Privacy notice · Data Privacy Act of 2012 (RA 10173)</Text></View>
            <Pressable onPress={() => setLocationMode('static')} style={[styles.modeCard, locationMode === 'static' && styles.modeActive]}><View style={[styles.radio, locationMode === 'static' && styles.radioOn]} /><View style={styles.flex}><Text style={styles.cardTitle}>Fixed service area <Text style={styles.recommended}>DEFAULT</Text></Text><Text style={styles.smallMuted}>Choose one broad zone. Its generic center is shown on the map; it is not your exact location.</Text></View></Pressable>
            {locationMode === 'static' && <><View style={styles.mapPreview}><LocationMap area={serviceArea} /><Text style={styles.mapCaption}>{serviceArea ? `Approximate ${SERVICE_AREAS.find((area) => area.id === serviceArea)?.label}` : 'Choose a broad service zone'}</Text></View><Text style={styles.mapAttribution}>Map data © OpenStreetMap contributors. Map marker shows the zone center only.</Text><View style={styles.areaOptions}>{SERVICE_AREAS.map((area) => <Pressable key={area.id} onPress={() => setServiceArea(area.id)} style={[styles.availabilityOption, serviceArea === area.id && styles.modeActive]}><Text style={styles.cardTitle}>{area.label}</Text><Text style={styles.smallMuted}>Approximate zone · no exact pin saved</Text></Pressable>)}</View></>}
            <Pressable onPress={() => { setLocationMode('live'); setPrivacyAccepted(false); }} style={[styles.modeCard, locationMode === 'live' && styles.modeActive]}><View style={[styles.radio, locationMode === 'live' && styles.radioOn]} /><View style={styles.flex}><Text style={styles.cardTitle}>Live location <Text style={styles.optional}>OPTIONAL</Text></Text><Text style={styles.smallMuted}>Record an optional preference for a future feature. This does not start GPS or live sharing.</Text></View></Pressable>
            {locationMode === 'live' && <View style={styles.notice}><Text style={styles.noticeIcon}>ⓘ</Text><Text style={styles.noticeText}>No location permission is requested, no coordinates are collected, and no live session is created.</Text></View>}
            <Pressable onPress={() => setPrivacyAccepted((value) => !value)} style={styles.consentRow}><View style={[styles.checkbox, privacyAccepted && styles.checked]}>{privacyAccepted ? <Text style={styles.checkmark}>✓</Text> : null}</View><Text style={styles.consentText}>I understand how my service location is shared and can change this choice later.</Text></Pressable>
            <Button label="Finish worker setup" onPress={finishWorkerSetup} />
          </>}

          {screen === 'home' && <>
            <View style={styles.successMark}><Text style={styles.successGlyph}>✓</Text></View>
            <Text style={styles.eyebrow}>{supabase ? role === 'worker' ? 'WORKER PROFILE' : 'HOMEOWNER ACCOUNT' : 'PHASE 1 DEMO'}</Text>
            <Text style={styles.title}>You’re ready,{ '\n' }{name.trim() || 'neighbor'}.</Text>
            <Text style={styles.lead}>{role === 'worker' ? supabase ? 'Your worker profile and availability are saved to your account. GPS is disabled; live session controls below do not collect location.' : 'Your worker profile is set up for the demo. Your chosen trade is ready for the next phase.' : 'Your homeowner account is ready. Explore how the app will help you find trusted local workers.'}</Text>
            {role === 'worker' ? <>
              <View style={styles.workerPreview}><View style={[styles.avatar, { backgroundColor: tradeColor }]}><Text style={styles.avatarText}>{name.trim().slice(0, 1).toUpperCase() || 'W'}</Text></View><View style={styles.flex}><Text style={styles.cardTitle}>{name.trim() || 'Your worker profile'}</Text><Text style={styles.smallMuted}>{trade} · {price}</Text><Text style={styles.available}><Text style={{ color: availability === 'available' ? COLORS.green : availability === 'busy' ? COLORS.amber : COLORS.muted }}>●</Text> {availability === 'available' ? 'Available for requests' : availability === 'busy' ? 'Busy · not taking requests' : 'Off · hidden from requests'}</Text></View></View>
              <Text style={styles.sectionTitle}>Availability</Text>
              <Text style={styles.smallMuted}>{supabase ? 'Choose whether your worker listing appears open to requests. This setting is saved to your account.' : 'Choose whether neighbors can send you a request. This is temporary demo state and is not shared online.'}</Text>
              <View style={styles.availabilityOptions}>{(['available', 'busy', 'off'] as const).map((status) => <Pressable key={status} onPress={() => { void changeAvailability(status); }} style={[styles.availabilityOption, availability === status && styles.modeActive]}><Text style={styles.cardTitle}>{status === 'available' ? 'Available' : status === 'busy' ? 'Busy' : 'Off'}</Text><Text style={styles.smallMuted}>{status === 'available' ? 'Show as open to requests' : status === 'busy' ? 'Show that you are occupied' : 'Hide your profile from requests'}</Text></Pressable>)}</View>
              <Button label="Manage location preferences" secondary onPress={() => { setPrivacyAccepted(false); setScreen('location'); }} />
              <View style={styles.privacyCard}><Text style={styles.privacyTitle}>Location privacy</Text><Text style={styles.smallMuted}>Saved area: {serviceArea ? SERVICE_AREAS.find((area) => area.id === serviceArea)?.label : 'Not set'}. No exact coordinates are stored; GPS and live sharing are not implemented.</Text></View>
              {supabase && locationMode === 'live' && availability !== 'off' ? <View style={styles.privacyCard}><Text style={styles.privacyTitle}>Live session safeguards · test only</Text><Text style={styles.smallMuted}>This checks opt-in, expiry, and stop controls. It stores only an expiry timestamp. No GPS or location data is collected, and homeowners cannot see or follow this session.</Text>{liveSessionExpiresAt ? <Text style={styles.cardTitle}>Control session expires {new Date(liveSessionExpiresAt).toLocaleTimeString()}</Text> : null}{liveSessionMessage ? <Text style={styles.smallMuted}>{liveSessionMessage}</Text> : null}{liveSessionExpiresAt ? <Button label={liveSessionLoading ? 'Stopping…' : 'Stop session now'} onPress={stopPrivacyControlSession} disabled={liveSessionLoading} /> : <Button label={liveSessionLoading ? 'Starting…' : 'Start 1-minute expiry test'} onPress={startPrivacyControlSession} disabled={liveSessionLoading} />}</View> : null}
            </> : <><Text style={styles.sectionTitle}>Popular services</Text><View style={styles.tradeGrid}>{TRADES.map((item) => <View key={item.label} style={styles.tradeOption}><Text style={styles.tradeIcon}>{item.icon}</Text><Text style={styles.tradeText}>{item.label}</Text></View>)}</View><View style={styles.privacyCard}><Text style={styles.cardTitle}>Trust before the job</Text><Text style={styles.smallMuted}>Browse workers by trade, see clear price ranges, and review customer-confirmed work.</Text></View></>}
            {role === 'homeowner' ? <>
              <Text style={styles.sectionTitle}>Workers taking requests</Text>
              {!supabase ? <View style={styles.notice}><Text style={styles.noticeText}>Connect Supabase to load real worker listings. No sample worker locations are shown.</Text></View> : null}
              {supabase && listingsLoading ? <Text style={styles.smallMuted}>Loading worker listings…</Text> : null}
              {supabase && listingsError ? <View style={styles.notice}><Text style={styles.noticeText}>Could not load listings: {listingsError}</Text></View> : null}
              {supabase && !listingsLoading && !listingsError && workerListings.length === 0 ? <Text style={styles.smallMuted}>No workers are currently Available or Busy.</Text> : null}
              {workerListings.map((worker) => <View key={worker.user_id} style={styles.listingCard}><View style={styles.listingHeader}><Text style={styles.cardTitle}>{worker.display_name}</Text><Text style={styles.smallMuted}>{worker.availability === 'available' ? 'Available' : 'Busy'}</Text></View><Text style={styles.smallMuted}>{worker.trade} · {worker.price_range}</Text>{worker.service_area ? <Text style={styles.smallMuted}>Approximate area: {SERVICE_AREAS.find((area) => area.id === worker.service_area)?.label ?? 'Service area'}</Text> : null}{worker.skills ? <Text style={styles.smallMuted}>{worker.skills}</Text> : null}{worker.introduction ? <Text style={styles.listingIntro}>{worker.introduction}</Text> : null}</View>)}
              {supabase ? <Button label={listingsLoading ? 'Refreshing…' : 'Refresh worker listings'} secondary onPress={() => { void loadWorkerListings(); }} /> : null}
            </> : null}
            <View style={styles.phaseTag}><Text style={styles.phaseTagText}>NEXT: ANDROID LOCATION PRIVACY CHECK</Text></View>
            <Button label="Back to start" secondary onPress={reset} />
            {supabase ? <Button label="Sign out" secondary onPress={signOut} /> : null}
          </>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function RoleCard({ active, icon, title, subtitle, onPress }: { active: boolean; icon: string; title: string; subtitle: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[styles.roleCard, active && styles.roleActive]}><View style={styles.roleIcon}><Text style={styles.roleIconText}>{icon}</Text></View><View style={styles.flex}><Text style={styles.roleTitle}>{title}</Text><Text style={styles.smallMuted}>{subtitle}</Text></View><View style={[styles.radio, active && styles.radioOn]} /></Pressable>;
}

function Field({ label, ...props }: React.ComponentProps<typeof TextInput> & { label: string }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput placeholderTextColor="#71837D" style={[styles.input, props.multiline && styles.multiline]} accessibilityLabel={label} {...props} /></View>;
}

function Button({ label, onPress, secondary, color, disabled }: { label: string; onPress: () => void; secondary?: boolean; color?: string; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, secondary && styles.buttonSecondary, color && !secondary && { backgroundColor: color }, pressed && styles.pressed, disabled && { opacity: 0.55 }]}><Text style={[styles.buttonText, secondary && styles.buttonSecondaryText]}>{label}</Text></Pressable>;
}

function Progress({ step, total }: { step: number; total: number }) {
  return <View style={styles.progressWrap}><View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${(step / total) * 100}%` }]} /></View><Text style={styles.progressLabel}>STEP {step} OF {total}</Text></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.canvas }, flex: { flex: 1 },
  topbar: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, backgroundColor: COLORS.paper, borderBottomColor: COLORS.line, borderBottomWidth: 1, gap: 11 },
  brandMark: { width: 38, height: 38, borderRadius: 13, backgroundColor: COLORS.teal, alignItems: 'center', justifyContent: 'center' }, brandIcon: { color: 'white', fontSize: 22, fontWeight: '800' }, brandCopy: { flex: 1 }, brand: { fontSize: 16, fontWeight: '800', color: COLORS.ink }, demo: { fontSize: 9, letterSpacing: 1.2, fontWeight: '700', color: COLORS.muted, marginTop: 2 }, back: { color: COLORS.teal, fontWeight: '700', padding: 8 },
  content: { padding: 22, paddingBottom: 38, maxWidth: 560, width: '100%', alignSelf: 'center' }, eyebrow: { color: COLORS.teal, fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginTop: 15, marginBottom: 10 }, title: { color: COLORS.ink, fontSize: 34, lineHeight: 39, letterSpacing: -1, fontWeight: '800' }, lead: { color: COLORS.muted, fontSize: 15, lineHeight: 23, marginTop: 10, marginBottom: 20 },
  heroCard: { backgroundColor: COLORS.tealLight, borderRadius: 21, padding: 17, marginTop: 2, marginBottom: 25, overflow: 'hidden' }, heroHouse: { height: 110, borderRadius: 15, backgroundColor: '#B8DBD0', alignItems: 'center', justifyContent: 'center', marginBottom: 13, position: 'relative' }, heroIcon: { fontSize: 76, color: COLORS.teal, lineHeight: 90 }, heroPin: { position: 'absolute', top: 22, right: '28%', width: 33, height: 33, borderRadius: 17, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }, heroMeta: { gap: 4 }, heroTag: { color: COLORS.teal, fontSize: 10, letterSpacing: 1.1, fontWeight: '800' }, heroTitle: { fontSize: 17, fontWeight: '800', color: COLORS.ink }, smallMuted: { color: COLORS.muted, fontSize: 13, lineHeight: 19 }, sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.ink, marginTop: 4, marginBottom: 11 },
  roleCard: { backgroundColor: COLORS.paper, borderWidth: 1.5, borderColor: COLORS.line, borderRadius: 16, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10, minHeight: 72 }, roleActive: { borderColor: COLORS.teal, backgroundColor: '#F7FBF9' }, roleIcon: { width: 43, height: 43, backgroundColor: COLORS.tealLight, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, roleIconText: { color: COLORS.teal, fontSize: 23, fontWeight: '700' }, roleTitle: { color: COLORS.ink, fontSize: 15, fontWeight: '800', marginBottom: 2 }, radio: { width: 21, height: 21, borderRadius: 11, borderWidth: 1.5, borderColor: '#9BAAA5', alignItems: 'center', justifyContent: 'center' }, radioOn: { borderColor: COLORS.teal, borderWidth: 6 },
  button: { backgroundColor: COLORS.teal, minHeight: 52, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginTop: 12, paddingHorizontal: 18 }, buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' }, buttonSecondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: COLORS.line, marginTop: 8 }, buttonSecondaryText: { color: COLORS.teal }, pressed: { opacity: 0.84, transform: [{ scale: 0.99 }] }, fine: { textAlign: 'center', color: COLORS.muted, fontSize: 11, marginTop: 12 },
  promiseCard: { flexDirection: 'row', gap: 13, padding: 16, backgroundColor: COLORS.paper, borderRadius: 16, borderWidth: 1, borderColor: COLORS.line, marginBottom: 10 }, promiseIcon: { fontSize: 24 }, cardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.ink, marginBottom: 4 },
  progressWrap: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 7 }, progressTrack: { height: 6, flex: 1, borderRadius: 4, backgroundColor: COLORS.line, overflow: 'hidden' }, progressFill: { height: 6, backgroundColor: COLORS.teal, borderRadius: 4 }, progressLabel: { color: COLORS.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1 }, field: { marginBottom: 14 }, label: { fontSize: 13, fontWeight: '700', color: COLORS.ink, marginBottom: 7 }, input: { backgroundColor: COLORS.paper, borderColor: COLORS.line, borderWidth: 1, minHeight: 50, borderRadius: 13, paddingHorizontal: 14, color: COLORS.ink, fontSize: 15 }, multiline: { minHeight: 88, paddingTop: 13, textAlignVertical: 'top' }, notice: { backgroundColor: '#F5F1E8', borderRadius: 13, padding: 13, flexDirection: 'row', gap: 10, marginVertical: 8 }, noticeIcon: { color: COLORS.amber, fontWeight: '900', fontSize: 16 }, noticeText: { flex: 1, color: '#66512F', fontSize: 12, lineHeight: 18 },
  tradeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 18 }, tradeOption: { width: '48%', minHeight: 70, backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line, borderRadius: 14, padding: 11, justifyContent: 'center' }, tradeIcon: { fontSize: 21, marginBottom: 4 }, tradeText: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  availabilityOptions: { gap: 8, marginTop: 12, marginBottom: 12 }, availabilityOption: { backgroundColor: COLORS.paper, borderWidth: 1.5, borderColor: COLORS.line, borderRadius: 14, padding: 13 },
  listingCard: { backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line, borderRadius: 15, padding: 14, marginTop: 9, gap: 5 }, listingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }, listingIntro: { color: COLORS.ink, fontSize: 13, lineHeight: 19, marginTop: 3 },
  privacyCard: { backgroundColor: COLORS.tealLight, padding: 15, borderRadius: 16, marginBottom: 12, gap: 5 }, privacyTitle: { color: COLORS.teal, fontSize: 14, fontWeight: '800' }, privacyLegal: { color: COLORS.teal, fontSize: 10, fontWeight: '700', marginTop: 4 }, modeCard: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', padding: 14, borderRadius: 15, backgroundColor: COLORS.paper, borderWidth: 1.5, borderColor: COLORS.line, marginBottom: 9 }, modeActive: { borderColor: COLORS.teal }, recommended: { fontSize: 9, letterSpacing: 0.8, color: COLORS.green }, optional: { fontSize: 9, letterSpacing: 0.8, color: COLORS.amber },
  mapPreview: { height: 214, borderRadius: 15, backgroundColor: '#DDE9E1', marginBottom: 4, overflow: 'hidden' }, mapCaption: { position: 'absolute', left: 8, bottom: 10, fontSize: 10, color: COLORS.ink, fontWeight: '700', backgroundColor: '#FFFFFFDD', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8 }, mapAttribution: { color: COLORS.muted, fontSize: 10, marginBottom: 10 }, areaOptions: { gap: 8, marginBottom: 10 }, consentRow: { flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 8 }, checkbox: { width: 22, height: 22, borderWidth: 1.5, borderColor: '#9BAAA5', borderRadius: 6, alignItems: 'center', justifyContent: 'center' }, checked: { backgroundColor: COLORS.teal, borderColor: COLORS.teal }, checkmark: { color: '#FFFFFF', fontWeight: '900' }, consentText: { flex: 1, color: COLORS.ink, fontSize: 12, lineHeight: 17 },
  successMark: { width: 58, height: 58, borderRadius: 30, backgroundColor: '#DCF2E4', alignItems: 'center', justifyContent: 'center', marginTop: 16, marginBottom: 8 }, successGlyph: { fontSize: 30, color: COLORS.green, fontWeight: '900' }, workerPreview: { flexDirection: 'row', gap: 13, backgroundColor: COLORS.paper, borderRadius: 17, borderWidth: 1, borderColor: COLORS.line, padding: 16, marginVertical: 12 }, avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' }, available: { color: COLORS.muted, fontSize: 11, marginTop: 7 }, greenDot: { color: COLORS.green }, phaseTag: { padding: 13, backgroundColor: COLORS.tealLight, alignItems: 'center', borderRadius: 12, marginVertical: 14 }, phaseTagText: { color: COLORS.teal, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
});
