import {
  BLUR_RADIUS_DEFAULT,
  BLUR_RADIUS_MAX,
  BLUR_RADIUS_MIN,
  browserLabel,
  buildCards,
  clampBlurRadius,
  DEFAULT_PLAYBACK,
  describeMediaError,
  emptyStats,
  formatElapsed,
  isVoiceEffect,
  keepPin,
  LiveKitPocSession,
  localScreenSurface,
  mediaActionError,
  EMPTY_RECONNECT,
  meetingElapsedMs,
  newShareCard,
  nextPlayback,
  placeCards,
  reconnectLabel,
  publicationControlsEnabled,
  screenCaption,
  screenShareAction,
  type CardLayout,
  type MeetingCard,
  type DeviceKind,
  type DeviceOption,
  type PlaybackLevel,
  type PocSnapshot,
  type VoiceEffect,
  DEFAULT_SCREEN_MODE,
  type ScreenMode,
} from "@openmeet/media";
import {
  inviteFromFragment,
  parseInstanceLink,
  invitePageLink,
  MeetingModel,
  type InstanceApi,
  type ServerPresenceMember,
  type SessionBroker,
  type ShellSnapshot,
  chatBadge,
  dmTitle,
  effectiveLevel,
  findUnread,
  plainBody,
  serverBadge,
  type ChatMessage,
  type ChatRef,
  type NotifyLevel,
  type UnreadState,
} from "@openmeet/shared";
import desktopPackage from "../../package.json";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { holdMeetingLock } from "../shell/background";
import { CardStage, type GridCapacity } from "./Cards";
import { LocalMuteIndicator } from "./Icons";
import { callStatus, connectionNotice } from "./call-status";
import { playbackKey, readPlayback, savePlayback, storedBlurEnabled, saveBlurEnabled } from "./meeting-preferences";
import { MenuRow, type MenuItem as ActionItem } from "./ContextMenu";
import { Face, ImagePicker } from "./images";
import { ConfirmDialog, IconAction } from "./fluent";
import { DESKTOP_DOWNLOAD_URL, isWindowsDesktop } from "../web/desktopApp";
import {
  Badge,
  Button,
  Switch,
  Dialog,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Field,
  Input,
  Menu,
  MenuDivider,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  Select,
  Slider,
  ToggleButton,
  Tooltip,
} from "@fluentui/react-components";
import {
  AddRegular,
  ArrowDownloadRegular,
  ArrowSyncRegular,
  CallEndRegular,
  ChatRegular,
  ChevronDownRegular,
  ClockRegular,
  DeleteRegular,
  EditRegular,
  DismissRegular,
  HeadphonesRegular,
  MicOffRegular,
  MoreHorizontalRegular,
  MicRegular,
  NumberSymbolRegular,
  PeopleRegular,
  PersonRegular,
  ServerRegular,
  SettingsRegular,
  ShareScreenStartRegular,
  SignOutRegular,
  Speaker2Regular,
  SpeakerMuteRegular,
  VideoOffRegular,
  VideoRegular,
} from "@fluentui/react-icons";
import { SoundPanel, storedSoundVolume } from "./sounds";
import { AccountsPanel } from "./Accounts";
import { IconLogo, IconSignal } from "./Icons";
import { ShellConsent } from "../shell/ShellConsent";
import {
  createDesktopApi,
  createDesktopBroker,
  createDesktopChatTransport,
  isTauri,
  listenInvite,
  browserNotifications,
  takeOpenedChat,
  webPush,
  listenOpenChat,
  listenShell,
  openGoogleLogin,
  renewDesktopSession,
  setAutostart,
  setShortcutConsent,
  shellStatus,
  shellTracks,
  showWindow,
  takeInvite,
  type ShellStatus,
} from "../shell/native";
import { createFetchApi, createLiveKitMedia } from "./api";
import { prepareGoogleWindow } from "../web/google";
import { createWebSession } from "../web/session";
import { createChatFeed, createChatHub, createWebTransport, type ChatTransport } from "./chat-events";
import { TextRoom, type ChatPerson } from "./TextRoom";
import { DmChat, DmList, MemberCard, useDirectMessages } from "./DirectMessages";
import { NotifyLevelPicker, useUnread, useWindowFocus } from "./notify";
import { setInCall } from "../web/pwa";

const idleSnapshot: PocSnapshot = {
  phase: "idle",
  disconnectReason: null,
  tiles: [],
  participants: [],
  diagnostics: [],
  devices: [],
  stats: emptyStats(),
  connection: null,
  reconnect: EMPTY_RECONNECT,
  microphone: false,
  microphoneOnReturn: false,
  camera: false,
  screen: false,
  audioPlayback: true,
  speakers: [],
  backgroundBlurSupported: false,
  backgroundBlur: false,
  backgroundBlurRadius: BLUR_RADIUS_DEFAULT,
  voiceEffects: ["off"],
  voiceEffect: "off",
  noiseSuppression: false,
  voiceMonitor: false,
  radio: false,
  radioDevice: null,
  soundPlaying: null,
  soundVolume: 1,
  screenAudio: "off",
};

// ADR 0020: names shown in the voice effect picker.
const VOICE_EFFECT_LABEL: Record<VoiceEffect, string> = {
  off: "Sem efeito",
  robot: "Robô",
  radio: "Rádio",
  telephone: "Telefone",
  echo: "Eco",
  cave: "Caverna",
  deep: "Grave",
  chipmunk: "Esquilo",
  monster: "Monstro",
};

const ERROR_TEXT: Record<string, string> = {
  invalid_api_base: "O endereço precisa ser HTTPS, ou HTTP só neste computador.",
  invalid_instance: "A instância não devolveu os dados esperados.",
  invalid_session: "A sessão devolvida não é válida.",
  invalid_credentials: "Usuário ou senha incorretos.",
  weak_password: "A senha precisa ter entre 12 e 128 caracteres.",
  bootstrap_closed: "O primeiro acesso já foi feito.",
  bootstrap_rejected: "O token de instalação não confere.",
  unauthorized: "A sessão expirou.",
  forbidden: "Sem permissão para isso.",
  google_unconfigured: "Esta instância não tem login Google.",
  google_denied: "O Google não confirmou a entrada.",
  google_failed: "Não foi possível entrar com o Google. Tente de novo ou use usuário e senha.",
  google_expired: "O pedido de entrada com o Google expirou. Tente de novo.",
  invite_required: "Esta instância é fechada. Entre com o Google a partir do link de convite que recebeu.",
  account_disabled: "Esta conta está desativada nesta instância.",
  server_not_found: "O servidor não está disponível.",
  invalid_invite: "O convite não vale.",
  room_ended: "A sala está encerrada.",
  room_not_found: "A sala não está disponível.",
  conflict: "Esse identificador já está em uso.",
  invalid_username: "O usuário aceita só letras, números, _ e -, até 64.",
  invalid_body: "Os dados não foram aceitos.",
  auth_unconfigured: "A instância ainda não tem banco nem segredo.",
  room_unconfigured: "A instância ainda não emite mídia.",
  connect_failed: "Não foi possível entrar na sala.",
  microphone_not_restored: "Você voltou à chamada, mas o microfone não abriu. Ligue o microfone de novo.",
  request_failed: "A instância não respondeu.",
  instance_outdated: "A instância está desatualizada para este app. Peça ao operador para atualizar a API.",
  instance_unavailable: "A instância não confirmou os metadados.",
  invalid_image: "Use uma imagem PNG, JPEG ou WebP de até 256 KB.",
  invalid_display_name: "O apelido não pode ter caracteres de controle e vai até 80 letras.",
  rate_limited: "Muitas trocas seguidas. Espere um minuto.",
  dm_not_found: "A conversa não está disponível.",
  dm_full: "O grupo chegou ao limite de 10 pessoas.",
  blocked: "Não é possível conversar com esta pessoa.",
  user_not_found: "A pessoa não está disponível.",
  invalid_emoji: "Use um emoji PNG, GIF ou WebP de até 256 KB.",
  invalid_emoji_name: "O nome do emoji vai de 2 a 32 letras, números ou _.",
  emoji_too_large: "O emoji passa de 256 KB.",
  emoji_limit: "O servidor já tem 50 emojis deste tipo.",
  emoji_name_taken: "Já existe um emoji com este nome no servidor.",
  emoji_not_found: "O emoji não está disponível.",
};

const PRESENCE_MS = 5000;
/** A phone or tablet in the web client; the notice must not call it a PC. */
const HANDHELD = __WEB__ && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
const PLATFORM_PRESENCE_MS = 20_000;
const AWAY_MS = 5 * 60_000;

function errorText(code: string | null): string | null {
  if (code === null) return null;
  return ERROR_TEXT[code] ?? "A instância recusou o pedido.";
}

const MIC_ON_JOIN_KEY = "openmeet.micOnJoin";

// Like Discord, the mic button works outside a call: it decides whether the next call starts with the mic open.
function storedMicOnJoin(): boolean {
  try {
    return localStorage.getItem(MIC_ON_JOIN_KEY) === "1";
  } catch {
    return false;
  }
}

function keepMicOnJoin(value: boolean): void {
  try {
    localStorage.setItem(MIC_ON_JOIN_KEY, value ? "1" : "0");
  } catch {
    // The choice still holds for this window.
  }
}

const SHARE_AUDIO_KEY = "openmeet.shareAudio";

// ADR 0008: the choice may stay on this PC, and it is always visible next to the share button.
function storedShareAudio(): boolean {
  try {
    return localStorage.getItem(SHARE_AUDIO_KEY) === "1";
  } catch {
    return false;
  }
}

const SCREEN_MODE_KEY = "openmeet.screenMode";

// ADR 0029: the share profile stays on this PC and is picked before sharing.
function storedScreenMode(): ScreenMode {
  try {
    const value = localStorage.getItem(SCREEN_MODE_KEY);
    return value === "motion" || value === "detail" ? value : DEFAULT_SCREEN_MODE;
  } catch {
    return DEFAULT_SCREEN_MODE;
  }
}

const NOISE_KEY = "openmeet.noiseSuppression";

// ADR 0030: the choice stays on this PC; it starts off.
function storedNoiseSuppression(): boolean {
  try {
    return localStorage.getItem(NOISE_KEY) === "1";
  } catch {
    return false;
  }
}

const BLUR_RADIUS_KEY = "openmeet.blurRadius";

// ADR 0016: only the strength is kept on this PC; the effect itself still starts off.
function storedBlurRadius(): number {
  try {
    const saved = localStorage.getItem(BLUR_RADIUS_KEY);
    return saved === null ? BLUR_RADIUS_DEFAULT : clampBlurRadius(Number(saved));
  } catch {
    return BLUR_RADIUS_DEFAULT;
  }
}

const DEVICE_KEY_PREFIX = "openmeet.device.";
const DEVICE_KINDS: DeviceKind[] = ["audioinput", "audiooutput", "videoinput"];

// F04-12: the device picked in Settings, applied when a call connects. Empty means the system default.
function storedDevice(kind: DeviceKind): string {
  try {
    return localStorage.getItem(DEVICE_KEY_PREFIX + kind) ?? "";
  } catch {
    return "";
  }
}

function storeDevice(kind: DeviceKind, deviceId: string): void {
  try {
    if (deviceId.length === 0) localStorage.removeItem(DEVICE_KEY_PREFIX + kind);
    else localStorage.setItem(DEVICE_KEY_PREFIX + kind, deviceId);
  } catch {
    // The choice still holds for this call.
  }
}

/** Outside a call the session has no list; ask the browser and mark the saved picks. */
async function listIdleDevices(): Promise<DeviceOption[]> {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  const found = await navigator.mediaDevices.enumerateDevices();
  const counts: Partial<Record<DeviceKind, number>> = {};
  const options: DeviceOption[] = [];
  for (const device of found) {
    const kind = device.kind as DeviceKind;
    if (!DEVICE_KINDS.includes(kind) || device.deviceId.length === 0 || device.deviceId === "default") continue;
    const count = (counts[kind] ?? 0) + 1;
    counts[kind] = count;
    options.push({ deviceId: device.deviceId, label: device.label || `Dispositivo ${count}`, kind, active: device.deviceId === storedDevice(kind) });
  }
  return options;
}

// ADR 0014: the web build has one instance, the origin that served the page. `__WEB__` is replaced at
// build time (vite.config.ts), so the branches of the other target leave the bundle.
function platform(): { api: InstanceApi; broker: SessionBroker | undefined } {
  if (__WEB__) return createWebSession();
  return { api: isTauri() ? createDesktopApi(createFetchApi()) : createFetchApi(), broker: isTauri() ? createDesktopBroker() : undefined };
}

// ADR 0024: the chat stream needs the session where it lives: the cookie on the web, the native process in
// the .exe. A plain browser on the desktop build (dev) has neither, so it gets no live feed.
function chatTransport(origin: string, broker: SessionBroker | undefined): { transport: ChatTransport; renew: () => Promise<boolean> } | null {
  if (__WEB__) {
    return {
      transport: createWebTransport(origin),
      renew: async () => (await broker?.refresh(origin))?.status === 200,
    };
  }
  if (!isTauri()) return null;
  return { transport: createDesktopChatTransport(origin), renew: () => renewDesktopSession(origin) };
}

function rememberedInstance(): string | null {
  // The web client is its own instance (ADR 0014); the key stays out of that bundle.
  if (__WEB__) return null;
  try {
    return localStorage.getItem("openmeet.instance");
  } catch {
    return null;
  }
}

// Leaving the instance is the only thing that makes the desktop app ask for an address again.
function forgetInstance(): void {
  if (__WEB__) return;
  try {
    localStorage.removeItem("openmeet.instance");
  } catch {
    // Nothing remembered without storage.
  }
}

function storedAddress(): string {
  if (__WEB__) return "";
  try {
    return localStorage.getItem("openmeet.instance") ?? "http://127.0.0.1:3000";
  } catch {
    return "http://127.0.0.1:3000";
  }
}

/** A room row: the mention count, or nothing (the row itself turns bold when unread). */
function UnreadMark(props: { badge: { mentions: number; unread: boolean } }) {
  if (props.badge.mentions === 0) return null;
  return (
    <span className="mention-count" aria-label={`${props.badge.mentions} menções`}>
      {Math.min(props.badge.mentions, 99)}
    </span>
  );
}

/** On a server or the DM pill: the count when something calls the person, else a dot for unread. */
function PillBadge(props: { mentions: number; unread: boolean }) {
  if (props.mentions > 0)
    return (
      <span className="pill-count" aria-label={`${props.mentions} não lidas`}>
        {props.mentions > 99 ? "99+" : props.mentions}
      </span>
    );
  return props.unread ? <span className="pill-dot" aria-label="Mensagens não lidas" /> : null;
}

/** The level picker of the open room or DM; "Padrão" follows the server (rooms) or "all" (DMs). */
function ChatLevel(props: { state: UnreadState; chat: ChatRef; label: string; onChange: (level: NotifyLevel | null) => void }) {
  const found = findUnread(props.state, props.chat);
  const inherited = effectiveLevel(props.state, { ...props.chat, serverId: found?.serverId ?? null, lastReadId: null, unread: 0, mentions: 0, level: null });
  return <NotifyLevelPicker label={props.label} value={found?.level ?? null} inherited={inherited} onChange={props.onChange} />;
}

export function MeetingApp() {
  const sessionRef = useRef<LiveKitPocSession | null>(null);
  const modelRef = useRef<MeetingModel | null>(null);
  const [media, setMedia] = useState<PocSnapshot>(idleSnapshot);
  const [address, setAddress] = useState(() => (__WEB__ ? "" : storedAddress()));
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [setupToken, setSetupToken] = useState("");
  const [roomName, setRoomName] = useState("");
  const [roomSlug, setRoomSlug] = useState("");
  const [roomKind, setRoomKind] = useState("persistent");
  const [roomChannel, setRoomChannel] = useState<"voice" | "text">("voice");
  const [textRoomId, setTextRoomId] = useState<string | null>(null);
  const [chatHub] = useState(createChatHub);
  const openNotified = useRef<(chat: ChatRef) => void>(() => undefined);
  // ADR 0024: the DM entry above the servers swaps the room list for the conversations.
  const [dmView, setDmView] = useState(false);
  const [dmOpenId, setDmOpenId] = useState<string | null>(null);
  const [memberCard, setMemberCard] = useState<string | null>(null);
  const brokerRef = useRef<SessionBroker | undefined>(undefined);
  const [serverName, setServerName] = useState("");
  const [pastedInvite, setPastedInvite] = useState("");
  const [copied, setCopied] = useState(false);
  const [creating, setCreating] = useState<"server" | "room" | null>(null);
  const [layout, setLayout] = useState<CardLayout>("spotlight");
  const [gridCapacity, setGridCapacity] = useState<GridCapacity>("auto");
  const [mobileRooms, setMobileRooms] = useState(true);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const seenShareIds = useRef<Set<string>>(new Set());
  const [fullscreen, setFullscreen] = useState(false);
  // ADR 0013: only this PC, only during the call, never saved.
  const [deafened, setDeafened] = useState(false);
  const [callChat, setCallChat] = useState(false);
  const [micOnJoin, setMicOnJoin] = useState(storedMicOnJoin);
  const [shareAudio, setShareAudio] = useState(storedShareAudio);
  const [screenMode, setScreenMode] = useState(storedScreenMode);
  const [microphoneVolume, setMicrophoneVolume] = useState(100);
  const [outputVolume, setOutputVolume] = useState(100);
  // ADR 0022: the input picked for the radio before turning it on.
  const [radioInput, setRadioInput] = useState("");
  const [blurRadius, setBlurRadius] = useState(storedBlurRadius);
  const [kickTarget, setKickTarget] = useState<{ roomId: string; userId: string; label: string } | null>(null);
  // ADR 0023: removing a room or a server always asks first.
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null);
  const [draggedRoom, setDraggedRoom] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{ kind: "room" | "server"; id: string; label: string } | null>(null);
  const [levels, setLevels] = useState<Record<string, PlaybackLevel>>({});
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [controlPending, setControlPending] = useState(false);
  const [connectedAt, setConnectedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [shell, setShell] = useState<ShellStatus | null>(null);
  const [shellPending, setShellPending] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [webNotify, setWebNotify] = useState(() => browserNotifications.enabled());
  const [serverSettingsOpen, setServerSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [nickname, setNickname] = useState("");
  const [membersOpen, setMembersOpen] = useState(() => !__WEB__ || window.innerWidth > 900);
  const [exportConsent, setExportConsent] = useState(false);
  const [idleDevices, setIdleDevices] = useState<DeviceOption[]>([]);
  const devicesApplied = useRef(false);
  const [activity, setActivity] = useState<"online" | "away">("online");
  const mediaRef = useRef(media);
  mediaRef.current = media;

  function session(): LiveKitPocSession {
    if (sessionRef.current === null) {
      sessionRef.current = new LiveKitPocSession({
        appVersion: desktopPackage.version,
        client: __WEB__ ? "web" : "desktop",
        videoBackground: { blurRadius: storedBlurRadius(), enabled: storedBlurEnabled() },
      });
      sessionRef.current.setSoundVolume(storedSoundVolume());
      // Before the microphone exists this only keeps the choice; it is wired when the microphone starts.
      if (storedNoiseSuppression()) void sessionRef.current.setNoiseSuppression(true).catch(() => undefined);
    }
    return sessionRef.current;
  }

  if (modelRef.current === null) {
    const { api, broker } = platform();
    brokerRef.current = broker;
    modelRef.current = new MeetingModel(api, createLiveKitMedia(session), broker, undefined, __WEB__ ? invitePageLink : undefined);
  }
  const model = modelRef.current;
  const [state, setState] = useState<ShellSnapshot>(model.snapshot());

  const shellActionRef = useRef<(action: string) => Promise<void>>(async () => undefined);
  // ADR 0027 (F14-06): this browser's push follows the signed-in account and leaves before it signs out.
  const pushApi = useMemo(
    () => ({ key: () => model.pushKey(), save: model.savePush.bind(model), drop: (endpoint: string) => model.dropPush(endpoint) }),
    [model],
  );
  const signOut = async () => {
    await webPush.stop(pushApi);
    await model.signOut();
  };
  shellActionRef.current = async (action) => {
    // S-16: the tray "Sair da conta" is the same sign-out as the button on the screen.
    if (action === "sign-out") {
      await signOut();
      return;
    }
    const kind = action === "toggle-microphone" ? "microphone" : action === "toggle-camera" ? "camera" : null;
    if (kind === null) return;
    const current = mediaRef.current;
    if (kind === "microphone" && returning) {
      session().setMicrophoneOnReturn(!current.microphoneOnReturn);
      return;
    }
    const live = state.step === "meeting" && publicationControlsEnabled(current.phase);
    if (!live) {
      setMediaError("Não há reunião ativa.");
      await showWindow().catch(() => undefined);
      return;
    }
    const enable = kind === "microphone" ? !current.microphone : !current.camera;
    try {
      if (kind === "microphone") await session().setMicrophone(enable);
      else await session().setCamera(enable);
      const microphone = kind === "microphone" ? enable : current.microphone;
      const camera = kind === "camera" ? enable : current.camera;
      await shellTracks(true, microphone, camera, kind).catch(() => undefined);
    } catch (caught) {
      setMediaError(mediaActionError(kind, caught));
      await showWindow().catch(() => undefined);
    }
  };

  useEffect(() => model.subscribe(setState), [model]);
  useEffect(() => {
    if (__WEB__) return;
    const remembered = rememberedInstance();
    if (remembered !== null) void model.confirmInstance(remembered);
  }, [model]);
  useEffect(() => {
    if (!__WEB__) return;
    // ADR 0014: the invite page hands the code over in the fragment. It leaves the address bar at once.
    const code = inviteFromFragment(window.location.hash);
    if (code !== null) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    void model.confirmInstance(window.location.origin).then(() => {
      if (code !== null) model.offerInvite(invitePageLink(window.location.origin, code));
    });
  }, [model]);
  const presenceKey = state.step === "rooms" || state.step === "meeting" ? `${state.selectedServerId ?? ""}:${state.activeRoomId ?? ""}` : null;
  const chatOrigin = (state.step === "rooms" || state.step === "meeting") && state.userId !== null ? state.origin : null;
  useEffect(() => {
    if (chatOrigin === null) return;
    const link = chatTransport(chatOrigin, brokerRef.current);
    if (link === null) return;
    const feed = createChatFeed(link.transport, { renew: link.renew, event: chatHub.event, reset: chatHub.reset });
    return () => feed.close();
  }, [chatHub, chatOrigin]);
  const selfId = state.userId;
  const directMessages = useDirectMessages(model, chatHub.subscribe, selfId, chatOrigin);
  useEffect(() => {
    if (presenceKey === null) return;
    void model.refreshPresence();
    const timer = window.setInterval(() => void model.refreshPresence(), PRESENCE_MS);
    return () => window.clearInterval(timer);
  }, [model, presenceKey]);
  useEffect(() => {
    if (state.step !== "rooms" && state.step !== "meeting") return;
    let awayTimer: number | undefined;
    let lastReset = 0;
    const markAway = () => setActivity("away");
    const markActive = () => {
      if (document.hidden) return;
      const now = Date.now();
      if (now - lastReset < 15_000) return;
      lastReset = now;
      setActivity("online");
      if (awayTimer !== undefined) window.clearTimeout(awayTimer);
      awayTimer = window.setTimeout(markAway, AWAY_MS);
    };
    const visibility = () => {
      if (document.hidden) markAway();
      else {
        lastReset = 0;
        markActive();
      }
    };
    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "mousemove", "touchstart"];
    events.forEach((event) => window.addEventListener(event, markActive, { passive: true }));
    document.addEventListener("visibilitychange", visibility);
    markActive();
    return () => {
      if (awayTimer !== undefined) window.clearTimeout(awayTimer);
      events.forEach((event) => window.removeEventListener(event, markActive));
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [state.step]);
  useEffect(() => {
    if ((state.step !== "rooms" && state.step !== "meeting") || state.selectedServerId === null) return;
    void model.refreshServerPresence(activity);
    const timer = window.setInterval(() => void model.refreshServerPresence(activity), PLATFORM_PRESENCE_MS);
    return () => window.clearInterval(timer);
  }, [model, state.step, state.selectedServerId, state.servers.length, activity]);
  useEffect(() => {
    if (!isTauri()) return;
    let stop: (() => void) | undefined;
    let closed = false;
    const offer = (link: string) => {
      const instance = parseInstanceLink(link);
      // RF-27: the web page only names an instance for an app that has none. It never moves a signed-in app.
      if (instance !== null) {
        if (rememberedInstance() === null) void model.confirmInstance(instance);
        void showWindow().catch(() => undefined);
        return;
      }
      model.offerInvite(link);
      void showWindow().catch(() => undefined);
    };
    void takeInvite()
      .then((link) => {
        if (!closed && link !== null) offer(link);
      })
      .catch(() => undefined);
    void listenInvite(offer).then((unlisten) => {
      if (closed) unlisten();
      else stop = unlisten;
    });
    return () => {
      closed = true;
      stop?.();
    };
  }, [model]);
  useEffect(() => session().subscribe(setMedia), []);
  useEffect(() => {
    if (!isTauri()) return;
    void shellStatus()
      .then(setShell)
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    function closeMenus(event: PointerEvent): void {
      const target = event.target;
      if (!(target instanceof Node)) return;
      document.querySelectorAll<HTMLDetailsElement>("details.more[open]").forEach((menu) => {
        if (!menu.contains(target)) menu.open = false;
      });
    }
    document.addEventListener("pointerdown", closeMenus);
    return () => document.removeEventListener("pointerdown", closeMenus);
  }, []);
  useEffect(() => {
    if (!isTauri()) return;
    let stop: (() => void) | undefined;
    let closed = false;
    void listenShell((action) => {
      void shellActionRef.current(action);
    }).then((unlisten) => {
      if (closed) unlisten();
      else stop = unlisten;
    });
    return () => {
      closed = true;
      stop?.();
    };
  }, []);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let closed = false;
    void listenOpenChat((chat) => openNotified.current(chat)).then((unlisten) => {
      if (closed) unlisten();
      else stop = unlisten;
    });
    return () => {
      closed = true;
      stop?.();
    };
  }, []);
  const callState = state.step === "meeting" ? callStatus(state.rejoin, media.phase, media.disconnectReason, state.pending) : null;
  const returning = callState?.returning === true;
  const connection = state.step === "meeting" ? connectionNotice(media.connection, media.phase, HANDHELD) : null;
  const connectionBad = connection !== null && connection.quality !== "good";
  const holdCall = state.step === "meeting" && (publicationControlsEnabled(media.phase) || returning);
  // F06-03: a hidden document is suspended, and the wait to come back would stop with it.
  useEffect(() => {
    if (!holdCall) return;
    return holdMeetingLock();
  }, [holdCall]);
  useEffect(() => {
    if (!isTauri()) return;
    const live = state.step === "meeting" && publicationControlsEnabled(media.phase);
    void shellTracks(live, media.microphone, media.camera, null).catch(() => undefined);
  }, [state.step, media.phase, media.microphone, media.camera]);
  useEffect(() => {
    const live = state.step === "meeting" && (media.phase === "connected" || media.phase === "reconnecting");
    if (!live) {
      if (state.step !== "meeting" || media.phase === "idle" || (media.phase === "fatal" && !returning)) setConnectedAt(null);
      return;
    }
    setConnectedAt((current) => current ?? Date.now());
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [state.step, media.phase, returning]);
  useEffect(() => {
    if (state.step !== "meeting" || (media.phase !== "connected" && media.phase !== "reconnecting")) return;
    let cancelled = false;
    void session()
      .refreshDevices()
      .catch((caught: unknown) => {
        if (!cancelled) setMediaError(describeMediaError(caught));
      });
    const timer = window.setInterval(() => {
      void session()
        .refreshStats()
        .catch((caught: unknown) => {
          if (!cancelled) setMediaError(describeMediaError(caught));
        });
    }, 5000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [state.step, media.phase]);
  useEffect(() => {
    if (__WEB__ || state.origin === null) return;
    try {
      localStorage.setItem("openmeet.instance", state.origin);
    } catch {
      // The address is remembered when storage is available. Tokens are not stored here.
    }
  }, [state.origin]);

  const notice = errorText(state.error);
  const inCall = state.step === "meeting";
  // ADR 0027: a new web build waits for the call to end before it is offered.
  useEffect(() => {
    if (__WEB__) setInCall(inCall);
  }, [inCall]);
  const controlsEnabled = publicationControlsEnabled(media.phase);
  const elapsedMs = meetingElapsedMs(connectedAt, now, inCall ? media.phase : "idle");
  const elapsedLabel = elapsedMs === null ? null : formatElapsed(elapsedMs);
  const reconnectText = reconnectLabel(media.reconnect);
  const cards = inCall ? buildCards(media.participants, media.tiles) : [];
  const pin = keepPin(cards, pinnedId);
  const placement = placeCards(cards, layout, pin);
  const selectedServer = state.servers.find((server) => server.id === state.selectedServerId);
  // ADR 0019: the member list of the selected server carries nickname and avatar. A call in another
  // server keeps the LiveKit name and the initial.
  const selfMember = state.serverPresence?.members.find((member) => member.self);
  const memberById = new Map((state.serverPresence?.members ?? []).map((member) => [member.id, member]));
  // ADR 0031: a voice room opened from its chat button reads like a text room.
  const textRoom = state.rooms.find((room) => room.id === textRoomId);
  const chatPerson = (id: string): ChatPerson => {
    const member = memberById.get(id);
    return member ? { label: member.label, avatarId: member.avatarId } : { label: "Ex-membro", avatarId: null };
  };
  const openDm = directMessages.dms.find((dm) => dm.id === dmOpenId) ?? null;
  // Who a group may call: the people of the browsed server and of every DM, never the caller.
  const dmCandidates = [
    ...new Map(
      [...(state.serverPresence?.members ?? []), ...directMessages.dms.flatMap((dm) => dm.members)]
        .filter((member) => member.id !== state.userId)
        .map((member) => [member.id, { id: member.id, label: member.label, avatarId: member.avatarId }]),
    ).values(),
  ];
  const showDm = (id: string) => {
    setDmView(true);
    setDmOpenId(id);
    setTextRoomId(null);
    setMemberCard(null);
    setMobileRooms(false);
    if (__WEB__ && window.innerWidth <= 900) setMembersOpen(false);
  };
  // ADR 0024 (F13-13): counts kept on the server; a message notifies unless its chat is the one in front.
  const focused = useWindowFocus();
  const openChat: ChatRef | null = textRoomId !== null ? { kind: "room", id: textRoomId } : dmOpenId !== null ? { kind: "dm", id: dmOpenId } : null;
  const describeMessage = (message: ChatMessage) => {
    const dm = message.dmId ? directMessages.dms.find((item) => item.id === message.dmId) : undefined;
    const label = (id: string) => dm?.members.find((member) => member.id === id)?.label ?? memberById.get(id)?.label ?? "Alguém";
    const room = message.roomId ? state.rooms.find((item) => item.id === message.roomId) : undefined;
    const title = dm ? dmTitle(dm, state.userId) : room ? `#${room.name}` : message.dmId ? "Mensagem direta" : "Nova mensagem";
    const text = plainBody(message.body, label).trim();
    return { title, body: `${label(message.authorId)}: ${text.length > 0 ? text : "enviou um arquivo"}` };
  };
  const unread = useUnread({ model, subscribe: chatHub.subscribe, selfId, origin: chatOrigin, open: openChat, focused, describe: describeMessage });
  openNotified.current = (chat) => {
    if (chat.kind === "dm") {
      showDm(chat.id);
      return;
    }
    const serverId = findUnread(unread.state, chat)?.serverId;
    setDmView(false);
    setDmOpenId(null);
    setMobileRooms(false);
    if (serverId && serverId !== state.selectedServerId) void model.selectServer(serverId).then(() => setTextRoomId(chat.id));
    else setTextRoomId(chat.id);
  };
  const signedIn = state.step === "rooms" || state.step === "meeting";
  useEffect(() => {
    if (signedIn && webNotify && state.userId !== null) void webPush.sync(pushApi);
  }, [signedIn, webNotify, state.userId, pushApi]);
  // A push clicked with no tab open opens one on that chat, once the unread list knows the rooms' servers.
  const unreadLoaded = unread.state.chats.length > 0;
  useEffect(() => {
    if (!signedIn || !unreadLoaded) return;
    const chat = takeOpenedChat();
    if (chat) openNotified.current(chat);
  }, [signedIn, unreadLoaded]);
  const dmBadge = directMessages.dms.reduce((total, dm) => total + (chatBadge(unread.state, { kind: "dm", id: dm.id }).unread ? 1 : 0), 0);
  const messageMember = (userId: string) =>
    void model.openDm([userId]).then((dm) => {
      if (dm === null) return;
      directMessages.keep(dm);
      showDm(dm.id);
    });
  const callMembers = inCall && state.activeServerId === state.selectedServerId ? memberById : new Map<string, ServerPresenceMember>();
  const browsingAway = inCall && state.activeServerId !== null && state.activeServerId !== state.selectedServerId;
  const caption = screenCaption(localScreenSurface(media.tiles), media.screen);
  const isFullscreen = inCall && fullscreen && layout === "spotlight";
  const focusedCard = cards.find((card) => card.id === placement.featuredId);
  const focusedScreenId = focusedCard?.kind === "share" ? focusedCard.id : null;
  // F17-02: layout, full screen and focus change the layer adaptiveStream asks for; the trace keeps each change.
  useEffect(() => {
    if (inCall) sessionRef.current?.noteScreenView({ layout, fullscreen: isFullscreen, focusedScreenId });
  }, [inCall, layout, isFullscreen, focusedScreenId]);
  const activeServer = state.servers.find((server) => server.id === state.activeServerId);
  // F06-03: while the call comes back, the button decides how the microphone returns.
  const microphoneShown = !inCall ? micOnJoin : returning ? media.microphoneOnReturn : media.microphone;
  const microphoneLocked = controlPending || (!controlsEnabled && !returning);
  const toggleMicrophone = () => {
    const next = !microphoneShown;
    setMicOnJoin(next);
    keepMicOnJoin(next);
    if (inCall && returning) session().setMicrophoneOnReturn(next);
    else if (inCall) void runControl("microphone", () => session().setMicrophone(next));
  };
  const toggleCamera = () => void runControl("camera", () => session().setCamera(!media.camera));
  const toggleScreen = () => void runControl("screen", () => session().setScreenShare(screenShareAction(media.screen) === "start", shareAudio, screenMode));
  const toggleDeafen = () => setDeafened((current) => !current);
  const leaveCall = () => {
    setMobileRooms(true);
    setMediaError(null);
    model.leaveRoom();
  };

  useEffect(() => {
    if (pinnedId !== null && pin === null) setPinnedId(null);
  }, [pinnedId, pin]);
  useEffect(() => {
    if (!inCall) {
      seenShareIds.current = new Set();
      return;
    }
    const nextShare = newShareCard(cards, seenShareIds.current);
    seenShareIds.current = new Set(cards.filter((card) => card.kind === "share").map((card) => card.id));
    if (nextShare === null) return;
    setPinnedId(nextShare);
    setLayout("spotlight");
    setFullscreen(false);
  }, [inCall, cards]);
  // Opens the mic once per call when the button was left on before joining.
  const micApplied = useRef(false);
  useEffect(() => {
    if (!inCall) {
      micApplied.current = false;
      return;
    }
    if (!controlsEnabled || micApplied.current) return;
    micApplied.current = true;
    if (micOnJoin && !media.microphone) void runControl("microphone", () => session().setMicrophone(true));
  }, [inCall, controlsEnabled]);
  const [deviceMenu, setDeviceMenu] = useState(false);
  useEffect(() => {
    if ((!settingsOpen && !deviceMenu) || inCall) return;
    let live = true;
    listIdleDevices()
      .then((options) => live && setIdleDevices(options))
      .catch(() => live && setIdleDevices([]));
    return () => {
      live = false;
    };
  }, [settingsOpen, deviceMenu, inCall]);
  useEffect(() => {
    // F04-12: once per call, switch to the devices saved in Settings that this PC still has.
    if (!inCall) {
      devicesApplied.current = false;
      return;
    }
    if (devicesApplied.current || media.phase !== "connected" || media.devices.length === 0) return;
    devicesApplied.current = true;
    for (const kind of DEVICE_KINDS) {
      const saved = storedDevice(kind);
      // Nothing saved means the system default. Before permission the browser lists devices with an empty
      // id, and an empty pick would become `{ exact: "" }`, an OverconstrainedError on the next capture.
      if (saved.length === 0) continue;
      if (kind === "audiooutput" && !session().browser.outputSelection) continue;
      if (media.devices.some((device) => device.kind === kind && device.deviceId === saved && !device.active)) {
        void session()
          .selectDevice(kind, saved)
          .catch(() => setMediaError("Não foi possível usar o dispositivo salvo nas configurações."));
      }
    }
  }, [inCall, media.phase, media.devices]);
  useEffect(() => {
    if (!inCall) {
      setFullscreen(false);
      setPinnedId(null);
      setDeafened(false);
      setCallChat(false);
    }
  }, [inCall]);
  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen]);
  useEffect(() => {
    setServerSettingsOpen(false);
    model.clearCreatedInvite();
  }, [model, state.selectedServerId]);
  useEffect(() => {
    if (creating !== "server" && !serverSettingsOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setCreating(null);
      setServerSettingsOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [creating, serverSettingsOpen]);

  function exportDiagnostic(): void {
    const body = session().exportDiagnostic(exportConsent, new Date().toISOString());
    if (body === null) return;
    const url = URL.createObjectURL(new Blob([body], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "openmeet-diagnostico.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function levelFor(id: string): PlaybackLevel {
    const key = playbackKey(state.origin, state.userId, id);
    return levels[key] ?? (id.startsWith("person:") ? readPlayback(key) : undefined) ?? DEFAULT_PLAYBACK;
  }

  function changeLevel(id: string, patch: Partial<PlaybackLevel>): void {
    const key = playbackKey(state.origin, state.userId, id);
    const level = nextPlayback(levelFor(id), patch);
    if (state.origin !== null && state.userId !== null && id.startsWith("person:")) savePlayback(key, level);
    setLevels((current) => ({ ...current, [key]: level }));
  }

  /** ADR 0013: actions on a person, shared by the card menu and the room list. */
  function personMenu(identity: string, label: string, roomId: string): ActionItem[] {
    const items: ActionItem[] = [];
    const self = media.participants.some((p) => p.local && p.identity === identity);
    const inCallHere = roomId === state.activeRoomId && cards.some((card) => card.identity === identity);
    if (inCallHere) {
      const cardId = `person:${identity}`;
      items.push({ label: pin === cardId ? "Soltar destaque" : "Fixar em destaque", onSelect: () => setPinnedId(pin === cardId ? null : cardId) });
      if (!self) {
        const heard = levelFor(cardId).heard;
        items.push({ label: heard ? "Silenciar para mim" : "Voltar a ouvir", onSelect: () => changeLevel(cardId, { heard: !heard }) });
        items.push({
          label: "Volume",
          onSelect: () => undefined,
          volume: { value: levelFor(cardId).volume, onChange: (volume) => changeLevel(cardId, { volume }) },
        });
      }
    }
    if ((state.canCreate || state.role === "admin") && !self) {
      items.push({ label: "Desconectar da sala", danger: true, disabled: state.pending, onSelect: () => setKickTarget({ roomId, userId: identity, label }) });
    }
    return items;
  }

  function cardMenu(card: MeetingCard): ActionItem[] {
    if (card.kind === "person" && state.activeRoomId) return personMenu(card.identity, card.label, state.activeRoomId);
    const items: ActionItem[] = [
      { label: pin === card.id ? "Soltar destaque" : "Fixar em destaque", onSelect: () => setPinnedId(pin === card.id ? null : card.id) },
    ];
    if (!card.local && card.audioIds.length > 0) {
      const heard = levelFor(card.id).heard;
      items.push({ label: heard ? "Silenciar para mim" : "Voltar a ouvir", onSelect: () => changeLevel(card.id, { heard: !heard }) });
      items.push({
        label: "Volume",
        onSelect: () => undefined,
        volume: { value: levelFor(card.id).volume, onChange: (volume) => changeLevel(card.id, { volume }) },
      });
    }
    return items;
  }

  function onDevice(kind: DeviceKind, deviceId: string): void {
    storeDevice(kind, deviceId);
    if (!inCall) {
      setIdleDevices((current) => current.map((device) => (device.kind === kind ? { ...device, active: device.deviceId === deviceId } : device)));
      return;
    }
    if (deviceId.length === 0) return;
    void runControl("device", () => session().selectDevice(kind, deviceId));
  }

  async function refreshDevices(): Promise<void> {
    setMediaError(null);
    try {
      if (inCall) await session().refreshDevices();
      else setIdleDevices(await listIdleDevices());
    } catch (caught) {
      setMediaError(describeMediaError(caught));
    }
  }

  async function runControl(label: string, action: () => Promise<void>): Promise<void> {
    setControlPending(true);
    setMediaError(null);
    try {
      await action();
    } catch (caught) {
      setMediaError(mediaActionError(label, caught));
    } finally {
      setControlPending(false);
    }
  }

  const consent =
    !__WEB__ && isTauri() && state.step !== "instance" ? (
      <ShellConsent
        status={shell}
        pending={shellPending}
        onConsent={(consent) => {
          setShellPending(true);
          void setShortcutConsent(consent)
            .then(setShell)
            .catch(() => {
              setMediaError("Não foi possível gravar a preferência de atalhos.");
            })
            .finally(() => {
              setShellPending(false);
            });
        }}
        onAutostart={(enabled) => {
          setShellPending(true);
          void setAutostart(enabled)
            .then(setShell)
            .catch(() => {
              setMediaError("Não foi possível alterar o início com o Windows.");
            })
            .finally(() => {
              setShellPending(false);
            });
        }}
      />
    ) : null;

  const invitePanel = (
    <InvitePanel
      offer={state.inviteOffer}
      waiting={state.step === "account" || state.step === "instance" ? state.inviteWaiting : null}
      pending={state.pending}
      web={__WEB__}
      onAccept={() => void model.acceptInvite()}
      onDecline={() => model.declineInvite()}
    />
  );

  if (state.step === "instance" || state.step === "account") {
    return (
      <main className={`auth-shell${__WEB__ ? " web-auth" : ""}`}>
        <div className="auth-card">
          <section className="auth-form">
            <header className="auth-head">
              <h1>{state.step === "instance" ? "Boas-vindas!" : state.bootstrapOpen ? "Criar administrador" : "Boas-vindas de volta!"}</h1>
              <p>
                {state.step !== "instance"
                  ? "Entre na instância para ver seus servidores."
                  : __WEB__
                    ? "Conectando a esta instância."
                    : "Informe o endereço da sua instância."}
              </p>
            </header>
            {notice ? <p className="error">{notice}</p> : null}
            {invitePanel}
            {consent}
            {state.step === "instance" && __WEB__ ? (
              <WebInstanceStep pending={state.pending} onRetry={() => void model.confirmInstance(window.location.origin)} />
            ) : state.step === "instance" ? (
              <InstanceStep address={address} pending={state.pending} onAddress={setAddress} onConfirm={() => void model.confirmInstance(address)} />
            ) : (
              <AccountStep
                bootstrapOpen={state.bootstrapOpen}
                pending={state.pending}
                username={username}
                password={password}
                displayName={displayName}
                setupToken={setupToken}
                onUsername={setUsername}
                onPassword={setPassword}
                onDisplayName={setDisplayName}
                onSetupToken={setSetupToken}
                onSubmit={(mode) => {
                  void model.submitAccount({ mode, username, password, displayName, token: setupToken }).then(() => {
                    setPassword("");
                    setSetupToken("");
                  });
                }}
                onChange={
                  __WEB__
                    ? null
                    : () => {
                        forgetInstance();
                        void model.changeInstance();
                      }
                }
                googleLogin={state.googleLogin}
                googleWaiting={state.googleWaiting}
                onGoogle={() => {
                  if (!__WEB__) {
                    void model.loginWithGoogle(openGoogleLogin);
                    return;
                  }
                  const google = prepareGoogleWindow();
                  void model.loginWithGoogle(google.open).finally(google.dispose);
                }}
                onCancelGoogle={() => model.cancelGoogle()}
              />
            )}
          </section>
          <aside className="auth-side">
            <span className="auth-mark">
              <IconLogo size={56} />
            </span>
            <strong>OpenMeet</strong>
            <p>{state.instanceName ?? "Sem instância"}</p>
            {state.origin ? <p className="origin">{state.origin}</p> : null}
          </aside>
        </div>
      </main>
    );
  }

  return (
    <main
      className={`server-shell${__WEB__ ? " web-shell" : ""}${mobileRooms ? " mobile-rooms" : " mobile-call"}${membersOpen ? " members-open" : " members-closed"}${isFullscreen ? " is-fullscreen" : ""}`}
    >
      {__WEB__ ? (
        <header className="mobile-navigation">
          <nav aria-label="Navegação da reunião">
            <button
              type="button"
              aria-pressed={mobileRooms}
              onClick={() => {
                setMobileRooms(true);
                setFullscreen(false);
              }}
            >
              Salas
            </button>
            <button type="button" aria-pressed={!mobileRooms} disabled={!inCall && !textRoom && !openDm && !settingsOpen} onClick={() => setMobileRooms(false)}>
              {textRoom ? `#${textRoom.name}` : openDm ? "Conversa" : inCall ? "Voltar à chamada" : "Chamada"}
            </button>
          </nav>
          {mobileRooms && notice ? (
            <p className="error" role="status">
              {notice}
            </p>
          ) : null}
          {mobileRooms ? invitePanel : null}
        </header>
      ) : null}
      <nav className="server-bar" aria-label="Servidores">
        <button
          type="button"
          className={`server-pill dm-pill${dmView ? " selected" : ""}`}
          title="Mensagens diretas"
          aria-label="Mensagens diretas"
          aria-current={dmView ? "true" : undefined}
          onClick={() => setDmView(true)}
        >
          <ChatRegular fontSize={22} />
          <PillBadge mentions={dmBadge} unread={false} />
        </button>
        <span className="server-separator" aria-hidden="true" />
        {state.servers.map((server) => (
          <button
            key={server.id}
            type="button"
            className={`server-pill${!dmView && server.id === state.selectedServerId ? " selected" : ""}${server.id === state.activeServerId ? " live" : ""}`}
            title={server.name}
            aria-label={server.name}
            aria-current={!dmView && server.id === state.selectedServerId ? "true" : undefined}
            onClick={() => {
              setDmView(false);
              void model.selectServer(server.id);
            }}
          >
            <Face origin={state.origin} imageId={server.iconId} label={server.name} />
            <PillBadge {...serverBadge(unread.state, server.id)} />
          </button>
        ))}
        <button
          type="button"
          className="server-pill add"
          title="Adicionar servidor"
          aria-label="Adicionar servidor"
          onClick={() => setCreating(creating === "server" ? null : "server")}
        >
          <AddRegular fontSize={22} />
        </button>
      </nav>

      <aside className="room-bar">
        {dmView ? (
          <DmList
            model={model}
            dms={directMessages.dms}
            selfId={state.userId}
            origin={state.origin}
            openId={openDm?.id ?? null}
            badge={(id) => chatBadge(unread.state, { kind: "dm", id })}
            candidates={dmCandidates}
            onOpen={(dm) => {
              directMessages.keep(dm);
              showDm(dm.id);
            }}
          />
        ) : (
          <>
            <header className="room-bar-head">
              <div>
                <strong>{selectedServer?.name ?? state.instanceName ?? "OpenMeet"}</strong>
                {selectedServer ? <span>{roleLabel(selectedServer.role)}</span> : null}
              </div>
              <div className="room-head-actions">
                {selectedServer ? (
                  <IconAction className="mobile-members-button" label="Mostrar membros" icon={<PeopleRegular />} onClick={() => setMembersOpen(true)} />
                ) : null}
                {selectedServer && state.canCreate ? (
                  <IconAction label="Criar sala" icon={<AddRegular />} onClick={() => setCreating(creating === "room" ? null : "room")} />
                ) : null}
                {selectedServer && (selectedServer.role === "owner" || selectedServer.role === "moderator") ? (
                  <IconAction label="Configurações do servidor" icon={<SettingsRegular />} onClick={() => setServerSettingsOpen(true)} />
                ) : null}
              </div>
            </header>
            {selectedServer ? (
              <div className="room-bar-notify">
                <span>Notificações</span>
                <NotifyLevelPicker
                  label={`Notificações de ${selectedServer.name}`}
                  value={unread.state.servers[selectedServer.id] ?? "mentions"}
                  inherited={null}
                  onChange={(level) => void unread.setLevel("server", selectedServer.id, level)}
                />
              </div>
            ) : null}
            {state.servers.length === 0 ? (
              <p className="hint">
                {state.canCreateServer ? "Crie o primeiro servidor no botão + à esquerda." : "Você ainda não participa de nenhum servidor. Peça um convite."}
              </p>
            ) : null}
            <ul className="room-list">
              {[...state.rooms.filter((room) => room.channel !== "text"), ...state.rooms.filter((room) => room.channel === "text")].map(
                (room, index, ordered) => (
                  <li
                    key={room.id}
                    className={room.channel === "text" && index > 0 && ordered[index - 1]?.channel !== "text" ? "room-row room-group-start" : "room-row"}
                    draggable={state.canCreate && !state.pending}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = "move";
                      setDraggedRoom(room.id);
                    }}
                    onDragEnd={() => setDraggedRoom(null)}
                    onDragOver={(event) => {
                      const dragged = ordered.find((item) => item.id === draggedRoom);
                      if (dragged && dragged.id !== room.id && (dragged.channel === "text") === (room.channel === "text")) event.preventDefault();
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      const dragged = draggedRoom;
                      setDraggedRoom(null);
                      if (dragged === null || dragged === room.id) return;
                      const ids = ordered.map((item) => item.id).filter((id) => id !== dragged);
                      const from = ordered.findIndex((item) => item.id === dragged);
                      ids.splice(ids.indexOf(room.id) + (from < index ? 1 : 0), 0, dragged);
                      void model.reorderRooms(ids);
                    }}
                  >
                    <button
                      type="button"
                      className={`room-item${room.id === state.activeRoomId || room.id === textRoom?.id ? " active" : ""}${
                        chatBadge(unread.state, { kind: "room", id: room.id }).unread ? " unread" : ""
                      }`}
                      disabled={room.channel === "text" ? false : state.pending || room.ended || room.id === state.activeRoomId}
                      aria-current={room.id === textRoom?.id ? "page" : undefined}
                      onClick={() => {
                        if (room.channel === "text") {
                          setTextRoomId(room.id);
                          setDmOpenId(null);
                          setMobileRooms(false);
                          return;
                        }
                        setTextRoomId(null);
                        void model.enterRoom(room.id, "").then(() => {
                          if (model.snapshot().activeRoomId === room.id) setMobileRooms(false);
                        });
                      }}
                    >
                      {room.channel === "text" ? (
                        <NumberSymbolRegular fontSize={18} />
                      ) : room.kind === "temporary" ? (
                        <ClockRegular fontSize={18} />
                      ) : (
                        <Speaker2Regular fontSize={18} />
                      )}
                      <span className="room-name">{room.name}</span>
                      <UnreadMark badge={chatBadge(unread.state, { kind: "room", id: room.id })} />
                      {room.ended ? (
                        <Badge appearance="tint" color="subtle" size="small">
                          encerrada
                        </Badge>
                      ) : room.kind === "temporary" ? (
                        <span className="sr">temporária</span>
                      ) : null}
                    </button>
                    {room.channel === "voice" ? (
                      <IconAction
                        className={`room-chat${state.canCreate ? "" : " solo"}`}
                        label={`Abrir o chat de ${room.name}`}
                        icon={<ChatRegular />}
                        onClick={() => {
                          if (inCall && room.id === state.activeRoomId) {
                            setTextRoomId(null);
                            setCallChat(true);
                          } else {
                            setTextRoomId(room.id);
                            setDmOpenId(null);
                          }
                          setMobileRooms(false);
                        }}
                      />
                    ) : null}
                    {state.canCreate ? (
                      <IconAction
                        className="room-edit"
                        disabled={state.pending}
                        label={`Editar a sala ${room.name}`}
                        icon={<EditRegular />}
                        onClick={() => setRenameTarget({ id: room.id, name: room.name })}
                      />
                    ) : null}
                    {state.canCreate ? (
                      <IconAction
                        className="room-remove"
                        danger
                        disabled={state.pending}
                        label={`Remover a sala ${room.name}`}
                        icon={<DeleteRegular />}
                        onClick={() => {
                          setRemoveTarget({ kind: "room", id: room.id, label: room.name });
                        }}
                      />
                    ) : null}
                    {(state.presence?.[room.id] ?? []).length > 0 ? (
                      <ul className="occupants" aria-label={`Na sala ${room.name}`}>
                        {(state.presence?.[room.id] ?? []).map((person) => {
                          const speaking = room.id === state.activeRoomId && media.speakers.includes(person.id);
                          return (
                            <MenuRow key={person.id} className={speaking ? "speaking" : undefined} items={() => personMenu(person.id, person.label, room.id)}>
                              <span className="avatar tiny" aria-hidden="true">
                                <span>
                                  <Face origin={state.origin} imageId={memberById.get(person.id)?.avatarId ?? null} label={person.label} />
                                </span>
                              </span>
                              <span className="room-name">{person.label}</span>
                              {person.id !== state.userId && !levelFor(`person:${person.id}`).heard ? <LocalMuteIndicator /> : null}
                              {(state.canCreate || state.role === "admin") && !media.participants.some((p) => p.local && p.identity === person.id) ? (
                                <IconAction
                                  danger
                                  disabled={state.pending}
                                  label={`Desconectar ${person.label} da sala`}
                                  icon={<CallEndRegular />}
                                  onClick={() => {
                                    setKickTarget({ roomId: room.id, userId: person.id, label: person.label });
                                  }}
                                />
                              ) : null}
                              {speaking ? <span className="sr"> falando</span> : null}
                            </MenuRow>
                          );
                        })}
                      </ul>
                    ) : null}
                  </li>
                ),
              )}
            </ul>
            {selectedServer && state.rooms.length === 0 ? <p className="hint">Nenhuma sala neste servidor.</p> : null}
            {state.canCreate ? (
              creating === "room" ? (
                <form
                  className="inline-form"
                  onSubmit={(event: FormEvent) => {
                    event.preventDefault();
                    void model.createRoom(roomName, roomSlug, roomChannel === "text" ? "persistent" : roomKind, roomChannel).then(() => {
                      setRoomName("");
                      setRoomSlug("");
                      setCreating(null);
                    });
                  }}
                >
                  <Field label="Nome">
                    <Input value={roomName} onChange={(_, data) => setRoomName(data.value)} maxLength={80} autoFocus />
                  </Field>
                  <Field label="Identificador">
                    <Input value={roomSlug} onChange={(_, data) => setRoomSlug(data.value)} spellCheck={false} maxLength={64} />
                  </Field>
                  <Field label="Canal">
                    <Select value={roomChannel} onChange={(_, data) => setRoomChannel(data.value === "text" ? "text" : "voice")}>
                      <option value="voice">Voz</option>
                      <option value="text">Texto</option>
                    </Select>
                  </Field>
                  {roomChannel === "voice" ? (
                    <Field label="Tipo">
                      <Select value={roomKind} onChange={(_, data) => setRoomKind(data.value)}>
                        <option value="persistent">Persistente</option>
                        <option value="temporary">Temporária</option>
                      </Select>
                    </Field>
                  ) : (
                    <p className="hint">Sala de texto guarda as mensagens e é sempre persistente.</p>
                  )}
                  <div className="row">
                    <Button type="submit" appearance="primary" disabled={state.pending}>
                      Criar sala
                    </Button>
                    <Button appearance="subtle" onClick={() => setCreating(null)}>
                      Cancelar
                    </Button>
                  </div>
                </form>
              ) : null
            ) : null}
          </>
        )}
        {inCall ? (
          <section className="voice-panel" aria-label="Chamada atual">
            <div className="voice-row">
              <span className={`voice-icon${callState || reconnectText || connectionBad ? " warn" : ""}`}>
                <IconSignal />
              </span>
              <div>
                <strong className={callState || reconnectText || connectionBad ? "warn" : undefined}>
                  {callState ? callState.title : reconnectText ? "Reconectando" : connectionBad ? connection.label : "Voz conectada"}
                </strong>
                <p className="origin">
                  {state.activeRoomName ?? "Reunião"} / {activeServer?.name ?? "servidor"}
                </p>
              </div>
              <IconAction label="Sair da sala" danger icon={<CallEndRegular />} onClick={leaveCall} />
            </div>
            <div className="voice-actions">
              <ToggleButton
                checked={media.camera}
                icon={media.camera ? <VideoRegular /> : <VideoOffRegular />}
                aria-label={media.camera ? "Desligar câmera" : "Ligar câmera"}
                title={media.camera ? "Câmera ligada" : "Câmera desligada"}
                disabled={!controlsEnabled || controlPending}
                onClick={toggleCamera}
              />
              <ToggleButton
                checked={media.screen}
                icon={<ShareScreenStartRegular />}
                aria-label={media.screen ? "Parar compartilhamento" : "Compartilhar tela"}
                title={media.screen ? "Parar compartilhamento" : "Compartilhar tela"}
                disabled={!controlsEnabled || controlPending}
                onClick={toggleScreen}
              />
              <SoundPanel
                variant="panel"
                model={model}
                session={session}
                origin={state.origin}
                serverId={state.activeServerId}
                servers={state.servers}
                playing={media.soundPlaying}
                volume={media.soundVolume}
                onError={setMediaError}
              />
            </div>
          </section>
        ) : null}
        <footer className="account">
          <Menu positioning="above-start">
            <MenuTrigger disableButtonEnhancement>
              <button type="button" className="you" aria-label="Conta" title="Conta">
                <span className="avatar small" aria-hidden="true">
                  <span>
                    <Face origin={state.origin} imageId={selfMember?.avatarId ?? null} label={selfMember?.label ?? state.userLabel ?? "?"} />
                  </span>
                </span>
                <span className="you-name">
                  <strong>{selfMember?.label ?? state.userLabel}</strong>
                  <span className="origin">{inCall ? `Em ${state.activeRoomName ?? "reunião"}` : state.origin}</span>
                </span>
              </button>
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                {state.serverPresence ? (
                  <MenuItem
                    icon={<PersonRegular />}
                    onClick={() => {
                      setNickname(state.serverPresence?.selfProfile.nickname ?? "");
                      setProfileOpen(true);
                    }}
                  >
                    Perfil
                  </MenuItem>
                ) : null}
                <MenuItem icon={<ArrowSyncRegular />} disabled={state.pending} onClick={() => void model.reloadRooms()}>
                  Atualizar
                </MenuItem>
                {__WEB__ ? (
                  isWindowsDesktop() ? (
                    <MenuItem icon={<ArrowDownloadRegular />} onClick={() => window.open(DESKTOP_DOWNLOAD_URL, "_blank", "noopener,noreferrer")}>
                      Baixar app para Windows
                    </MenuItem>
                  ) : null
                ) : (
                  <MenuItem
                    icon={<ServerRegular />}
                    onClick={() => {
                      forgetInstance();
                      void model.changeInstance();
                    }}
                  >
                    Trocar instância
                  </MenuItem>
                )}
                <MenuDivider />
                <MenuItem icon={<SignOutRegular />} disabled={state.pending} onClick={() => void signOut()}>
                  Sair da conta
                </MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
          <span className="device-pair">
            <IconAction
              label={microphoneShown ? "Desligar microfone" : "Ligar microfone"}
              danger={!microphoneShown}
              disabled={inCall && microphoneLocked}
              icon={microphoneShown ? <MicRegular /> : <MicOffRegular />}
              onClick={toggleMicrophone}
            />
            <DeviceMenu
              label="Opções de entrada"
              kinds={[{ kind: "audioinput", label: "Dispositivo de entrada" }]}
              devices={inCall ? media.devices : idleDevices}
              disabled={inCall && (!controlsEnabled || controlPending)}
              onOpen={setDeviceMenu}
              onChange={onDevice}
            />
          </span>
          <span className="device-pair">
            <Tooltip
              content={deafened ? "Voltar a ouvir as pessoas neste PC" : "Cortar o som de todos neste PC. O microfone não muda."}
              relationship="description"
              withArrow
            >
              <ToggleButton
                appearance="subtle"
                size="small"
                aria-label="Ensurdecer"
                checked={deafened}
                icon={deafened ? <SpeakerMuteRegular /> : <HeadphonesRegular />}
                onClick={toggleDeafen}
              />
            </Tooltip>
            {session().browser.outputSelection ? (
              <DeviceMenu
                label="Opções de saída"
                kinds={[{ kind: "audiooutput", label: "Dispositivo de saída" }]}
                devices={inCall ? media.devices : idleDevices}
                disabled={inCall && (!controlsEnabled || controlPending)}
                onOpen={setDeviceMenu}
                onChange={onDevice}
              />
            ) : null}
          </span>
          <IconAction
            className="account-settings"
            label="Configurações"
            icon={<SettingsRegular />}
            onClick={() => {
              setSettingsOpen(true);
              setMobileRooms(false);
            }}
          />
        </footer>
      </aside>

      {membersOpen && selectedServer && state.serverPresence ? (
        <aside className="members-panel" aria-label={`Membros de ${selectedServer.name}`}>
          <header>
            <div>
              <strong>Membros</strong>
              <span>{state.serverPresence.members.length}</span>
            </div>
            <IconAction label="Recolher membros" icon={<DismissRegular />} onClick={() => setMembersOpen(false)} />
          </header>
          <ul>
            {state.serverPresence.members.map((member) => (
              <li key={member.id} title={member.globalName !== member.label ? `Conta: ${member.globalName}` : undefined}>
                <button
                  type="button"
                  className="member-open"
                  aria-expanded={member.self ? undefined : memberCard === member.id}
                  disabled={member.self}
                  onClick={() => setMemberCard(memberCard === member.id ? null : member.id)}
                >
                  <span className="member-avatar" aria-hidden="true">
                    <Face origin={state.origin} imageId={member.avatarId} label={member.label} />
                    <span className={`presence-dot ${member.status}`} />
                  </span>
                  <span className="member-copy">
                    <strong>{member.label}</strong>
                    <span>{presenceLabel(member.status, member.activity)}</span>
                  </span>
                </button>
                {memberCard === member.id && !member.self ? (
                  <MemberCard
                    label={member.label}
                    blocked={directMessages.blocked.has(member.id)}
                    onMessage={() => messageMember(member.id)}
                    onBlock={(on) => void directMessages.block(member.id, on)}
                  />
                ) : null}
              </li>
            ))}
          </ul>
          {state.serverPresence.allowInvisible ? (
            <Switch
              className="presence-option member-self-mode"
              label="Aparecer como invisível"
              checked={state.serverPresence.selfMode === "invisible"}
              onChange={(_, data) => void model.setPresenceMode(data.checked === true ? "invisible" : "visible")}
            />
          ) : null}
        </aside>
      ) : null}

      <section className="call-area">
        {!membersOpen && selectedServer ? (
          <button type="button" className="members-toggle" aria-label="Mostrar membros" title="Mostrar membros" onClick={() => setMembersOpen(true)}>
            <PeopleRegular fontSize={19} />
            <span>{state.serverPresence?.members.length ?? 0}</span>
          </button>
        ) : null}
        <ConfirmDialog
          open={kickTarget !== null}
          title="Desconectar participante"
          text={`Desconectar ${kickTarget?.label ?? ""} desta sala? A pessoa continua no servidor e pode entrar novamente.`}
          confirm="Desconectar da sala"
          pending={state.pending}
          onConfirm={() => {
            if (kickTarget) void model.kickParticipant(kickTarget.roomId, kickTarget.userId).then(() => setKickTarget(null));
          }}
          onCancel={() => setKickTarget(null)}
        />
        {renameTarget !== null ? (
          <Dialog open onOpenChange={(_, data) => !data.open && setRenameTarget(null)}>
            <DialogSurface aria-describedby={undefined}>
              <DialogBody>
                <DialogTitle action={<IconAction label="Fechar" icon={<DismissRegular />} onClick={() => setRenameTarget(null)} />}>Editar sala</DialogTitle>
                <DialogContent>
                  <form
                    className="modal-section"
                    onSubmit={(event: FormEvent) => {
                      event.preventDefault();
                      void model.renameRoom(renameTarget.id, renameTarget.name.trim()).then((done) => {
                        if (done) setRenameTarget(null);
                      });
                    }}
                  >
                    <Field label="Nome da sala">
                      <Input
                        value={renameTarget.name}
                        maxLength={80}
                        autoFocus
                        onChange={(_, data) => setRenameTarget({ ...renameTarget, name: data.value })}
                      />
                    </Field>
                    <Button type="submit" appearance="primary" disabled={state.pending || renameTarget.name.trim().length === 0}>
                      Salvar
                    </Button>
                  </form>
                </DialogContent>
              </DialogBody>
            </DialogSurface>
          </Dialog>
        ) : null}
        <ConfirmDialog
          open={removeTarget !== null}
          title={removeTarget?.kind === "server" ? "Remover servidor" : "Remover sala"}
          text={
            removeTarget?.kind === "server"
              ? `Remover o servidor ${removeTarget.label}? Todas as salas serão encerradas, todos os membros perdem o acesso e os convites deixam de valer.`
              : `Remover a sala ${removeTarget?.label ?? ""}? Quem estiver nela será desconectado e os convites deixam de valer.`
          }
          confirm={removeTarget?.kind === "server" ? "Remover servidor" : "Remover sala"}
          pending={state.pending}
          onConfirm={() => {
            if (removeTarget)
              void (removeTarget.kind === "room" ? model.deleteRoom(removeTarget.id) : model.deleteServer(removeTarget.id)).then(() => setRemoveTarget(null));
          }}
          onCancel={() => setRemoveTarget(null)}
        />
        {notice ? <p className="error">{notice}</p> : null}
        {invitePanel}
        {mediaError ? <p className="error">{mediaError}</p> : null}
        {textRoom ? (
          <TextRoom
            model={model}
            chat={{
              kind: "room",
              id: textRoom.id,
              name: textRoom.name,
              closed: textRoom.ended ? "Esta sala foi encerrada. As mensagens ficam só para leitura." : null,
              canPin: selectedServer?.role === "owner" || selectedServer?.role === "moderator",
            }}
            origin={state.origin}
            userId={state.userId}
            manager={selectedServer?.role === "owner" || selectedServer?.role === "moderator"}
            person={chatPerson}
            members={state.serverPresence?.members ?? []}
            subscribe={chatHub.subscribe}
            actions={
              <ChatLevel
                state={unread.state}
                chat={{ kind: "room", id: textRoom.id }}
                label={`Notificações de #${textRoom.name}`}
                onChange={(level) => void unread.setLevel("room", textRoom.id, level)}
              />
            }
            onClose={() => {
              setTextRoomId(null);
              if (!inCall) setMobileRooms(true);
            }}
          />
        ) : openDm ? (
          <DmChat
            model={model}
            dm={openDm}
            selfId={state.userId}
            origin={state.origin}
            blocked={directMessages.blocked}
            candidates={dmCandidates}
            fallback={chatPerson}
            subscribe={chatHub.subscribe}
            notify={
              <ChatLevel
                state={unread.state}
                chat={{ kind: "dm", id: openDm.id }}
                label="Notificações desta conversa"
                onChange={(level) => void unread.setLevel("dm", openDm.id, level)}
              />
            }
            onBlock={(userId, on) => void directMessages.block(userId, on)}
            onChanged={directMessages.keep}
            onLeft={() => {
              directMessages.drop(openDm.id);
              setDmOpenId(null);
              if (!inCall) setMobileRooms(true);
            }}
            onClose={() => {
              setDmOpenId(null);
              if (!inCall) setMobileRooms(true);
            }}
          />
        ) : null}
        {settingsOpen ? (
          <section className="settings-page" aria-labelledby="settings-title">
            <header>
              <div>
                <p className="eyebrow">Aplicativo</p>
                <h1 id="settings-title">Configurações</h1>
              </div>
              <Button appearance="subtle" onClick={() => setSettingsOpen(false)}>
                Fechar
              </Button>
            </header>
            <div className="settings-content">
              <div>
                <h2>Áudio e vídeo</h2>
                <p className="hint">Valem para todas as salas e ficam salvos neste aparelho. Microfone, efeito e rádio ficam nos ajustes da chamada.</p>
              </div>
              <div className="settings-group">
                {session().browser.outputSelection ? (
                  <DeviceSelect
                    label="Saída"
                    kind="audiooutput"
                    devices={inCall ? media.devices : idleDevices}
                    disabled={inCall && (!controlsEnabled || controlPending)}
                    onChange={onDevice}
                  />
                ) : null}
                <DeviceSelect
                  label="Câmera"
                  kind="videoinput"
                  devices={inCall ? media.devices : idleDevices}
                  disabled={inCall && (!controlsEnabled || controlPending)}
                  onChange={onDevice}
                />
                <Switch
                  className="effect-toggle"
                  label="Desfocar fundo da câmera"
                  checked={media.backgroundBlur}
                  disabled={!media.backgroundBlurSupported || controlPending}
                  onChange={(_, data) => {
                    const enabled = data.checked === true;
                    void runControl("blur de fundo", async () => {
                      await session().setBackgroundBlur(enabled);
                      saveBlurEnabled(enabled);
                    });
                  }}
                />
                {media.backgroundBlurSupported ? (
                  <Field label={`Intensidade do desfoque: ${blurRadius}`}>
                    <Slider
                      min={BLUR_RADIUS_MIN}
                      max={BLUR_RADIUS_MAX}
                      step={1}
                      value={blurRadius}
                      aria-valuetext={`raio ${blurRadius} px`}
                      onChange={(_, data) => {
                        const value = clampBlurRadius(data.value);
                        setBlurRadius(value);
                        try {
                          localStorage.setItem(BLUR_RADIUS_KEY, String(value));
                        } catch {
                          // The choice still holds for this window.
                        }
                        session()
                          .setBackgroundBlurRadius(value)
                          .catch(() => setMediaError("Não foi possível ajustar o desfoque."));
                      }}
                    />
                  </Field>
                ) : null}
                {media.backgroundBlurSupported ? (
                  <p className="hint">O efeito é processado neste aparelho e pode aumentar o uso de bateria.</p>
                ) : (
                  <p className="hint">Este navegador não oferece o processamento necessário para o blur.</p>
                )}
                <Button disabled={inCall && !controlsEnabled} onClick={() => void refreshDevices()}>
                  Atualizar dispositivos
                </Button>
              </div>
              {consent ? (
                <>
                  <div>
                    <h2>Atalhos</h2>
                    <p className="hint">Controle os atalhos globais usados pelo OpenMeet neste computador.</p>
                  </div>
                  {consent}
                </>
              ) : null}
              {browserNotifications.supported() ? (
                <>
                  <div>
                    <h2>Notificações</h2>
                    <p className="hint">Avisos do navegador para menções e mensagens diretas quando esta aba não está na frente.</p>
                  </div>
                  <div className="settings-group">
                    <Switch
                      className="effect-toggle"
                      label="Mostrar notificações do navegador"
                      checked={webNotify}
                      onChange={(_, data) => {
                        if (data.checked !== true) {
                          browserNotifications.disable();
                          setWebNotify(false);
                          void webPush.stop(pushApi);
                          return;
                        }
                        // The permission prompt only ever follows this click.
                        void browserNotifications.enable().then((enabled) => {
                          setWebNotify(enabled);
                          if (enabled) void webPush.sync(pushApi);
                        });
                      }}
                    />
                  </div>
                </>
              ) : null}
              {state.role === "admin" && !__WEB__ ? (
                <>
                  <div>
                    <h2>Usuários da instância</h2>
                  </div>
                  <div className="settings-group">
                    <p className="hint">Por segurança, as contas da instância são gerenciadas pela versão web.</p>
                  </div>
                </>
              ) : null}
              {state.role === "admin" && __WEB__ ? <AccountsPanel model={model} selfId={state.userId} pending={state.pending} /> : null}
              <div>
                <h2>Diagnóstico</h2>
                <p className="hint">Versão e qualidade da conexão, para relatar um problema.</p>
              </div>
              <div className="settings-group">
                <p className="metrics">
                  {browserLabel(session().browser)} · {media.stats.userAgent ?? "user agent indisponível"} · app {media.stats.appVersion ?? "—"}
                </p>
                {inCall && media.stats.available ? (
                  <p className="metrics">
                    perda {media.stats.packetsLost ?? "—"} · jitter {media.stats.jitterMs ?? "—"} ms · RTT {media.stats.rttMs ?? "—"} ms · candidato{" "}
                    {media.stats.candidateType ?? "—"} · saída {media.stats.outboundWidth ?? "—"}x{media.stats.outboundHeight ?? "—"} @{" "}
                    {media.stats.outboundFps ?? "—"} fps · superfície {media.stats.displaySurface ?? "—"}
                  </p>
                ) : (
                  <p className="metrics">{inCall ? "Métricas ainda não disponíveis." : "As métricas aparecem durante uma chamada."}</p>
                )}
                <Switch
                  className="export"
                  label="Autorizar exportação do diagnóstico"
                  checked={exportConsent}
                  onChange={(_, data) => {
                    setExportConsent(data.checked === true);
                  }}
                />
                <Button disabled={!exportConsent} onClick={() => exportDiagnostic()}>
                  Exportar diagnóstico
                </Button>
              </div>
            </div>
          </section>
        ) : null}
        {creating === "server" ? (
          <Dialog open onOpenChange={(_, data) => !data.open && setCreating(null)}>
            <DialogSurface className="" aria-describedby={undefined}>
              <DialogBody>
                <DialogTitle action={<IconAction label="Fechar" icon={<DismissRegular />} onClick={() => setCreating(null)} />}>Adicionar servidor</DialogTitle>
                <DialogContent>
                  <p className="hint">Crie um espaço novo ou entre usando um convite.</p>
                  {state.canCreateServer ? (
                    <form
                      className="modal-section"
                      onSubmit={(event: FormEvent) => {
                        event.preventDefault();
                        void model.createServer(serverName).then(() => {
                          setServerName("");
                          setCreating(null);
                        });
                      }}
                    >
                      <div>
                        <h2>Criar servidor</h2>
                        <p className="hint">Você será o dono e poderá criar salas e convites.</p>
                      </div>
                      <Field label="Nome do servidor">
                        <Input value={serverName} onChange={(_, data) => setServerName(data.value)} maxLength={80} autoFocus />
                      </Field>
                      <Button type="submit" appearance="primary" disabled={state.pending || serverName.trim().length === 0}>
                        Criar servidor
                      </Button>
                    </form>
                  ) : null}
                  <form
                    className="modal-section"
                    onSubmit={(event: FormEvent) => {
                      event.preventDefault();
                      model.offerInvite(pastedInvite);
                      setPastedInvite("");
                      setCreating(null);
                    }}
                  >
                    <div>
                      <h2>Entrar com convite</h2>
                      <p className="hint">Cole o link ou o código recebido.</p>
                    </div>
                    <Field label="Convite">
                      <Input
                        value={pastedInvite}
                        onChange={(_, data) => setPastedInvite(data.value)}
                        placeholder="Link ou código do convite"
                        autoComplete="off"
                        spellCheck={false}
                      />
                    </Field>
                    <Button type="submit" appearance="primary" disabled={state.pending || pastedInvite.trim().length === 0}>
                      Entrar no servidor
                    </Button>
                  </form>
                </DialogContent>
              </DialogBody>
            </DialogSurface>
          </Dialog>
        ) : null}
        {profileOpen && selectedServer && state.serverPresence ? (
          <Dialog open onOpenChange={(_, data) => setProfileOpen(data.open)}>
            <DialogSurface className="profile-modal" aria-describedby={undefined}>
              <DialogBody>
                <DialogTitle action={<IconAction label="Fechar" icon={<DismissRegular />} onClick={() => setProfileOpen(false)} />}>Perfil</DialogTitle>
                <DialogContent>
                  <p className="hint">A foto da conta vale em todos os servidores. Cada servidor pode ter apelido e foto próprios.</p>
                  <section className="modal-section">
                    <h2>Conta</h2>
                    <div className="image-row">
                      <span className="profile-face" aria-hidden="true">
                        <Face origin={state.origin} imageId={state.serverPresence.selfProfile.globalAvatarId} label={state.userLabel ?? "?"} />
                      </span>
                      <div className="image-copy">
                        <strong>{state.userLabel}</strong>
                        <div className="row">
                          <ImagePicker
                            label="Trocar foto"
                            disabled={state.pending}
                            onPick={(image) => void model.setAccountAvatar(image)}
                            onError={setMediaError}
                          />
                          {state.serverPresence.selfProfile.globalAvatarId ? (
                            <Button appearance="subtle" className="danger-text" disabled={state.pending} onClick={() => void model.setAccountAvatar(null)}>
                              Remover
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </section>
                  <section className="modal-section">
                    <div>
                      <h2>Em {selectedServer.name}</h2>
                      <p className="hint">Sem apelido ou foto aqui, vale o perfil da conta.</p>
                    </div>
                    <div className="image-row">
                      <span className="profile-face" aria-hidden="true">
                        <Face
                          origin={state.origin}
                          imageId={state.serverPresence.selfProfile.avatarId ?? state.serverPresence.selfProfile.globalAvatarId}
                          label={state.serverPresence.selfProfile.nickname ?? state.userLabel ?? "?"}
                        />
                      </span>
                      <div className="row">
                        <ImagePicker
                          label="Foto só aqui"
                          disabled={state.pending}
                          onPick={(avatar) => void model.setServerProfile({ avatar })}
                          onError={setMediaError}
                        />
                        {state.serverPresence.selfProfile.avatarId ? (
                          <Button
                            appearance="subtle"
                            className="danger-text"
                            disabled={state.pending}
                            onClick={() => void model.setServerProfile({ avatar: null })}
                          >
                            Remover
                          </Button>
                        ) : null}
                      </div>
                    </div>
                    <form
                      className="nickname-form"
                      onSubmit={(event: FormEvent) => {
                        event.preventDefault();
                        void model.setServerProfile({ nickname: nickname.trim() === "" ? null : nickname });
                      }}
                    >
                      <Field label="Apelido">
                        <Input value={nickname} onChange={(_, data) => setNickname(data.value)} maxLength={80} placeholder={state.userLabel ?? ""} />
                      </Field>
                      <div className="row">
                        <Button
                          type="submit"
                          appearance="primary"
                          disabled={state.pending || nickname.trim() === (state.serverPresence.selfProfile.nickname ?? "")}
                        >
                          Salvar apelido
                        </Button>
                        {state.serverPresence.selfProfile.nickname !== null || state.serverPresence.selfProfile.avatarId !== null ? (
                          <Button
                            appearance="subtle"
                            disabled={state.pending}
                            onClick={() => {
                              setNickname("");
                              void model.setServerProfile({ nickname: null, avatar: null });
                            }}
                          >
                            Usar perfil da conta
                          </Button>
                        ) : null}
                      </div>
                    </form>
                  </section>
                </DialogContent>
              </DialogBody>
            </DialogSurface>
          </Dialog>
        ) : null}
        {serverSettingsOpen && selectedServer && state.serverPresence ? (
          <Dialog open onOpenChange={(_, data) => !data.open && setServerSettingsOpen(false)}>
            <DialogSurface className="server-settings-modal" aria-describedby={undefined}>
              <DialogBody>
                <DialogTitle action={<IconAction label="Fechar" icon={<DismissRegular />} onClick={() => setServerSettingsOpen(false)} />}>
                  Configurações de {selectedServer.name}
                </DialogTitle>
                <DialogContent>
                  <p className="hint">Gerencie convites e a privacidade de presença deste servidor.</p>
                  <section className="modal-section">
                    <div>
                      <h2>Convite</h2>
                      <p className="hint">O link vale por 24 horas e pode ser usado até 10 vezes.</p>
                    </div>
                    {state.createdInvite ? (
                      <div className="invite-out">
                        <Input readOnly value={state.createdInvite} aria-label="Link de convite" onFocus={(event) => event.currentTarget.select()} />
                        <div className="row">
                          <Button
                            appearance="primary"
                            onClick={() =>
                              void navigator.clipboard
                                .writeText(state.createdInvite ?? "")
                                .then(() => setCopied(true))
                                .catch(() => setMediaError("Não foi possível copiar. Selecione o link e copie."))
                            }
                          >
                            {copied ? "Copiado" : "Copiar link"}
                          </Button>
                          <Button
                            appearance="subtle"
                            onClick={() => {
                              setCopied(false);
                              model.clearCreatedInvite();
                            }}
                          >
                            Gerar outro
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        appearance="primary"
                        className="modal-action"
                        disabled={state.pending}
                        onClick={() => {
                          setCopied(false);
                          void model.createInvite();
                        }}
                      >
                        Criar link de convite
                      </Button>
                    )}
                  </section>
                  {selectedServer.role === "owner" ? (
                    <section className="modal-section">
                      <div>
                        <h2>Ícone</h2>
                        <p className="hint">Aparece na barra de servidores para todos os membros. PNG, JPEG ou WebP.</p>
                      </div>
                      <div className="image-row">
                        <span className="profile-face server-face" aria-hidden="true">
                          <Face origin={state.origin} imageId={selectedServer.iconId} label={selectedServer.name} />
                        </span>
                        <ImagePicker
                          label="Escolher imagem"
                          disabled={state.pending}
                          onPick={(image) => void model.setServerIcon(image)}
                          onError={setMediaError}
                        />
                        {selectedServer.iconId ? (
                          <Button appearance="subtle" className="danger-text" disabled={state.pending} onClick={() => void model.setServerIcon(null)}>
                            Remover
                          </Button>
                        ) : null}
                      </div>
                    </section>
                  ) : null}
                  {selectedServer.role === "owner" ? (
                    <section className="modal-section">
                      <div>
                        <h2>Privacidade de presença</h2>
                        <p className="hint">Defina se membros podem ficar invisíveis e quem pode identificá-los.</p>
                      </div>
                      <Switch
                        className="presence-option"
                        label="Permitir modo invisível"
                        checked={state.serverPresence.allowInvisible}
                        onChange={(_, data) => void model.setPresencePolicy(data.checked === true, state.serverPresence?.managersSeeInvisible ?? false)}
                      />
                      <Switch
                        className="presence-option"
                        label="Dono e moderadores podem identificar membros invisíveis"
                        checked={state.serverPresence.managersSeeInvisible}
                        disabled={!state.serverPresence.allowInvisible}
                        onChange={(_, data) => void model.setPresencePolicy(true, data.checked === true)}
                      />
                    </section>
                  ) : null}
                  {selectedServer.role === "owner" ? (
                    <section className="modal-section">
                      <div>
                        <h2>Remover servidor</h2>
                        <p className="hint">Encerra todas as salas e tira o acesso de todos os membros.</p>
                      </div>
                      <div className="row">
                        <Button
                          appearance="secondary"
                          className="danger-text"
                          disabled={state.pending}
                          onClick={() => {
                            setRemoveTarget({ kind: "server", id: selectedServer.id, label: selectedServer.name });
                            setServerSettingsOpen(false);
                          }}
                        >
                          Remover servidor
                        </Button>
                      </div>
                    </section>
                  ) : null}
                </DialogContent>
              </DialogBody>
            </DialogSurface>
          </Dialog>
        ) : null}
        {inCall ? (
          <>
            <header className="call-strip">
              <button
                type="button"
                className={`call-room${browsingAway ? " away" : ""}`}
                disabled={!browsingAway}
                onClick={() => state.activeServerId !== null && void model.selectServer(state.activeServerId)}
                title={browsingAway ? "Voltar ao servidor desta chamada" : undefined}
              >
                <span className="live-dot" aria-hidden="true" />
                {state.activeRoomName ?? "Reunião"}
                {browsingAway ? <span className="hint"> · voltar ao servidor</span> : null}
              </button>
              <p>
                {media.participants.length} na sala
                {elapsedLabel ? ` · ${elapsedLabel}` : ""}
                {reconnectText ? ` · ${reconnectText}` : ""}
              </p>
              {/* Always mounted, so a screen reader hears each change once. */}
              <span className={`call-connection${connection ? ` ${connection.quality}` : ""}`} role="status" title={connection?.detail || undefined}>
                {connection?.label}
                {connection?.detail ? <span className="sr">. {connection.detail}</span> : null}
              </span>
              <IconAction
                className={`call-chat-toggle${callChat ? " on" : ""}`}
                label={callChat ? "Fechar o chat da sala" : "Abrir o chat da sala"}
                icon={<ChatRegular />}
                onClick={() => setCallChat((open) => !open)}
              />
              {layout === "spotlight" ? (
                <Button appearance="subtle" size="small" onClick={() => setFullscreen(true)} disabled={placement.featuredId === null}>
                  Tela cheia
                </Button>
              ) : null}
            </header>
            {/* Always mounted, so a screen reader hears the text when it arrives. */}
            <div className="call-return" role="status">
              {callState ? <p>{callState.text}</p> : null}
            </div>
            {callState?.retry ? (
              <div>
                <Button appearance="primary" disabled={state.pending} onClick={() => void model.rejoinCall()}>
                  Tentar de novo
                </Button>
              </div>
            ) : null}
            {caption ? (
              <p className="sharing">
                {caption}
                {media.screenAudio === "on" ? " com o áudio do PC" : ""}. Para trocar a origem, pare e escolha de novo.
              </p>
            ) : null}
            {media.screenAudio === "missing" ? (
              <p className="error" role="status">
                Esta origem não trouxe o áudio do PC. Só a imagem está sendo compartilhada. No Windows, o som costuma vir ao escolher a tela inteira com a opção
                de áudio marcada no seletor.
              </p>
            ) : null}
            <div className={`call-body${callChat && !isFullscreen ? " with-chat" : ""}`}>
              <CardStage
                cards={cards.map((card) => {
                  const member = callMembers.get(card.identity);
                  return member ? { ...card, label: member.label } : card;
                })}
                origin={state.origin}
                avatarFor={(identity) => callMembers.get(identity)?.avatarId ?? null}
                accountFor={(identity) => callMembers.get(identity)?.globalName ?? null}
                tiles={media.tiles}
                layout={layout}
                gridCapacity={gridCapacity}
                featuredId={placement.featuredId}
                others={placement.others}
                pinnedId={pin}
                speakers={media.speakers}
                deafened={deafened}
                outputVolume={outputVolume / 100}
                fullscreen={isFullscreen}
                levelFor={levelFor}
                onLevel={changeLevel}
                onPin={setPinnedId}
                menuFor={cardMenu}
              />
              {callChat && !isFullscreen && state.activeRoomId !== null ? (
                <aside className="call-chat" aria-label="Chat da sala">
                  <TextRoom
                    model={model}
                    chat={{
                      kind: "room",
                      id: state.activeRoomId,
                      name: state.activeRoomName ?? "sala",
                      closed: null,
                      canPin: activeServer?.role === "owner" || activeServer?.role === "moderator",
                    }}
                    origin={state.origin}
                    userId={state.userId}
                    manager={activeServer?.role === "owner" || activeServer?.role === "moderator"}
                    person={chatPerson}
                    members={state.serverPresence?.members ?? []}
                    subscribe={chatHub.subscribe}
                    banner={
                      state.rooms.find((room) => room.id === state.activeRoomId)?.kind === "temporary" ? (
                        <p className="hint">Sala temporária: o chat é apagado quando ela for encerrada.</p>
                      ) : undefined
                    }
                    onClose={() => setCallChat(false)}
                  />
                </aside>
              ) : null}
            </div>
            <div className={`dock${isFullscreen ? " thin" : ""}`}>
              {media.audioPlayback ? null : (
                <Button
                  appearance="primary"
                  onClick={() =>
                    void session()
                      .startRemoteAudio()
                      .catch((caught: unknown) => setMediaError(mediaActionError("audio", caught)))
                  }
                >
                  Ativar som
                </Button>
              )}
              <span className="ctl-pair">
                <button
                  type="button"
                  className={`ctl${microphoneShown ? "" : " off"}`}
                  aria-label={microphoneShown ? "Desligar microfone" : "Ligar microfone"}
                  title={microphoneShown ? "Microfone ligado" : "Microfone desligado"}
                  disabled={microphoneLocked}
                  onClick={toggleMicrophone}
                >
                  {microphoneShown ? <MicRegular fontSize={22} /> : <MicOffRegular fontSize={22} />}
                </button>
                <DeviceMenu
                  label="Opções de entrada"
                  kinds={[{ kind: "audioinput", label: "Dispositivo de entrada" }]}
                  devices={media.devices}
                  disabled={!controlsEnabled || controlPending}
                  onOpen={setDeviceMenu}
                  onChange={onDevice}
                />
              </span>
              <span className="ctl-pair">
                <button
                  type="button"
                  className={`ctl${deafened ? " off" : ""}`}
                  aria-label="Ensurdecer"
                  aria-pressed={deafened}
                  title={deafened ? "Voltar a ouvir as pessoas neste PC" : "Cortar o som de todos neste PC. O microfone não muda."}
                  onClick={toggleDeafen}
                >
                  {deafened ? <SpeakerMuteRegular fontSize={22} /> : <HeadphonesRegular fontSize={22} />}
                </button>
                {session().browser.outputSelection ? (
                  <DeviceMenu
                    label="Opções de saída"
                    kinds={[{ kind: "audiooutput", label: "Dispositivo de saída" }]}
                    devices={media.devices}
                    disabled={!controlsEnabled || controlPending}
                    onOpen={setDeviceMenu}
                    onChange={onDevice}
                  />
                ) : null}
              </span>
              <span className="ctl-pair">
                <button
                  type="button"
                  className={`ctl${media.camera ? " on" : ""}`}
                  aria-label={media.camera ? "Desligar câmera" : "Ligar câmera"}
                  title={media.camera ? "Câmera ligada" : "Câmera desligada"}
                  disabled={!controlsEnabled || controlPending}
                  onClick={toggleCamera}
                >
                  {media.camera ? <VideoRegular fontSize={22} /> : <VideoOffRegular fontSize={22} />}
                </button>
                <DeviceMenu
                  label="Opções de câmera"
                  kinds={[{ kind: "videoinput", label: "Câmera" }]}
                  devices={media.devices}
                  disabled={!controlsEnabled || controlPending}
                  onOpen={setDeviceMenu}
                  onChange={onDevice}
                />
              </span>
              <span className="ctl-pair">
                <button
                  type="button"
                  className={`ctl${media.screen ? " on" : ""}`}
                  aria-label={media.screen ? "Parar compartilhamento" : "Compartilhar tela"}
                  title={media.screen ? "Parar compartilhamento" : "Compartilhar tela"}
                  aria-pressed={media.screen}
                  disabled={!controlsEnabled || controlPending}
                  onClick={toggleScreen}
                >
                  <ShareScreenStartRegular fontSize={22} />
                </button>
                <Popover positioning="above" withArrow>
                  <PopoverTrigger disableButtonEnhancement>
                    <Button
                      appearance="subtle"
                      size="small"
                      className="device-arrow"
                      aria-label="Opções de compartilhamento"
                      title="Opções de compartilhamento"
                      icon={<ChevronDownRegular />}
                    />
                  </PopoverTrigger>
                  <PopoverSurface className="device-menu">
                    {session().browser.screenAudio ? (
                      <Switch
                        className="share-audio"
                        label="Incluir áudio do PC"
                        title="Pede o som do PC junto com a imagem. Muda na próxima vez que compartilhar."
                        checked={shareAudio}
                        disabled={media.screen}
                        onChange={(_, data) => {
                          const next = data.checked === true;
                          setShareAudio(next);
                          try {
                            localStorage.setItem(SHARE_AUDIO_KEY, next ? "1" : "0");
                          } catch {
                            // The choice still holds for this window.
                          }
                        }}
                      />
                    ) : null}
                    <label className="share-audio" title="Como a tela vai para os outros. Muda na próxima vez que compartilhar.">
                      <select
                        value={screenMode}
                        disabled={media.screen}
                        aria-label="Qualidade da tela"
                        onChange={(event) => {
                          const next: ScreenMode = event.currentTarget.value === "motion" ? "motion" : "detail";
                          setScreenMode(next);
                          try {
                            localStorage.setItem(SCREEN_MODE_KEY, next);
                          } catch {
                            // The choice still holds for this window.
                          }
                        }}
                      >
                        <option value="detail">Texto nítido</option>
                        <option value="motion">Movimento fluido</option>
                      </select>
                    </label>
                  </PopoverSurface>
                </Popover>
              </span>
              <span className="dock-sep" aria-hidden="true" />
              {isFullscreen ? (
                <Button appearance="subtle" onClick={() => setFullscreen(false)}>
                  Sair da tela cheia
                </Button>
              ) : (
                <details
                  className="more"
                  onToggle={(event) => {
                    // "Ouvir minha voz" only lives while the panel is open.
                    if (!event.currentTarget.open && media.voiceMonitor) session().setVoiceMonitor(false);
                  }}
                >
                  <summary className="ctl" aria-label="Mais opções" title="Mais opções">
                    <MoreHorizontalRegular fontSize={22} />
                  </summary>
                  <div className="more-body">
                    <button
                      type="button"
                      className="mobile-close ghost"
                      onClick={(event) => {
                        const menu = event.currentTarget.closest("details");
                        if (menu) {
                          menu.open = false;
                          menu.querySelector("summary")?.focus();
                        }
                      }}
                    >
                      Fechar ajustes
                    </button>
                    <fieldset className="view-controls">
                      <legend>Exibição</legend>
                      <div className="segmented" role="group" aria-label="Layout">
                        <button type="button" aria-pressed={layout === "spotlight"} onClick={() => setLayout("spotlight")}>
                          Destaque
                        </button>
                        <button
                          type="button"
                          aria-pressed={layout === "grid"}
                          onClick={() => {
                            setLayout("grid");
                            setFullscreen(false);
                          }}
                        >
                          Grade
                        </button>
                      </div>
                      {layout === "grid" ? (
                        <div className="segmented" role="group" aria-label="Cards por tela">
                          {(["auto", 4, 9, 16] as const).map((option) => (
                            <button key={option} type="button" aria-pressed={gridCapacity === option} onClick={() => setGridCapacity(option)}>
                              {option === "auto" ? "Auto" : option}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </fieldset>
                    <DeviceSelect label="Entrada" kind="audioinput" devices={media.devices} disabled={!controlsEnabled || controlPending} onChange={onDevice} />
                    <Field label={`Volume de entrada do microfone: ${microphoneVolume}%`}>
                      <Slider
                        min={0}
                        max={200}
                        step={1}
                        value={microphoneVolume}
                        disabled={!controlsEnabled || controlPending}
                        aria-valuetext={`${microphoneVolume}%`}
                        onChange={(_, data) => {
                          const value = data.value;
                          session().setMicrophoneVolume(value / 100);
                          setMicrophoneVolume(value);
                        }}
                      />
                    </Field>
                    <p className="hint">100% mantém o nível original. Acima disso, o som pode distorcer. 0% corta sua voz.</p>
                    <Field label={`Volume de saída da chamada: ${outputVolume}%`}>
                      <Slider
                        min={0}
                        max={100}
                        step={1}
                        value={outputVolume}
                        aria-valuetext={`${outputVolume}%`}
                        onChange={(_, data) => setOutputVolume(data.value)}
                      />
                    </Field>
                    <p className="hint">Ajusta todo o áudio recebido sem apagar o volume individual de cada pessoa.</p>
                    <Switch
                      className="effect-toggle"
                      label="Reduzir ruído do microfone"
                      checked={media.noiseSuppression}
                      onChange={(_, data) => {
                        const next = data.checked === true;
                        try {
                          localStorage.setItem(NOISE_KEY, next ? "1" : "0");
                        } catch {
                          // The choice still holds for this window.
                        }
                        session()
                          .setNoiseSuppression(next)
                          .catch(() => setMediaError("Não foi possível ligar a redução de ruído. Sua voz segue sem ela."));
                      }}
                    />
                    <p className="hint">Tira teclado, ventilador e barulho de fundo, aqui no PC. Usa um pouco mais de processador.</p>
                    <Field label="Efeito de voz">
                      <Select
                        value={media.voiceEffect}
                        disabled={controlPending}
                        onChange={(_, data) => {
                          const value = data.value;
                          if (!isVoiceEffect(value)) return;
                          session()
                            .setVoiceEffect(value)
                            .catch(() => setMediaError("Não foi possível aplicar o efeito de voz. Sua voz segue sem efeito."));
                        }}
                      >
                        {media.voiceEffects.map((effect) => (
                          <option key={effect} value={effect}>
                            {VOICE_EFFECT_LABEL[effect]}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Switch
                      className="effect-toggle"
                      label="Ouvir minha voz"
                      checked={media.voiceMonitor}
                      onChange={(_, data) => session().setVoiceMonitor(data.checked === true)}
                    />
                    <p className="hint">Todos na sala ouvem o efeito. Para se ouvir, use fone: no alto-falante a voz volta para o microfone.</p>
                    {(() => {
                      // ADR 0022: an input of this PC played to the room as its own card.
                      const inputs = media.devices.filter((device) => device.kind === "audioinput");
                      const micId = inputs.find((device) => device.active)?.deviceId ?? null;
                      const chosen = media.radio ? (media.radioDevice ?? "") : radioInput || (inputs.find((device) => !device.active)?.deviceId ?? "");
                      return (
                        <fieldset className="radio-controls">
                          <legend>Rádio</legend>
                          <Field label="Entrada do rádio">
                            <Select
                              value={chosen}
                              disabled={!controlsEnabled || controlPending || inputs.length === 0}
                              onChange={(_, data) => {
                                const value = data.value;
                                setRadioInput(value);
                                if (media.radio) void runControl("rádio", () => session().setRadio(value));
                              }}
                            >
                              {inputs.map((device) => (
                                <option key={device.deviceId} value={device.deviceId}>
                                  {device.label}
                                </option>
                              ))}
                            </Select>
                          </Field>
                          <Button
                            appearance={media.radio ? "primary" : "secondary"}
                            disabled={!controlsEnabled || controlPending || chosen === ""}
                            onClick={() => void runControl("rádio", () => session().setRadio(media.radio ? null : chosen))}
                          >
                            {media.radio ? "Desligar rádio" : "Ligar rádio"}
                          </Button>
                          {chosen !== "" && chosen === micId ? (
                            <p className="hint">Essa é a mesma entrada do microfone: sua voz iria junto com a música.</p>
                          ) : null}
                          <p className="hint">
                            Mande o som do player para um cabo virtual (como o VB-Audio Cable) e escolha-o aqui. Mixagem estéreo também leva a sala de volta e
                            gera eco. O que toca é responsabilidade de quem liga o rádio.
                          </p>
                        </fieldset>
                      );
                    })()}
                    <Button
                      onClick={(event) => {
                        event.currentTarget.closest("details")?.removeAttribute("open");
                        setSettingsOpen(true);
                      }}
                    >
                      Saída, câmera e diagnóstico
                    </Button>
                  </div>
                </details>
              )}
              <span className="dock-sep" aria-hidden="true" />
              <button type="button" className="ctl leave" aria-label="Sair da sala" title="Sair da sala" onClick={leaveCall}>
                <CallEndRegular fontSize={24} />
              </button>
            </div>
          </>
        ) : (
          <div className="idle">
            <p>{state.rooms.length > 0 ? "Escolha uma sala à esquerda para entrar." : "Nenhuma chamada em andamento."}</p>
          </div>
        )}
      </section>
    </main>
  );
}

function roleLabel(role: string): string {
  if (role === "owner") return "dono";
  if (role === "moderator") return "moderador";
  return "participante";
}

function presenceLabel(status: "online" | "away" | "offline" | "invisible", activity: "online" | "away" | null): string {
  if (status === "online") return "online";
  if (status === "away") return "ausente";
  if (status === "invisible") return activity === "away" ? "invisível · ausente" : "invisível";
  return "desconectado";
}

// The small arrow next to mic and headphones, as in Discord: pick the device without opening the call settings.
function DeviceMenu({
  label,
  kinds,
  devices,
  disabled,
  onOpen,
  onChange,
}: {
  label: string;
  kinds: { kind: DeviceKind; label: string }[];
  devices: DeviceOption[];
  disabled: boolean;
  onOpen: (open: boolean) => void;
  onChange: (kind: DeviceKind, deviceId: string) => void;
}) {
  return (
    <Popover positioning="above-end" withArrow onOpenChange={(_, data) => onOpen(data.open)}>
      <PopoverTrigger disableButtonEnhancement>
        <Button appearance="subtle" size="small" className="device-arrow" aria-label={label} title={label} icon={<ChevronDownRegular />} disabled={disabled} />
      </PopoverTrigger>
      <PopoverSurface className="device-menu">
        {kinds.map((item) => (
          <DeviceSelect key={item.kind} label={item.label} kind={item.kind} devices={devices} disabled={disabled} onChange={onChange} />
        ))}
      </PopoverSurface>
    </Popover>
  );
}

function DeviceSelect({
  label,
  kind,
  devices,
  disabled,
  onChange,
}: {
  label: string;
  kind: DeviceKind;
  devices: DeviceOption[];
  disabled: boolean;
  onChange: (kind: DeviceKind, deviceId: string) => void;
}) {
  const options = devices.filter((device) => device.kind === kind);
  const active = options.find((device) => device.active);
  return (
    <Field label={label}>
      <Select
        value={active?.deviceId ?? ""}
        disabled={disabled}
        onChange={(_, data) => {
          onChange(kind, data.value);
        }}
      >
        <option value="">padrão</option>
        {options.map((device) => (
          <option key={device.deviceId} value={device.deviceId}>
            {device.active ? `${device.label} (ativo)` : device.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

function WebInstanceStep({ pending, onRetry }: { pending: boolean; onRetry: () => void }) {
  return (
    <div className="stack">
      <Button appearance="primary" disabled={pending} onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  );
}

function InstanceStep({
  address,
  pending,
  onAddress,
  onConfirm,
}: {
  address: string;
  pending: boolean;
  onAddress: (value: string) => void;
  onConfirm: () => void;
}) {
  return (
    <form
      className="stack"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        onConfirm();
      }}
    >
      <p>A senha só é enviada depois que este endereço confirmar a instância.</p>
      <Field label="Endereço">
        <Input value={address} onChange={(_, data) => onAddress(data.value)} autoComplete="url" spellCheck={false} />
      </Field>
      <Button type="submit" appearance="primary" disabled={pending}>
        Confirmar instância
      </Button>
      {import.meta.env.DEV ? <a href="?poc=1">Prova de mídia</a> : null}
    </form>
  );
}

function AccountStep(props: {
  bootstrapOpen: boolean;
  pending: boolean;
  username: string;
  password: string;
  displayName: string;
  setupToken: string;
  onUsername: (value: string) => void;
  onPassword: (value: string) => void;
  onDisplayName: (value: string) => void;
  onSetupToken: (value: string) => void;
  onSubmit: (mode: "login" | "bootstrap") => void;
  onChange: (() => void) | null;
  googleLogin: boolean;
  googleWaiting: boolean;
  onGoogle: () => void;
  onCancelGoogle: () => void;
}) {
  return (
    <form
      className="stack"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        props.onSubmit(props.bootstrapOpen ? "bootstrap" : "login");
      }}
    >
      {props.bootstrapOpen ? (
        <Field label="Token de instalação">
          <Input value={props.setupToken} onChange={(_, data) => props.onSetupToken(data.value)} autoComplete="off" spellCheck={false} />
        </Field>
      ) : null}
      <Field label="Usuário">
        <Input value={props.username} onChange={(_, data) => props.onUsername(data.value)} autoComplete="username" />
      </Field>
      {props.bootstrapOpen ? (
        <Field label="Nome">
          <Input value={props.displayName} onChange={(_, data) => props.onDisplayName(data.value)} autoComplete="name" />
        </Field>
      ) : null}
      <Field label="Senha">
        <Input
          type="password"
          value={props.password}
          onChange={(_, data) => props.onPassword(data.value)}
          autoComplete={props.bootstrapOpen ? "new-password" : "current-password"}
        />
      </Field>
      <Button type="submit" appearance="primary" disabled={props.pending}>
        {props.bootstrapOpen ? "Criar administrador" : "Entrar"}
      </Button>
      {props.googleLogin && !props.bootstrapOpen ? (
        props.googleWaiting ? (
          <div className="google-wait" role="status">
            <p>Conclua a entrada no navegador que abriu. Esta tela continua sozinha.</p>
            <Button appearance="subtle" onClick={props.onCancelGoogle}>
              Cancelar
            </Button>
          </div>
        ) : (
          <button type="button" className="google" disabled={props.pending} onClick={props.onGoogle}>
            Entrar com Google
          </button>
        )
      ) : null}
      {props.onChange ? <Button onClick={props.onChange}>Trocar instância</Button> : null}
    </form>
  );
}

function InvitePanel(props: {
  offer: ShellSnapshot["inviteOffer"];
  waiting: string | null;
  pending: boolean;
  web: boolean;
  onAccept: () => void;
  onDecline: () => void;
}) {
  // ADR 0014: this page talks only to its own instance. An invite from another one opens at that address.
  if (props.offer && props.web && !props.offer.sameInstance) {
    return (
      <section className="invite-offer" role="alertdialog" aria-labelledby="invite-title">
        <h2 id="invite-title">Convite de outra instância</h2>
        <p>
          O convite é de <strong>{props.offer.host}</strong>. Abra o link do convite no navegador para entrar por esse endereço.
        </p>
        <div className="row">
          <Button appearance="subtle" onClick={props.onDecline}>
            Fechar
          </Button>
        </div>
      </section>
    );
  }
  if (props.offer) {
    return (
      <section className="invite-offer" role="alertdialog" aria-labelledby="invite-title">
        <h2 id="invite-title">Convite para um servidor</h2>
        {props.offer.sameInstance ? (
          <p>
            O convite é desta instância, <strong>{props.offer.host}</strong>. Aceitar coloca você no servidor. Nenhuma sala é aberta.
          </p>
        ) : (
          <p>
            O convite é de outra instância: <strong>{props.offer.host}</strong>. Aceitar sai da conta atual e abre essa instância. Só entre com sua senha se
            você confia nesse endereço.
          </p>
        )}
        <div className="row">
          <Button appearance="primary" disabled={props.pending} onClick={props.onAccept}>
            {props.offer.sameInstance ? "Aceitar convite" : `Abrir ${props.offer.host}`}
          </Button>
          <Button appearance="subtle" onClick={props.onDecline}>
            Recusar
          </Button>
        </div>
      </section>
    );
  }
  if (props.waiting) {
    return <p className="invite-waiting">Entre na conta de {props.waiting} para aceitar o convite.</p>;
  }
  return null;
}
