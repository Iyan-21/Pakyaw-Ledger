import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { supabase } from '../lib/supabase';
import LocationMap from '../components/LocationMap';
import WorkerLiveMap from '../components/WorkerLiveMap';
import HomeownerMap from '../components/HomeownerMap';
import PriceEstimator from '../components/PriceEstimator';
import WorkerProfileView from '../components/WorkerProfileView';
import { SERVICE_AREAS, type ServiceArea } from '../constants/serviceAreas';
import { workerLiveLocationEnabled } from '../lib/workerLiveLocationFeature';
import {
  LANGUAGE_LABELS,
  tradeDisplayName,
  TRANSLATIONS,
  type AppLanguage,
} from '../constants/i18n';
import { getThemeColors, type ThemeColors, type ThemeMode } from '../constants/theme';
import {
  TRADE_OPTIONS,
  type AppNotification,
  type Availability,
  type LocationMode,
  type ProofStatus,
  type Role,
  type ServiceRequest,
  type Trade,
  type WorkerListing,
  type WorkerReview,
  type WorkerStats,
} from '../constants/types';

type Screen =
  | 'role'
  | 'welcome'
  | 'account'
  | 'worker'
  | 'location'
  | 'worker-live-location'
  | 'request'
  | 'requests'
  | 'job-proof'
  | 'home'
  | 'map'
  | 'estimator'
  | 'worker-profile'
  | 'edit-worker'
  | 'notifications'
  | 'settings';

const DEMO_WORKERS: WorkerListing[] = [
  {
    user_id: 'demo-worker-1',
    display_name: 'Kuya Ben',
    trade: 'Plumber',
    extra_trades: ['Mason'],
    skills: 'Pipe leaks, faucet install, toilet repair',
    price_range: '₱450 – ₱1,500',
    introduction: '10 years experience in Mabolo and Lahug households. Clean, fast pakyaw pricing.',
    availability: 'available',
    service_area: 'central',
    completed_jobs_count: 14,
    avg_rating: 4.9,
    review_count: 11,
    endorsement_count: 8,
    blurred_latitude: 10.3182,
    blurred_longitude: 123.8881,
  },
  {
    user_id: 'demo-worker-2',
    display_name: 'Noy Carlo',
    trade: 'Electrician',
    extra_trades: ['Aircon cleaner'],
    skills: 'Outlets, breakers, ceiling fans, wiring check',
    price_range: '₱400 – ₱1,800',
    introduction: 'Safety-first electrical troubleshooting across Talamban and Banilad.',
    availability: 'available',
    service_area: 'north',
    completed_jobs_count: 9,
    avg_rating: 4.8,
    review_count: 7,
    endorsement_count: 6,
    blurred_latitude: 10.3585,
    blurred_longitude: 123.9022,
  },
  {
    user_id: 'demo-worker-3',
    display_name: 'Ate Grace',
    trade: 'Aircon cleaner',
    extra_trades: [],
    skills: 'Split & window type cleaning, drain flush',
    price_range: '₱550 – ₱1,200',
    introduction: 'Careful indoor cleaning with drop cloth so walls and beds stay dry.',
    availability: 'busy',
    service_area: 'south',
    completed_jobs_count: 19,
    avg_rating: 5.0,
    review_count: 16,
    endorsement_count: 14,
    blurred_latitude: 10.2724,
    blurred_longitude: 123.8732,
  },
];

export default function OnboardingScreen() {
  const [lang, setLang] = useState<AppLanguage>('ceb');
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const colors = useMemo(() => getThemeColors(themeMode), [themeMode]);
  const t = TRANSLATIONS[lang];

  const [screen, setScreen] = useState<Screen>('role');
  const [estimatorReturnScreen, setEstimatorReturnScreen] = useState<'role' | 'home'>('home');
  const [role, setRole] = useState<Role>('homeowner');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [trade, setTrade] = useState<Trade>('Plumber');
  const [extraTrades, setExtraTrades] = useState<Trade[]>([]);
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
  const [tradeFilter, setTradeFilter] = useState<Trade | 'ALL'>('ALL');
  const [availableOnlyFilter, setAvailableOnlyFilter] = useState(false);
  const [favoritesOnlyFilter, setFavoritesOnlyFilter] = useState(false);
  const [favoriteWorkerIds, setFavoriteWorkerIds] = useState<string[]>([]);
  const [mapSelectedWorkerId, setMapSelectedWorkerId] = useState<string | null>(null);

  const [selectedWorker, setSelectedWorker] = useState<WorkerListing | null>(null);
  const [profileWorker, setProfileWorker] = useState<WorkerListing | null>(null);
  const [profileReviews, setProfileReviews] = useState<WorkerReview[]>([]);
  const [profileReviewsLoading, setProfileReviewsLoading] = useState(false);
  const [profileReturnScreen, setProfileReturnScreen] = useState<'home' | 'map'>('home');

  const [workerStats, setWorkerStats] = useState<WorkerStats | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editMessage, setEditMessage] = useState('');

  const [requestTask, setRequestTask] = useState('');
  const [requestQuantity, setRequestQuantity] = useState('1');
  const [requestQuotedPrice, setRequestQuotedPrice] = useState('');
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [requestSubmitting, setRequestSubmitting] = useState(false);

  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { rating: number; comment: string; endorsed: boolean }>
  >({});
  const [seenNotificationIds, setSeenNotificationIds] = useState<string[]>([]);

  const [selectedServiceRequest, setSelectedServiceRequest] = useState<ServiceRequest | null>(null);
  const [beforeProofUri, setBeforeProofUri] = useState<string | null>(null);
  const [afterProofUri, setAfterProofUri] = useState<string | null>(null);
  const [proofMessage, setProofMessage] = useState('');
  const [proofLoading, setProofLoading] = useState(false);

  const [liveSessionExpiresAt, setLiveSessionExpiresAt] = useState<string | null>(null);
  const [liveSessionMessage, setLiveSessionMessage] = useState('');
  const [liveSessionLoading, setLiveSessionLoading] = useState(false);
  const [liveLocation, setLiveLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number | null;
  } | null>(null);
  const [liveLocationExpiresAt, setLiveLocationExpiresAt] = useState<string | null>(null);
  const [liveLocationMessage, setLiveLocationMessage] = useState('');
  const [liveLocationStarting, setLiveLocationStarting] = useState(false);
  const liveLocationWatcher = useRef<Location.LocationSubscription | null>(null);
  const liveLocationRun = useRef(0);
  const liveLocationExpiresAtRef = useRef<string | null>(null);

  const tradeColor = useMemo(
    () => TRADE_OPTIONS.find((item) => item.label === trade)?.color ?? colors.teal,
    [trade, colors.teal],
  );

  const displayedWorkers = useMemo(() => {
    const base = supabase ? workerListings : DEMO_WORKERS;
    return base
      .filter((worker) => {
        if (availableOnlyFilter && worker.availability !== 'available') return false;
        if (favoritesOnlyFilter && !favoriteWorkerIds.includes(worker.user_id)) return false;
        if (tradeFilter !== 'ALL') {
          const trades = [worker.trade, ...(worker.extra_trades ?? [])];
          if (!trades.includes(tradeFilter)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.availability === b.availability) return a.display_name.localeCompare(b.display_name);
        return a.availability === 'available' ? -1 : 1;
      });
  }, [supabase, workerListings, availableOnlyFilter, favoritesOnlyFilter, favoriteWorkerIds, tradeFilter]);

  const notifications = useMemo<AppNotification[]>(() => {
    const items: AppNotification[] = [];
    for (const req of serviceRequests) {
      if (role === 'worker' && req.status === 'pending') {
        items.push({
          id: `req-pending-${req.id}`,
          title: 'Bag-ong hangyo (New request)',
          body: req.task_description,
          timestamp: req.created_at,
          targetScreen: 'requests',
        });
      }
      if (role === 'homeowner' && req.status !== 'pending') {
        items.push({
          id: `req-${req.status}-${req.id}`,
          title: req.status === 'accepted' ? 'Gidawat (Request accepted)' : 'Declined request',
          body: req.task_description,
          timestamp: req.created_at,
          targetScreen: 'requests',
        });
      }
      if (role === 'homeowner' && req.worker_arrived_at && !req.homeowner_arrival_confirmed_at) {
        items.push({
          id: `arrived-${req.id}`,
          title: 'Worker arrived (Nakaabot na)',
          body: `Confirm arrival for: ${req.task_description}`,
          timestamp: req.worker_arrived_at,
          targetScreen: 'requests',
        });
      }
      if (role === 'homeowner' && req.jobProof?.status === 'pending_confirmation') {
        items.push({
          id: `proof-pending-${req.id}`,
          title: 'Photos ready to confirm',
          body: `Review before/after photos for: ${req.task_description}`,
          timestamp: req.jobProof.submittedAt,
          targetScreen: 'requests',
        });
      }
      if (role === 'worker' && req.jobProof?.status === 'confirmed') {
        items.push({
          id: `proof-confirmed-${req.id}`,
          title: 'Na-confirm (Job confirmed)',
          body: req.task_description,
          timestamp: req.jobProof.confirmedAt ?? req.jobProof.submittedAt,
          targetScreen: 'requests',
        });
      }
    }
    return items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [serviceRequests, role]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((item) => !seenNotificationIds.includes(item.id)).length,
    [notifications, seenNotificationIds],
  );

  function toggleExtraTrade(item: Trade) {
    if (item === trade) return;
    setExtraTrades((prev) =>
      prev.includes(item) ? prev.filter((entry) => entry !== item) : prev.length < 6 ? [...prev, item] : prev,
    );
  }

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
      setListingsLoading(false);
      return;
    }

    let listings = data as WorkerListing[];

    // Optional Phase 5 enrichments (ignored gracefully if migration 000600 is not yet applied).
    const [extraRes, summaryRes, favRes] = await Promise.all([
      supabase.from('worker_profiles').select('user_id, extra_trades').in('availability', ['available', 'busy']),
      supabase.rpc('list_public_worker_summaries'),
      supabase.from('worker_favorites').select('worker_id'),
    ]);

    const extraById = new Map<string, string[]>();
    if (!extraRes.error && Array.isArray(extraRes.data)) {
      for (const row of extraRes.data as { user_id: string; extra_trades: string[] | null }[]) {
        extraById.set(row.user_id, row.extra_trades ?? []);
      }
    }

    const summaryById = new Map<
      string,
      {
        completed_jobs_count: number;
        avg_rating: number | null;
        review_count: number;
        endorsement_count: number;
        blurred_latitude: number;
        blurred_longitude: number;
      }
    >();
    if (!summaryRes.error && Array.isArray(summaryRes.data)) {
      for (const row of summaryRes.data as {
        user_id: string;
        completed_jobs_count: number;
        avg_rating: number | null;
        review_count: number;
        endorsement_count: number;
        blurred_latitude: number;
        blurred_longitude: number;
      }[]) {
        summaryById.set(row.user_id, row);
      }
    }

    if (!favRes.error && Array.isArray(favRes.data)) {
      setFavoriteWorkerIds((favRes.data as { worker_id: string }[]).map((row) => row.worker_id));
    }

    listings = listings.map((worker) => {
      const summary = summaryById.get(worker.user_id);
      return {
        ...worker,
        extra_trades: extraById.get(worker.user_id) ?? [],
        completed_jobs_count: Number(summary?.completed_jobs_count ?? 0),
        avg_rating: summary?.avg_rating !== null && summary?.avg_rating !== undefined ? Number(summary.avg_rating) : null,
        review_count: Number(summary?.review_count ?? 0),
        endorsement_count: Number(summary?.endorsement_count ?? 0),
        blurred_latitude: summary?.blurred_latitude,
        blurred_longitude: summary?.blurred_longitude,
      };
    });

    setWorkerListings(listings);
    setListingsLoading(false);
  }

  async function loadMyWorkerStats() {
    if (!supabase || role !== 'worker') return;
    const { data, error } = await supabase.rpc('get_my_worker_stats');
    if (!error && Array.isArray(data) && data.length > 0) {
      const row = data[0] as WorkerStats;
      setWorkerStats({
        completed_jobs_count: Number(row.completed_jobs_count ?? 0),
        total_quoted_earnings: Number(row.total_quoted_earnings ?? 0),
        avg_rating: row.avg_rating !== null && row.avg_rating !== undefined ? Number(row.avg_rating) : null,
        review_count: Number(row.review_count ?? 0),
        endorsement_count: Number(row.endorsement_count ?? 0),
      });
    }
  }

  async function openWorkerProfile(worker: WorkerListing, returnTo: 'home' | 'map') {
    setProfileWorker(worker);
    setProfileReturnScreen(returnTo);
    setProfileReviews([]);
    setScreen('worker-profile');
    if (!supabase) return;
    setProfileReviewsLoading(true);
    const { data, error } = await supabase
      .from('job_reviews')
      .select('service_request_id, rating, comment, endorsed, created_at')
      .eq('worker_id', worker.user_id)
      .order('created_at', { ascending: false });
    if (!error && Array.isArray(data)) {
      setProfileReviews(data as WorkerReview[]);
    }
    setProfileReviewsLoading(false);
  }

  async function toggleFavoriteWorker(workerId: string) {
    const currentlyFav = favoriteWorkerIds.includes(workerId);
    if (!supabase) {
      setFavoriteWorkerIds((prev) => (currentlyFav ? prev.filter((id) => id !== workerId) : [...prev, workerId]));
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return;
    if (currentlyFav) {
      const { error } = await supabase
        .from('worker_favorites')
        .delete()
        .eq('homeowner_id', authData.user.id)
        .eq('worker_id', workerId);
      if (!error) setFavoriteWorkerIds((prev) => prev.filter((id) => id !== workerId));
    } else {
      const { error } = await supabase
        .from('worker_favorites')
        .insert({ homeowner_id: authData.user.id, worker_id: workerId });
      if (!error) setFavoriteWorkerIds((prev) => [...prev, workerId]);
    }
  }

  async function submitUserReport(reportedUserId: string, reason: string): Promise<boolean> {
    if (!supabase) return true;
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) return false;
    const { error } = await supabase.from('user_reports').insert({
      reporter_id: authData.user.id,
      reported_user_id: reportedUserId,
      reason,
    });
    if (error) {
      Alert.alert('Could not submit report', error.message);
      return false;
    }
    return true;
  }

  async function loadServiceRequests() {
    if (!supabase) {
      setRequestsError('Sign in with a Supabase account to send and view requests.');
      setServiceRequests([]);
      return;
    }
    const client = supabase;
    setRequestsLoading(true);
    setRequestsError('');
    const { data: authData, error: authError } = await client.auth.getUser();
    if (authError || !authData.user) {
      setRequestsError('Sign in again to load service requests.');
      setServiceRequests([]);
      setRequestsLoading(false);
      return;
    }
    let query = client
      .from('service_requests')
      .select('id, homeowner_id, worker_id, task_description, quantity, quoted_price, status, created_at')
      .order('created_at', { ascending: false });
    query =
      role === 'worker'
        ? query.eq('worker_id', authData.user.id)
        : query.eq('homeowner_id', authData.user.id);
    const { data, error } = await query;
    if (error) {
      setRequestsError(`Could not load requests: ${error.message}`);
      setServiceRequests([]);
      setRequestsLoading(false);
      return;
    }

    const rows = data as Omit<ServiceRequest, 'jobProof'>[];
    if (rows.length === 0) {
      setServiceRequests([]);
      setRequestsLoading(false);
      return;
    }

    const requestIds = rows.map((request) => request.id);
    const [proofRes, arrivalRes, reviewsRes] = await Promise.all([
      client
        .from('service_job_proofs')
        .select('service_request_id, before_image_path, after_image_path, status, submitted_at, confirmed_at')
        .in('service_request_id', requestIds),
      client
        .from('service_requests')
        .select('id, worker_arrived_at, homeowner_arrival_confirmed_at')
        .in('id', requestIds),
      client.from('job_reviews').select('service_request_id').in('service_request_id', requestIds),
    ]);

    if (proofRes.error) {
      setRequestsError(`Could not load job proof. Apply the job photo proof migration: ${proofRes.error.message}`);
      setServiceRequests(rows.map((request) => ({ ...request, jobProof: null })));
      setRequestsLoading(false);
      return;
    }

    const arrivalById = new Map<
      string,
      { worker_arrived_at: string | null; homeowner_arrival_confirmed_at: string | null }
    >();
    if (!arrivalRes.error && Array.isArray(arrivalRes.data)) {
      for (const row of arrivalRes.data as {
        id: string;
        worker_arrived_at: string | null;
        homeowner_arrival_confirmed_at: string | null;
      }[]) {
        arrivalById.set(row.id, row);
      }
    }

    const reviewedIds = new Set<string>();
    if (!reviewsRes.error && Array.isArray(reviewsRes.data)) {
      for (const row of reviewsRes.data as { service_request_id: string }[]) {
        reviewedIds.add(row.service_request_id);
      }
    }

    const proofByRequest = new Map((proofRes.data ?? []).map((proof) => [proof.service_request_id, proof]));
    const enriched = await Promise.all(
      rows.map(async (request): Promise<ServiceRequest> => {
        const arrival = arrivalById.get(request.id);
        const proof = proofByRequest.get(request.id);
        if (!proof) {
          return {
            ...request,
            worker_arrived_at: arrival?.worker_arrived_at ?? null,
            homeowner_arrival_confirmed_at: arrival?.homeowner_arrival_confirmed_at ?? null,
            jobProof: null,
            hasReview: reviewedIds.has(request.id),
          };
        }
        const [beforeResult, afterResult] = await Promise.all([
          client.storage.from('service-job-proof').createSignedUrl(proof.before_image_path, 900),
          client.storage.from('service-job-proof').createSignedUrl(proof.after_image_path, 900),
        ]);
        if (beforeResult.error || afterResult.error) {
          setRequestsError('Could not open private proof images. Check the storage access policies.');
        }
        return {
          ...request,
          worker_arrived_at: arrival?.worker_arrived_at ?? null,
          homeowner_arrival_confirmed_at: arrival?.homeowner_arrival_confirmed_at ?? null,
          hasReview: reviewedIds.has(request.id),
          jobProof: {
            status: proof.status as ProofStatus,
            beforeUrl: beforeResult.data?.signedUrl ?? null,
            afterUrl: afterResult.data?.signedUrl ?? null,
            submittedAt: proof.submitted_at,
            confirmedAt: proof.confirmed_at,
          },
        };
      }),
    );
    setServiceRequests(enriched);
    setRequestsLoading(false);
  }

  function beginServiceRequest(worker: WorkerListing) {
    if (worker.availability !== 'available') return;
    setSelectedWorker(worker);
    setRequestTask('');
    setRequestQuantity('1');
    setRequestQuotedPrice('');
    setRequestMessage('');
    setScreen('request');
  }

  async function submitServiceRequest() {
    if (!supabase || !selectedWorker || requestSubmitting) return;
    const task = requestTask.trim();
    const quantity = Number(requestQuantity);
    const priceValue = requestQuotedPrice.trim() ? Number(requestQuotedPrice) : null;
    if (task.length < 3 || task.length > 240) {
      setRequestMessage('Describe the work in 3 to 240 characters.');
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      setRequestMessage('Quantity must be a whole number from 1 to 20.');
      return;
    }
    if (priceValue !== null && (!Number.isInteger(priceValue) || priceValue < 0 || priceValue > 1000000)) {
      setRequestMessage('The optional quoted price must be a whole peso amount from ₱0 to ₱1,000,000.');
      return;
    }
    setRequestSubmitting(true);
    setRequestMessage('');
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      setRequestMessage('Sign in again before sending a request.');
      setRequestSubmitting(false);
      return;
    }
    const { error } = await supabase.from('service_requests').insert({
      homeowner_id: authData.user.id,
      worker_id: selectedWorker.user_id,
      task_description: task,
      quantity,
      quoted_price: priceValue,
    });
    if (error) {
      setRequestMessage(`Could not send request: ${error.message}. Confirm the service request migration has been applied.`);
    } else {
      setRequestMessage('Request sent (Gipadala). The worker can accept or decline it. This is not a binding quote.');
      setScreen('requests');
    }
    setRequestSubmitting(false);
  }

  async function respondToServiceRequest(id: string, status: 'accepted' | 'declined') {
    if (!supabase || requestsLoading) return;
    setRequestsLoading(true);
    setRequestsError('');
    setRequestMessage('');
    const { data, error } = await supabase
      .from('service_requests')
      .update({ status })
      .eq('id', id)
      .eq('status', 'pending')
      .select('id')
      .maybeSingle();
    if (error) {
      setRequestsError(`Could not update request: ${error.message}`);
    } else if (!data) {
      setRequestsError('This request was already answered or is no longer available. Refresh the list.');
    } else {
      await loadServiceRequests();
    }
    setRequestsLoading(false);
  }

  async function markWorkerArrived(requestId: string) {
    if (!supabase || requestsLoading) return;
    setRequestsLoading(true);
    setRequestsError('');
    const { error } = await supabase.rpc('mark_worker_arrived', { p_service_request_id: requestId });
    if (error) {
      setRequestsError(`Could not mark arrival: ${error.message}`);
    } else {
      setRequestMessage('Arrival sent (Nakaabot na ko). Ask the homeowner to confirm at the door.');
      await loadServiceRequests();
    }
    setRequestsLoading(false);
  }

  async function confirmWorkerArrival(requestId: string) {
    if (!supabase || requestsLoading) return;
    setRequestsLoading(true);
    setRequestsError('');
    const { error } = await supabase.rpc('confirm_worker_arrival', { p_service_request_id: requestId });
    if (error) {
      setRequestsError(`Could not confirm arrival: ${error.message}`);
    } else {
      setRequestMessage('Worker arrival confirmed.');
      await loadServiceRequests();
    }
    setRequestsLoading(false);
  }

  async function shareJobWithFamily(request: ServiceRequest) {
    const workerMatch = workerListings.find((w) => w.user_id === request.worker_id);
    const workerLabel = workerMatch ? `${workerMatch.display_name} (${workerMatch.trade})` : 'Assigned Pakyaw Ledger worker';
    const message = [
      'Pakyaw Ledger · Ibahagi sa pamilya (Job Safety Share)',
      `Worker: ${workerLabel}`,
      `Task: ${request.task_description}`,
      `Quantity: ${request.quantity}`,
      request.quoted_price !== null ? `Mentioned Pakyaw: ₱${request.quoted_price.toLocaleString()}` : null,
      `Request date: ${new Date(request.created_at).toLocaleString()}`,
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await Share.share({ message, title: 'Pakyaw Ledger Safety Share' });
    } catch {
      Alert.alert('Safety details', message);
    }
  }

  async function submitJobReview(requestId: string) {
    if (!supabase || requestsLoading) return;
    const draft = reviewDrafts[requestId] ?? { rating: 5, comment: '', endorsed: true };
    setRequestsLoading(true);
    setRequestsError('');
    const { error } = await supabase.rpc('submit_job_review', {
      p_service_request_id: requestId,
      p_rating: draft.rating,
      p_comment: draft.comment.trim(),
      p_endorsed: draft.endorsed,
    });
    if (error) {
      setRequestsError(`Could not submit rating: ${error.message}`);
    } else {
      setRequestMessage('Thank you! Your rating and endorsement are now on the worker profile.');
      await Promise.all([loadServiceRequests(), loadWorkerListings()]);
    }
    setRequestsLoading(false);
  }

  function beginJobProof(request: ServiceRequest) {
    if (role !== 'worker' || request.status !== 'accepted' || request.jobProof) return;
    setSelectedServiceRequest(request);
    setBeforeProofUri(null);
    setAfterProofUri(null);
    setProofMessage('');
    setScreen('job-proof');
  }

  async function chooseJobPhoto(which: 'before' | 'after') {
    if (proofLoading) return;
    setProofLoading(true);
    setProofMessage('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        legacy: false,
        allowsEditing: true,
        quality: 1,
        exif: false,
        base64: false,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const width = asset.width ?? 0;
      const height = asset.height ?? 0;
      const maxSide = Math.max(width, height);
      let editor = ImageManipulator.ImageManipulator.manipulate(asset.uri);
      let cleanedImageUri: string;
      try {
        if (maxSide > 1600 && width > 0 && height > 0) {
          const scale = 1600 / maxSide;
          editor = editor.resize({ width: Math.round(width * scale), height: Math.round(height * scale) });
        }
        // Re-encode the selected image as JPEG before upload; never upload the original asset.
        const rendered = await editor.renderAsync();
        try {
          const cleanedImage = await rendered.saveAsync({ format: ImageManipulator.SaveFormat.JPEG, compress: 0.82 });
          cleanedImageUri = cleanedImage.uri;
        } finally {
          rendered.release();
        }
      } finally {
        editor.release();
      }
      if (which === 'before') setBeforeProofUri(cleanedImageUri);
      else setAfterProofUri(cleanedImageUri);
    } catch {
      setProofMessage('Could not prepare that photo. Choose a different image and try again.');
    } finally {
      setProofLoading(false);
    }
  }

  async function submitJobProof() {
    if (!supabase || !selectedServiceRequest || !beforeProofUri || !afterProofUri || proofLoading) return;
    setProofLoading(true);
    setProofMessage('');
    const bucket = supabase.storage.from('service-job-proof');
    const paths = [`${selectedServiceRequest.id}/before.jpg`, `${selectedServiceRequest.id}/after.jpg`];
    const uploaded: string[] = [];
    try {
      const { error: removeError } = await bucket.remove(paths);
      if (removeError) throw removeError;
      for (const [uri, path] of [[beforeProofUri, paths[0]], [afterProofUri, paths[1]]] as const) {
        const response = await fetch(uri);
        if (!response.ok) throw new Error('Prepared photo could not be read from this device.');
        const bytes = await response.arrayBuffer();
        if (bytes.byteLength === 0) throw new Error('Prepared photo is empty. Choose another image.');
        if (bytes.byteLength > 5 * 1024 * 1024) throw new Error('Prepared photo exceeds the 5 MB limit. Choose a smaller image.');
        const { error } = await bucket.upload(path, bytes, { contentType: 'image/jpeg', upsert: false });
        if (error) throw error;
        uploaded.push(path);
      }
      const { error: submitError } = await supabase.rpc('submit_service_job_proof', {
        p_service_request_id: selectedServiceRequest.id,
      });
      if (submitError) throw submitError;
      setBeforeProofUri(null);
      setAfterProofUri(null);
      setSelectedServiceRequest(null);
      setRequestMessage('Before-and-after photos sent privately to the requesting homeowner for confirmation.');
      setScreen('requests');
    } catch (error) {
      if (uploaded.length > 0) void bucket.remove(uploaded);
      setProofMessage(
        `Could not submit proof: ${error instanceof Error ? error.message : 'Check the job proof migration and storage policies, then try again.'}`,
      );
    } finally {
      setProofLoading(false);
    }
  }

  async function confirmJobProof(requestId: string) {
    if (!supabase || requestsLoading) return;
    setRequestsLoading(true);
    setRequestsError('');
    setRequestMessage('');
    const { error } = await supabase.rpc('confirm_service_job_proof', { p_service_request_id: requestId });
    if (error) {
      setRequestsError(`Could not confirm job proof: ${error.message}`);
    } else {
      setRequestMessage('Job proof confirmed (Na-confirm). You can now leave a rating below.');
      await loadServiceRequests();
    }
    setRequestsLoading(false);
  }

  async function saveWorkerEdits() {
    if (!name.trim() || !bio.trim() || editSaving) {
      setEditMessage('Enter your display name and short introduction.');
      return;
    }
    setEditSaving(true);
    setEditMessage('');
    if (supabase) {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        setEditMessage('Sign in again to save profile changes.');
        setEditSaving(false);
        return;
      }
      const { error: profileErr } = await supabase
        .from('profiles')
        .update({ display_name: name.trim() })
        .eq('id', authData.user.id);
      if (profileErr) {
        setEditMessage(profileErr.message);
        setEditSaving(false);
        return;
      }
      const { error: workerErr } = await supabase
        .from('worker_profiles')
        .update({
          display_name: name.trim(),
          trade,
          skills: skills.trim(),
          price_range: price.trim(),
          introduction: bio.trim(),
          service_area: serviceArea,
        })
        .eq('user_id', authData.user.id);
      if (workerErr) {
        setEditMessage(workerErr.message);
        setEditSaving(false);
        return;
      }
      // Best-effort update for multi-trades column from migration 000600.
      await supabase
        .from('worker_profiles')
        .update({ extra_trades: extraTrades.filter((item) => item !== trade) })
        .eq('user_id', authData.user.id);
    }
    setEditSaving(false);
    setScreen('home');
  }

  useEffect(() => {
    if ((screen === 'home' || screen === 'map') && role === 'homeowner') {
      void loadWorkerListings();
    }
    if (screen === 'home' && role === 'worker') {
      void loadMyWorkerStats();
      void loadServiceRequests();
    }
  }, [screen, role]);

  useEffect(() => {
    if (screen === 'requests' || screen === 'notifications') {
      void loadServiceRequests();
    }
  }, [screen, role]);

  useEffect(() => {
    if (!supabase || !liveSessionExpiresAt) return;
    const client = supabase;
    const stopForBackground = () => {
      void client.rpc('stop_worker_live_session').then(({ error }) => {
        if (!error) {
          setLiveSessionExpiresAt(null);
          setLiveSessionMessage('Session stopped because the app went to the background. No GPS was used.');
        }
      });
    };
    if (Platform.OS === 'web') {
      const listener = () => {
        if (document.hidden) stopForBackground();
      };
      document.addEventListener('visibilitychange', listener);
      return () => document.removeEventListener('visibilitychange', listener);
    }
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') stopForBackground();
    });
    return () => subscription.remove();
  }, [liveSessionExpiresAt]);

  useEffect(() => {
    if (!liveLocationExpiresAt || !supabase) return;
    const delay = Math.max(0, new Date(liveLocationExpiresAt).getTime() - Date.now());
    const timer = setTimeout(() => {
      void stopWorkerLiveLocation('Live view expired. Your device location was cleared.');
    }, delay);
    return () => clearTimeout(timer);
  }, [liveLocationExpiresAt]);

  useEffect(() => {
    if (!liveLocationExpiresAt && !liveLocationStarting) return;
    const stopForBackground = (state: string) => {
      if (state !== 'background') return;
      void stopWorkerLiveLocation('Live view stopped because the app went to the background.');
    };
    const subscription = AppState.addEventListener('change', stopForBackground);
    if (AppState.currentState === 'background') stopForBackground('background');
    return () => subscription.remove();
  }, [liveLocationExpiresAt, liveLocationStarting]);

  useEffect(
    () => () => {
      liveLocationRun.current += 1;
      liveLocationWatcher.current?.remove();
      liveLocationWatcher.current = null;
    },
    [],
  );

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
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, display_name')
        .eq('id', authData.user.id)
        .maybeSingle();
      if (!active || !profile) return;
      setRole(profile.role as Role);
      setName(profile.display_name);
      if (profile.role === 'worker') {
        const { data: workerProfile } = await supabase
          .from('worker_profiles')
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
          const { data: extraRow } = await supabase
            .from('worker_profiles')
            .select('extra_trades')
            .eq('user_id', authData.user.id)
            .maybeSingle();
          if (active && extraRow && Array.isArray((extraRow as { extra_trades?: string[] }).extra_trades)) {
            setExtraTrades((extraRow as { extra_trades: Trade[] }).extra_trades);
          }
          const { data: locationSettings } = await supabase
            .from('worker_location_settings')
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
    return () => {
      active = false;
    };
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
      setAuthMessage(
        `Request failed: ${error instanceof Error ? error.message : 'Check your connection and try again.'}`,
      );
    } finally {
      setAuthLoading(false);
    }
  }

  async function submitAccount() {
    if ((authMode === 'sign-up' && !name.trim()) || !email.includes('@') || password.length < 8) {
      setAuthMessage(
        authMode === 'sign-up'
          ? 'Enter your name, a valid email, and a password with at least 8 characters.'
          : 'Enter a valid email and your password (at least 8 characters).',
      );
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
          setAuthMessage(
            'Signup request received. If this is a new address, confirm it from your email before signing in. If it is already registered, use Sign in instead.',
          );
          setAuthMode('sign-in');
          return;
        }
        try {
          await ensureAccountProfile(data.user.id, role, name);
        } catch (profileError) {
          setAuthMessage(
            `Account created, but profile setup failed: ${profileError instanceof Error ? profileError.message : 'Try signing in again.'}`,
          );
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
          setAuthMessage(
            `Profile setup failed: ${profileError instanceof Error ? profileError.message : 'Please try again.'}`,
          );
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
      const { error: workerError } = await supabase.from('worker_profiles').upsert(
        {
          user_id: authData.user.id,
          display_name: name.trim(),
          trade,
          skills: skills.trim(),
          price_range: price.trim(),
          introduction: bio.trim(),
          availability,
          service_area: serviceArea,
        },
        { onConflict: 'user_id' },
      );
      if (workerError) {
        Alert.alert('Could not save worker profile', workerError.message);
        return;
      }
      await supabase
        .from('worker_profiles')
        .update({ extra_trades: extraTrades.filter((item) => item !== trade) })
        .eq('user_id', authData.user.id);
      const locationModeForDatabase =
        availability === 'off' ? 'fixed_area' : locationMode === 'static' ? 'fixed_area' : 'live_opt_in';
      const { error: locationError } = await supabase.from('worker_location_settings').upsert(
        {
          user_id: authData.user.id,
          mode: locationModeForDatabase,
          consented_at: locationModeForDatabase === 'live_opt_in' ? new Date().toISOString() : null,
        },
        { onConflict: 'user_id' },
      );
      if (locationError) {
        Alert.alert('Profile saved, location choice not saved', locationError.message);
        return;
      }
    }
    setScreen('home');
  }

  function reset() {
    void stopWorkerLiveLocation('Live view stopped.');
    setScreen('role');
    setEstimatorReturnScreen('home');
    setRole('homeowner');
    setName('');
    setEmail('');
    setPassword('');
    setTrade('Plumber');
    setExtraTrades([]);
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
    setSelectedWorker(null);
    setProfileWorker(null);
    setSelectedServiceRequest(null);
    setBeforeProofUri(null);
    setAfterProofUri(null);
    setProofMessage('');
    setServiceRequests([]);
    setRequestsError('');
    setRequestMessage('');
    setWorkerStats(null);
    setLiveSessionExpiresAt(null);
    setLiveSessionMessage('');
  }

  async function signOut() {
    await stopWorkerLiveLocation('Live view stopped because you signed out.');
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
    if (status === 'off') {
      await stopWorkerLiveLocation('Live view stopped because availability was set to Off.');
    }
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
      const { error } = await supabase
        .from('worker_profiles')
        .update({ availability: status })
        .eq('user_id', authData.user.id);
      if (error) {
        Alert.alert('Availability was not updated', error.message);
        return;
      }
      if (status === 'off') {
        const { error: locationError } = await supabase.from('worker_location_settings').upsert(
          {
            user_id: authData.user.id,
            mode: 'fixed_area',
            consented_at: null,
          },
          { onConflict: 'user_id' },
        );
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

  async function stopWorkerLiveLocation(message: string) {
    const hadSession = Boolean(liveLocationExpiresAtRef.current || liveLocationWatcher.current);
    liveLocationRun.current += 1;
    liveLocationWatcher.current?.remove();
    liveLocationWatcher.current = null;
    liveLocationExpiresAtRef.current = null;
    setLiveLocation(null);
    setLiveLocationExpiresAt(null);
    setLiveLocationMessage(message);
    if (hadSession && supabase) {
      const { error } = await supabase.rpc('stop_worker_live_session');
      if (error) setLiveLocationMessage(`${message} Server cleanup could not connect; the session expires automatically.`);
    }
  }

  async function startWorkerLiveLocation() {
    if (liveLocationStarting) return;
    if (!workerLiveLocationEnabled) {
      setLiveLocationMessage('Live location is disabled until the privacy checks are complete.');
      return;
    }
    if (Platform.OS === 'web') {
      setLiveLocationMessage('Live location is available only in the mobile app. No browser location is requested.');
      return;
    }
    if (!supabase || role !== 'worker' || locationMode !== 'live' || availability === 'off') {
      setLiveLocationMessage('Sign in as a worker, opt in, and set availability to Available or Busy first.');
      return;
    }
    if (liveSessionExpiresAt) {
      setLiveLocationMessage('Stop the separate privacy-control test from your worker profile before starting a live view.');
      return;
    }

    setLiveLocationStarting(true);
    setLiveLocationMessage('');
    const runId = ++liveLocationRun.current;
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (runId !== liveLocationRun.current) return;
      if (permission.status !== 'granted') {
        setLiveLocationMessage('Location permission was not granted. Live view remains stopped.');
        return;
      }
      if (AppState.currentState !== 'active') {
        setLiveLocationMessage('Open the app in the foreground to start your private location view.');
        return;
      }

      const { data: expiry, error: sessionError } = await supabase.rpc('start_worker_live_session', {
        p_duration_minutes: 15,
      });
      if (runId !== liveLocationRun.current) {
        if (!sessionError) await supabase.rpc('stop_worker_live_session');
        return;
      }
      if (sessionError || !expiry) {
        setLiveLocationMessage(`Could not start a private session: ${sessionError?.message ?? 'Try again.'}`);
        return;
      }
      liveLocationExpiresAtRef.current = String(expiry);
      setLiveLocationExpiresAt(String(expiry));

      const watcher = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 10, timeInterval: 3000 },
        (position) => {
          if (runId !== liveLocationRun.current || AppState.currentState !== 'active') return;
          setLiveLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
          setLiveLocationMessage('Your position is shown on this device only. Homeowners cannot see or follow it.');
        },
        () => {
          if (runId === liveLocationRun.current) {
            void stopWorkerLiveLocation('Location updates stopped after a device location error.');
          }
        },
      );
      if (runId !== liveLocationRun.current || AppState.currentState !== 'active') {
        watcher.remove();
        void supabase.rpc('stop_worker_live_session');
        liveLocationExpiresAtRef.current = null;
        setLiveLocationExpiresAt(null);
        setLiveLocation(null);
        setLiveLocationMessage('Live view stopped because the app is no longer active.');
        return;
      }
      liveLocationWatcher.current = watcher;
      setLiveLocationMessage('Waiting for a foreground location fix. Your position is never shared with homeowners.');
    } catch {
      if (runId === liveLocationRun.current) {
        await stopWorkerLiveLocation('Could not start location updates. No location is being shared.');
      }
    } finally {
      setLiveLocationStarting(false);
    }
  }

  async function stopLiveLocationFromButton() {
    await stopWorkerLiveLocation('Live view stopped. The device location was cleared.');
  }

  const showMainTabs =
    screen === 'home' ||
    screen === 'map' ||
    screen === 'estimator' ||
    screen === 'requests' ||
    screen === 'notifications' ||
    screen === 'settings';

  const activeMapWorker =
    displayedWorkers.find((w) => w.user_id === mapSelectedWorkerId) ?? displayedWorkers[0] ?? null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.topbar, { backgroundColor: colors.paper, borderBottomColor: colors.line }]}>
          <View style={[styles.brandMark, { backgroundColor: colors.teal }]}>
            <Text style={styles.brandIcon}>P</Text>
          </View>
          <View style={styles.brandCopy}>
            <Text style={[styles.brand, { color: colors.ink }]}>Pakyaw Ledger</Text>
            <Text style={[styles.demo, { color: colors.muted }]}>
              {supabase ? t.tagline : `DEMO · ${t.tagline}`}
            </Text>
          </View>
          <Pressable
            accessibilityLabel="Open language and theme settings"
            onPress={() => setScreen('settings')}
            style={[styles.topPill, { borderColor: colors.line, backgroundColor: colors.canvas }]}
          >
            <Text style={[styles.topPillText, { color: colors.ink }]}>
              {lang.toUpperCase()} · {themeMode === 'dark' ? '🌙' : '☀️'}
            </Text>
          </Pressable>
          {screen !== 'role' && screen !== 'home' ? (
            <Pressable
              disabled={
                (screen === 'worker-live-location' && liveLocationStarting) ||
                (screen === 'job-proof' && proofLoading)
              }
              onPress={() => {
                if (screen === 'worker-live-location') {
                  void stopLiveLocationFromButton();
                  setScreen('home');
                } else if (screen === 'worker-profile') {
                  setScreen(profileReturnScreen);
                } else {
                  setScreen(
                    screen === 'job-proof'
                      ? 'requests'
                      : screen === 'estimator'
                        ? estimatorReturnScreen
                        : screen === 'requests' ||
                            screen === 'request' ||
                            screen === 'map' ||
                            screen === 'edit-worker' ||
                            screen === 'notifications' ||
                            screen === 'settings'
                          ? 'home'
                          : screen === 'location'
                            ? 'worker'
                            : screen === 'worker'
                              ? 'account'
                              : screen === 'account'
                                ? 'welcome'
                                : 'role',
                  );
                }
              }}
            >
              <Text style={[styles.back, { color: colors.teal }]}>{t.back}</Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {screen === 'role' && (
            <>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>LOCAL SKILLS · REAL TRUST</Text>
              <Text style={[styles.title, { color: colors.ink }]}>{t.heroTitle}</Text>
              <Text style={[styles.lead, { color: colors.muted }]}>{t.heroSub}</Text>
              <View style={[styles.heroCard, { backgroundColor: colors.tealLight }]}>
                <View style={[styles.heroHouse, { backgroundColor: colors.heroBg }]}>
                  <Text style={[styles.heroIcon, { color: colors.teal }]}>⌂</Text>
                  <View style={[styles.heroPin, { backgroundColor: colors.paper }]}>
                    <Text style={{ color: colors.teal }}>✦</Text>
                  </View>
                </View>
                <View style={styles.heroMeta}>
                  <Text style={[styles.heroTag, { color: colors.teal }]}>PAKYAW · FIXED JOB PRICE</Text>
                  <Text style={[styles.heroTitle, { color: colors.ink }]}>A fair price. Proof of good work.</Text>
                  <Text style={[styles.smallMuted, { color: colors.muted }]}>
                    Built for Cebu homeowners and neighborhood tradespeople.
                  </Text>
                </View>
              </View>
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>{t.chooseRoleTitle}</Text>
              <RoleCard
                active={role === 'homeowner'}
                icon="⌂"
                title={t.homeownerTitle}
                subtitle={t.homeownerSub}
                colors={colors}
                onPress={() => setRole('homeowner')}
              />
              <RoleCard
                active={role === 'worker'}
                icon="✦"
                title={t.workerTitle}
                subtitle={t.workerSub}
                colors={colors}
                onPress={() => setRole('worker')}
              />
              <Button label={t.getStarted} colors={colors} onPress={() => setScreen('welcome')} />
              <Button
                label={`${t.tabPresyo} · ${t.estimatorTitle}`}
                secondary
                colors={colors}
                onPress={() => {
                  setEstimatorReturnScreen('role');
                  setScreen('estimator');
                }}
              />
              <Text style={[styles.fine, { color: colors.muted }]}>
                {supabase ? 'Connected to Supabase · Privacy-first location rules' : 'Demo mode · No real account or location saved'}
              </Text>
            </>
          )}

          {screen === 'welcome' && (
            <>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>WELCOME TO PAKYAW LEDGER</Text>
              <Text style={[styles.title, { color: colors.ink }]}>A safer way to{'\n'}get work done.</Text>
              <Text style={[styles.lead, { color: colors.muted }]}>
                {role === 'homeowner'
                  ? 'Tan-awa ang patas nga presyo ug photo-confirmed nga trabaho sa dili pa ka modawat ug trabahador.'
                  : 'Paghimo ug profile nga magpakita sa imong kahanas, pakyaw range, ug na-confirm nga trabaho.'}
              </Text>
              <View style={[styles.promiseCard, { backgroundColor: colors.paper, borderColor: colors.line }]}>
                <Text style={styles.promiseIcon}>🛡️</Text>
                <View style={styles.flex}>
                  <Text style={[styles.cardTitle, { color: colors.ink }]}>Privacy by default (Pribado sa una)</Text>
                  <Text style={[styles.smallMuted, { color: colors.muted }]}>
                    Fixed zone is default. Raw coordinates are never shared with homeowners.
                  </Text>
                </View>
              </View>
              <View style={[styles.promiseCard, { backgroundColor: colors.paper, borderColor: colors.line }]}>
                <Text style={styles.promiseIcon}>📷</Text>
                <View style={styles.flex}>
                  <Text style={[styles.cardTitle, { color: colors.ink }]}>Trust built on proof (Ebidensya)</Text>
                  <Text style={[styles.smallMuted, { color: colors.muted }]}>
                    Before-and-after job photos require homeowner confirmation before counting as completed.
                  </Text>
                </View>
              </View>
              <Button label="Create an account / Sign in" colors={colors} onPress={() => setScreen('account')} />
              <Button label="Choose a different role" secondary colors={colors} onPress={() => setScreen('role')} />
            </>
          )}

          {screen === 'account' && (
            <>
              <Progress step={1} total={role === 'worker' ? 3 : 2} colors={colors} />
              <Text style={[styles.eyebrow, { color: colors.teal }]}>
                {authMode === 'sign-in'
                  ? 'WELCOME BACK'
                  : role === 'worker'
                    ? 'TRABAHADOR · STEP 1 OF 3'
                    : 'TAG-IYA SA BALAY · STEP 1 OF 2'}
              </Text>
              <Text style={[styles.title, { color: colors.ink }]}>
                {authMode === 'sign-in' ? 'Sign in to\nyour account.' : 'Let’s set up\nyour account.'}
              </Text>
              <Text style={[styles.lead, { color: colors.muted }]}>
                {supabase
                  ? authMode === 'sign-in'
                    ? 'Sign in with your email and password.'
                    : 'Create an account with Supabase Auth.'
                  : 'Demo mode: account details stay on this device.'}
              </Text>
              {authMode === 'sign-up' ? (
                <Field
                  label="Your name (Pangalan)"
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Maria Santos"
                  autoCapitalize="words"
                  colors={colors}
                />
              ) : null}
              <Field
                label="Email address"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                colors={colors}
              />
              <Field
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder={authMode === 'sign-in' ? 'Your password' : 'At least 8 characters'}
                secureTextEntry
                colors={colors}
              />
              {!supabase ? (
                <View style={[styles.notice, { backgroundColor: colors.noticeBg }]}>
                  <Text style={[styles.noticeIcon, { color: colors.amber }]}>ℹ</Text>
                  <Text style={[styles.noticeText, { color: colors.noticeText }]}>
                    Supabase is not configured. Continuing in local demo mode.
                  </Text>
                </View>
              ) : null}
              <Button
                label={
                  authLoading
                    ? authMode === 'sign-in'
                      ? 'Signing in…'
                      : 'Creating account…'
                    : authMode === 'sign-in'
                      ? 'Sign in'
                      : 'Create account'
                }
                colors={colors}
                onPress={createDemoAccount}
                disabled={authLoading}
              />
              {authMessage ? (
                <View style={[styles.notice, { backgroundColor: colors.noticeBg }]}>
                  <Text style={[styles.noticeText, { color: colors.noticeText }]}>{authMessage}</Text>
                </View>
              ) : null}
              {supabase ? (
                <Button
                  label={authMode === 'sign-in' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
                  secondary
                  colors={colors}
                  disabled={authLoading}
                  onPress={() => {
                    setAuthMessage('');
                    setAuthMode(authMode === 'sign-in' ? 'sign-up' : 'sign-in');
                  }}
                />
              ) : null}
            </>
          )}

          {screen === 'worker' && (
            <>
              <Progress step={2} total={3} colors={colors} />
              <Text style={[styles.eyebrow, { color: colors.teal }]}>TRABAHADOR · STEP 2 OF 3</Text>
              <Text style={[styles.title, { color: colors.ink }]}>Tell neighbors{'\n'}what you do.</Text>
              <Text style={[styles.lead, { color: colors.muted }]}>
                Pilia ang imong main trade ug dugang kahanas (primary & extra skills).
              </Text>
              <Text style={[styles.label, { color: colors.ink }]}>Main trade (Panguna nga trabaho)</Text>
              <View style={styles.tradeGrid}>
                {TRADE_OPTIONS.map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={() => setTrade(item.label)}
                    style={[
                      styles.tradeOption,
                      { backgroundColor: colors.paper, borderColor: colors.line },
                      trade === item.label && { borderColor: item.color, backgroundColor: colors.tealLight },
                    ]}
                  >
                    <Text style={styles.tradeIcon}>{item.icon}</Text>
                    <Text style={[styles.tradeText, { color: colors.ink }]}>{tradeDisplayName(item.label, lang)}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={[styles.label, { color: colors.ink }]}>Extra trades (Optional multi-skill)</Text>
              <View style={styles.chipWrap}>
                {TRADE_OPTIONS.filter((item) => item.label !== trade).map((item) => {
                  const active = extraTrades.includes(item.label);
                  return (
                    <Pressable
                      key={item.label}
                      onPress={() => toggleExtraTrade(item.label)}
                      style={[
                        styles.chip,
                        {
                          borderColor: active ? item.color : colors.line,
                          backgroundColor: active ? colors.tealLight : colors.paper,
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: colors.ink }]}>
                        {item.icon} {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Field label="Skills (Mga kahanas)" value={skills} onChangeText={setSkills} placeholder="Repairs, installation" colors={colors} />
              <Field label="Typical pakyaw range" value={price} onChangeText={setPrice} placeholder="₱500 – ₱2,000" colors={colors} />
              <Field label="Short introduction" value={bio} onChangeText={setBio} placeholder="What work do you do best?" multiline colors={colors} />
              <Button label="Continue to location privacy" onPress={continueToLocation} color={tradeColor} colors={colors} />
            </>
          )}

          {screen === 'location' && (
            <>
              <Progress step={3} total={3} colors={colors} />
              <Text style={[styles.eyebrow, { color: colors.teal }]}>TRABAHADOR · STEP 3 OF 3</Text>
              <Text style={[styles.title, { color: colors.ink }]}>Asa ka makita sa{'\n'}mga kustomer?</Text>
              <Text style={[styles.lead, { color: colors.muted }]}>
                Fixed broad area is the default. This build keeps GPS disabled and never shares raw coordinates.
              </Text>
              <View style={[styles.privacyCard, { backgroundColor: colors.tealLight }]}>
                <Text style={[styles.privacyTitle, { color: colors.teal }]}>Location privacy, in plain language</Text>
                <Text style={[styles.smallMuted, { color: colors.muted }]}>
                  Only your broad zone (North, Central, or South) is stored. The homeowner map places your pin with a
                  server-blurred zone offset (~150 m+)—never your real address or GPS pin.
                </Text>
                <Text style={[styles.privacyLegal, { color: colors.teal }]}>
                  Privacy notice · Data Privacy Act of 2012 (RA 10173)
                </Text>
              </View>
              <Pressable
                onPress={() => setLocationMode('static')}
                style={[
                  styles.modeCard,
                  { backgroundColor: colors.paper, borderColor: colors.line },
                  locationMode === 'static' && { borderColor: colors.teal },
                ]}
              >
                <View style={[styles.radio, locationMode === 'static' && { borderColor: colors.teal, borderWidth: 6 }]} />
                <View style={styles.flex}>
                  <Text style={[styles.cardTitle, { color: colors.ink }]}>
                    Fixed nga lugar (Broad zone) <Text style={{ fontSize: 9, color: colors.green }}>DEFAULT</Text>
                  </Text>
                  <Text style={[styles.smallMuted, { color: colors.muted }]}>
                    Choose North, Central, or South Cebu. No exact coordinates stored.
                  </Text>
                </View>
              </Pressable>
              {locationMode === 'static' && (
                <>
                  <View style={[styles.mapPreview, { backgroundColor: colors.mapBg }]}>
                    <LocationMap area={serviceArea} />
                    <Text style={[styles.mapCaption, { color: colors.ink }]}>
                      {serviceArea
                        ? `Approximate ${SERVICE_AREAS.find((area) => area.id === serviceArea)?.label}`
                        : 'Choose a broad service zone'}
                    </Text>
                  </View>
                  <Text style={[styles.mapAttribution, { color: colors.muted }]}>
                    Map data © OpenStreetMap contributors. Marker shows the zone center only.
                  </Text>
                  <View style={styles.areaOptions}>
                    {SERVICE_AREAS.map((area) => (
                      <Pressable
                        key={area.id}
                        onPress={() => setServiceArea(area.id)}
                        style={[
                          styles.availabilityOption,
                          { backgroundColor: colors.paper, borderColor: colors.line },
                          serviceArea === area.id && { borderColor: colors.teal },
                        ]}
                      >
                        <Text style={[styles.cardTitle, { color: colors.ink }]}>{area.label}</Text>
                        <Text style={[styles.smallMuted, { color: colors.muted }]}>
                          Approximate zone · no exact pin saved
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              )}
              <Pressable
                onPress={() => {
                  setLocationMode('live');
                  setPrivacyAccepted(false);
                }}
                style={[
                  styles.modeCard,
                  { backgroundColor: colors.paper, borderColor: colors.line },
                  locationMode === 'live' && { borderColor: colors.teal },
                ]}
              >
                <View style={[styles.radio, locationMode === 'live' && { borderColor: colors.teal, borderWidth: 6 }]} />
                <View style={styles.flex}>
                  <Text style={[styles.cardTitle, { color: colors.ink }]}>
                    Live nga lokasyon <Text style={{ fontSize: 9, color: colors.amber }}>OPTIONAL</Text>
                  </Text>
                  <Text style={[styles.smallMuted, { color: colors.muted }]}>
                    Save private opt-in preference. GPS remains disabled in this release.
                  </Text>
                </View>
              </Pressable>
              {locationMode === 'live' && (
                <View style={[styles.notice, { backgroundColor: colors.noticeBg }]}>
                  <Text style={[styles.noticeIcon, { color: colors.amber }]}>ⓘ</Text>
                  <Text style={[styles.noticeText, { color: colors.noticeText }]}>
                    No location permission is requested, no coordinates are collected, and no live session is created.
                  </Text>
                </View>
              )}
              <Pressable onPress={() => setPrivacyAccepted((value) => !value)} style={styles.consentRow}>
                <View
                  style={[
                    styles.checkbox,
                    privacyAccepted && { backgroundColor: colors.teal, borderColor: colors.teal },
                  ]}
                >
                  {privacyAccepted ? <Text style={styles.checkmark}>✓</Text> : null}
                </View>
                <Text style={[styles.consentText, { color: colors.ink }]}>
                  I understand how my service location is shared and can change this choice anytime.
                </Text>
              </Pressable>
              <Button label="Finish worker setup" colors={colors} onPress={finishWorkerSetup} />
            </>
          )}

          {screen === 'worker-live-location' && role === 'worker' && (
            <>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>WORKER-ONLY LOCATION VIEW</Text>
              <Text style={[styles.title, { color: colors.ink }]}>Your location,{'\n'}under your control.</Text>
              <Text style={[styles.lead, { color: colors.muted }]}>
                This view is only available in your worker account. Homeowners cannot open or track it.
              </Text>
              <View style={[styles.mapPreview, { backgroundColor: colors.mapBg }]}>
                <LocationMap area={serviceArea} />
                <Text style={[styles.mapCaption, { color: colors.ink }]}>
                  {serviceArea
                    ? `Approximate ${SERVICE_AREAS.find((area) => area.id === serviceArea)?.label}`
                    : 'Approximate service area'}
                </Text>
              </View>
              <Text style={[styles.mapAttribution, { color: colors.muted }]}>
                Map data © OpenStreetMap contributors. Saved broad service area only.
              </Text>
              {liveLocation ? (
                <>
                  <WorkerLiveMap latitude={liveLocation.latitude} longitude={liveLocation.longitude} />
                  {liveLocation.accuracy ? (
                    <Text style={[styles.smallMuted, { color: colors.muted }]}>
                      Device accuracy: ~{Math.round(liveLocation.accuracy)} m (stays on this device).
                    </Text>
                  ) : null}
                </>
              ) : null}
              <View style={[styles.privacyCard, { backgroundColor: colors.tealLight }]}>
                <Text style={[styles.privacyTitle, { color: colors.teal }]}>
                  {liveLocation ? 'Worker-only live view' : 'Live view status'}
                </Text>
                <Text style={[styles.smallMuted, { color: colors.muted }]}>
                  {workerLiveLocationEnabled
                    ? liveLocation
                      ? 'Held in device memory only.'
                      : 'Foreground-only view ready.'
                    : 'GPS is disabled. No location permission is requested and no coordinates are collected.'}
                </Text>
                {liveLocationExpiresAt ? (
                  <Text style={[styles.cardTitle, { color: colors.ink }]}>
                    Stops automatically at {new Date(liveLocationExpiresAt).toLocaleTimeString()}
                  </Text>
                ) : null}
                {liveLocationMessage ? <Text style={[styles.smallMuted, { color: colors.muted }]}>{liveLocationMessage}</Text> : null}
                {workerLiveLocationEnabled && !liveLocationExpiresAt ? (
                  <Button
                    label={liveLocationStarting ? 'Starting…' : 'Start private 15-minute view'}
                    colors={colors}
                    onPress={() => {
                      void startWorkerLiveLocation();
                    }}
                    disabled={liveLocationStarting}
                  />
                ) : null}
                {workerLiveLocationEnabled && liveLocationExpiresAt ? (
                  <Button
                    label="Stop live view now"
                    colors={colors}
                    onPress={() => {
                      void stopLiveLocationFromButton();
                    }}
                  />
                ) : null}
              </View>
              <Button
                label="Back to Panid"
                secondary
                colors={colors}
                disabled={liveLocationStarting}
                onPress={() => {
                  void stopLiveLocationFromButton();
                  setScreen('home');
                }}
              />
            </>
          )}

          {screen === 'request' && role === 'homeowner' && selectedWorker && (
            <>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>TAG-IYA SA BALAY · PANGAYO UG PRESYO</Text>
              <Text style={[styles.title, { color: colors.ink }]}>
                Ask {selectedWorker.display_name}
                {'\n'}about your job.
              </Text>
              <Text style={[styles.lead, { color: colors.muted }]}>
                {tradeDisplayName(selectedWorker.trade, lang)} · listed range {selectedWorker.price_range}
              </Text>
              <Field
                label="What work do you need? (Deskripsyon sa trabaho)"
                value={requestTask}
                onChangeText={setRequestTask}
                placeholder="e.g. Replace a leaking kitchen faucet"
                maxLength={240}
                multiline
                colors={colors}
              />
              <Field
                label="Number of units (1–20)"
                value={requestQuantity}
                onChangeText={setRequestQuantity}
                placeholder="1"
                keyboardType="number-pad"
                colors={colors}
              />
              <Field
                label="Price the worker mentioned (optional ₱)"
                value={requestQuotedPrice}
                onChangeText={setRequestQuotedPrice}
                placeholder="e.g. 600"
                keyboardType="number-pad"
                colors={colors}
              />
              <View style={[styles.notice, { backgroundColor: colors.noticeBg }]}>
                <Text style={[styles.noticeIcon, { color: colors.amber }]}>ⓘ</Text>
                <Text style={[styles.noticeText, { color: colors.noticeText }]}>
                  Do not type your home address here. Arrange exact arrival details only after the worker accepts.
                </Text>
              </View>
              {requestMessage ? (
                <View style={[styles.notice, { backgroundColor: colors.noticeBg }]}>
                  <Text style={[styles.noticeText, { color: colors.noticeText }]}>{requestMessage}</Text>
                </View>
              ) : null}
              <Button
                label={requestSubmitting ? 'Sending…' : t.requestQuoteBtn}
                colors={colors}
                onPress={() => {
                  void submitServiceRequest();
                }}
                disabled={requestSubmitting}
              />
            </>
          )}

          {screen === 'requests' && (role === 'homeowner' || role === 'worker') && (
            <>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>
                {role === 'worker' ? 'TRABAHADOR INBOX' : 'TAG-IYA SA BALAY · HANGYO'}
              </Text>
              <Text style={[styles.title, { color: colors.ink }]}>
                {role === 'worker' ? 'Service requests.' : 'Your requests.'}
              </Text>
              <Text style={[styles.lead, { color: colors.muted }]}>
                {role === 'worker'
                  ? 'Accept requests, mark arrival, and submit before/after photo proof.'
                  : 'Track status, share safety details with family, confirm arrival, and confirm completed photos.'}
              </Text>
              {requestMessage ? (
                <View style={[styles.notice, { backgroundColor: colors.tealLight }]}>
                  <Text style={[styles.noticeText, { color: colors.ink }]}>{requestMessage}</Text>
                </View>
              ) : null}
              {requestsLoading ? <Text style={[styles.smallMuted, { color: colors.muted }]}>Loading requests…</Text> : null}
              {requestsError ? (
                <View style={[styles.notice, { backgroundColor: colors.noticeBg }]}>
                  <Text style={[styles.noticeText, { color: colors.noticeText }]}>{requestsError}</Text>
                </View>
              ) : null}
              {!requestsLoading && !requestsError && serviceRequests.length === 0 ? (
                <Text style={[styles.smallMuted, { color: colors.muted }]}>No service requests yet.</Text>
              ) : null}
              {serviceRequests.map((request) => {
                const draft = reviewDrafts[request.id] ?? { rating: 5, comment: '', endorsed: true };
                const statusBadge =
                  request.jobProof?.status === 'confirmed'
                    ? `${t.statusAvailable === 'Available now' ? 'Completed' : 'Na-confirm (Completed)'}`
                    : request.status === 'pending'
                      ? 'Gipadala (Awaiting response)'
                      : request.status === 'accepted'
                        ? 'Gidawat (Accepted)'
                        : 'Declined';
                return (
                  <View
                    key={request.id}
                    style={[styles.listingCard, { backgroundColor: colors.paper, borderColor: colors.line }]}
                  >
                    <View style={styles.listingHeader}>
                      <Text style={[styles.cardTitle, { color: colors.ink }]}>{statusBadge}</Text>
                      <Text style={[styles.smallMuted, { color: colors.muted }]}>
                        {new Date(request.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                    <Text style={[styles.smallMuted, { color: colors.ink }]}>{request.task_description}</Text>
                    <Text style={[styles.smallMuted, { color: colors.muted }]}>
                      Quantity: {request.quantity}
                      {request.quoted_price !== null ? ` · Pakyaw: ₱${request.quoted_price.toLocaleString()}` : ''}
                    </Text>

                    {request.status === 'accepted' ? (
                      <Text style={[styles.smallMuted, { color: colors.teal }]}>
                        {request.homeowner_arrival_confirmed_at
                          ? '✓ Arrival confirmed at door'
                          : request.worker_arrived_at
                            ? '● Worker marked arrived (Waiting homeowner confirmation)'
                            : '○ Arrival not yet marked'}
                      </Text>
                    ) : null}

                    {role === 'worker' && request.status === 'pending' ? (
                      <View style={styles.requestActions}>
                        <Button
                          label="Accept (Dawaton)"
                          colors={colors}
                          onPress={() => {
                            void respondToServiceRequest(request.id, 'accepted');
                          }}
                          disabled={requestsLoading}
                        />
                        <Button
                          label="Decline"
                          secondary
                          colors={colors}
                          onPress={() => {
                            void respondToServiceRequest(request.id, 'declined');
                          }}
                          disabled={requestsLoading}
                        />
                      </View>
                    ) : null}

                    {role === 'worker' && request.status === 'accepted' && !request.worker_arrived_at ? (
                      <Button
                        label={t.arrivedBtn}
                        secondary
                        colors={colors}
                        onPress={() => {
                          void markWorkerArrived(request.id);
                        }}
                        disabled={requestsLoading}
                      />
                    ) : null}

                    {role === 'homeowner' &&
                    request.status === 'accepted' &&
                    request.worker_arrived_at &&
                    !request.homeowner_arrival_confirmed_at ? (
                      <Button
                        label={t.confirmArrivalBtn}
                        colors={colors}
                        onPress={() => {
                          void confirmWorkerArrival(request.id);
                        }}
                        disabled={requestsLoading}
                      />
                    ) : null}

                    {role === 'homeowner' && request.status === 'accepted' ? (
                      <Button
                        label={t.shareFamilyBtn}
                        secondary
                        colors={colors}
                        onPress={() => {
                          void shareJobWithFamily(request);
                        }}
                      />
                    ) : null}

                    {request.jobProof ? (
                      <>
                        <Text style={[styles.smallMuted, { color: colors.muted }]}>
                          {request.jobProof.status === 'confirmed'
                            ? 'Homeowner confirmed this job.'
                            : 'Photos sent for homeowner confirmation.'}
                        </Text>
                        <View style={styles.proofPhotos}>
                          {request.jobProof.beforeUrl ? (
                            <Image source={{ uri: request.jobProof.beforeUrl }} style={styles.proofThumbnail} resizeMode="cover" />
                          ) : (
                            <View style={[styles.proofThumbnailPlaceholder, { backgroundColor: colors.canvas }]}>
                              <Text style={[styles.smallMuted, { color: colors.muted }]}>Before unavailable</Text>
                            </View>
                          )}
                          {request.jobProof.afterUrl ? (
                            <Image source={{ uri: request.jobProof.afterUrl }} style={styles.proofThumbnail} resizeMode="cover" />
                          ) : (
                            <View style={[styles.proofThumbnailPlaceholder, { backgroundColor: colors.canvas }]}>
                              <Text style={[styles.smallMuted, { color: colors.muted }]}>After unavailable</Text>
                            </View>
                          )}
                        </View>
                        <Text style={[styles.smallMuted, { color: colors.muted }]}>Before · After</Text>
                        {role === 'homeowner' && request.jobProof.status === 'pending_confirmation' ? (
                          <Button
                            label="Confirm completed job (Na-confirm)"
                            colors={colors}
                            onPress={() => {
                              void confirmJobProof(request.id);
                            }}
                            disabled={requestsLoading}
                          />
                        ) : null}
                        {role === 'homeowner' &&
                        request.jobProof.status === 'confirmed' &&
                        !request.hasReview ? (
                          <View style={[styles.reviewBox, { borderColor: colors.line, backgroundColor: colors.canvas }]}>
                            <Text style={[styles.cardTitle, { color: colors.ink }]}>{t.leaveReviewTitle}</Text>
                            <View style={styles.starRow}>
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Pressable
                                  key={star}
                                  onPress={() =>
                                    setReviewDrafts((prev) => ({
                                      ...prev,
                                      [request.id]: { ...draft, rating: star },
                                    }))
                                  }
                                  style={styles.starBtn}
                                >
                                  <Text style={{ fontSize: 22, color: star <= draft.rating ? colors.amber : colors.muted }}>
                                    ★
                                  </Text>
                                </Pressable>
                              ))}
                            </View>
                            <TextInput
                              value={draft.comment}
                              onChangeText={(text) =>
                                setReviewDrafts((prev) => ({
                                  ...prev,
                                  [request.id]: { ...draft, comment: text },
                                }))
                              }
                              placeholder="Short review (optional)"
                              placeholderTextColor={colors.inputPlaceholder}
                              style={[
                                styles.input,
                                { backgroundColor: colors.paper, borderColor: colors.line, color: colors.ink },
                              ]}
                            />
                            <Pressable
                              onPress={() =>
                                setReviewDrafts((prev) => ({
                                  ...prev,
                                  [request.id]: { ...draft, endorsed: !draft.endorsed },
                                }))
                              }
                              style={styles.consentRow}
                            >
                              <View
                                style={[
                                  styles.checkbox,
                                  draft.endorsed && { backgroundColor: colors.teal, borderColor: colors.teal },
                                ]}
                              >
                                {draft.endorsed ? <Text style={styles.checkmark}>✓</Text> : null}
                              </View>
                              <Text style={[styles.smallMuted, { color: colors.ink }]}>
                                Endorse this neighbor (I-rekomenda)
                              </Text>
                            </Pressable>
                            <Button
                              label={t.submitReviewBtn}
                              colors={colors}
                              onPress={() => {
                                void submitJobReview(request.id);
                              }}
                              disabled={requestsLoading}
                            />
                          </View>
                        ) : null}
                        {request.hasReview ? (
                          <Text style={[styles.smallMuted, { color: colors.green }]}>✓ Rated & reviewed</Text>
                        ) : null}
                      </>
                    ) : role === 'worker' && request.status === 'accepted' ? (
                      <Button
                        label="Add before-and-after proof (Trabaho)"
                        secondary
                        colors={colors}
                        onPress={() => beginJobProof(request)}
                        disabled={requestsLoading}
                      />
                    ) : role === 'homeowner' && request.status === 'accepted' ? (
                      <Text style={[styles.smallMuted, { color: colors.muted }]}>
                        Waiting for worker to upload before-and-after photos.
                      </Text>
                    ) : null}
                  </View>
                );
              })}
              <Button
                label="Refresh requests"
                secondary
                colors={colors}
                onPress={() => {
                  void loadServiceRequests();
                }}
                disabled={requestsLoading}
              />
            </>
          )}

          {screen === 'job-proof' && role === 'worker' && selectedServiceRequest && (
            <>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>TRABAHO · PHOTO PROOF</Text>
              <Text style={[styles.title, { color: colors.ink }]}>Show the work{'\n'}before and after.</Text>
              <Text style={[styles.lead, { color: colors.muted }]}>{selectedServiceRequest.task_description}</Text>
              <View style={[styles.privacyCard, { backgroundColor: colors.tealLight }]}>
                <Text style={[styles.privacyTitle, { color: colors.teal }]}>Private proof photos</Text>
                <Text style={[styles.smallMuted, { color: colors.muted }]}>
                  Photos are resized and re-encoded to JPEG without EXIF location metadata, then stored in a private
                  bucket visible only to you and the requesting homeowner.
                </Text>
              </View>
              <View style={styles.proofPickerRow}>
                <View style={styles.proofPickerCell}>
                  <Text style={[styles.cardTitle, { color: colors.ink }]}>Before</Text>
                  {beforeProofUri ? (
                    <Image source={{ uri: beforeProofUri }} style={styles.proofImage} resizeMode="cover" />
                  ) : (
                    <View style={[styles.proofImagePlaceholder, { backgroundColor: colors.paper }]}>
                      <Text style={[styles.smallMuted, { color: colors.muted }]}>No photo selected</Text>
                    </View>
                  )}
                  <Button
                    label={proofLoading ? 'Preparing…' : 'Choose before'}
                    secondary
                    colors={colors}
                    onPress={() => {
                      void chooseJobPhoto('before');
                    }}
                    disabled={proofLoading}
                  />
                </View>
                <View style={styles.proofPickerCell}>
                  <Text style={[styles.cardTitle, { color: colors.ink }]}>After</Text>
                  {afterProofUri ? (
                    <Image source={{ uri: afterProofUri }} style={styles.proofImage} resizeMode="cover" />
                  ) : (
                    <View style={[styles.proofImagePlaceholder, { backgroundColor: colors.paper }]}>
                      <Text style={[styles.smallMuted, { color: colors.muted }]}>No photo selected</Text>
                    </View>
                  )}
                  <Button
                    label={proofLoading ? 'Preparing…' : 'Choose after'}
                    secondary
                    colors={colors}
                    onPress={() => {
                      void chooseJobPhoto('after');
                    }}
                    disabled={proofLoading}
                  />
                </View>
              </View>
              {proofMessage ? (
                <View style={[styles.notice, { backgroundColor: colors.noticeBg }]}>
                  <Text style={[styles.noticeText, { color: colors.noticeText }]}>{proofMessage}</Text>
                </View>
              ) : null}
              <Button
                label={proofLoading ? 'Submitting…' : 'Send photos for confirmation'}
                colors={colors}
                onPress={() => {
                  void submitJobProof();
                }}
                disabled={proofLoading || !beforeProofUri || !afterProofUri}
              />
            </>
          )}

          {screen === 'map' && (
            <>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>CEBU · {t.tabMapa.toUpperCase()}</Text>
              <Text style={[styles.title, { color: colors.ink }]}>Nearby workers{'\n'}(Blurred zones)</Text>
              <Text style={[styles.lead, { color: colors.muted }]}>
                Pins are placed inside broad zones with server-side ~150 m+ blur. Raw worker locations are never shared.
              </Text>
              <FilterChips
                tradeFilter={tradeFilter}
                setTradeFilter={setTradeFilter}
                availableOnlyFilter={availableOnlyFilter}
                setAvailableOnlyFilter={setAvailableOnlyFilter}
                favoritesOnlyFilter={favoritesOnlyFilter}
                setFavoritesOnlyFilter={setFavoritesOnlyFilter}
                colors={colors}
                lang={lang}
              />
              <HomeownerMap
                workers={displayedWorkers}
                selectedWorkerId={activeMapWorker?.user_id ?? null}
                onSelectWorker={(worker) => setMapSelectedWorkerId(worker.user_id)}
                colors={colors}
              />
              <Text style={[styles.mapAttribution, { color: colors.muted }]}>
                Map data © OpenStreetMap contributors · Approximate zones only.
              </Text>
              {activeMapWorker ? (
                <WorkerCard
                  worker={activeMapWorker}
                  isFavorite={favoriteWorkerIds.includes(activeMapWorker.user_id)}
                  colors={colors}
                  lang={lang}
                  onToggleFavorite={() => {
                    void toggleFavoriteWorker(activeMapWorker.user_id);
                  }}
                  onOpenProfile={() => {
                    void openWorkerProfile(activeMapWorker, 'map');
                  }}
                  onRequest={() => beginServiceRequest(activeMapWorker)}
                />
              ) : (
                <Text style={[styles.smallMuted, { color: colors.muted }]}>
                  No workers match the active filters.
                </Text>
              )}
            </>
          )}

          {screen === 'estimator' && (
            <PriceEstimator
              colors={colors}
              lang={lang}
              onFindTradeWorkers={(chosenTrade) => {
                setTradeFilter(chosenTrade);
                setScreen('map');
              }}
            />
          )}

          {screen === 'worker-profile' && profileWorker && (
            <WorkerProfileView
              worker={profileWorker}
              reviews={profileReviews}
              reviewsLoading={profileReviewsLoading}
              isFavorite={favoriteWorkerIds.includes(profileWorker.user_id)}
              colors={colors}
              lang={lang}
              onToggleFavorite={(id) => {
                void toggleFavoriteWorker(id);
              }}
              onRequestWorker={(worker) => beginServiceRequest(worker)}
              onSubmitReport={submitUserReport}
            />
          )}

          {screen === 'edit-worker' && role === 'worker' && (
            <>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>TRABAHADOR · EDIT PROFILE</Text>
              <Text style={[styles.title, { color: colors.ink }]}>{t.editProfileBtn}</Text>
              <Field label="Display name" value={name} onChangeText={setName} colors={colors} />
              <Text style={[styles.label, { color: colors.ink }]}>Main trade</Text>
              <View style={styles.tradeGrid}>
                {TRADE_OPTIONS.map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={() => setTrade(item.label)}
                    style={[
                      styles.tradeOption,
                      { backgroundColor: colors.paper, borderColor: colors.line },
                      trade === item.label && { borderColor: item.color, backgroundColor: colors.tealLight },
                    ]}
                  >
                    <Text style={styles.tradeIcon}>{item.icon}</Text>
                    <Text style={[styles.tradeText, { color: colors.ink }]}>{tradeDisplayName(item.label, lang)}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={[styles.label, { color: colors.ink }]}>Additional trades</Text>
              <View style={styles.chipWrap}>
                {TRADE_OPTIONS.filter((item) => item.label !== trade).map((item) => {
                  const active = extraTrades.includes(item.label);
                  return (
                    <Pressable
                      key={item.label}
                      onPress={() => toggleExtraTrade(item.label)}
                      style={[
                        styles.chip,
                        {
                          borderColor: active ? item.color : colors.line,
                          backgroundColor: active ? colors.tealLight : colors.paper,
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: colors.ink }]}>
                        {item.icon} {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Field label="Skills" value={skills} onChangeText={setSkills} colors={colors} />
              <Field label="Typical pakyaw range" value={price} onChangeText={setPrice} colors={colors} />
              <Field label="Short introduction" value={bio} onChangeText={setBio} multiline colors={colors} />
              <Text style={[styles.label, { color: colors.ink }]}>Broad service area</Text>
              <View style={styles.areaOptions}>
                {SERVICE_AREAS.map((area) => (
                  <Pressable
                    key={area.id}
                    onPress={() => setServiceArea(area.id)}
                    style={[
                      styles.availabilityOption,
                      { backgroundColor: colors.paper, borderColor: colors.line },
                      serviceArea === area.id && { borderColor: colors.teal },
                    ]}
                  >
                    <Text style={[styles.cardTitle, { color: colors.ink }]}>{area.label}</Text>
                  </Pressable>
                ))}
              </View>
              {editMessage ? (
                <View style={[styles.notice, { backgroundColor: colors.noticeBg }]}>
                  <Text style={[styles.noticeText, { color: colors.noticeText }]}>{editMessage}</Text>
                </View>
              ) : null}
              <Button
                label={editSaving ? 'Saving…' : t.saveProfileBtn}
                colors={colors}
                onPress={() => {
                  void saveWorkerEdits();
                }}
                disabled={editSaving}
              />
            </>
          )}

          {screen === 'notifications' && (
            <>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>IN-APP ALERTS</Text>
              <Text style={[styles.title, { color: colors.ink }]}>{t.notificationsTitle}</Text>
              <Text style={[styles.lead, { color: colors.muted }]}>
                Updates for requests, arrival checks, and photo-proof confirmations (works in Expo Go & Web).
              </Text>
              {notifications.length > 0 ? (
                <Button
                  label="Mark all as read"
                  secondary
                  colors={colors}
                  onPress={() => setSeenNotificationIds(notifications.map((item) => item.id))}
                />
              ) : null}
              {notifications.length === 0 ? (
                <Text style={[styles.smallMuted, { color: colors.muted }]}>No alerts right now.</Text>
              ) : null}
              {notifications.map((item) => {
                const unread = !seenNotificationIds.includes(item.id);
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      setSeenNotificationIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
                      setScreen(item.targetScreen);
                    }}
                    style={[
                      styles.listingCard,
                      {
                        backgroundColor: unread ? colors.tealLight : colors.paper,
                        borderColor: unread ? colors.teal : colors.line,
                      },
                    ]}
                  >
                    <View style={styles.listingHeader}>
                      <Text style={[styles.cardTitle, { color: colors.ink }]}>
                        {unread ? '● ' : ''}
                        {item.title}
                      </Text>
                      <Text style={[styles.smallMuted, { color: colors.muted }]}>
                        {new Date(item.timestamp).toLocaleDateString()}
                      </Text>
                    </View>
                    <Text style={[styles.smallMuted, { color: colors.muted }]}>{item.body}</Text>
                  </Pressable>
                );
              })}
            </>
          )}

          {screen === 'settings' && (
            <>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>PREFERENCES</Text>
              <Text style={[styles.title, { color: colors.ink }]}>{t.settingsTitle}</Text>
              <View style={[styles.listingCard, { backgroundColor: colors.paper, borderColor: colors.line }]}>
                <Text style={[styles.cardTitle, { color: colors.ink }]}>{t.languageLabel}</Text>
                <View style={styles.chipWrap}>
                  {LANGUAGE_LABELS.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => setLang(item.id)}
                      style={[
                        styles.chip,
                        {
                          borderColor: lang === item.id ? colors.teal : colors.line,
                          backgroundColor: lang === item.id ? colors.tealLight : colors.canvas,
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: colors.ink }]}>{item.label}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              <View style={[styles.listingCard, { backgroundColor: colors.paper, borderColor: colors.line }]}>
                <Text style={[styles.cardTitle, { color: colors.ink }]}>{t.themeLabel}</Text>
                <View style={styles.chipWrap}>
                  <Pressable
                    onPress={() => setThemeMode('light')}
                    style={[
                      styles.chip,
                      {
                        borderColor: themeMode === 'light' ? colors.teal : colors.line,
                        backgroundColor: themeMode === 'light' ? colors.tealLight : colors.canvas,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: colors.ink }]}>☀️ {t.lightLabel}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setThemeMode('dark')}
                    style={[
                      styles.chip,
                      {
                        borderColor: themeMode === 'dark' ? colors.teal : colors.line,
                        backgroundColor: themeMode === 'dark' ? colors.tealLight : colors.canvas,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: colors.ink }]}>🌙 {t.darkLabel}</Text>
                  </Pressable>
                </View>
              </View>
              <Button label={t.back} colors={colors} onPress={() => setScreen(name ? 'home' : 'role')} />
            </>
          )}

          {screen === 'home' && (
            <>
              <View style={[styles.successMark, { backgroundColor: colors.greenBg }]}>
                <Text style={[styles.successGlyph, { color: colors.green }]}>✓</Text>
              </View>
              <Text style={[styles.eyebrow, { color: colors.teal }]}>
                {role === 'worker' ? `${t.tabPanid.toUpperCase()} · TRABAHADOR` : `${t.tabBalay.toUpperCase()} · TAG-IYA SA BALAY`}
              </Text>
              <Text style={[styles.title, { color: colors.ink }]}>
                Maayong adlaw,{'\n'}
                {name.trim() || 'neighbor'}.
              </Text>
              <Text style={[styles.lead, { color: colors.muted }]}>
                {role === 'worker'
                  ? 'Manage your status, profile skills, confirmed jobs, and incoming requests.'
                  : 'Browse nearby workers, compare fair pakyaw rates, and track photo-confirmed jobs.'}
              </Text>

              {role === 'worker' ? (
                <>
                  <View style={[styles.workerPreview, { backgroundColor: colors.paper, borderColor: colors.line }]}>
                    <View style={[styles.avatar, { backgroundColor: tradeColor }]}>
                      <Text style={styles.avatarText}>{name.trim().slice(0, 1).toUpperCase() || 'W'}</Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={[styles.cardTitle, { color: colors.ink }]}>{name.trim() || 'Worker profile'}</Text>
                      <Text style={[styles.smallMuted, { color: colors.muted }]}>
                        {[trade, ...extraTrades].map((item) => tradeDisplayName(item, lang)).join(' · ')} · {price}
                      </Text>
                      <Text style={[styles.available, { color: colors.muted }]}>
                        <Text
                          style={{
                            color:
                              availability === 'available'
                                ? colors.green
                                : availability === 'busy'
                                  ? colors.amber
                                  : colors.muted,
                          }}
                        >
                          ●
                        </Text>{' '}
                        {availability === 'available'
                          ? t.statusAvailable
                          : availability === 'busy'
                            ? t.statusBusy
                            : t.statusOff}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.statsRow}>
                    <View style={[styles.statBox, { backgroundColor: colors.paper, borderColor: colors.line }]}>
                      <Text style={[styles.statNum, { color: colors.ink }]}>
                        {workerStats?.completed_jobs_count ?? 0}
                      </Text>
                      <Text style={[styles.statLabel, { color: colors.muted }]}>{t.completedJobsLabel}</Text>
                    </View>
                    <View style={[styles.statBox, { backgroundColor: colors.paper, borderColor: colors.line }]}>
                      <Text style={[styles.statNum, { color: colors.ink }]}>
                        ₱{(workerStats?.total_quoted_earnings ?? 0).toLocaleString()}
                      </Text>
                      <Text style={[styles.statLabel, { color: colors.muted }]}>{t.estimatedEarningsLabel}</Text>
                    </View>
                    <View style={[styles.statBox, { backgroundColor: colors.paper, borderColor: colors.line }]}>
                      <Text style={[styles.statNum, { color: colors.ink }]}>
                        {workerStats?.avg_rating ? `${workerStats.avg_rating} ★` : '—'}
                      </Text>
                      <Text style={[styles.statLabel, { color: colors.muted }]}>{t.ratingsLabel}</Text>
                    </View>
                  </View>

                  <Text style={[styles.sectionTitle, { color: colors.ink }]}>Availability status</Text>
                  <View style={styles.availabilityOptions}>
                    {(['available', 'busy', 'off'] as const).map((status) => (
                      <Pressable
                        key={status}
                        onPress={() => {
                          void changeAvailability(status);
                        }}
                        style={[
                          styles.availabilityOption,
                          { backgroundColor: colors.paper, borderColor: colors.line },
                          availability === status && { borderColor: colors.teal },
                        ]}
                      >
                        <Text style={[styles.cardTitle, { color: colors.ink }]}>
                          {status === 'available' ? t.statusAvailable : status === 'busy' ? t.statusBusy : t.statusOff}
                        </Text>
                        <Text style={[styles.smallMuted, { color: colors.muted }]}>
                          {status === 'available'
                            ? 'Open to homeowner requests'
                            : status === 'busy'
                              ? 'Shown as Busy'
                              : 'Hidden from homeowner listings & map'}
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  <Button
                    label="Incoming service requests (Hangyo)"
                    colors={colors}
                    disabled={!supabase}
                    onPress={() => {
                      setRequestsError('');
                      setRequestMessage('');
                      setScreen('requests');
                    }}
                  />
                  <Button label={t.editProfileBtn} secondary colors={colors} onPress={() => setScreen('edit-worker')} />
                  <Button
                    label="Manage location preferences"
                    secondary
                    colors={colors}
                    onPress={() => {
                      setPrivacyAccepted(false);
                      setScreen('location');
                    }}
                  />
                  {locationMode === 'live' && availability !== 'off' ? (
                    <Button
                      label="Open my worker location view"
                      secondary
                      colors={colors}
                      onPress={() => setScreen('worker-live-location')}
                    />
                  ) : null}

                  <View style={[styles.privacyCard, { backgroundColor: colors.tealLight }]}>
                    <Text style={[styles.privacyTitle, { color: colors.teal }]}>Location privacy</Text>
                    <Text style={[styles.smallMuted, { color: colors.muted }]}>
                      Saved area: {serviceArea ? SERVICE_AREAS.find((area) => area.id === serviceArea)?.label : 'Not set'}.
                      GPS remains off.
                    </Text>
                  </View>

                  {supabase && locationMode === 'live' && availability !== 'off' ? (
                    <View style={[styles.privacyCard, { backgroundColor: colors.tealLight }]}>
                      <Text style={[styles.privacyTitle, { color: colors.teal }]}>Live session safeguards · test only</Text>
                      <Text style={[styles.smallMuted, { color: colors.muted }]}>
                        Stores only an expiry timestamp—no GPS data collected.
                      </Text>
                      {liveSessionExpiresAt ? (
                        <Text style={[styles.cardTitle, { color: colors.ink }]}>
                          Control session expires {new Date(liveSessionExpiresAt).toLocaleTimeString()}
                        </Text>
                      ) : null}
                      {liveSessionMessage ? <Text style={[styles.smallMuted, { color: colors.muted }]}>{liveSessionMessage}</Text> : null}
                      {liveSessionExpiresAt ? (
                        <Button
                          label={liveSessionLoading ? 'Stopping…' : 'Stop session now'}
                          colors={colors}
                          onPress={stopPrivacyControlSession}
                          disabled={liveSessionLoading}
                        />
                      ) : (
                        <Button
                          label={liveSessionLoading ? 'Starting…' : 'Start 1-minute expiry test'}
                          colors={colors}
                          onPress={startPrivacyControlSession}
                          disabled={liveSessionLoading}
                        />
                      )}
                    </View>
                  ) : null}
                </>
              ) : (
                <>
                  <View style={styles.actionsRow}>
                    <Button label={`🗺️ ${t.tabMapa}`} colors={colors} onPress={() => setScreen('map')} />
                    <Button label={`₱ ${t.tabPresyo}`} secondary colors={colors} onPress={() => { setEstimatorReturnScreen('home'); setScreen('estimator'); }} />
                  </View>
                  {supabase ? (
                    <Button
                      label="My service requests (Hangyo)"
                      secondary
                      colors={colors}
                      onPress={() => {
                        setRequestsError('');
                        setRequestMessage('');
                        setScreen('requests');
                      }}
                    />
                  ) : null}
                  <Text style={[styles.sectionTitle, { color: colors.ink }]}>Workers taking requests</Text>
                  <FilterChips
                    tradeFilter={tradeFilter}
                    setTradeFilter={setTradeFilter}
                    availableOnlyFilter={availableOnlyFilter}
                    setAvailableOnlyFilter={setAvailableOnlyFilter}
                    favoritesOnlyFilter={favoritesOnlyFilter}
                    setFavoritesOnlyFilter={setFavoritesOnlyFilter}
                    colors={colors}
                    lang={lang}
                  />
                  {!supabase ? (
                    <View style={[styles.notice, { backgroundColor: colors.noticeBg }]}>
                      <Text style={[styles.noticeText, { color: colors.noticeText }]}>
                        Demo mode: showing sample Cebu workers. Connect Supabase for live database listings & requests.
                      </Text>
                    </View>
                  ) : null}
                  {supabase && listingsLoading ? <Text style={[styles.smallMuted, { color: colors.muted }]}>Loading worker listings…</Text> : null}
                  {supabase && listingsError ? (
                    <View style={[styles.notice, { backgroundColor: colors.noticeBg }]}>
                      <Text style={[styles.noticeText, { color: colors.noticeText }]}>Could not load listings: {listingsError}</Text>
                    </View>
                  ) : null}
                  {!listingsLoading && !listingsError && displayedWorkers.length === 0 ? (
                    <Text style={[styles.smallMuted, { color: colors.muted }]}>No workers match your current filters.</Text>
                  ) : null}
                  {displayedWorkers.map((worker) => (
                    <WorkerCard
                      key={worker.user_id}
                      worker={worker}
                      isFavorite={favoriteWorkerIds.includes(worker.user_id)}
                      colors={colors}
                      lang={lang}
                      onToggleFavorite={() => {
                        void toggleFavoriteWorker(worker.user_id);
                      }}
                      onOpenProfile={() => {
                        void openWorkerProfile(worker, 'home');
                      }}
                      onRequest={() => beginServiceRequest(worker)}
                    />
                  ))}
                  {supabase ? (
                    <Button
                      label={listingsLoading ? 'Refreshing…' : 'Refresh worker listings'}
                      secondary
                      colors={colors}
                      onPress={() => {
                        void loadWorkerListings();
                      }}
                    />
                  ) : null}
                </>
              )}

              <Button label="Back to start" secondary colors={colors} onPress={reset} />
              {supabase ? <Button label="Sign out" secondary colors={colors} onPress={signOut} /> : null}
            </>
          )}
        </ScrollView>

        {showMainTabs && (
          <View style={[styles.bottomBar, { backgroundColor: colors.paper, borderTopColor: colors.line }]}>
            <TabBtn
              label={role === 'worker' ? t.tabPanid : t.tabBalay}
              active={screen === 'home'}
              colors={colors}
              onPress={() => setScreen('home')}
            />
            {role === 'homeowner' ? (
              <TabBtn label={t.tabMapa} active={screen === 'map'} colors={colors} onPress={() => setScreen('map')} />
            ) : null}
            <TabBtn
              label={t.tabPresyo}
              active={screen === 'estimator'}
              colors={colors}
              onPress={() => {
                setEstimatorReturnScreen('home');
                setScreen('estimator');
              }}
            />
            <TabBtn
              label={t.tabRequests}
              active={screen === 'requests'}
              colors={colors}
              onPress={() => {
                setRequestsError('');
                setRequestMessage('');
                setScreen('requests');
              }}
            />
            <TabBtn
              label={unreadNotificationsCount > 0 ? `Alerts (${unreadNotificationsCount})` : 'Alerts'}
              active={screen === 'notifications'}
              colors={colors}
              onPress={() => setScreen('notifications')}
            />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FilterChips({
  tradeFilter,
  setTradeFilter,
  availableOnlyFilter,
  setAvailableOnlyFilter,
  favoritesOnlyFilter,
  setFavoritesOnlyFilter,
  colors,
  lang,
}: {
  tradeFilter: Trade | 'ALL';
  setTradeFilter: (value: Trade | 'ALL') => void;
  availableOnlyFilter: boolean;
  setAvailableOnlyFilter: (fn: (v: boolean) => boolean) => void;
  favoritesOnlyFilter: boolean;
  setFavoritesOnlyFilter: (fn: (v: boolean) => boolean) => void;
  colors: ThemeColors;
  lang: AppLanguage;
}) {
  const t = TRANSLATIONS[lang];
  return (
    <View style={styles.chipWrap}>
      <Pressable
        onPress={() => setTradeFilter('ALL')}
        style={[
          styles.chip,
          {
            borderColor: tradeFilter === 'ALL' ? colors.teal : colors.line,
            backgroundColor: tradeFilter === 'ALL' ? colors.tealLight : colors.paper,
          },
        ]}
      >
        <Text style={[styles.chipText, { color: colors.ink }]}>{t.filterAllTrades}</Text>
      </Pressable>
      {TRADE_OPTIONS.map((item) => (
        <Pressable
          key={item.label}
          onPress={() => setTradeFilter(item.label)}
          style={[
            styles.chip,
            {
              borderColor: tradeFilter === item.label ? item.color : colors.line,
              backgroundColor: tradeFilter === item.label ? colors.tealLight : colors.paper,
            },
          ]}
        >
          <Text style={[styles.chipText, { color: colors.ink }]}>
            {item.icon} {item.label}
          </Text>
        </Pressable>
      ))}
      <Pressable
        onPress={() => setAvailableOnlyFilter((v) => !v)}
        style={[
          styles.chip,
          {
            borderColor: availableOnlyFilter ? colors.green : colors.line,
            backgroundColor: availableOnlyFilter ? colors.greenBg : colors.paper,
          },
        ]}
      >
        <Text style={[styles.chipText, { color: colors.ink }]}>{t.filterAvailableOnly}</Text>
      </Pressable>
      <Pressable
        onPress={() => setFavoritesOnlyFilter((v) => !v)}
        style={[
          styles.chip,
          {
            borderColor: favoritesOnlyFilter ? colors.amber : colors.line,
            backgroundColor: favoritesOnlyFilter ? colors.amberBg : colors.paper,
          },
        ]}
      >
        <Text style={[styles.chipText, { color: colors.ink }]}>★ {t.filterFavoritesOnly}</Text>
      </Pressable>
    </View>
  );
}

function WorkerCard({
  worker,
  isFavorite,
  colors,
  lang,
  onToggleFavorite,
  onOpenProfile,
  onRequest,
}: {
  worker: WorkerListing;
  isFavorite: boolean;
  colors: ThemeColors;
  lang: AppLanguage;
  onToggleFavorite: () => void;
  onOpenProfile: () => void;
  onRequest: () => void;
}) {
  const t = TRANSLATIONS[lang];
  const allTrades = [worker.trade, ...(worker.extra_trades ?? []).filter((x) => x && x !== worker.trade)];
  return (
    <View style={[styles.listingCard, { backgroundColor: colors.paper, borderColor: colors.line }]}>
      <View style={styles.listingHeader}>
        <Text style={[styles.cardTitle, { color: colors.ink }]}>{worker.display_name}</Text>
        <View style={styles.rowGap}>
          <Pressable onPress={onToggleFavorite} accessibilityLabel="Toggle saved worker">
            <Text style={{ fontSize: 18, color: isFavorite ? colors.amber : colors.muted }}>
              {isFavorite ? '★' : '☆'}
            </Text>
          </Pressable>
          <Text
            style={[
              styles.smallMuted,
              { color: worker.availability === 'available' ? colors.green : colors.amber, fontWeight: '700' },
            ]}
          >
            {worker.availability === 'available' ? t.statusAvailable : t.statusBusy}
          </Text>
        </View>
      </View>
      <Text style={[styles.smallMuted, { color: colors.muted }]}>
        {allTrades.map((item) => tradeDisplayName(item, lang)).join(' · ')} · {worker.price_range}
      </Text>
      <Text style={[styles.smallMuted, { color: colors.teal }]}>
        {worker.completed_jobs_count ?? 0} {t.completedJobsLabel}
        {worker.avg_rating ? ` · ${worker.avg_rating} ★ (${worker.review_count ?? 0})` : ''}
      </Text>
      {worker.service_area ? (
        <Text style={[styles.smallMuted, { color: colors.muted }]}>
          Zone: {SERVICE_AREAS.find((area) => area.id === worker.service_area)?.label ?? 'Service area'}
        </Text>
      ) : null}
      {worker.skills ? <Text style={[styles.smallMuted, { color: colors.muted }]}>{worker.skills}</Text> : null}
      {worker.introduction ? <Text style={[styles.listingIntro, { color: colors.ink }]}>{worker.introduction}</Text> : null}
      <View style={styles.actionsRow}>
        <Button label={t.viewProfileBtn} secondary colors={colors} onPress={onOpenProfile} />
        <Button
          label={worker.availability === 'available' ? t.requestQuoteBtn : t.statusBusy}
          colors={colors}
          disabled={worker.availability !== 'available'}
          onPress={onRequest}
        />
      </View>
    </View>
  );
}

function TabBtn({
  label,
  active,
  colors,
  onPress,
}: {
  label: string;
  active: boolean;
  colors: ThemeColors;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.tabBtn, active && { borderTopColor: colors.teal, borderTopWidth: 2 }]}>
      <Text style={[styles.tabBtnText, { color: active ? colors.teal : colors.muted }]}>{label}</Text>
    </Pressable>
  );
}

function RoleCard({
  active,
  icon,
  title,
  subtitle,
  colors,
  onPress,
}: {
  active: boolean;
  icon: string;
  title: string;
  subtitle: string;
  colors: ThemeColors;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.roleCard,
        { backgroundColor: colors.paper, borderColor: colors.line },
        active && { borderColor: colors.teal, backgroundColor: colors.tealLight },
      ]}
    >
      <View style={[styles.roleIcon, { backgroundColor: colors.tealLight }]}>
        <Text style={[styles.roleIconText, { color: colors.teal }]}>{icon}</Text>
      </View>
      <View style={styles.flex}>
        <Text style={[styles.roleTitle, { color: colors.ink }]}>{title}</Text>
        <Text style={[styles.smallMuted, { color: colors.muted }]}>{subtitle}</Text>
      </View>
      <View style={[styles.radio, active && { borderColor: colors.teal, borderWidth: 6 }]} />
    </Pressable>
  );
}

function Field({
  label,
  colors,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string; colors: ThemeColors }) {
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.ink }]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.inputPlaceholder}
        style={[
          styles.input,
          { backgroundColor: colors.paper, borderColor: colors.line, color: colors.ink },
          props.multiline && styles.multiline,
        ]}
        accessibilityLabel={label}
        {...props}
      />
    </View>
  );
}

function Button({
  label,
  onPress,
  secondary,
  color,
  disabled,
  colors,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  color?: string;
  disabled?: boolean;
  colors: ThemeColors;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color ?? colors.teal },
        secondary && { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.line, marginTop: 8 },
        pressed && styles.pressed,
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text style={[styles.buttonText, secondary && { color: colors.teal }]}>{label}</Text>
    </Pressable>
  );
}

function Progress({ step, total, colors }: { step: number; total: number; colors: ThemeColors }) {
  return (
    <View style={styles.progressWrap}>
      <View style={[styles.progressTrack, { backgroundColor: colors.line }]}>
        <View style={[styles.progressFill, { width: `${(step / total) * 100}%`, backgroundColor: colors.teal }]} />
      </View>
      <Text style={[styles.progressLabel, { color: colors.muted }]}>
        STEP {step} OF {total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  topbar: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 10,
  },
  brandMark: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  brandIcon: { color: 'white', fontSize: 20, fontWeight: '800' },
  brandCopy: { flex: 1 },
  brand: { fontSize: 16, fontWeight: '800' },
  demo: { fontSize: 9, letterSpacing: 1.1, fontWeight: '700', marginTop: 2 },
  topPill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  topPillText: { fontSize: 11, fontWeight: '800' },
  back: { fontWeight: '700', padding: 6 },
  content: { padding: 20, paddingBottom: 38, maxWidth: 560, width: '100%', alignSelf: 'center', gap: 4 },
  eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginTop: 12, marginBottom: 6 },
  title: { fontSize: 30, lineHeight: 35, letterSpacing: -0.8, fontWeight: '800' },
  lead: { fontSize: 14, lineHeight: 21, marginTop: 6, marginBottom: 14 },
  heroCard: { borderRadius: 20, padding: 16, marginBottom: 18, overflow: 'hidden' },
  heroHouse: { height: 104, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 12, position: 'relative' },
  heroIcon: { fontSize: 70, lineHeight: 82 },
  heroPin: { position: 'absolute', top: 20, right: '28%', width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  heroMeta: { gap: 4 },
  heroTag: { fontSize: 10, letterSpacing: 1.1, fontWeight: '800' },
  heroTitle: { fontSize: 17, fontWeight: '800' },
  smallMuted: { fontSize: 13, lineHeight: 19 },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginTop: 6, marginBottom: 8 },
  roleCard: { borderWidth: 1.5, borderRadius: 16, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8, minHeight: 72 },
  roleIcon: { width: 43, height: 43, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  roleIconText: { fontSize: 23, fontWeight: '700' },
  roleTitle: { fontSize: 15, fontWeight: '800', marginBottom: 2 },
  radio: { width: 21, height: 21, borderRadius: 11, borderWidth: 1.5, borderColor: '#9BAAA5' },
  button: { minHeight: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 10, paddingHorizontal: 16, flex: 1 },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  pressed: { opacity: 0.84, transform: [{ scale: 0.99 }] },
  fine: { textAlign: 'center', fontSize: 11, marginTop: 10 },
  promiseCard: { flexDirection: 'row', gap: 13, padding: 15, borderRadius: 16, borderWidth: 1, marginBottom: 8 },
  promiseIcon: { fontSize: 24 },
  cardTitle: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  progressWrap: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 6 },
  progressTrack: { height: 6, flex: 1, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 4 },
  progressLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  field: { marginBottom: 10 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  input: { borderWidth: 1, minHeight: 48, borderRadius: 13, paddingHorizontal: 14, fontSize: 15 },
  multiline: { minHeight: 84, paddingTop: 12, textAlignVertical: 'top' },
  notice: { borderRadius: 13, padding: 13, flexDirection: 'row', gap: 10, marginVertical: 6 },
  noticeIcon: { fontWeight: '900', fontSize: 16 },
  noticeText: { flex: 1, fontSize: 12, lineHeight: 18 },
  tradeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 12 },
  tradeOption: { width: '48%', minHeight: 68, borderWidth: 1, borderRadius: 14, padding: 11, justifyContent: 'center' },
  tradeIcon: { fontSize: 20, marginBottom: 4 },
  tradeText: { fontSize: 12, fontWeight: '700' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginVertical: 6 },
  chip: { borderWidth: 1.2, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  chipText: { fontSize: 12, fontWeight: '700' },
  availabilityOptions: { gap: 8, marginTop: 6, marginBottom: 8 },
  availabilityOption: { borderWidth: 1.5, borderRadius: 14, padding: 13 },
  listingCard: { borderWidth: 1, borderRadius: 15, padding: 14, marginTop: 8, gap: 5 },
  listingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  listingIntro: { fontSize: 13, lineHeight: 19, marginTop: 3 },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  requestActions: { flexDirection: 'row', gap: 10 },
  proofPickerRow: { flexDirection: 'row', gap: 12 },
  proofPickerCell: { flex: 1, gap: 7 },
  proofPhotos: { flexDirection: 'row', gap: 8, marginTop: 7 },
  proofImage: { width: '100%', height: 138, borderRadius: 12 },
  proofImagePlaceholder: { width: '100%', height: 138, borderRadius: 12, alignItems: 'center', justifyContent: 'center', padding: 8 },
  proofThumbnail: { flex: 1, height: 138, borderRadius: 12 },
  proofThumbnailPlaceholder: { flex: 1, height: 138, borderRadius: 12, alignItems: 'center', justifyContent: 'center', padding: 8 },
  privacyCard: { padding: 15, borderRadius: 16, marginBottom: 10, gap: 5 },
  privacyTitle: { fontSize: 14, fontWeight: '800' },
  privacyLegal: { fontSize: 10, fontWeight: '700', marginTop: 4 },
  modeCard: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', padding: 14, borderRadius: 15, borderWidth: 1.5, marginBottom: 8 },
  mapPreview: { height: 214, borderRadius: 15, marginBottom: 4, overflow: 'hidden' },
  mapCaption: { position: 'absolute', left: 8, bottom: 10, fontSize: 10, fontWeight: '700', backgroundColor: '#FFFFFFDD', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8 },
  mapAttribution: { fontSize: 10, marginBottom: 8 },
  areaOptions: { gap: 8, marginBottom: 10 },
  consentRow: { flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 6 },
  checkbox: { width: 22, height: 22, borderWidth: 1.5, borderColor: '#9BAAA5', borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  checkmark: { color: '#FFFFFF', fontWeight: '900' },
  consentText: { flex: 1, fontSize: 12, lineHeight: 17 },
  successMark: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', marginTop: 10, marginBottom: 4 },
  successGlyph: { fontSize: 28, fontWeight: '900' },
  workerPreview: { flexDirection: 'row', gap: 13, borderRadius: 17, borderWidth: 1, padding: 15, marginVertical: 8 },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  available: { fontSize: 12, marginTop: 6 },
  statsRow: { flexDirection: 'row', gap: 8, marginVertical: 6 },
  statBox: { flex: 1, borderWidth: 1, borderRadius: 14, padding: 10, alignItems: 'center', gap: 2 },
  statNum: { fontSize: 16, fontWeight: '900' },
  statLabel: { fontSize: 10, textAlign: 'center' },
  reviewBox: { borderWidth: 1, borderRadius: 13, padding: 12, gap: 8, marginTop: 6 },
  starRow: { flexDirection: 'row', gap: 6 },
  starBtn: { padding: 4 },
  bottomBar: { flexDirection: 'row', borderTopWidth: 1, minHeight: 54 },
  tabBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  tabBtnText: { fontSize: 11, fontWeight: '800', textAlign: 'center' },
});
