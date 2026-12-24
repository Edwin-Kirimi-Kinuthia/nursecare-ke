import type {
  AdminPatchUserInput,
  AdminDeleteUserInput,
  AdminUsersQuery,
  ApiResult,
  AppointmentsQuery,
  AssignHomeVisitInput,
  AuditLogsQuery,
  AuthResult,
  CreateAppointmentInput,
  IssueSickOffInput,
  DocumentSignatureInput,
  ProviderMeetingInput,
  CreateAvailabilityInput,
  CreateHomeVisitInput,
  CreateOrderInput,
  SendOrderMessageInput,
  CreatePrescriptionInput,
  CreateSlotInput,
  HomeVisitStkInput,
  HomeVisitsQuery,
  LoginInput,
  LoginChallengeResult,
  LoginVerifyOtpInput,
  LoginResendOtpInput,
  MpesaStkInput,
  OrdersQuery,
  VendorOrdersQuery,
  PatchAppointmentInput,
  PatchConsultationInput,
  PatchHomeVisitInput,
  PatchVendorOrderInput,
  PatchPatientProfileInput,
  PatchProviderProfileInput,
  PaymentsQuery,
  SubmitTillInput,
  TillVerificationList,
  VerifyTillInput,
  DrugsQuery,
  StorefrontQuery,
  OffersQuery,
  ProvidersQuery,
  PublicUser,
  RegisterInput,
  WhatsAppPreferenceInput,
  WhatsAppPreferences,
  WhatsAppAdminStatus,
  VerifyEmailInput,
  SetPasswordInput,
  RequestChangePasswordInput,
  ConfirmChangePasswordInput,
  ForgotPasswordInput,
  LaunchResetPreview,
  AdminCreateProviderInput,
  OAuthProvider,
  ProviderApplicationInput,
  ReviewVerificationInput,
  SendMessageInput,
  SlotsQuery,
  VerificationsQuery,
  CreateReviewInput,
  ModerateReviewInput,
  ReviewsQuery,
  CreateSupportTicketInput,
  ReplySupportTicketInput,
  PatchSupportTicketInput,
  SupportTicketsQuery,
  SupportCategory,
  SupportDocumentType,
  SupportStatus,
  SymptomCheckInput,
  ClinicalQueryInput,
  PatchMeInput,
  DeleteAccountInput,
  RegisterPushDeviceInput,
  UnregisterPushDeviceInput,
  CreateDrugInput,
  AdminCreateDrugInput,
  AdminUpdateDrugInput,
  UpdateDrugInput,
  CreateListingInput,
  PatchListingInput,
  VendorApplicationInput,
  PatchOrgInput,
  CreateBranchInput,
  PatchBranchInput,
  InviteMemberInput,
  OrgsQuery,
  ReviewOrgInput,
  CreateAmbulanceRequestInput,
  AcceptAmbulanceRequestInput,
  PatchAmbulanceRequestInput,
  AmbulanceRequestsQuery,
  VendorAmbulanceQueueQuery,
  CreateAmbulanceInput,
  PatchAmbulanceInput,
  CreateAllergyInput,
  PatchAllergyInput,
  CreateConditionInput,
  PatchConditionInput,
  CreateMedicationEntryInput,
  PatchMedicationEntryInput,
  CreateVitalSignInput,
  CreateImmunizationInput,
  CreateMedicalDocumentInput,
  GrantAccessInput,
  CreateLabTestInput,
  PatchLabTestInput,
  LabTestsQuery,
  CreateLabOrderInput,
  PatchLabOrderInput,
  LabOrdersQuery,
  EnterLabResultInput,
} from "@carebora/shared";
import { ApiError, ErrorCode, LAUNCH_RESET_CONFIRM_PHRASE } from "@carebora/shared";

/**
 * Typed CareBora API client. The web app and the future mobile app both import
 * this — one definition of how to talk to the backend.
 *
 * Auth token handling is pluggable via `getToken` so web (cookie/bearer) and
 * mobile (secure storage bearer) can supply credentials their own way.
 */
export interface ClientOptions {
  baseUrl: string;
  getToken?: () => string | null | Promise<string | null>;
  /**
   * Whether requests carry the browser's cookies. Defaults to "include", which
   * the web needs (its session lives in httpOnly cookies). Mobile must pass
   * "omit": React Native's networking layer keeps its own cookie jar, and the
   * server sets session cookies on login, so left on it would go on
   * authenticating requests after the app has signed out and discarded its
   * tokens, and let a stale refresh cookie override the token the app sends.
   */
  credentials?: RequestCredentials;
  /**
   * Mobile: called when a request made with an access token comes back 401 —
   * the access token has expired (they last 15 minutes). Use the stored refresh
   * token to get a new pair (`client.refresh(refreshToken)`), save it so
   * `getToken` returns the new access token, and resolve `true`. Resolve `false`
   * (or throw) if the session is really over and the user must sign in again.
   *
   * The client calls this at most once at a time however many requests fail at
   * once, then retries each failed request a single time. Leave it unset on the
   * web, where the browser holds the session in cookies.
   */
  onUnauthorized?: () => boolean | Promise<boolean>;
}

/** Endpoints where a 401 means "wrong credentials" or "no session", not "token expired". */
const NO_REFRESH_PATHS = [
  "/auth/login", "/auth/register", "/auth/refresh", "/auth/logout",
  "/auth/forgot-password", "/auth/set-password", "/auth/verify-email",
];

/**
 * "Validation failed" tells a person nothing. When the server lists which field
 * is wrong and why, say that instead (e.g. "Enter a valid phone number").
 */
function validationMessage(e?: { code?: string; message?: string; details?: unknown }): string | null {
  if (e?.code !== "VALIDATION_ERROR" || !e.details || typeof e.details !== "object") return null;
  const d = e.details as { fieldErrors?: Record<string, string[] | undefined>; formErrors?: string[] };
  const msgs = [...(d.formErrors ?? []), ...Object.values(d.fieldErrors ?? {}).flatMap((v) => v ?? [])].filter(Boolean);
  const unique = [...new Set(msgs)];
  return unique.length ? unique.slice(0, 3).join(". ") : null;
}

export interface Withdrawal {
  id: string; orgId: string | null; providerId: string | null; amountKes: number;
  phoneNumber: string | null; status: string; gateway: string | null; failureReason: string | null; reference: string | null; createdAt: string;
}
export interface EarningsSummary { withdrawalMode: "manual" | "mpesa_b2c"; minimumWithdrawalKes: number; earnedKes: number; availableKes: number; paidKes: number; pendingKes: number; withdrawals: Withdrawal[] }
export class CareBoraClient {
  sendWithdrawal(id: string) { return this.request<Withdrawal>(`/admin/withdrawals/${id}/send`, { method: "POST" }); }
  reconcileWithdrawal(id: string, input: { outcome: "paid" | "failed"; reference?: string; note: string }) {
    return this.request<Withdrawal>(`/admin/withdrawals/${id}/reconcile`, { method: "POST", body: JSON.stringify(input) });
  }
  getEarnings() { return this.request<EarningsSummary>("/earnings"); }
  requestWithdrawal(input: { amountKes: number; phoneNumber: string; requestKey: string }) {
    return this.request<Withdrawal>("/earnings/withdrawals", { method: "POST", body: JSON.stringify(input) });
  }
  adminWithdrawals() { return this.request<Withdrawal[]>("/admin/withdrawals"); }
  processWithdrawal(id: string, input: { status: "processing" | "paid" | "failed"; reference?: string }) {
    return this.request<Withdrawal>(`/admin/withdrawals/${id}`, { method: "PATCH", body: JSON.stringify(input) });
  }

  navigateAssistant(message: string, context: import("@carebora/shared").NavigationContext = {}) {
    return this.request<import("@carebora/shared").NavigationReply>("/ai/navigate", { method: "POST", body: JSON.stringify({ message, ...context }) });
  }

  constructor(private readonly opts: ClientOptions) {}

  /** One refresh in flight at a time; every request that fails meanwhile waits on it. */
  private refreshing: Promise<boolean> | null = null;

  private refreshOnce(): Promise<boolean> {
    this.refreshing ??= Promise.resolve()
      .then(() => this.opts.onUnauthorized!())
      .catch(() => false)
      .finally(() => { this.refreshing = null; });
    return this.refreshing;
  }

  private async request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
    const token = (await this.opts.getToken?.()) ?? null;
    const res = await fetch(`${this.opts.baseUrl}${path}`, {
      ...init,
      credentials: this.opts.credentials ?? "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });

    // An expired access token: refresh once, then replay this request.
    if (
      // With a bearer token (mobile) or with cookies (web, where there is no token to
      // see but the browser holds a session), a 401 may just mean "access token expired".
      res.status === 401 && (token || (this.opts.credentials ?? "include") !== "omit") && !retried && this.opts.onUnauthorized &&
      !NO_REFRESH_PATHS.some((p) => path.startsWith(p))
    ) {
      if (await this.refreshOnce()) return this.request<T>(path, init, true);
    }

    let body: ApiResult<T>;
    try {
      body = (await res.json()) as ApiResult<T>;
    } catch {
      throw new ApiError(ErrorCode.INTERNAL, "Invalid response from server");
    }

    if (!res.ok || "error" in body) {
      const e = (body as { error?: { code: ErrorCode; message: string; details?: unknown } }).error;
      // `details` carries the per-field validation errors a form needs to point
      // at the right input; it used to be thrown away here. A 429 also says how
      // long to wait.
      const retryAfter = res.headers.get("Retry-After");
      throw new ApiError(
        e?.code ?? ErrorCode.INTERNAL,
        validationMessage(e) ?? e?.message ?? "Request failed",
        retryAfter ? { ...(typeof e?.details === "object" && e.details ? e.details : {}), retryAfterSeconds: Number(retryAfter) } : e?.details,
      );
    }
    return (body as { data: T }).data;
  }

  private post<T>(path: string, payload: unknown) {
    return this.request<T>(path, { method: "POST", body: JSON.stringify(payload) });
  }

  private patch<T>(path: string, payload: unknown) {
    return this.request<T>(path, { method: "PATCH", body: JSON.stringify(payload) });
  }

  /** Public settings a client needs before sign-in: payment mode, contacts, password rules, upload limits. */
  getConfig() {
    return this.request<AppConfig>("/config");
  }

  // ── Health ──
  health() {
    return this.request<{ status: string; db: "up" | "down"; time: string }>("/health");
  }

  // ── Auth (M1) ──
  register(input: RegisterInput) {
    return this.post<AuthResult>("/auth/register", input);
  }
  /** Apply as a healthcare provider (creates a pending profile for admin review). */
  applyAsProvider(input: ProviderApplicationInput) {
    return this.post<AuthResult>("/providers/apply", input);
  }
  /** Apply as a marketplace vendor business — pharmacy, ambulance operator, or lab. */
  applyAsVendor(input: VendorApplicationInput) {
    return this.post<AuthResult>("/vendors/apply", input);
  }
  /** Step 1 of login: verify credentials. Doesn't sign in — a 6-digit code is emailed next. */
  login(input: LoginInput) {
    return this.post<LoginChallengeResult>("/auth/login", input);
  }
  /** Step 2 of login: confirm the emailed code and start the session. */
  verifyLoginOtp(input: LoginVerifyOtpInput) {
    return this.post<AuthResult>("/auth/login/verify-otp", input);
  }
  /** Resend the login code — only works while a login attempt is actually in progress. */
  resendLoginOtp(input: LoginResendOtpInput) {
    return this.post<{ sent: boolean }>("/auth/login/resend-otp", input);
  }
  me() {
    return this.request<PublicUser>("/auth/me");
  }
  /** Confirm the 6-digit code emailed at signup. */
  verifyEmail(input: VerifyEmailInput) {
    return this.post<PublicUser>("/auth/verify-email", input);
  }
  /** Send a fresh email verification code to the signed-in user. */
  resendVerification() {
    return this.post<{ sent: boolean }>("/auth/resend-verification", {});
  }
  /** Consume an emailed invite/reset link: set a password and sign in. */
  setPassword(input: SetPasswordInput) {
    return this.post<AuthResult>("/auth/set-password", input);
  }
  /** Step 1 of rotating your own password: verify the current one, a code is emailed next. */
  requestChangePassword(input: RequestChangePasswordInput) {
    return this.post<{ sent: boolean }>("/auth/change-password", input);
  }
  /** Step 2: confirm the emailed code and set the new password. */
  confirmChangePassword(input: ConfirmChangePasswordInput) {
    return this.post<{ changed: boolean }>("/auth/change-password/confirm", input);
  }
  /** Request a password-reset email. Always resolves — doesn't reveal whether the address is registered. */
  forgotPassword(input: ForgotPasswordInput) {
    return this.post<{ sent: boolean }>("/auth/forgot-password", input);
  }
  /** URL to redirect the browser to for "Continue with <provider>" — not a fetch call. */
  oauthStartUrl(provider: OAuthProvider) {
    return `${this.opts.baseUrl}/auth/oauth/${provider}/start`;
  }
  /** Web: pass no arg (uses httpOnly cookie). Mobile: pass the stored refresh token. */
  refresh(refreshToken?: string) {
    return this.post<AuthResult>("/auth/refresh", refreshToken ? { refreshToken } : {});
  }
  /** Web: pass no arg (uses httpOnly cookie). Mobile: pass the stored refresh token. */
  logout(refreshToken?: string) {
    return this.post<{ loggedOut: boolean }>("/auth/logout", refreshToken ? { refreshToken } : {});
  }

  // ── Patient profile (M1) ──
  getPatientProfile() {
    return this.request<PatientProfile>("/patients/me/profile");
  }
  patchPatientProfile(data: PatchPatientProfileInput) {
    return this.patch<PatientProfile>("/patients/me/profile", data);
  }

  // ── Provider profile (M1) ──
  getProviderProfile() {
    return this.request<ProviderProfile>("/providers/me/profile");
  }
  patchProviderProfile(data: PatchProviderProfileInput) {
    return this.patch<ProviderProfile>("/providers/me/profile", data);
  }

  // ── Provider directory (M2) ──
  listProviders(query?: Partial<ProvidersQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<ProviderListResult>(`/providers?${params}`);
  }
  /** Specialties verified providers have supplied — drives the directory filter chips. */
  listSpecialties() {
    return this.request<{ specialties: { name: string; count: number }[] }>("/providers/specialties");
  }
  getProvider(providerId: string) {
    return this.request<ProviderPublicProfile>(`/providers/${providerId}`);
  }

  // ── Availability (M2) ──
  listAvailability(providerId: string) {
    return this.request<AvailabilityRule[]>(`/providers/${providerId}/availability`);
  }
  createAvailability(providerId: string, input: CreateAvailabilityInput) {
    return this.post<AvailabilityRule>(`/providers/${providerId}/availability`, input);
  }
  listSlots(providerId: string, query?: Partial<SlotsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<Slot[]>(`/providers/${providerId}/slots?${params}`);
  }
  createSlot(providerId: string, input: CreateSlotInput) {
    return this.post<Slot>(`/providers/${providerId}/slots`, input);
  }

  // ── Appointments (M2) ──
  listAppointments(query?: Partial<AppointmentsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<AppointmentListResult>(`/appointments?${params}`);
  }
  createAppointment(input: CreateAppointmentInput) {
    return this.post<Appointment>("/appointments", input);
  }
  scheduleProviderMeeting(input: ProviderMeetingInput) {
    return this.post<Appointment>("/appointments/provider-meeting", input);
  }
  listSickOffs(consultationId: string) {
    return this.request<SickOffCertificate[]>(`/consultations/${consultationId}/sick-offs`);
  }
  getDocumentSignature() {
    return this.request<{ signatureDataUrl: string; authorizedAt: string } | null>("/providers/me/document-signature");
  }
  saveDocumentSignature(input: DocumentSignatureInput) {
    return this.request<{ signatureDataUrl: string; authorizedAt: string }>("/providers/me/document-signature", { method: "PUT", body: JSON.stringify(input) });
  }
  issueSickOff(consultationId: string, input: IssueSickOffInput) {
    return this.post<SickOffCertificate>(`/consultations/${consultationId}/sick-offs`, input);
  }
  sickOffPdfUrl(consultationId: string, certificateId: string) {
    return `${this.opts.baseUrl}/consultations/${consultationId}/sick-offs/${certificateId}/pdf`;
  }
  getAppointment(appointmentId: string) {
    return this.request<Appointment>(`/appointments/${appointmentId}`);
  }
  patchAppointment(appointmentId: string, input: PatchAppointmentInput) {
    return this.patch<Appointment>(`/appointments/${appointmentId}`, input);
  }

  // ── Consultations (M3) ──
  startConsultation(appointmentId: string) {
    return this.post<Consultation>(`/appointments/${appointmentId}/consultation`, {});
  }
  getConsultation(consultationId: string) {
    return this.request<Consultation>(`/consultations/${consultationId}`);
  }
  patchConsultation(consultationId: string, input: PatchConsultationInput) {
    return this.patch<Consultation>(`/consultations/${consultationId}`, input);
  }
  getLivekitToken(consultationId: string, displayName?: string) {
    return this.post<LivekitTokenResult>(`/consultations/${consultationId}/token`, { displayName });
  }
  providerConnected(consultationId: string) {
    return this.post<{ notified: boolean }>(`/consultations/${consultationId}/provider-connected`, {});
  }
  listMessages(consultationId: string) {
    return this.request<Message[]>(`/consultations/${consultationId}/messages`);
  }
  sendMessage(consultationId: string, input: SendMessageInput) {
    return this.post<Message>(`/consultations/${consultationId}/messages`, input);
  }

  // ── Prescriptions (M3) ──
  listPrescriptions(consultationId: string) {
    return this.request<RxRecord[]>(`/consultations/${consultationId}/prescriptions`);
  }
  createPrescription(consultationId: string, input: CreatePrescriptionInput) {
    return this.post<RxRecord>(`/consultations/${consultationId}/prescriptions`, input);
  }
  /** Returns the PDF URL for direct browser navigation / download. */
  prescriptionPdfUrl(consultationId: string, prescriptionId: string) {
    return `${this.opts.baseUrl}/consultations/${consultationId}/prescriptions/${prescriptionId}/pdf`;
  }

  /** URL for the consultation's treatment sheet / cardex / assessment PDF. */
  treatmentSheetPdfUrl(consultationId: string) {
    return `${this.opts.baseUrl}/consultations/${consultationId}/pdf`;
  }

  /** The calling patient's medical history (past consultations + notes + prescriptions). */
  getMedicalHistory() {
    return this.request<{ consultations: MedicalHistoryEntry[] }>("/patients/me/consultations");
  }

  // ── Payments (Jenga / M-Pesa) ──
  initiateMpesaPayment(input: MpesaStkInput) {
    return this.post<PaymentSummary>("/payments/mpesa/stk", input);
  }
  /** Sandbox helper: completes a pending payment by firing a synthetic success outcome. */
  simulateMpesaPayment(gatewayRef: string) {
    return this.post<{ completed: boolean; type: string }>("/payments/mpesa/simulate", { gatewayRef });
  }
  /** Till mode: report the M-Pesa confirmation code for a pending Till payment. */
  submitTillPayment(input: SubmitTillInput) {
    return this.post<{ submitted: boolean }>("/payments/till/submit", input);
  }
  listPayments(query?: Partial<PaymentsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<PaymentListResult>(`/payments?${params}`);
  }
  /** Register this phone for push notifications (mobile). Safe to repeat. */
  registerPushDevice(input: RegisterPushDeviceInput) {
    return this.post<{ registered: true }>("/push/devices", input);
  }
  /** Stop notifying this phone. Call on sign-out, while still authenticated. */
  unregisterPushDevice(input: UnregisterPushDeviceInput) {
    return this.post<{ unregistered: true }>("/push/devices/unregister", input);
  }
  browserPushConfig() {
    return this.request<{ publicKey: string | null }>("/push/browser");
  }
  registerBrowserPush(userId: string, subscription: { endpoint: string; keys: { p256dh: string; auth: string } }) {
    return this.post<{ registered: true }>("/push/browser", { userId, subscription });
  }
  unregisterBrowserPush(userId: string, subscription: { endpoint: string; keys: { p256dh: string; auth: string } }) {
    return this.request<{ unregistered: true }>("/push/browser", {
      method: "DELETE", body: JSON.stringify({ userId, subscription }), signal: AbortSignal.timeout(3000),
    });
  }
  /** Permanently delete your own account. Irreversible; needs your password if the account has one. */
  deleteAccount(input: DeleteAccountInput) {
    return this.post<{ deleted: true; appointmentsCancelled: number }>("/auth/delete-account", input);
  }
  /** Update your own name, phone or profile photo. Works for every role. */
  patchMe(input: PatchMeInput) {
    return this.patch<PublicUser>("/auth/me", input);
  }

  getPayment(paymentId: string) {
    return this.request<PaymentRecord>(`/payments/${paymentId}`);
  }
  refundPayment(paymentId: string) {
    return this.post<PaymentRecord>(`/payments/${paymentId}/refund`, {});
  }
  /** Admin: sweep Jenga STK payments stuck pending 10+ minutes via the query-status endpoint. */
  adminReconcilePayments() {
    return this.post<{ checked: number; settled: number; failed: number }>("/admin/payments/reconcile", {});
  }

  // ── Storefront (multi-vendor pharmacy, proximity-ranked) ──
  searchDrugs(query?: Partial<StorefrontQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<StorefrontResult>(`/storefront/drugs?${params}`);
  }
  getDrug(drugId: string) {
    return this.request<Drug>(`/storefront/drugs/${drugId}`);
  }
  getDrugOffers(drugId: string, query?: Partial<OffersQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<DrugOffersResult>(`/storefront/drugs/${drugId}/offers?${params}`);
  }
  /** Hydrates a single cart line item — used by the cart panel. */
  getListing(listingId: string) {
    return this.request<Listing & { organization: { id: string; name: string } }>(`/storefront/listings/${listingId}`);
  }
  /** The full canonical catalogue (not filtered to drugs with a listing) — used when a vendor is picking a drug to claim. */
  browseCatalogue(query?: Partial<DrugsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<DrugListResult>(`/storefront/catalogue?${params}`);
  }

  // ── Orders — a cart may span multiple vendor pharmacies ──
  listOrders(query?: Partial<OrdersQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<OrderListResult>(`/orders?${params}`);
  }
  /** `redirect` is present only under jenga_pgw mode — POST its fields to `actionUrl` to open hosted checkout. */
  createOrder(input: CreateOrderInput) {
    return this.post<Order & { redirect: PgwRedirect | null }>("/orders", input);
  }
  getOrder(orderId: string) {
    return this.request<Order>(`/orders/${orderId}`);
  }
  getOrderMessages(vendorOrderId: string, before?: string) {
    const query = before ? `&before=${encodeURIComponent(before)}` : "";
    return this.request<OrderConversation>(`/orders/messages/${vendorOrderId}?limit=30${query}`);
  }
  sendOrderMessage(vendorOrderId: string, input: SendOrderMessageInput) {
    return this.post<{ id: string }>(`/orders/messages/${vendorOrderId}`, input);
  }
  adminListOrders(query?: Partial<VendorOrdersQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<OrderListResult>(`/admin/orders?${params}`);
  }

  // ── Home-Based Care (M6) ──
  listHomeVisits(query?: Partial<HomeVisitsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<HomeVisitListResult>(`/home-visits?${params}`);
  }
  requestHomeVisit(input: CreateHomeVisitInput) {
    return this.post<HomeVisit>("/home-visits", input);
  }
  getHomeVisit(visitId: string) {
    return this.request<HomeVisit>(`/home-visits/${visitId}`);
  }
  assignHomeVisit(visitId: string, input: AssignHomeVisitInput) {
    return this.post<HomeVisit>(`/home-visits/${visitId}/assign`, input);
  }
  payHomeVisit(visitId: string, input: HomeVisitStkInput) {
    return this.post<HomeVisit>(`/home-visits/${visitId}/pay`, input);
  }
  patchHomeVisit(visitId: string, input: PatchHomeVisitInput) {
    return this.patch<HomeVisit>(`/home-visits/${visitId}`, input);
  }

  // ── Ambulance (request + dispatch) ──
  listAmbulanceRequests(query?: Partial<AmbulanceRequestsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<AmbulanceRequestListResult>(`/ambulance-requests?${params}`);
  }
  requestAmbulance(input: CreateAmbulanceRequestInput) {
    return this.post<AmbulanceRequest>("/ambulance-requests", input);
  }
  getAmbulanceRequest(requestId: string) {
    return this.request<AmbulanceRequest>(`/ambulance-requests/${requestId}`);
  }
  cancelAmbulanceRequest(requestId: string, cancelReason?: string) {
    return this.patch<AmbulanceRequest>(`/ambulance-requests/${requestId}`, { cancelReason });
  }
  payAmbulanceRequest(requestId: string, phoneNumber: string) {
    return this.post<PaymentSummary>(`/ambulance-requests/${requestId}/pay`, { phoneNumber });
  }

  // ── Vendor — ambulance dispatch ──
  vendorAmbulanceQueue(query?: Partial<VendorAmbulanceQueueQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<{ own: AmbulanceRequest[]; unassigned: AmbulanceRequest[] }>(`/vendor/ambulance-requests?${params}`);
  }
  acceptAmbulanceRequest(requestId: string, input: AcceptAmbulanceRequestInput) {
    return this.post<AmbulanceRequest>(`/vendor/ambulance-requests/${requestId}/accept`, input);
  }
  patchVendorAmbulanceRequest(requestId: string, input: PatchAmbulanceRequestInput) {
    return this.patch<AmbulanceRequest>(`/vendor/ambulance-requests/${requestId}`, input);
  }
  listVendorAmbulances() {
    return this.request<{ ambulances: Ambulance[] }>("/vendor/ambulances");
  }
  createVendorAmbulance(input: CreateAmbulanceInput) {
    return this.post<Ambulance>("/vendor/ambulances", input);
  }
  patchVendorAmbulance(ambulanceId: string, input: PatchAmbulanceInput) {
    return this.patch<Ambulance>(`/vendor/ambulances/${ambulanceId}`, input);
  }

  // ── Medical records (EMR) ──
  getRecord(patientId: string, reason?: string) {
    const params = reason ? `?reason=${encodeURIComponent(reason)}` : "";
    return this.request<PatientRecord>(`/records/${patientId}${params}`);
  }
  addAllergy(patientId: string, input: CreateAllergyInput) {
    return this.post<Allergy>(`/records/${patientId}/allergies`, input);
  }
  patchAllergy(patientId: string, allergyId: string, input: PatchAllergyInput) {
    return this.patch<Allergy>(`/records/${patientId}/allergies/${allergyId}`, input);
  }
  addCondition(patientId: string, input: CreateConditionInput) {
    return this.post<Condition>(`/records/${patientId}/conditions`, input);
  }
  patchCondition(patientId: string, conditionId: string, input: PatchConditionInput) {
    return this.patch<Condition>(`/records/${patientId}/conditions/${conditionId}`, input);
  }
  addMedication(patientId: string, input: CreateMedicationEntryInput) {
    return this.post<MedicationEntry>(`/records/${patientId}/medications`, input);
  }
  patchMedication(patientId: string, entryId: string, input: PatchMedicationEntryInput) {
    return this.patch<MedicationEntry>(`/records/${patientId}/medications/${entryId}`, input);
  }
  addVital(patientId: string, input: CreateVitalSignInput) {
    return this.post<VitalSign>(`/records/${patientId}/vitals`, input);
  }
  addImmunization(patientId: string, input: CreateImmunizationInput) {
    return this.post<Immunization>(`/records/${patientId}/immunizations`, input);
  }
  uploadMedicalDocument(patientId: string, input: CreateMedicalDocumentInput) {
    return this.post<MedicalDocument>(`/records/${patientId}/documents`, input);
  }
  listAccessGrants(patientId: string) {
    return this.request<{ grants: RecordAccessGrant[] }>(`/records/${patientId}/grants`);
  }
  grantAccess(patientId: string, input: GrantAccessInput) {
    return this.post<RecordAccessGrant>(`/records/${patientId}/grants`, input);
  }
  revokeAccess(patientId: string, grantId: string) {
    return this.request<RecordAccessGrant>(`/records/${patientId}/grants/${grantId}`, { method: "DELETE" });
  }
  listAccessLog(patientId: string) {
    return this.request<{ logs: RecordAccessLogEntry[] }>(`/records/${patientId}/access-log`);
  }

  // ── Labs (storefront + orders) ──
  nearbyLabs(query?: { lat?: number; lng?: number; county?: string }) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<{ labs: NearbyLab[] }>(`/storefront/labs?${params}`);
  }
  labTestsFor(orgId: string, query?: Partial<LabTestsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<{ tests: LabTest[] }>(`/storefront/labs/${orgId}/tests?${params}`);
  }
  listLabOrders(query?: Partial<LabOrdersQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<LabOrderListResult>(`/lab-orders?${params}`);
  }
  createLabOrder(input: CreateLabOrderInput) {
    return this.post<LabOrder>("/lab-orders", input);
  }
  getLabOrder(labOrderId: string) {
    return this.request<LabOrder>(`/lab-orders/${labOrderId}`);
  }

  // ── Vendor — lab test menu + fulfilment ──
  listVendorLabTests() {
    return this.request<{ tests: LabTest[] }>("/vendor/lab-tests");
  }
  createVendorLabTest(input: CreateLabTestInput) {
    return this.post<LabTest>("/vendor/lab-tests", input);
  }
  patchVendorLabTest(testId: string, input: PatchLabTestInput) {
    return this.patch<LabTest>(`/vendor/lab-tests/${testId}`, input);
  }
  listVendorLabOrders(query?: Partial<LabOrdersQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<LabOrderListResult>(`/vendor/lab-orders?${params}`);
  }
  patchVendorLabOrder(labOrderId: string, input: PatchLabOrderInput) {
    return this.patch<LabOrder>(`/vendor/lab-orders/${labOrderId}`, input);
  }
  enterLabResult(itemId: string, input: EnterLabResultInput) {
    return this.post<LabResult>(`/vendor/lab-orders/items/${itemId}/result`, input);
  }

  // ── Admin — Users (M7) ──
  adminListUsers(query?: Partial<AdminUsersQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<AdminUserListResult>(`/admin/users?${params}`);
  }
  adminGetUser(userId: string) {
    return this.request<AdminUserDetail>(`/admin/users/${userId}`);
  }
  adminPatchUser(userId: string, input: AdminPatchUserInput) {
    return this.patch<AdminUserSummary>(`/admin/users/${userId}`, input);
  }
  adminDeleteUser(userId: string, input: AdminDeleteUserInput) {
    return this.request<{ deleted: true; appointmentsCancelled: number }>(`/admin/users/${userId}`, {
      method: "DELETE",
      body: JSON.stringify(input),
    });
  }
  /** Recruit a provider directly, skipping the public apply-and-review queue. */
  adminCreateProvider(input: AdminCreateProviderInput) {
    return this.post<PublicUser>("/admin/users", input);
  }

  // ── Admin — Launch reset (one-time: clear seed/demo data) ──
  /** Counts of what a reset would delete. Call before showing the confirm step. */
  adminPreviewLaunchReset() {
    return this.request<LaunchResetPreview>("/admin/maintenance/launch-reset");
  }
  /** Irreversible: deletes every non-admin user/org and everything that hangs off them. */
  adminPerformLaunchReset() {
    return this.post<{ deletedUsers: number }>("/admin/maintenance/launch-reset", { confirm: LAUNCH_RESET_CONFIRM_PHRASE });
  }

  // ── Admin — Verifications (M7) ──
  adminListVerifications(query?: Partial<VerificationsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<VerificationListResult>(`/admin/verifications?${params}`);
  }
  adminReviewVerification(userId: string, input: ReviewVerificationInput) {
    return this.post<VerificationReviewResult>(`/admin/verifications/${userId}/review`, input);
  }

  // ── Admin — Stats & Audit (M7) ──
  adminGetStats() {
    return this.request<PlatformStats>("/admin/stats");
  }

  // ── Admin: Till payment verification (interim manual M-Pesa mode) ──
  adminListTillVerifications() {
    return this.request<TillVerificationList>("/admin/payments/verifications");
  }
  adminVerifyTillPayment(input: VerifyTillInput) {
    return this.post<{ id: string; approved: boolean }>("/admin/payments/verifications", input);
  }
  adminListAuditLogs(query?: Partial<AuditLogsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<AuditLogListResult>(`/admin/audit-logs?${params}`);
  }

  getServiceReview(input: import("@carebora/shared").ServiceReviewSubject) {
    return this.request<ServiceReview | null>(`/service-reviews?${new URLSearchParams(input)}`);
  }
  createServiceReview(input: import("@carebora/shared").CreateServiceReviewInput) {
    return this.post<ServiceReview>("/service-reviews", input);
  }
  requestProviderReview(serviceType: "appointment" | "home_visit", subjectId: string) {
    return this.post<ReviewRequestResult>("/providers/me/review-requests", { serviceType, subjectId });
  }

  requestOrderReview(id: string, admin = false) {
    return this.post<ReviewRequestResult>(`/${admin ? "admin" : "vendor"}/orders/${id}/review-request`, {});
  }
  listOrganizationReviews(id: string) {
    return this.request<{reviews: ServiceReview[]; ratingAvg: number; ratingCount: number}>(`/organizations/${id}/reviews`);
  }
  // ── Reviews (M9) ──
  createReview(appointmentId: string, input: CreateReviewInput) {
    return this.post<Review>(`/appointments/${appointmentId}/review`, input);
  }
  listProviderReviews(providerId: string, query?: Partial<ReviewsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<ReviewListResult>(`/providers/${providerId}/reviews?${params}`);
  }
  adminListReviews(query?: Partial<ReviewsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<ReviewListResult>(`/admin/reviews?${params}`);
  }
  // ── Support: client messages & document requests ──
  /** Open a support thread. Works signed-out — the ticket carries the contact details. */
  createSupportTicket(input: CreateSupportTicketInput) {
    return this.post<SupportTicket>("/support/tickets", input);
  }
  listMySupportTickets(query?: Partial<SupportTicketsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<SupportTicketListResult>(`/support/tickets?${params}`);
  }
  getSupportTicket(ticketId: string) {
    return this.request<SupportTicket>(`/support/tickets/${ticketId}`);
  }
  replySupportTicket(ticketId: string, input: ReplySupportTicketInput) {
    return this.post<SupportMessage>(`/support/tickets/${ticketId}/reply`, input);
  }
  adminListSupportTickets(query?: Partial<SupportTicketsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<AdminSupportTicketListResult>(`/admin/support/tickets?${params}`);
  }
  adminPatchSupportTicket(ticketId: string, input: PatchSupportTicketInput) {
    return this.patch<SupportTicket>(`/admin/support/tickets/${ticketId}`, input);
  }

  adminModerateReview(reviewId: string, input: ModerateReviewInput) {
    return this.patch<Review>(`/admin/reviews/${reviewId}`, input);
  }

  // ── Admin — Appointments oversight ──
  adminListAppointments(query?: Partial<AppointmentsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<AppointmentListResult>(`/admin/appointments?${params}`);
  }

  // ── Admin — Drug catalogue curation ──
  adminListDrugs(query?: Partial<DrugsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<AdminDrugListResult>(`/admin/drugs?${params}`);
  }
  adminCreateDrug(input: AdminCreateDrugInput) {
    return this.post<AdminDrug>(`/admin/drugs`, input);
  }
  adminUpdateDrug(drugId: string, input: AdminUpdateDrugInput) {
    return this.patch<AdminDrug>(`/admin/drugs/${drugId}`, input);
  }
  adminDeleteDrug(drugId: string) {
    return this.request<{ id: string; isActive: boolean }>(`/admin/drugs/${drugId}`, { method: "DELETE" });
  }

  // ── Vendor — catalogue offers (listings) ──
  listVendorListings() {
    return this.request<{ listings: Listing[] }>("/vendor/listings");
  }
  createVendorListing(input: CreateListingInput) {
    return this.post<Listing>("/vendor/listings", input);
  }
  patchVendorListing(listingId: string, input: PatchListingInput) {
    return this.patch<Listing>(`/vendor/listings/${listingId}`, input);
  }

  // ── Vendor — order fulfilment ──
  getVendorOrder(id: string) {
    return this.request<VendorOrder>(`/vendor/orders/${id}`);
  }

  listVendorOrders(query?: Partial<VendorOrdersQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<VendorOrderListResult>(`/vendor/orders?${params}`);
  }
  adminPatchVendorOrder(vendorOrderId: string, input: PatchVendorOrderInput) {
    return this.patch<VendorOrder>(`/admin/orders/${vendorOrderId}`, input);
  }

  patchVendorOrder(vendorOrderId: string, input: PatchVendorOrderInput) {
    return this.patch<VendorOrder>(`/vendor/orders/${vendorOrderId}`, input);
  }

  // ── Vendor dashboard (org self-service) ──
  getVendorOrg() {
    return this.request<OrganizationDetail>("/vendor/org");
  }
  patchVendorOrg(input: PatchOrgInput) {
    return this.patch<OrganizationDetail>("/vendor/org", input);
  }
  listVendorBranches() {
    return this.request<{ branches: OrgBranch[] }>("/vendor/branches");
  }
  createVendorBranch(input: CreateBranchInput) {
    return this.post<OrgBranch>("/vendor/branches", input);
  }
  patchVendorBranch(branchId: string, input: PatchBranchInput) {
    return this.patch<OrgBranch>(`/vendor/branches/${branchId}`, input);
  }
  listVendorMembers() {
    return this.request<{ members: OrgMemberSummary[] }>("/vendor/members");
  }
  inviteVendorMember(input: InviteMemberInput) {
    return this.post<OrgMemberSummary>("/vendor/members", input);
  }
  removeVendorMember(memberId: string) {
    return this.request<OrgMemberSummary>(`/vendor/members/${memberId}`, { method: "DELETE" });
  }

  // ── Admin — Organizations (vendor businesses) ──
  adminListOrganizations(query?: Partial<OrgsQuery>) {
    const params = new URLSearchParams(query as Record<string, string>);
    return this.request<OrganizationListResult>(`/admin/organizations?${params}`);
  }
  adminReviewOrganization(orgId: string, input: ReviewOrgInput) {
    return this.post<OrganizationDetail>(`/admin/organizations/${orgId}/review`, input);
  }

  // ── AI (M9) ──
  symptomCheck(input: SymptomCheckInput) {
    return this.post<SymptomCheckResult>(`/ai/symptom-check`, input);
  }
  matchProvider(concern: string) {
    return this.post<ProviderMatchResult>(`/ai/provider-match`, { concern });
  }
  /** Clinical fact-check for providers (used in the consultation room). */
  /** Clinicians only: drug reference, differentials, or a free clinical question. */
  clinicalQuery(input: ClinicalQueryInput) {
    return this.post<ClinicalQueryResult>(`/ai/clinical`, input);
  }
  factCheck(question: string) {
    return this.post<FactCheckResult>(`/ai/fact-check`, { question });
  }

  // ── Notifications ──
  getWhatsAppPreferences() {
    return this.request<WhatsAppPreferences>("/notifications/whatsapp/preferences");
  }
  setWhatsAppPreferences(input: WhatsAppPreferenceInput) {
    return this.patch<WhatsAppPreferences>("/notifications/whatsapp/preferences", input);
  }
  adminWhatsAppStatus() {
    return this.request<WhatsAppAdminStatus>("/admin/whatsapp");
  }
  adminRetryWhatsApp() {
    return this.post<{ processed: number }>("/admin/whatsapp", {});
  }
  listNotifications() {
    return this.request<{ notifications: AppNotification[]; unreadCount: number }>(`/notifications`);
  }
  markNotificationRead(notificationId: string) {
    return this.post<{ ok: boolean }>(`/notifications/${notificationId}/read`, {});
  }
  markAllNotificationsRead() {
    return this.post<{ ok: boolean; count: number }>(`/notifications/read-all`, {});
  }
}

export function createClient(opts: ClientOptions) {
  return new CareBoraClient(opts);
}

// ── Response types ─────────────────────────────────────────────────────────

export interface PatientProfile {
  userId: string;
  dateOfBirth: string | null;
  gender: string | null;
  county: string | null;
  town: string | null;
  addressLine: string | null;
  bloodGroup: string | null;
  allergies: string[];
  chronicConditions: string[];
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProviderProfile {
  userId: string;
  specialty: string | null;
  subSpecialty: string | null;
  bio: string | null;
  licenceNumber: string | null;
  licenceBody: string | null;
  yearsExperience: number;
  languages: string[];
  qualifications: string[];
  services: string[];
  consultationFeeKes: number | null;
  homeVisitFeeKes: number | null;
  county: string | null;
  town: string | null;
  verificationStatus: "unverified" | "pending" | "in_review" | "verified" | "rejected";
  isAvailable: boolean;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
}

export type AppointmentType = "teleconsult" | "home_visit";
export type AppointmentStatus = "awaiting_payment" | "requested" | "confirmed" | "completed" | "cancelled" | "no_show";
export type VerificationStatus = "unverified" | "pending" | "in_review" | "verified" | "rejected";

export interface ProviderPublicProfile extends ProviderProfile {
  completedConsultations: number;
  completedHomeVisits: number;
  completedServices: number;
  user: { id: string; fullName: string; avatarUrl: string | null; role: string };
}

// ── Organizations (vendor businesses) ──────────────────────────────────────

export type OrgType = "pharmacy" | "ambulance" | "lab" | "clinic";
export type OrgStatus = "pending" | "in_review" | "approved" | "suspended" | "rejected";
export type OrgMemberRole = "owner" | "manager" | "staff";

export interface OrgBranch {
  id: string;
  orgId: string;
  name: string;
  county: string;
  town: string | null;
  addressLine: string | null;
  phone: string | null;
  latitude: number;
  longitude: number;
  deliveryRadiusKm: number;
  deliveryFeeKes: number;
  minOrderKes: number;
  opensMinute: number | null;
  closesMinute: number | null;
  isOpen24h: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrgMemberSummary {
  id: string;
  orgId: string;
  userId: string;
  role: OrgMemberRole;
  isActive: boolean;
  createdAt: string;
  user: { id: string; fullName: string; email: string; avatarUrl?: string | null; isActive?: boolean };
}

export interface Organization {
  id: string;
  type: OrgType;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  licenceNumber: string | null;
  licenceBody: string | null;
  kraPin: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  status: OrgStatus;
  reviewedAt: string | null;
  reviewNotes: string | null;
  commissionPercent: number | null;
  payoutMethod: string | null;
  payoutAccount: string | null;
  payoutName: string | null;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationDetail extends Organization {
  branches: OrgBranch[];
  members: OrgMemberSummary[];
}

export interface OrganizationListResult {
  organizations: (Organization & { branches: OrgBranch[] })[];
  total: number;
}

export interface ProviderListResult {
  providers: ProviderPublicProfile[];
  total: number;
  limit: number;
  offset: number;
}

export interface AvailabilityRule {
  id: string;
  providerId: string;
  appointmentType: AppointmentType;
  dayOfWeek: number;
  startMinute: number;
  endMinute: number;
  slotDuration: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Slot {
  id: string;
  providerId: string;
  availabilityId: string | null;
  appointmentType: AppointmentType;
  startsAt: string;
  endsAt: string;
  isBooked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  providerId: string;
  slotId: string;
  appointmentType: AppointmentType;
  status: AppointmentStatus;
  feeKes: number;
  paymentWaived: boolean;
  patientNotes: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  slot: Slot;
  provider: {
    userId: string;
    specialty: string | null;
    consultationFeeKes: number | null;
    homeVisitFeeKes: number | null;
    user: { fullName: string; avatarUrl: string | null };
  };
  patient: { id: string; fullName: string; avatarUrl: string | null; email?: string };
  consultation?: Consultation | null;
  payment?: PaymentSummary | null;
  /** Present once the patient has rated this appointment. */
  review?: { id: string; rating: number; comment: string | null } | null;
}

export interface SickOffCertificate {
  id: string;
  consultationId: string;
  providerName: string;
  licenceNumber: string;
  licenceBody: string;
  fromDate: string;
  throughDate: string;
  issuedAt: string;
}

export interface AppointmentListResult {
  appointments: Appointment[];
  total: number;
  limit: number;
  offset: number;
}

export type ConsultationStatus = "pending" | "active" | "ended";

export interface Consultation {
  id: string;
  appointmentId: string;
  roomName: string;
  status: ConsultationStatus;
  clinicalNotes: string | null;
  clinicalRecord: Record<string, string> | null;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Populated by GET /consultations/:id (participant-scoped). */
  appointment?: {
    patientId: string;
    providerId: string;
    appointmentType: AppointmentType;
    status: AppointmentStatus;
  };
}

export interface LivekitTokenResult {
  token: string;
  roomName: string;
  livekitUrl: string;
}

export interface Message {
  id: string;
  consultationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  sender: { id: string; fullName: string; avatarUrl: string | null };
}

export interface MedicationRecord {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
}

export interface RxRecord {
  id: string;
  consultationId: string;
  patientId: string;
  providerId: string;
  medications: MedicationRecord[];
  instructions: string | null;
  fileUrl: string | null;
  issuedAt: string;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  provider: { id: string; fullName: string };
  patient: { id: string; fullName: string };
}

export interface MedicalHistoryEntry {
  id: string;
  status: ConsultationStatus;
  clinicalNotes: string | null;
  /** Structured clinical documentation, keyed by section (see clinicalTemplateFor). */
  clinicalRecord: Record<string, string> | null;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
  appointment: {
    id: string;
    appointmentType: AppointmentType;
    slot: { startsAt: string } | null;
    provider: { userId: string; specialty: string | null; user: { fullName: string; role: string } };
  };
  prescriptions: Array<{
    id: string;
    medications: MedicationRecord[];
    instructions: string | null;
    issuedAt: string;
  }>;
}

export type PaymentStatus = "pending" | "awaiting_verification" | "completed" | "failed" | "refunded" | "cancelled";
export type PaymentSubjectType = "appointment" | "order" | "home_visit" | "ambulance" | "lab_order";
export type PaymentGatewayName = "jenga_stk" | "jenga_pgw" | "till" | "mpesa_daraja";

/** The minimal shape attached to appointments/orders/home visits — not the full ledger record. */
export interface PaymentSummary {
  id: string;
  status: PaymentStatus;
  method: "mpesa" | "till";
  gateway: PaymentGatewayName;
  gatewayRef: string;
  amountKes: number;
  receiptNumber: string | null;
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string;
}

/** jenga_pgw hosted checkout — POST `fields` as a form to `actionUrl` to open it. */
export interface PgwRedirect {
  actionUrl: string;
  fields: Record<string, string>;
}

export interface LedgerEntry {
  id: string;
  paymentId: string;
  type: "gross_sale" | "platform_fee" | "vendor_payout" | "provider_payout" | "delivery_fee" | "refund" | "payout_settled";
  orgId: string | null;
  providerId: string | null;
  amountKes: number;
  description: string | null;
  createdAt: string;
}

/** The full payment record — GET /payments and /payments/:id. */
export interface PaymentRecord {
  id: string;
  subjectType: PaymentSubjectType;
  subjectId: string;
  patientId: string;
  providerId: string | null;
  orgId: string | null;
  gateway: PaymentGatewayName;
  method: "mpesa" | "till";
  status: PaymentStatus;
  amountKes: number;
  refundedKes: number;
  currency: string;
  phoneNumber: string;
  gatewayRef: string;
  gatewayTxnRef: string | null;
  receiptNumber: string | null;
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  patient: { id: string; fullName: string; phone: string | null };
  provider: { id: string; fullName: string } | null;
  ledgerEntries: LedgerEntry[];
}

export interface PaymentListResult {
  payments: PaymentRecord[];
  total: number;
  limit: number;
  offset: number;
}

// ── M5: Pharmacy ────────────────────────────────────────────────────────────

export type OrderStatus =
  | "pending"
  | "awaiting_verification"
  | "paid"
  | "processing"
  | "dispatched"
  | "in_delivery"
  | "delivered"
  | "cancelled"
  | "refunded";

// ── Drugs (canonical catalogue) & Listings (a vendor's offer) ───────────────

export interface Drug {
  id: string;
  name: string;
  genericName: string | null;
  description: string | null;
  category: string;
  form: string | null;
  strength: string | null;
  imageUrl: string | null;
  images: string[];
  requiresPrescription: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** A catalogue row as the admin sees it: Care Bora's own price and stock, plus
 *  how many pharmacies a client could actually buy it from right now. */
export interface AdminDrug extends Drug {
  priceKes: number | null;
  stockQty: number | null;
  minOrderQty: number;
  sellerCount: number;
}

export interface AdminDrugListResult {
  drugs: AdminDrug[];
  total: number;
  limit: number;
  offset: number;
}

export interface DrugListResult {
  drugs: Drug[];
  total: number;
  limit: number;
  offset: number;
}

export interface Listing {
  id: string;
  orgId: string;
  drugId: string;
  priceKes: number;
  stockQty: number;
  minOrderQty: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  drug: Drug;
}

/** One row in the buyer-facing storefront — a drug plus its best/nearest offer. */
export interface StorefrontDrug {
  form: string | null;
  drugId: string;
  name: string;
  category: string;
  imageUrl: string | null;
  requiresPrescription: boolean;
  bestPriceKes: number;
  unitPriceKes: number;
  vendorCount: number;
  /** The listing surfaced by nearestVendor — "Add to cart" adds this listing directly. */
  listingId: string;
  stockQty: number;
  minOrderQty: number;
  nearestVendor: {
    orgId: string;
    orgName: string;
    ratingAvg?: number; ratingCount?: number; completedOrders?: number;
    branchName: string;
    county: string;
    distanceKm: number | null;
  };
}

export interface StorefrontResult {
  categories: string[];
  drugs: StorefrontDrug[];
  total: number;
  limit: number;
  offset: number;
}

export interface DrugOffer {
  ratingAvg?: number; ratingCount?: number; completedOrders?: number;
  listingId: string;
  priceKes: number;
  stockQty: number;
  minOrderQty: number;
  orgId: string;
  orgName: string;
  branchName: string;
  county: string;
  distanceKm: number | null;
}

export interface DrugOffersResult {
  drug: Drug;
  offers: DrugOffer[];
}

// ── Orders — a checkout, fanned out into one VendorOrder per pharmacy ───────

export interface OrderItem {
  id: string;
  vendorOrderId: string;
  listingId: string;
  drugName: string;
  unitPriceKes: number;
  qty: number;
  listing: { id: string; drug: { id: string; name: string; imageUrl: string | null; category: string } };
}

export interface OrderConversation {
  orderId: string;
  clientName: string;
  pharmacyName: string;
  asClient: boolean;
  canSend: boolean;
  hasOlder: boolean;
  messages: { id: string; body: string; author: string; mine: boolean; createdAt: string }[];
}

export interface OrderClient {
  fullName: string;
  phone: string | null;
  /** Visible to administrators only. */
  email?: string;
}

export interface VendorOrder {
  id: string;
  orderId: string;
  orgId: string;
  branchId: string | null;
  status: OrderStatus;
  subtotalKes: number;
  deliveryFeeKes: number;
  inDeliveryAt: string | null;
  statusHistory?: { id: string; status: OrderStatus; createdAt: string }[];
  dispatchedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  organization: { id: string; name: string; type: string };
  /** Present on the vendor order list and detail endpoints. */
  order?: { id: string; asClient: boolean; deliveryAddress: string; deliveryNotes: string | null; phoneNumber: string; patient: OrderClient; payment: Pick<PaymentSummary, "status" | "paidAt"> | null };
}

export interface VendorOrderListResult {
  vendorOrders: VendorOrder[];
  total: number;
  limit: number;
  offset: number;
}

export interface Order {
  id: string;
  patientId: string;
  prescriptionId: string | null;
  totalKes: number;
  phoneNumber: string;
  deliveryAddress: string;
  deliveryNotes: string | null;
  createdAt: string;
  updatedAt: string;
  vendorOrders: VendorOrder[];
  patient: OrderClient & { id: string };
  prescription: { id: string; issuedAt: string } | null;
  payment: PaymentSummary | null;
}

export interface OrderListResult {
  orders: Order[];
  total: number;
  limit: number;
  offset: number;
}

// ── M6: Home-Based Care ──────────────────────────────────────────────────────

export type HomeVisitStatus =
  | "pending"
  | "awaiting_verification"
  | "assigned"
  | "paid"
  | "en_route"
  | "arrived"
  | "completed"
  | "cancelled";

export type VisitUrgency = "routine" | "urgent" | "emergency";

export interface HomeVisit {
  id: string;
  patientId: string;
  providerId: string | null;
  specialty: string;
  urgency: VisitUrgency;
  description: string;
  address: string;
  county: string;
  scheduledAt: string | null;
  status: HomeVisitStatus;
  feeKes: number | null;
  visitNotes: string | null;
  assignedAt: string | null;
  enRouteAt: string | null;
  arrivedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  phoneNumber: string | null;
  createdAt: string;
  updatedAt: string;
  patient: { id: string; fullName: string; phone: string | null; avatarUrl: string | null };
  provider: {
    userId: string;
    specialty: string | null;
    homeVisitFeeKes: number | null;
    user: { fullName: string; avatarUrl: string | null; phone: string | null };
  } | null;
  payment: PaymentSummary | null;
}

export interface HomeVisitListResult {
  visits: HomeVisit[];
  total: number;
  limit: number;
  offset: number;
}

// ── Ambulance ────────────────────────────────────────────────────────────────

export type AmbulanceType = "basic" | "advanced_life_support" | "icu" | "neonatal" | "mortuary";
export type AmbulanceRequestStatus =
  | "requested" | "accepted" | "dispatched" | "en_route_pickup" | "arrived_pickup"
  | "en_route_destination" | "completed" | "cancelled";

export interface Ambulance {
  id: string;
  orgId: string;
  branchId: string | null;
  plateNumber: string;
  type: AmbulanceType;
  crewSize: number;
  equipment: string[];
  isActive: boolean;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AmbulanceRequestEvent {
  id: string;
  requestId: string;
  status: AmbulanceRequestStatus;
  note: string | null;
  actorId: string | null;
  at: string;
}

export interface AmbulanceRequest {
  id: string;
  patientId: string;
  requestedById: string;
  orgId: string | null;
  ambulanceId: string | null;
  type: AmbulanceType;
  urgency: VisitUrgency;
  pickupAddress: string;
  pickupCounty: string;
  pickupLatitude: number;
  pickupLongitude: number;
  destinationName: string | null;
  destinationAddress: string | null;
  patientCondition: string;
  contactPhone: string;
  status: AmbulanceRequestStatus;
  estimatedKes: number | null;
  feeKes: number | null;
  acceptedAt: string | null;
  dispatchedAt: string | null;
  arrivedPickupAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  createdAt: string;
  updatedAt: string;
  patient: { id: string; fullName: string; phone: string | null };
  organization: { id: string; name: string; contactPhone: string | null } | null;
  ambulance: Ambulance | null;
  events: AmbulanceRequestEvent[];
  payment: PaymentSummary | null;
}

export interface AmbulanceRequestListResult {
  requests: AmbulanceRequest[];
  total: number;
  limit: number;
  offset: number;
}

// ── Medical records (EMR) ────────────────────────────────────────────────────

export type AllergySeverity = "mild" | "moderate" | "severe";
export type ConditionStatus = "active" | "resolved" | "chronic";
export type MedicalDocumentType = "lab_result" | "imaging" | "discharge_summary" | "referral" | "insurance" | "prescription" | "other";

export interface Allergy {
  id: string; patientId: string; substance: string; severity: AllergySeverity;
  reaction: string | null; notedAt: string; isActive: boolean; createdAt: string;
}

export interface Condition {
  id: string; patientId: string; name: string; icd10Code: string | null; status: ConditionStatus;
  diagnosedAt: string | null; notes: string | null; createdAt: string; updatedAt: string;
}

export interface MedicationEntry {
  id: string; patientId: string; prescriptionId: string | null; name: string;
  dosage: string | null; frequency: string | null; startedAt: string | null;
  endedAt: string | null; isActive: boolean; createdAt: string;
}

export interface VitalSign {
  id: string; patientId: string; consultationId: string | null; type: string;
  value: string; unit: string | null; recordedAt: string; recordedById: string | null;
}

export interface Immunization {
  id: string; patientId: string; vaccine: string; doseNumber: number | null;
  administeredAt: string; administeredBy: string | null; nextDueAt: string | null; createdAt: string;
}

export interface MedicalDocument {
  id: string; patientId: string; type: MedicalDocumentType; title: string; fileUrl: string;
  uploadedById: string; consultationId: string | null; createdAt: string;
}

export interface RecordAccessGrant {
  id: string; patientId: string; granteeUserId: string | null; granteeOrgId: string | null;
  scope: string[]; expiresAt: string | null; revokedAt: string | null; createdAt: string;
  granteeUser?: { id: string; fullName: string; email: string; role: string };
}

export interface RecordAccessLogEntry {
  id: string; patientId: string; actorId: string; action: "view" | "denied" | "break_glass";
  reason: string | null; at: string;
  actor: { id: string; fullName: string; role: string };
}

export interface PatientRecord {
  allergies: Allergy[];
  conditions: Condition[];
  medications: MedicationEntry[];
  vitals: VitalSign[];
  immunizations: Immunization[];
  documents: MedicalDocument[];
  consultations: MedicalHistoryEntry[];
}

// ── Labs (diagnostic tests) ──────────────────────────────────────────────────

export type LabOrderStatus = "requested" | "accepted" | "sample_collected" | "processing" | "resulted" | "cancelled";
export type LabResultFlag = "normal" | "high" | "low" | "critical";

export interface NearbyLab {
  orgId: string; orgName: string; branchName: string; county: string; distanceKm: number | null;
}

export interface LabTest {
  id: string; orgId: string; code: string | null; name: string; category: string;
  priceKes: number; turnaroundHours: number | null; sampleType: string | null;
  isActive: boolean; createdAt: string; updatedAt: string;
}

export interface LabResult {
  id: string; labOrderItemId: string; value: string; unit: string | null;
  referenceRange: string | null; flag: LabResultFlag | null; resultedAt: string;
  verifiedById: string | null; documentId: string | null;
}

export interface LabOrderItem {
  id: string; labOrderId: string; labTestId: string; testName: string; priceKes: number;
  labTest: LabTest; result: LabResult | null;
}

export interface LabOrder {
  id: string;
  patientId: string;
  orderedById: string;
  consultationId: string | null;
  orgId: string;
  branchId: string | null;
  status: LabOrderStatus;
  collectionType: string;
  scheduledAt: string | null;
  address: string | null;
  totalKes: number;
  phoneNumber: string | null;
  createdAt: string;
  updatedAt: string;
  patient: { id: string; fullName: string; phone: string | null };
  organization: { id: string; name: string };
  items: LabOrderItem[];
  payment: PaymentSummary | null;
}

export interface LabOrderListResult {
  orders: LabOrder[];
  total: number;
  limit: number;
  offset: number;
}

// ── M7: Admin & Operations ───────────────────────────────────────────────────

export interface AdminUserSummary {
  id: string;
  role: string;
  email: string;
  phone: string | null;
  fullName: string;
  avatarUrl: string | null;
  isActive: boolean;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VerificationDocument {
  id: string;
  userId: string;
  type: string;
  fileUrl: string;
  reviewedById: string | null;
  reviewedAt: string | null;
  notes: string | null;
  createdAt: string;
}

export interface AdminUserDetail extends AdminUserSummary {
  patientProfile: PatientProfile | null;
  providerProfile: ProviderProfile | null;
  verificationDocuments: VerificationDocument[];
  sessions: Array<{
    id: string;
    userAgent: string | null;
    ipAddress: string | null;
    createdAt: string;
    expiresAt: string;
  }>;
}

export interface AdminUserListResult {
  users: AdminUserSummary[];
  total: number;
  limit: number;
  offset: number;
}

export interface VerificationProvider {
  userId: string;
  specialty: string | null;
  verificationStatus: string;
  licenceNumber: string | null;
  yearsExperience: number;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string; fullName: string; email: string; phone: string | null; avatarUrl: string | null; createdAt: string;
    verificationDocuments: VerificationDocument[];
  };
}

export interface VerificationListResult {
  providers: VerificationProvider[];
  total: number;
  limit: number;
  offset: number;
}

export interface VerificationReviewResult {
  userId: string;
  verificationStatus: string;
  user: { id: string; fullName: string; email: string };
  verificationDocuments: VerificationDocument[];
}

export interface PlatformStats {
  users: { total: number; byRole: Record<string, number> };
  appointments: { total: number; byStatus: Record<string, number> };
  payments: {
    completedCount: number;
    /** Everything paid in, net of refunds. Most of it belongs to providers and vendors. */
    collectedKes: number;
    /** What Care Bora keeps — commission, plus the whole of its own pharmacy's sales. */
    earningsKes: number;
    /** The providers'/vendors' share not yet paid out. A liability, not income. */
    owedKes: number;
    refundedKes: number;
    /** Collected, by what was bought. Sums to collectedKes. */
    bySubject: { appointment: number; home_visit: number; order: number; lab_order: number; ambulance: number };
    periods: {
      today: { collectedKes: number; earningsKes: number };
      last30Days: { collectedKes: number; earningsKes: number };
    };
  };
  orders: { total: number; byStatus: Record<string, number> };
  homeVisits: { total: number; byStatus: Record<string, number> };
}

export interface AuditLogEntry {
  id: string;
  actorId: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  actor: { id: string; fullName: string; email: string; role: string } | null;
}

export interface AuditLogListResult {
  logs: AuditLogEntry[];
  total: number;
  limit: number;
  offset: number;
}

// ── M9: Reviews ─────────────────────────────────────────────────────────────

export interface Review {
  serviceType?: string;
  organization?: { name: string } | null;
  id: string;
  appointmentId: string;
  patientId: string;
  providerId: string;
  rating: number;
  comment: string | null;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
  patient: { id: string; fullName: string; avatarUrl: string | null };
  appointment: { id: string; appointmentType: string; slot: { startsAt: string } | null } | null;
  /** Populated by the admin review list. */
  provider?: { userId: string; specialty: string | null; user: { fullName: string; email: string } };
}

export interface ReviewListResult {
  reviews: Review[];
  total: number;
  limit: number;
  offset: number;
}

// ── Config ──────────────────────────────────────────────────────────────────

export interface AppConfig {
  app: { name: string; apiVersion: string; minSupportedAppVersion: string | null };
  contact: { ambulancePhone: string; supportPhones: string[]; supportEmail: string; nationalEmergencyNumbers: string[] };
  payments: {
    currency: "KES";
    mode: "mpesa_daraja" | "jenga" | "till";
    /** M-Pesa sandbox: the "simulate payment" shortcut is only valid when true. */
    sandbox: boolean;
    till?: { number: string | null; name: string | null };
  };
  auth: { passwordMinLength: number; passwordRules: string[]; nameTitles: string[] };
  uploads: { maxBytesByKind: Record<string, number>; maxRequestBodyBytes: number };
}

// ── Support ─────────────────────────────────────────────────────────────────

export interface SupportMessage {
  id: string;
  ticketId: string;
  senderId: string | null;
  fromStaff: boolean;
  body: string;
  createdAt: string;
  sender?: { id: string; fullName: string; avatarUrl: string | null; role: string } | null;
}

export interface SupportTicket {
  id: string;
  userId: string | null;
  category: SupportCategory;
  documentType: SupportDocumentType | null;
  subject: string;
  status: SupportStatus;
  contactName: string;
  contactEmail: string;
  contactPhone: string | null;
  assignedToId: string | null;
  lastReplyAt: string;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  messages: SupportMessage[];
  user?: { id: string; fullName: string; email: string; role: string } | null;
  assignedTo?: { id: string; fullName: string } | null;
}

export interface SupportTicketListResult {
  tickets: SupportTicket[];
  total: number;
  limit: number;
  offset: number;
}

export interface AdminSupportTicketListResult extends SupportTicketListResult {
  /** Threads still needing attention — drives the admin tab badge. */
  openCount: number;
}

// ── M9: AI ──────────────────────────────────────────────────────────────────

export interface PharmacySuggestion {
  id: string;
  name: string;
  category: string;
  priceKes: number;
  imageUrl: string | null;
  requiresPrescription: boolean;
}

export interface PossibleCause {
  name: string;
  likelihood: "more likely" | "possible" | "less likely";
  why: string;
}
export interface OtcOption {
  name: string;
  howToUse: string;
  caution?: string;
}

export interface SymptomCheckResult {
  urgency: "self_care" | "routine" | "urgent" | "emergency";
  recommendedSpecialty: string;
  /** One-paragraph plain-language summary. */
  advice: string;
  seekEmergencyCare: boolean;
  possibleCauses: PossibleCause[];
  selfCare: string[];
  otcOptions: OtcOption[];
  redFlags: string[];
  whenToSeeDoctor: string;
  disclaimer: string;
  pharmacySuggestions: PharmacySuggestion[];
}

export interface DrugDose {
  population: string;
  dose: string;
  route: string;
  frequency: string;
  duration: string;
  maxDose?: string;
}
export interface DrugReference {
  drug: string;
  drugClass: string;
  indications: string[];
  dosing: DrugDose[];
  adjustments: string[];
  contraindications: string[];
  interactions: string[];
  sideEffects: string[];
  pregnancyLactation: string;
  monitoring: string[];
  counselling: string[];
}
export interface Differential {
  condition: string;
  likelihood: "most likely" | "likely" | "consider" | "must not miss";
  supporting: string;
  against: string;
}
export interface DifferentialReference {
  summary: string;
  differentials: Differential[];
  redFlags: string[];
  history: string[];
  examination: string[];
  investigations: string[];
  initialManagement: string[];
  referWhen: string;
}
export interface ClinicalQueryResult {
  mode: "drug" | "differential" | "question";
  drug?: DrugReference;
  differential?: DifferentialReference;
  answer?: string;
  /** Which engine answered: a full model, a basic fallback model, or nothing configured. */
  source: "claude" | "basic" | "unavailable";
  disclaimer: string;
  pharmacySuggestions: PharmacySuggestion[];
}

export interface ProviderMatchResult {
  recommendedSpecialty: string;
  reason: string;
  alternatives: string[];
}

export interface FactCheckResult {
  answer: string;
  disclaimer: string;
  pharmacySuggestions: PharmacySuggestion[];
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface ServiceReview {
  id: string;
  rating: number;
  comment: string | null;
  serviceType: string;
  createdAt: string;
}

export interface ReviewRequestResult { ok: boolean; status: "sent" | "already_sent" | "already_reviewed" }
