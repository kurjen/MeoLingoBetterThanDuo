import React, { useState, useEffect, useRef, useMemo } from 'react';
import { TalkingHead } from '@met4citizen/talkinghead';
import { LipsyncDe } from '@met4citizen/talkinghead/modules/lipsync-de.mjs';
import { LipsyncEn } from '@met4citizen/talkinghead/modules/lipsync-en.mjs';
import {
  LipsyncNo,
  buildAudioAlignedWordTimings,
  timeScaleAudioBuffer,
  pcm16ToAudioVisemes
} from './lipsyncNo';
import {
  NorwegianFjordBackdrop,
  CefrLevelIcon,
  PersonaPortrait
} from './LandingVisuals';
import AuthModal from './components/AuthModal';
import { useUserProgress } from './hooks/useUserProgress';
import {
  Flame,
  Heart,
  Infinity as InfinityIcon,
  BookOpen,
  Settings,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Send,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Award,
  Compass,
  Coffee,
  Mountain,
  ShoppingBag,
  Shuffle,
  UserPlus,
  MessageSquare,
  Subtitles,
  Play,
  Pause,
  Gauge,
  Key,
  X,
  Plus,
  Star,
  Ear,
  Languages,
  Wand2,
  Video,
  VideoOff,
  PhoneOff,
  PhoneCall,
  Radio,
  Sparkle,
  Home,
  BarChart3,
  Bookmark,
  MapPin,
  Trophy,
  SlidersHorizontal,
  LogIn,
  LogOut,
  Cloud
} from 'lucide-react';

// ==========================================
// 1. GAMIFICATION LEVELS & PRESET PERSONAS
// ==========================================
const LEVELS = [
  { level: 1, title: 'Turist', minXp: 0, maxXp: 100 },
  { level: 2, title: 'Tilflytter', minXp: 100, maxXp: 250 },
  { level: 3, title: 'Nabo', minXp: 250, maxXp: 450 },
  { level: 4, title: 'Dialektvenn', minXp: 450, maxXp: 700 },
  { level: 5, title: 'Lokalbefolkning', minXp: 700, maxXp: 1200 }
];

const CEFR_LEVELS = [
  {
    code: 'A1',
    label: 'Beginner',
    summary: 'Very short, simple sentences • Slow, clear pace',
    paceLabel: 'Slow & clear',
    paceRate: 0.85,
    voicePaceDirection:
      'Speak slowly, clearly, and gently with brief pauses between phrases so a complete A1 beginner can understand every word.',
    llmInstruction:
      'CEFR A1 (Beginner): Use very short, simple sentences (1-2 short sentences, max 8 words per sentence). Use only basic everyday Norwegian words and present tense. Keep dialect very light and easy to understand (stick mostly to clear forms with at most 1 simple local word). End with a very simple yes/no or 2-option question. Make suggestedHints very short A1 phrases (4-7 words).'
  },
  {
    code: 'A2',
    label: 'Elementary',
    summary: 'Simple everyday sentences • Relaxed pace',
    paceLabel: 'Relaxed',
    paceRate: 0.92,
    voicePaceDirection:
      'Speak at a relaxed, unhurried, clearly articulated conversational pace suitable for an A2 elementary learner.',
    llmInstruction:
      'CEFR A2 (Elementary): Use clear, simple everyday Norwegian (2 short sentences). Stick to familiar topics, simple connectors (og, men, fordi), and light friendly dialect touches. End with a clear, straightforward follow-up question. Make suggestedHints clear A2 sentences (6-10 words).'
  },
  {
    code: 'B1',
    label: 'Intermediate',
    summary: 'Natural daily conversation • Comfortable pace',
    paceLabel: 'Natural',
    paceRate: 1.0,
    voicePaceDirection:
      'Speak at a natural, comfortable everyday conversational pace suitable for a B1 intermediate learner.',
    llmInstruction:
      'CEFR B1 (Intermediate): Speak natural everyday Norwegian (2 sentences) with authentic local dialect expressions, varied tenses, and common colloquial phrasing. End with an engaging open-ended question. Make suggestedHints natural B1 replies.'
  },
  {
    code: 'B2',
    label: 'Upper Int.',
    summary: 'Fluent dialect & idioms • Native pace',
    paceLabel: 'Fluent native',
    paceRate: 1.0,
    voicePaceDirection:
      'Speak fluently at a natural native Norwegian conversational pace with authentic dialect rhythm and connected speech.',
    llmInstruction:
      'CEFR B2 (Upper Intermediate): Speak fluently and expressively in authentic local dialect (2-3 sentences) using natural idioms, nuances, and colloquialisms. Ask a thoughtful follow-up question that encourages expressing opinions or stories. Make suggestedHints rich B2 replies.'
  },
  {
    code: 'C1',
    label: 'Advanced',
    summary: 'Rich dialect, humor & nuance • Lively native pace',
    paceLabel: 'Lively native',
    paceRate: 1.04,
    voicePaceDirection:
      'Speak at a lively, authentic native Norwegian pace with natural dialect cadence, contractions, humor, and effortless conversational flow.',
    llmInstruction:
      'CEFR C1 (Advanced): Speak at full native depth and nuance in rich, authentic local dialect (2-3 sentences) with natural humor, idioms, cultural references, and subtle phrasing. Ask an engaging, nuanced follow-up question. Make suggestedHints sophisticated C1 replies.'
  }
];

const PRESET_PERSONAS = [
  {
    id: 'sander',
    name: 'Sander',
    age: 32,
    job: 'Offshore-arbeider',
    city: 'Stavanger',
    dialectName: 'Stavangersk',
    badge: 'Vestlandet',
    emoji: '👷‍♂️',
    avatarBg: 'from-amber-400 to-orange-500',
    vibe: 'Jordnær, humoristisk og glad i drøs',
    gender: 'M',
    ttsVoice: 'Fenrir',
    ttsStylePrompt:
      'Speak as Sander, a warm, down-to-earth 32-year-old Norwegian man from Stavanger chatting casually with a friend over coffee. Use authentic Stavanger (Vestlandet) Norwegian dialect melody, natural conversational flow, relaxed phrasing, subtle warmth and humor, and smooth connected speech—never stiff, slow, or robotic.',
    talkingHeadPreset: 'avatarsdk',
    rate: 0.98,
    pitch: 0.9,
    description:
      'Jobber to uker på plattform i Nordsjøen og har fire uker fri i Stavanger. Elsker kaffi, surfing på Jæren og en god drøs.',
    signatureWords: ['eg', 'ikkje', 'koss går det?', 'løye', 'jysla', 'drøs'],
    initialGlossary: [
      {
        word: 'Løye',
        dialect: 'Stavangersk',
        bokmal: 'Morsomt / Rart',
        english: 'Funny / Strange',
        example: 'Det var jysla løye å hørra på!'
      },
      {
        word: 'Drøs',
        dialect: 'Stavangersk',
        bokmal: 'Hyggelig småprat',
        english: 'Friendly chat / Banter',
        example: 'Me tar ein kaffi og ein god drøs i byen.'
      }
    ],
    topics: [
      {
        id: 'sander-coffee',
        icon: 'Coffee',
        title: 'Bestille kaffi & klage på regnet',
        subtitle: 'En våt tirsdagsmorgen på kafé i Stavanger sentrum.',
        openingDialect:
          'Hei du! Fytti katta for et ruskevær ute i dag, det regne jo vannrett! Eg måtte bare komma meg inn i varmen. Ka vil du ha å drikka – og koss går det med deg i dag?',
        openingBokmal:
          'Hei du! Fy søren for et ruskevær ute i dag, det regner jo vannrett! Jeg måtte bare komme meg inn i varmen. Hva vil du ha å drikke – og hvordan går det med deg i dag?',
        openingEnglish:
          'Hey there! Man, what wild weather outside today, it’s raining sideways! I just had to get inside in the warmth. What would you like to drink – and how is it going with you today?',
        hints: [
          {
            no: 'Eg vil gjerne ha ein stor svart kaffi, takk! Det går veldig bra.',
            en: 'I would like a large black coffee, thanks! It is going very well.'
          },
          {
            no: 'I dag drikker jeg en cappuccino fordi det er så kaldt ute.',
            en: 'Today I am drinking a cappuccino because it is so cold outside.'
          },
          {
            no: 'Det går fint! Blir man noen gang vant til dette regnet i Stavanger?',
            en: 'It’s going fine! Does one ever get used to this rain in Stavanger?'
          }
        ]
      },
      {
        id: 'sander-hiking',
        icon: 'Mountain',
        title: 'Ny i Norge & turtips til Preikestolen',
        subtitle: 'Forklar hvorfor du flyttet hit og spør om lokale fjellturer.',
        openingDialect:
          'Så kjekt å treffa deg! Eg hørte du nettopp har flytta te Norge. Koffer valgte du akkurat vestlandet, og har du rukket å gå på fjelltur ennå?',
        openingBokmal:
          'Så hyggelig å treffe deg! Jeg hørte du nettopp har flyttet til Norge. Hvorfor valgte du akkurat Vestlandet, og har du rukket å gå på fjelltur ennå?',
        openingEnglish:
          'So nice to meet you! I heard you just moved to Norway. Why did you choose Western Norway specifically, and have you had time to go on a mountain hike yet?',
        hints: [
          {
            no: 'Jeg flyttet hit på grunn av jobben og den vakre naturen.',
            en: 'I moved here because of work and the beautiful nature.'
          },
          {
            no: 'Eg har veldig lyst te å gå opp te Preikestolen i helgå!',
            en: 'I really want to hike up to Preikestolen this weekend!'
          },
          {
            no: 'Har du noen gode tips til en fin tur som ikke er for bratt?',
            en: 'Do you have any good tips for a nice hike that isn’t too steep?'
          }
        ]
      },
      {
        id: 'sander-flea',
        icon: 'ShoppingBag',
        title: 'Prute på et vaffeljern på loppemarked',
        subtitle: 'Forhandle om pris på et brukt dobbelt vaffeljern på Storhaug.',
        openingDialect:
          'Se der ja, du har funne det beste vaffeljernet på heile loppemarkedet! Det steike helt nydelige hjertevafler. Eg tenkte 250 kroner for det – ka seie du te det?',
        openingBokmal:
          'Se der ja, du har funnet det beste vaffeljernet på hele loppemarkedet! Det steker helt nydelige hjertevafler. Jeg tenkte 250 kroner for det – hva sier du til det?',
        openingEnglish:
          'Look at that, you found the best waffle iron at the whole flea market! It bakes gorgeous heart waffles. I was thinking 250 kroner for it – what do you say to that?',
        hints: [
          {
            no: 'Det ser litt gammelt ut. Kan jeg få det for 150 kroner?',
            en: 'It looks a little old. Can I get it for 150 kroner?'
          },
          {
            no: 'Hvis det virker som det skal, kan vi møtes på halvveien og si 200?',
            en: 'If it works properly, can we meet halfway and say 200?'
          },
          {
            no: 'Eg tar det gjerne hvis du slenger med ei god oppskrift på vafler!',
            en: 'I’ll gladly take it if you throw in a good waffle recipe!'
          }
        ]
      },
      {
        id: 'sander-offshore',
        icon: 'Compass',
        title: 'Nysgjerrig på livet i Nordsjøen',
        subtitle: 'Spør Sander hvordan det er å jobbe på oljeplattform.',
        openingDialect:
          'Ah, det e så digg med friperiode nå! Eg kom nettopp i land med helikopteret fra plattformen i går. Har du någen gang lurt på koss det e å jobba midt ute i havet?',
        openingBokmal:
          'Ah, det er så deilig med friperiode nå! Jeg kom nettopp i land med helikopteret fra plattformen i går. Har du noen gang lurt på hvordan det er å jobbe midt ute i havet?',
        openingEnglish:
          'Ah, it is so great being on time off now! I just landed by helicopter from the platform yesterday. Have you ever wondered what it’s like working in the middle of the ocean?',
        hints: [
          {
            no: 'Blir du ikke svimmel når det er store bølger og storm ute på havet?',
            en: 'Don’t you get dizzy when there are big waves and storms out at sea?'
          },
          {
            no: 'Hva pleier du å gjøre når du har fire uker fri hjemme i Stavanger?',
            en: 'What do you usually do when you have four weeks off at home in Stavanger?'
          },
          {
            no: 'Det høres spennende ut, men tolv timers arbeidsdag er ganske lenge!',
            en: 'It sounds exciting, but a twelve-hour workday is quite long!'
          }
        ]
      }
    ]
  },
  {
    id: 'marte',
    name: 'Marte',
    age: 24,
    job: 'NTNU-student',
    city: 'Trondheim',
    dialectName: 'Trøndersk',
    badge: 'Trøndelag',
    emoji: '👩‍🎓',
    avatarBg: 'from-emerald-400 to-teal-600',
    vibe: 'Energisk, vennlig og sosial',
    gender: 'F',
    ttsVoice: 'Aoede',
    ttsStylePrompt:
      'Speak as Marte, a warm, friendly, energetic 24-year-old Norwegian woman and university student from Trondheim chatting over coffee. Use a natural female voice with authentic Trondheim (Trøndersk) Norwegian dialect melody, lively conversational rhythm, and smooth connected speech—never stiff, slow, or robotic.',
    talkingHeadPreset: 'avaturn',
    rate: 1.0,
    pitch: 1.08,
    description:
      'Studerer marin teknikk i Trondheim og jobber frivillig på Studentersamfundet. Bruker ekte trøndersk med apokope og «æ» og «itj».',
    signatureWords: ['æ', 'itj', 'korsn', 'bærre', 'artig', 'sjø'],
    initialGlossary: [
      {
        word: 'Itj',
        dialect: 'Trøndersk',
        bokmal: 'Ikke',
        english: 'Not',
        example: 'Æ veit itj helt ka æ ska gjør i kveld.'
      },
      {
        word: 'Sjø',
        dialect: 'Trøndersk',
        bokmal: 'Skjønner du (bekreftende sluttord)',
        english: 'You see / You know (sentence-final tag)',
        example: 'Det går helt fint det, sjø!'
      }
    ],
    topics: [
      {
        id: 'marte-coffee',
        icon: 'Coffee',
        title: 'Lesepause på Bakklandet',
        subtitle: 'Ta en kaffe ved Nidelva og diskuter det skiftende trønderværet.',
        openingDialect:
          'Hei! Så trivelig at du ville ta en kaffe med mæ på Bakklandet. Det snødde i morges og no skin sola, helt typisk Trondheim sjø! Korsn går det med norskøvinga di om dagen?',
        openingBokmal:
          'Hei! Så trivelig at du ville ta en kaffe med meg på Bakklandet. Det snødde i morges og nå skinner solen, helt typisk Trondheim skjønner du! Hvordan går det med norskøvingen din om dagen?',
        openingEnglish:
          'Hi! So nice that you wanted to grab a coffee with me at Bakklandet. It snowed this morning and now the sun is shining, totally typical Trondheim you know! How is your Norwegian practice going these days?',
        hints: [
          {
            no: 'Det går bra! Jeg øver hver dag og lærer mange nye ord.',
            en: 'It is going well! I practice every day and learn many new words.'
          },
          {
            no: 'Æ prøve å forstå trøndersk, men det går litt fort av og til!',
            en: 'I am trying to understand Trøndersk, but it goes a bit fast sometimes!'
          },
          {
            no: 'I dag vil jeg gjerne spise en kanelbolle ved siden av kaffen.',
            en: 'Today I would really like to eat a cinnamon bun alongside the coffee.'
          }
        ]
      },
      {
        id: 'marte-hiking',
        icon: 'Mountain',
        title: 'Søndagstur i Bymarka & vafler',
        subtitle: 'Planlegg en skogstur til Grønlia med Marte.',
        openingDialect:
          'Du, på søndag tenkte æ å gå en tur innover Bymarka for å kjøp nystekte vafla på ei skistue. Har du prøvd å gå på tur i skogen her i Norge ennå, eller ka like du å gjør i helgan?',
        openingBokmal:
          'Du, på søndag tenkte jeg å gå en tur innover Bymarka for å kjøpe nystekte vafler på en skistue. Har du prøvd å gå på tur i skogen her i Norge ennå, eller hva liker du å gjøre i helgene?',
        openingEnglish:
          'Hey, on Sunday I was thinking of walking into Bymarka to buy freshly made waffles at a woodland cabin. Have you tried hiking in the forest here in Norway yet, or what do you like doing on weekends?',
        hints: [
          {
            no: 'Jeg blir veldig gjerne med på tur hvis vi kan spise vafler!',
            en: 'I would love to join the hike if we can eat waffles!'
          },
          {
            no: 'Trenger jeg gode fjellsko, eller holder det med vanlige joggesko?',
            en: 'Do I need good hiking boots, or are regular sneakers enough?'
          },
          {
            no: 'I helgene liker jeg å slappe av og utforske nye steder i byen.',
            en: 'On weekends I like to relax and explore new places in town.'
          }
        ]
      },
      {
        id: 'marte-flea',
        icon: 'ShoppingBag',
        title: 'Bruktmarked for studenter',
        subtitle: 'Prut på et vaffeljern og en sykkel til studenthybelen.',
        openingDialect:
          'Velkommen te bruktmarkedet våres! Æ selg unna litt ting fra kollektivet. Dette vaffeljernet her funke som bærre det, og du kan få det for 200 krona. Ka trur du?',
        openingBokmal:
          'Velkommen til bruktmarkedet vårt! Jeg selger unna litt ting fra kollektivet. Dette vaffeljernet her fungerer som bare det, og du kan få det for 200 kroner. Hva tror du?',
        openingEnglish:
          'Welcome to our second-hand market! I’m selling off some things from our student flat. This waffle iron works like a charm, and you can have it for 200 kroner. What do you think?',
        hints: [
          {
            no: 'Jeg har studentbudsjett, så kan jeg få det for 120 kroner?',
            en: 'I am on a student budget, so can I get it for 120 kroner?'
          },
          {
            no: 'Det er en avtale! Jeg elsker å lage vafler til frokost.',
            en: 'That is a deal! I love making waffles for breakfast.'
          },
          {
            no: 'Selger du også en billig sykkel som jeg kan bruke i byen?',
            en: 'Are you also selling a cheap bicycle that I can use in town?'
          }
        ]
      },
      {
        id: 'marte-samfundet',
        icon: 'Compass',
        title: 'Konsertkveld på Samfundet',
        subtitle: 'Snakk om norsk musikk og studentliv i det runde røde huset.',
        openingDialect:
          'I kveld e det konsert i Storsalen på Samfundet, det bli kjempeartig! Høre du nåkka på norsk musikk for å lær språket, eller ka slags musikk like du best?',
        openingBokmal:
          'I kveld er det konsert i Storsalen på Samfundet, det blir kjempegøy! Hører du noe på norsk musikk for å lære språket, eller hva slags musikk liker du best?',
        openingEnglish:
          'Tonight there is a concert in the Great Hall at Samfundet, it’ll be super fun! Do you listen to any Norwegian music to learn the language, or what kind of music do you like best?',
        hints: [
          {
            no: 'Jeg hører litt på norske sanger for å bli bedre til å forstå uttalen.',
            en: 'I listen to some Norwegian songs to get better at understanding pronunciation.'
          },
          {
            no: 'Har du noen gode norske band eller artister du kan anbefale?',
            en: 'Do you have any good Norwegian bands or artists you can recommend?'
          },
          {
            no: 'Jeg liker veldig godt pop og rock når jeg er på konsert!',
            en: 'I really like pop and rock when I am at a concert!'
          }
        ]
      }
    ]
  }
];

// ==========================================
// 2. AUDIO, LIVE API & TTS UTILITIES
// ==========================================
function encodeBase64(bytes) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function decodeBase64(base64) {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeLivePcmAudioData(data, ctx, sampleRate = 24000, numChannels = 1) {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

function createLivePcmBlob(float32Data) {
  const l = float32Data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    const s = Math.max(-1, Math.min(1, float32Data[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return {
    data: encodeBase64(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000'
  };
}

function base64ToArrayBuffer(base64) {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

// TalkingHead 3D realistic avatar presets (from met4citizen/TalkingHead)
const TALKINGHEAD_PRESETS = {
  avatarsdk: {
    url: '/avatars/avatarsdk.glb',
    body: 'M',
    avatarMood: 'happy',
    lipsyncLang: 'no',
    retarget: {
      Neck: { z: -0.01, rx: -0.15 },
      Neck1: { z: -0.01, rx: -0.15 },
      Neck2: { z: -0.01, rx: -0.15 },
      LeftShoulder: { rz: -0.3 },
      RightShoulder: { rz: 0.3 },
      scaleToEyesLevel: 1.0,
      origin: { y: -0.1 }
    },
    baseline: {
      headRotateX: -0.04,
      eyeBlinkLeft: 0.05,
      eyeBlinkRight: 0.05
    }
  },
  avaturn: {
    url: '/avatars/avaturn.glb',
    body: 'F',
    avatarMood: 'happy',
    lipsyncLang: 'no',
    retarget: {
      Hips: { y: 0.03 },
      Spine: { y: 0.02 },
      Spine1: { y: 0.02, z: 0.01 },
      Spine2: { y: 0.02, z: 0.01 },
      Neck: { z: 0.02, y: 0.01 },
      Head: { z: 0.02 },
      LeftShoulder: { rx: -0.5 },
      RightShoulder: { rx: -0.5 },
      scaleToHipsLevel: 1.0
    },
    baseline: {
      headRotateX: -0.05,
      eyeBlinkLeft: 0.15,
      eyeBlinkRight: 0.15
    }
  },
  brunette: {
    url: '/avatars/brunette.glb',
    body: 'F',
    avatarMood: 'happy',
    lipsyncLang: 'no'
  }
};

// Distribute word start times and durations proportionally across a speech duration (ms)
function buildWordTimings(text, totalDurationMs) {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return { words: [], wtimes: [], wdurations: [] };
  const weights = words.map((w) => Math.max(2, w.replace(/[^a-zA-ZæøåÆØÅ0-9]/g, '').length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const wtimes = [];
  const wdurations = [];
  let cursor = 0;
  for (let i = 0; i < words.length; i++) {
    const dur = Math.max(90, Math.round((weights[i] / totalWeight) * totalDurationMs));
    wtimes.push(Math.round(cursor));
    wdurations.push(dur);
    cursor += dur;
  }
  return { words, wtimes, wdurations };
}

// Create a silent AudioBuffer so TalkingHead can animate viseme lip-sync alongside browser speechSynthesis
function createSilentAudioBuffer(ctx, durationSec) {
  const sampleRate = ctx?.sampleRate || 22050;
  const length = Math.max(1, Math.round(sampleRate * Math.max(0.2, durationSec)));
  return ctx.createBuffer(1, length, sampleRate);
}

// Pick the clearest, most natural gender-matched Norwegian voice available in the browser
function pickBestNorwegianVoice(voices, gender = 'F') {
  if (!voices || voices.length === 0) return { voice: null, genderMatched: false };
  const maleHints = [
    'finn',
    'henrik',
    'martin',
    'oskar',
    'erik',
    'jonas',
    'lars',
    'olav',
    'tor',
    'male',
    'mann'
  ];
  const femaleHints = [
    'pernille',
    'iselin',
    'nora',
    'ingrid',
    'liv',
    'sofie',
    'astrid',
    'maja',
    'anna',
    'female',
    'kvinne'
  ];
  const wantMale = gender === 'M';

  const scoreVoice = (v) => {
    const lang = (v.lang || '').toLowerCase();
    const name = (v.name || '').toLowerCase();
    let score = 0;
    if (lang === 'nb-no' || lang === 'no-no') score += 100;
    else if (lang.startsWith('nb') || lang.startsWith('no') || lang.startsWith('nn')) score += 80;
    else if (lang.startsWith('da') || lang.startsWith('sv')) score += 20;
    else return { score: -1, genderMatched: false };

    const isMaleVoice = maleHints.some((h) => name.includes(h));
    const isFemaleVoice = femaleHints.some((h) => name.includes(h));
    let genderMatched = false;

    if (wantMale && isMaleVoice) {
      score += 90;
      genderMatched = true;
    } else if (!wantMale && isFemaleVoice) {
      score += 90;
      genderMatched = true;
    } else if ((wantMale && isFemaleVoice) || (!wantMale && isMaleVoice)) {
      score -= 45;
    }

    if (name.includes('natural')) score += 45;
    if (name.includes('online')) score += 35;
    if (name.includes('neural')) score += 35;
    if (name.includes('google')) score += 30;
    if (!v.localService) score += 15;
    return { score, genderMatched };
  };

  let best = null;
  let bestScore = -999;
  let bestGenderMatched = false;
  for (const v of voices) {
    const { score, genderMatched } = scoreVoice(v);
    if (score > bestScore) {
      bestScore = score;
      best = v;
      bestGenderMatched = genderMatched;
    }
  }
  return {
    voice: best || voices.find((v) => v.default) || voices[0],
    genderMatched: bestGenderMatched
  };
}

// ==========================================
// 2B. AUDIO-REACTIVE LIP-SYNC VIDEO AVATAR COMPONENT
// ==========================================
function LivePersonaAvatar({ persona, mouthOpenness, isSpeaking, isListening }) {
  const [blink, setBlink] = useState(false);

  // Natural blinking loop
  useEffect(() => {
    let timeoutId;
    const scheduleBlink = () => {
      const nextBlinkIn = 2200 + Math.random() * 2800;
      timeoutId = setTimeout(() => {
        setBlink(true);
        setTimeout(() => {
          setBlink(false);
          scheduleBlink();
        }, 140);
      }, nextBlinkIn);
    };
    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // Character appearance customization by persona
  const styleMap = {
    sander: {
      skin: '#F6C7A6',
      hair: '#D97706',
      shirt: '#EA580C',
      hat: true,
      beard: true,
      glasses: false,
      bgAccent: 'from-amber-900/60 via-slate-900 to-orange-950/70'
    },
    marte: {
      skin: '#FAD4BD',
      hair: '#78350F',
      shirt: '#0D9488',
      hat: false,
      beard: false,
      glasses: true,
      bgAccent: 'from-emerald-900/60 via-slate-900 to-teal-950/70'
    },
    einar: {
      skin: '#F1BE9E',
      hair: '#CBD5E1',
      shirt: '#1D4ED8',
      hat: true,
      beard: true,
      glasses: false,
      bgAccent: 'from-sky-900/60 via-slate-900 to-blue-950/70'
    },
    maja: {
      skin: '#F8D1B8',
      hair: '#1E293B',
      shirt: '#4F46E5',
      hat: false,
      beard: false,
      glasses: true,
      bgAccent: 'from-indigo-900/60 via-slate-900 to-violet-950/70'
    }
  };

  const look = styleMap[persona.id] || styleMap.sander;
  const clampedMouth = Math.min(1, Math.max(0, mouthOpenness));
  const headTilt = isSpeaking
    ? Math.sin(clampedMouth * Math.PI) * 2.5
    : isListening
    ? -2
    : 0;
  const headBobY = isSpeaking ? -clampedMouth * 4 : 0;

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center bg-gradient-to-br ${look.bgAccent} overflow-hidden select-none`}
    >
      {/* Ambient Studio Glow */}
      <div
        className={`absolute w-72 h-72 rounded-full blur-3xl transition-all duration-300 ${
          isSpeaking
            ? 'bg-emerald-400/25 scale-110'
            : isListening
            ? 'bg-sky-400/20 scale-105'
            : 'bg-white/5 scale-95'
        }`}
      />

      {/* Animated SVG Portrait with Real-Time Audio Lip-Sync */}
      <svg
        viewBox="0 0 260 280"
        className="w-64 h-64 sm:w-80 sm:h-80 drop-shadow-2xl transition-transform duration-100"
        style={{
          transform: `translateY(${headBobY}px) rotate(${headTilt}deg)`
        }}
      >
        {/* Shoulders / Sweater */}
        <path
          d="M 45 275 C 50 218, 90 202, 130 202 C 170 202, 210 218, 215 275 Z"
          fill={look.shirt}
        />
        <path
          d="M 102 202 L 130 232 L 158 202"
          fill="none"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Neck */}
        <rect x="112" y="168" width="36" height="42" rx="14" fill={look.skin} />

        {/* Back Hair for Long Hair Personas */}
        {!look.beard && (
          <path
            d="M 68 110 C 62 175, 72 215, 86 225 L 174 225 C 188 215, 198 175, 192 110 Z"
            fill={look.hair}
          />
        )}

        {/* Ears */}
        <circle cx="72" cy="128" r="12" fill={look.skin} />
        <circle cx="188" cy="128" r="12" fill={look.skin} />

        {/* Face Base */}
        <rect
          x="74"
          y="64"
          width="112"
          height="122"
          rx="52"
          fill={look.skin}
        />

        {/* Rosy Cheeks */}
        <ellipse cx="95" cy="138" rx="10" ry="6" fill="#F43F5E" opacity="0.2" />
        <ellipse cx="165" cy="138" rx="10" ry="6" fill="#F43F5E" opacity="0.2" />

        {/* Beard (Sander / Einar) */}
        {look.beard && (
          <path
            d="M 76 130 C 76 172, 102 190, 130 190 C 158 190, 184 172, 184 130 C 174 142, 154 146, 130 146 C 106 146, 86 142, 76 130 Z"
            fill={look.hair}
            opacity="0.92"
          />
        )}

        {/* Eyebrows (Lift slightly when speaking or listening) */}
        <path
          d={`M 92 ${102 - clampedMouth * 4} Q 104 ${96 - clampedMouth * 5} 115 ${
            102 - clampedMouth * 4
          }`}
          fill="none"
          stroke={look.hair}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d={`M 145 ${102 - clampedMouth * 4} Q 156 ${96 - clampedMouth * 5} 168 ${
            102 - clampedMouth * 4
          }`}
          fill="none"
          stroke={look.hair}
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Eyes (With Natural Blinking) */}
        {blink ? (
          <>
            <path
              d="M 94 116 Q 104 122 114 116"
              fill="none"
              stroke="#1E293B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 146 116 Q 156 122 166 116"
              fill="none"
              stroke="#1E293B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="104" cy="116" r="7" fill="#1E293B" />
            <circle cx="106" cy="113.5" r="2.3" fill="#FFFFFF" />
            <circle cx="156" cy="116" r="7" fill="#1E293B" />
            <circle cx="158" cy="113.5" r="2.3" fill="#FFFFFF" />
          </>
        )}

        {/* Optional Glasses */}
        {look.glasses && (
          <g stroke="#334155" strokeWidth="3" fill="rgba(255,255,255,0.12)">
            <rect x="86" y="104" width="36" height="24" rx="8" />
            <rect x="138" y="104" width="36" height="24" rx="8" />
            <line x1="122" y1="115" x2="138" y2="115" />
          </g>
        )}

        {/* Nose */}
        <path
          d="M 130 118 L 126 134 L 134 136"
          fill="none"
          stroke="rgba(120,53,15,0.35)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Audio-Reactive Lip-Sync Mouth */}
        {clampedMouth < 0.08 ? (
          /* Friendly Closed Smile */
          <path
            d="M 114 154 Q 130 165 146 154"
            fill="none"
            stroke="#7F1D1D"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ) : (
          /* Dynamic Open Mouth Viseme Driven by Real-Time Audio Amplitude */
          <g>
            <ellipse
              cx="130"
              cy="156"
              rx={11 + clampedMouth * 7}
              ry={4 + clampedMouth * 13}
              fill="#7F1D1D"
            />
            {/* Upper Teeth Hint */}
            {clampedMouth > 0.25 && (
              <rect
                x={121 - clampedMouth * 3}
                y={152 - clampedMouth * 5}
                width={18 + clampedMouth * 6}
                height="4"
                rx="2"
                fill="#FFFFFF"
              />
            )}
            {/* Tongue Hint */}
            {clampedMouth > 0.45 && (
              <ellipse
                cx="130"
                cy={161 + clampedMouth * 4}
                rx={7 + clampedMouth * 3}
                ry={3 + clampedMouth * 3}
                fill="#FB7185"
              />
            )}
          </g>
        )}

        {/* Hair / Beanie Hat */}
        {look.hat ? (
          <g>
            <path
              d="M 68 95 C 68 42, 192 42, 192 95 Z"
              fill={persona.id === 'einar' ? '#0284C7' : '#D97706'}
            />
            <rect
              x="64"
              y="84"
              width="132"
              height="18"
              rx="9"
              fill={persona.id === 'einar' ? '#0369A1' : '#B45309'}
            />
          </g>
        ) : (
          <path
            d="M 72 104 C 72 52, 188 52, 188 104 C 172 78, 132 76, 112 92 C 95 82, 80 90, 72 104 Z"
            fill={look.hair}
          />
        )}
      </svg>
    </div>
  );
}

// Play a subtle tactile click/chime so user immediately knows AudioContext is unlocked
function playUiClickTone(ctx, freq = 520) {
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.065);
  } catch (e) {
    // Ignore audio context state errors
  }
}

// Expressive Web Audio syllabic voice fallback if both Gemini TTS and OS voices are unavailable
function playSyllabicVoiceFallback(ctx, text, rate = 1.0, pitchScale = 1.0, onWord, onEnd) {
  const words = text.split(/\s+/).filter(Boolean);
  const msPerWord = Math.round(290 / rate);
  let currentWord = 0;
  let cancelled = false;

  const baseFreq = 145 * pitchScale;

  const triggerWordTone = (word, idx) => {
    if (cancelled || !ctx) return;
    try {
      const now = ctx.currentTime;
      const dur = Math.min(0.26, Math.max(0.12, word.length * 0.032)) / rate;
      const osc = ctx.createOscillator();
      const formant = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      // Norwegian pitch accent rises at the end of phrases/questions
      const isQuestion = word.includes('?');
      const wordPitch =
        baseFreq + ((idx % 4) * 14 - 10) + (isQuestion ? 35 : 0);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(wordPitch, now);
      osc.frequency.linearRampToValueAtTime(
        isQuestion ? wordPitch * 1.22 : wordPitch * 0.94,
        now + dur
      );

      formant.type = 'triangle';
      formant.frequency.setValueAtTime(wordPitch * 2.0, now);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(680, now);
      filter.Q.setValueAtTime(2.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(filter);
      formant.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      formant.start(now);
      osc.stop(now + dur + 0.01);
      formant.stop(now + dur + 0.01);
    } catch (e) {
      // Ignore oscillator errors
    }
  };

  if (words.length > 0) {
    onWord(0);
    triggerWordTone(words[0], 0);
  }

  const intervalId = setInterval(() => {
    currentWord += 1;
    if (currentWord < words.length) {
      onWord(currentWord);
      triggerWordTone(words[currentWord], currentWord);
    } else {
      clearInterval(intervalId);
      if (!cancelled) onEnd();
    }
  }, msPerWord);

  return () => {
    cancelled = true;
    clearInterval(intervalId);
  };
}

// ==========================================
// 3. INTELLIGENT LOCAL NORWEGIAN GRAMMAR & DIALECT ENGINE
//    (Used as instant fallback or when offline/no API key)
// ==========================================
function evaluateNorwegianTurnLocally(userText, persona, topic, turnCount) {
  const raw = userText.trim();
  const lower = raw.toLowerCase();
  const words = raw.split(/\s+/).filter(Boolean);

  let score = 86;
  let grammarCorrection = raw;
  let explanation =
    'Flott setning! God flyt og naturlig ordstilling på norsk.';

  // 1. Check V2 Word Order Inversion after time/place frontings
  const v2Starters = [
    { prefix: 'i dag ', verbFixes: ['jeg ', 'eg ', 'æ ', 'vi ', 'du '] },
    { prefix: 'i går ', verbFixes: ['jeg ', 'eg ', 'æ ', 'vi '] },
    { prefix: 'nå ', verbFixes: ['jeg ', 'eg ', 'æ ', 'vi '] },
    { prefix: 'på fredager ', verbFixes: ['jeg ', 'eg ', 'æ '] },
    { prefix: 'her ', verbFixes: ['jeg ', 'eg ', 'æ '] },
    { prefix: 'i morgen ', verbFixes: ['jeg ', 'eg ', 'æ ', 'vi '] }
  ];

  let foundV2Issue = false;
  for (const rule of v2Starters) {
    if (lower.startsWith(rule.prefix)) {
      const rest = raw.slice(rule.prefix.length).trim();
      const restLower = rest.toLowerCase();
      for (const pron of rule.verbFixes) {
        if (restLower.startsWith(pron)) {
          // E.g. "I dag jeg drikker kaffe" -> "I dag drikker jeg kaffe"
          const afterPron = rest.slice(pron.length).trim();
          const afterWords = afterPron.split(/\s+/);
          if (afterWords.length >= 1) {
            const firstVerb = afterWords[0];
            const remaining = afterWords.slice(1).join(' ');
            const starterCap =
              raw.slice(0, rule.prefix.length).trim();
            const pronClean = pron.trim().toLowerCase();
            grammarCorrection = `${starterCap} ${firstVerb} ${pronClean}${remaining ? ' ' + remaining : ''}`;
            score = 72;
            explanation =
              'Husk V2-regelen på norsk: Når setningen starter med tid eller sted (f.eks. «I dag»), må verbet stå på plass nr. 2 før subjektet!';
            foundV2Issue = true;
            break;
          }
        }
      }
    }
    if (foundV2Issue) break;
  }

  // 2. Check common gender / article mistakes if no V2 issue
  if (!foundV2Issue) {
    if (lower.includes('en hus')) {
      grammarCorrection = raw.replace(/en hus/gi, 'et hus');
      score = 76;
      explanation =
        'Substantivet «hus» er intetkjønn på norsk, så det heter «et hus» (og «huset» i bestemt form).';
    } else if (lower.includes('et kaffe') || lower.includes('ei kaffe')) {
      grammarCorrection = raw.replace(/(et|ei) kaffe/gi, 'en kaffe');
      score = 78;
      explanation =
        '«Kaffe» er hankjønn på norsk, så vi sier «en kaffe» (eller «ein kaffi» på dialekt).';
    } else if (lower.includes('jeg er enig med du')) {
      grammarCorrection = raw.replace(/enig med du/gi, 'enig med deg');
      score = 75;
      explanation =
        'Etter preposisjonen «med» må vi bruke objektsformen «deg» i stedet for «du».';
    } else if (words.length <= 2) {
      score = 68;
      explanation =
        'Kort og greit svar! Prøv gjerne å bygge en hel setning med verb for å få enda mer uttelling.';
    } else if (
      lower.includes('eg ') ||
      lower.includes('ikkje') ||
      lower.includes('æ ') ||
      lower.includes('itj') ||
      lower.includes('løye') ||
      lower.includes('digg')
    ) {
      score = 96;
      explanation =
        'Imponerende! Du bruker både riktig grammatikk og autentiske dialektuttrykk!';
    } else {
      score = 91;
      explanation =
        'Kjempebra norsk! Setningsoppbyggingen og ordvalget ditt sitter som et skudd.';
    }
  }

  // Convert grammarCorrection into active Persona's Dialect ("How My Dialect Says It")
  let dialectVersion = grammarCorrection;
  if (persona.id === 'sander' || persona.dialectName.toLowerCase().includes('stavanger')) {
    dialectVersion = dialectVersion
      .replace(/\bJeg\b/g, 'Eg')
      .replace(/\bjeg\b/g, 'eg')
      .replace(/\bikke\b/gi, 'ikkje')
      .replace(/\bkaffe\b/gi, 'kaffi')
      .replace(/\ben\b/g, 'ein')
      .replace(/\bEn\b/g, 'Ein')
      .replace(/\bmorsomt\b/gi, 'løye')
      .replace(/\bveldig\b/gi, 'jysla')
      .replace(/\bhvordan\b/gi, 'koss')
      .replace(/\bhvorfor\b/gi, 'koffer');
  } else if (persona.id === 'marte' || persona.dialectName.toLowerCase().includes('trønder')) {
    dialectVersion = dialectVersion
      .replace(/\bJeg\b/g, 'Æ')
      .replace(/\bjeg\b/g, 'æ')
      .replace(/\bmeg\b/gi, 'mæ')
      .replace(/\bdeg\b/gi, 'dæ')
      .replace(/\bikke\b/gi, 'itj')
      .replace(/\bbare\b/gi, 'bærre')
      .replace(/\bhvordan\b/gi, 'korsn')
      .replace(/\bmorsomt\b/gi, 'artig');
  } else if (persona.id === 'einar' || persona.dialectName.toLowerCase().includes('nord')) {
    dialectVersion = dialectVersion
      .replace(/\bJeg\b/g, 'Æ')
      .replace(/\bjeg\b/g, 'æ')
      .replace(/\bmeg\b/gi, 'mæ')
      .replace(/\bdeg\b/gi, 'dæ')
      .replace(/\bikke\b/gi, 'ikkje')
      .replace(/\bhvordan\b/gi, 'korsen')
      .replace(/\bveldig\b/gi, 'peise')
      .replace(/\bmorsomt\b/gi, 'artig');
  } else {
    // Oslo / Østnorsk
    dialectVersion = dialectVersion
      .replace(/\bveldig bra\b/gi, 'sykt digg')
      .replace(/\bveldig\b/gi, 'sykt');
    if (!dialectVersion.toLowerCase().includes('ass') && dialectVersion.length > 18) {
      dialectVersion = dialectVersion.replace(/[.!]*$/, ' ass!');
    }
  }

  const xpEarned = score >= 85 ? 25 : score >= 70 ? 20 : 12;

  // Contextual Persona Replies & Unlocked Slang by Persona + Turn
  const dialectReplies = {
    sander: [
      {
        reply:
          'Haha, det har du heilt rett i! Her i Stavanger seie me at det ikkje finnes dårlig vær, bare dårlige klær – men av og te e det jo jysla surt likevel. Pleier du å væra mye ute i naturen, eller trives du best inne med ein varm kaffi?',
        bokmal:
          'Haha, det har du helt rett i! Her i Stavanger sier vi at det ikke finnes dårlig vær, bare dårlige klær – men av og til er det jo veldig surt likevel. Pleier du å være mye ute i naturen, eller trives du best inne med en varm kaffe?',
        english:
          'Haha, you are completely right about that! Here in Stavanger we say there is no bad weather, only bad clothing – though sometimes it’s super miserable anyway. Do you usually spend a lot of time outdoors in nature, or do you prefer being inside with a warm coffee?',
        slang: {
          word: 'Jysla',
          dialect: 'Stavangersk',
          bokmal: 'Veldig / Enormt',
          english: 'Very / Extremely',
          example: 'Det var jysla god kaffi!'
        },
        hints: [
          {
            no: 'Jeg liker å gå tur i skogen, men når det stormer sitter jeg inne.',
            en: 'I like walking in the forest, but when it storms I sit inside.'
          },
          {
            no: 'Eg trives best inne på kafé med ein god kopp kaffi!',
            en: 'I prefer being inside at a café with a good cup of coffee!'
          },
          {
            no: 'I helgen skal jeg faktisk prøve å gå en lang fjelltur.',
            en: 'This weekend I am actually going to try going on a long mountain hike.'
          }
        ]
      },
      {
        reply:
          'Det høres jo heilt konge ut! Du snakke jo imponerande bra norsk allerede, det må eg sei. Hvis me skal finna på någe løye i helgå her i Rogaland, ka hadde du hatt mest lyst te å oppleva?',
        bokmal:
          'Det høres jo helt konge ut! Du snakker jo imponerende bra norsk allerede, det må jeg si. Hvis vi skal finne på noe morsomt i helgen her i Rogaland, hva hadde du hatt mest lyst til å oppleve?',
        english:
          'That sounds totally awesome! You already speak impressively good Norwegian, I must say. If we are going to do something fun this weekend here in Rogaland, what would you most like to experience?',
        slang: {
          word: 'Heilt konge',
          dialect: 'Stavangersk / Norsk slang',
          bokmal: 'Helt fantastisk',
          english: 'Totally awesome / King-level',
          example: 'Turen opp til Preikestolen var heilt konge!'
        },
        hints: [
          {
            no: 'Jeg har veldig lyst til å se fjordene fra en båt eller ferge.',
            en: 'I really want to see the fjords from a boat or ferry.'
          },
          {
            no: 'Kan vi spise tradisjonell norsk mat på en lokal restaurant?',
            en: 'Can we eat traditional Norwegian food at a local restaurant?'
          },
          {
            no: 'Eg vil gjerne sjå Gamle Stavanger og spisa nysteikte vafler!',
            en: 'I would like to see Old Stavanger and eat freshly baked waffles!'
          }
        ]
      }
    ],
    marte: [
      {
        reply:
          'Å ja, det skjønne æ godt! Her i Trondheim skifte været hvert tiende minutt, så man må bærre ta det med et smil. Men du, korsn syns du det e å lær sæ norsk med alle de forskjellige dialektan våres?',
        bokmal:
          'Å ja, det skjønner jeg godt! Her i Trondheim skifter været hvert tiende minutt, så man må bare ta det med et smil. Men du, hvordan synes du det er å lære seg norsk med alle de forskjellige dialektene våre?',
        english:
          'Oh yeah, I totally get that! Here in Trondheim the weather changes every ten minutes, so you just have to take it with a smile. Hey, how do you find learning Norwegian with all our different dialects?',
        slang: {
          word: 'Artig',
          dialect: 'Trøndersk',
          bokmal: 'Morsomt / Gøy',
          english: 'Fun / Amusing',
          example: 'Det e kjempeartig å snakk trøndersk!'
        },
        hints: [
          {
            no: 'Det er litt vanskelig i starten, men trøndersk høres veldig koselig ut!',
            en: 'It is a bit difficult at first, but Trøndersk sounds very cozy!'
          },
          {
            no: 'Jeg forstår bokmål godt, men dialekter krever litt ekstra øving.',
            en: 'I understand Bokmål well, but dialects require a bit of extra practice.'
          },
          {
            no: 'Æ syns det e kjempeartig å lær nye dialektord!',
            en: 'I think it is super fun to learn new dialect words!'
          }
        ]
      },
      {
        reply:
          'Haha, du klare dæ jo svinaktig bra! Snart snakke du som en ekte trønder. Etterpå tenkte æ å stek vafla med brunost hjemme i kollektivet – like du norsk brunost, eller syns du det smake rart?',
        bokmal:
          'Haha, du klarer deg jo utrolig bra! Snart snakker du som en ekte trønder. Etterpå tenkte jeg å steke vafler med brunost hjemme i kollektivet – liker du norsk brunost, eller synes du det smaker rart?',
        english:
          'Haha, you are doing insanely well! Soon you’ll speak like a true Trønder. Afterwards I was thinking of baking waffles with brown cheese at the shared flat – do you like Norwegian brown cheese, or do you think it tastes weird?',
        slang: {
          word: 'Svinaktig',
          dialect: 'Trøndersk',
          bokmal: 'Utrolig / Veldig',
          english: 'Insanely / Extremely (positive intensifier)',
          example: 'Vaflan blei svinaktig gode!'
        },
        hints: [
          {
            no: 'Jeg elsker brunost på varme vafler sammen med litt syltetøy!',
            en: 'I love brown cheese on warm waffles together with a little jam!'
          },
          {
            no: 'Første gang jeg smakte brunost var det rart, men nå liker jeg det.',
            en: 'The first time I tasted brown cheese it was weird, but now I like it.'
          },
          {
            no: 'Jeg foretrekker rømme og jordbærsyltetøy på vaflene mine.',
            en: 'I prefer sour cream and strawberry jam on my waffles.'
          }
        ]
      }
    ],
    einar: [
      {
        reply:
          'Haha, ja han tykje, det e godt sagt! Her oppe i Lofoten må man ha godt humør uansett korsen vinden snur. Har du smakt skikkelig tørrfisk eller fersk skrei mens du har vært i Norge?',
        bokmal:
          'Haha, ja sannelig, det er godt sagt! Her oppe i Lofoten må man ha godt humør uansett hvordan vinden snur. Har du smakt skikkelig tørrfisk eller fersk skrei mens du har vært i Norge?',
        english:
          'Haha, well I’ll be, that is well said! Up here in Lofoten you need a good mood no matter which way the wind turns. Have you tasted proper stockfish or fresh winter cod while you’ve been in Norway?',
        slang: {
          word: 'Han tykje',
          dialect: 'Nordnorsk',
          bokmal: 'Mild ed / Søren også',
          english: 'Mild northern exclamation ("The heck / Old Nick")',
          example: 'Han tykje kor det blæs ute på fjorden i kveld!'
        },
        hints: [
          {
            no: 'Ja, jeg spiste fersk torsk i forrige uke, og det smakte helt fantastisk!',
            en: 'Yes, I ate fresh cod last week, and it tasted completely fantastic!'
          },
          {
            no: 'Jeg har ikke smakt tørrfisk ennå, men jeg vil gjerne prøve det.',
            en: 'I have not tasted stockfish yet, but I would gladly try it.'
          },
          {
            no: 'Æ like all slags fisk, spesielt når den kommer rett fra havet!',
            en: 'I like all kinds of fish, especially when it comes straight from the sea!'
          }
        ]
      },
      {
        reply:
          'Det like æ å hør! Du har skikkelig taket på språket våres nå. Hvis himmelen klårne opp i kveld, bli det sikkert peise flott nordlys over fjellan. Bruke du å ta bilda, eller bærre ser du på lyset?',
        bokmal:
          'Det liker jeg å høre! Du har skikkelig taket på språket vårt nå. Hvis himmelen klarner opp i kveld, blir det sikkert veldig flott nordlys over fjellene. Pleier du å ta bilder, eller bare ser du på lyset?',
        english:
          'I like hearing that! You really have the hang of our language now. If the sky clears up tonight, there will surely be gorgeous northern lights over the mountains. Do you usually take photos, or just watch the lights?',
        slang: {
          word: 'Sjark',
          dialect: 'Nordnorsk / Kystnorsk',
          bokmal: 'Liten tradisjonell fiskebåt',
          english: 'Small traditional Norwegian fishing boat',
          example: 'Vi tøffa ut med sjarken før soloppgang.'
        },
        hints: [
          {
            no: 'Jeg pleier å ta noen bilder først, og etterpå bare nyter jeg utsikten.',
            en: 'I usually take some photos first, and afterwards I just enjoy the view.'
          },
          {
            no: 'I kveld håper jeg virkelig at vi får se det grønne nordlyset!',
            en: 'Tonight I really hope that we get to see the green northern lights!'
          },
          {
            no: 'Mobilen min tar dårlige bilder i mørket, så jeg bruker bare øynene.',
            en: 'My phone takes bad photos in the dark, so I just use my eyes.'
          }
        ]
      }
    ],
    maja: [
      {
        reply:
          'Ja, ikke sant! Det er sykt typisk Oslo-høst, men man blir jo vant til det. Jeg synes forresten norsken din flyter skikkelig bra! Hva synes du er den største forskjellen mellom Norge og der du kommer fra?',
        bokmal:
          'Ja, ikke sant! Det er veldig typisk Oslo-høst, men man blir jo vant til det. Jeg synes forresten norsken din flyter skikkelig bra! Hva synes du er den største forskjellen mellom Norge og der du kommer fra?',
        english:
          'Yeah, right?! It is super typical Oslo autumn, but you get used to it. By the way, I think your Norwegian flows really well! What do you think is the biggest difference between Norway and where you come from?',
        slang: {
          word: 'Ikke sant',
          dialect: 'Østnorsk / Norsk',
          bokmal: 'Enig / Riktig',
          english: 'Right? / Totally agree (ubiquitous Norwegian filler)',
          example: 'Det er sykt koselig her, ikke sant?'
        },
        hints: [
          {
            no: 'I Norge spiser folk middag veldig tidlig, og alle elsker å gå på tur!',
            en: 'In Norway people eat dinner very early, and everyone loves going hiking!'
          },
          {
            no: 'Jeg synes nordmenn er veldig rolige og hyggelige når man blir kjent med dem.',
            en: 'I think Norwegians are very calm and friendly once you get to know them.'
          },
          {
            no: 'Prisene på kaffe er litt høyere her, men kvaliteten er sykt bra!',
            en: 'The prices for coffee are a bit higher here, but the quality is super good!'
          }
        ]
      },
      {
        reply:
          'Haha, det er så sant ass! Vi nordmenn er litt rare med matpakke og turgåing. Har du rukket å få deg noen norske venner ennå, eller er det vanskelig å komme i prat med folk her?',
        bokmal:
          'Haha, det er så sant altså! Vi nordmenn er litt rare med matpakke og turgåing. Har du rukket å få deg noen norske venner ennå, eller er det vanskelig å komme i prat med folk her?',
        english:
          'Haha, that is so true! We Norwegians are a bit funny with packed lunches and hiking. Have you managed to make some Norwegian friends yet, or is it hard to strike up a chat with people here?',
        slang: {
          word: 'Matpakke',
          dialect: 'Norsk kulturord',
          bokmal: 'Medbrakt lunsj med brødskiver',
          english: 'Traditional Norwegian packed bread-slice lunch',
          example: 'Jeg har alltid med matpakke med gulost på jobb.'
        },
        hints: [
          {
            no: 'Jeg har fått noen gode venner gjennom jobben og språkkafé.',
            en: 'I have made some good friends through work and language café.'
          },
          {
            no: 'Nordmenn er litt sjenerte på bussen, men veldig åpne på tur i skogen!',
            en: 'Norwegians are a bit shy on the bus, but very open on a hike in the forest!'
          },
          {
            no: 'Nå øver jeg med deg, så snart tør jeg å snakke med alle på Løkka!',
            en: 'Now I am practicing with you, so soon I will dare talk to everyone at Løkka!'
          }
        ]
      }
    ]
  };

  const personaSet = dialectReplies[persona.id] || dialectReplies.sander;
  const chosen = personaSet[turnCount % personaSet.length];

  return {
    score,
    grammarCorrection,
    dialectVersion,
    explanation,
    xpEarned,
    unlockedSlang: chosen.slang,
    personaReply: chosen.reply,
    personaReplyBokmal: chosen.bokmal,
    personaReplyTranslation: chosen.english,
    suggestedHints: chosen.hints
  };
}

// ==========================================
// 4. MAIN APPLICATION COMPONENT
// ==========================================
export default function App() {
  // Navigation Step: 'onboarding' | 'icebreaker' | 'chat' | 'videocall'
  const [step, setStep] = useState('onboarding');

  // Auth & Cloud-Synced Gamification Progress State
  const {
    user,
    syncStatus,
    signOut,
    xp,
    streak,
    hearts,
    setHearts,
    chillMode,
    setChillMode,
    norwegianLevel,
    setNorwegianLevel,
    glossary,
    awardPracticeXp,
    unlockGlossaryWords
  } = useUserProgress(PRESET_PERSONAS[0].initialGlossary);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [levelUpBanner, setLevelUpBanner] = useState(null);

  // Selected Persona & Custom Persona Modal
  const [selectedPersona, setSelectedPersona] = useState(PRESET_PERSONAS[0]);
  const [showCustomBuilder, setShowCustomBuilder] = useState(false);
  const [customForm, setCustomForm] = useState({
    name: 'Sigrid',
    age: '28',
    job: 'Barista & Kunstner',
    city: 'Bergen',
    dialectName: 'Bergensk / Vestlandsk',
    vibe: 'Vittig, tålmodig og engasjert'
  });

  // Selected Topic
  const [selectedTopic, setSelectedTopic] = useState(null);

  // Glossary Drawer State
  const [showGlossary, setShowGlossary] = useState(false);
  const [newGlossaryCount, setNewGlossaryCount] = useState(0);

  // Settings & API Key State
  const [showSettings, setShowSettings] = useState(false);
  const [userApiKey, setUserApiKey] = useState(() => {
    try {
      return (
        window.localStorage.getItem('meolingo_gemini_key') ||
        import.meta.env.VITE_GEMINI_API_KEY ||
        ''
      );
    } catch {
      return import.meta.env.VITE_GEMINI_API_KEY || '';
    }
  });
  const [customAvatarUrl, setCustomAvatarUrl] = useState(() => {
    try {
      return window.localStorage.getItem('meolingo_avatar_url') || '';
    } catch {
      return '';
    }
  });
  const [talkingHeadStatus, setTalkingHeadStatus] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const [talkingHeadProgress, setTalkingHeadProgress] = useState(0);
  const [talkingHeadError, setTalkingHeadError] = useState('');
  const [aiModel, setAiModel] = useState('gemini-3.5-flash-lite');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [defaultSubtitleMode, setDefaultSubtitleMode] = useState('dialect'); // 'dialect' | 'all' | 'hidden'

  // Chat State
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showWordBank, setShowWordBank] = useState(true);
  const [currentHints, setCurrentHints] = useState([]);
  const [turnCount, setTurnCount] = useState(0);

  // Spoken Audio & Subtitle Playback State
  const [activeAudioId, setActiveAudioId] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioEngineStatus, setAudioEngineStatus] = useState('Gemini HD Stemme');
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0); // 1.0 or 0.75 (Turtle mode)
  const [spokenWordIndex, setSpokenWordIndex] = useState(-1);
  const [revealedTranslations, setRevealedTranslations] = useState({});
  const [revealedSubtitles, setRevealedSubtitles] = useState({});

  // Real-Time Video Call & Lip-Sync State (Option A)
  const [mouthOpenness, setMouthOpenness] = useState(0);
  const [userCameraOn, setUserCameraOn] = useState(false);
  const [liveModeStatus, setLiveModeStatus] = useState('idle'); // 'idle' | 'connecting' | 'connected' | 'fallback'
  const [liveUserCaption, setLiveUserCaption] = useState('');
  const [liveAiCaption, setLiveAiCaption] = useState('');
  const [liveAiTranslation, setLiveAiTranslation] = useState('');
  const [callDurationSec, setCallDurationSec] = useState(0);

  // Speech Recognition (User Microphone Input)
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState(null);

  const chatEndRef = useRef(null);
  const wordTimerRef = useRef(null);
  const audioCtxRef = useRef(null);
  const activeSourceNodeRef = useRef(null);
  const fallbackCancelRef = useRef(null);
  const ttsCacheRef = useRef(new Map());
  const recognitionRef = useRef(null);

  // Video Call & Live WebSocket Refs
  const userVideoRef = useRef(null);
  const userMediaStreamRef = useRef(null);
  const analyserRef = useRef(null);
  const lipSyncRafRef = useRef(null);
  const liveSessionPromiseRef = useRef(null);
  const liveInputCtxRef = useRef(null);
  const liveOutputCtxRef = useRef(null);
  const liveNextStartTimeRef = useRef(0);
  const liveSourcesRef = useRef(new Set());

  // TalkingHead 3D Lip-Sync Avatar Refs
  const talkingHeadContainerRef = useRef(null);
  const talkingHeadRef = useRef(null);
  const talkingHeadReadyRef = useRef(false);
  const talkingHeadStreamActiveRef = useRef(false);
  const avatarBlobCacheRef = useRef(new Map());
  const avatarPrefetchInFlightRef = useRef(new Map());
  const pendingVideoGreetingRef = useRef(null);

  // Current Level Calculation
  const currentLevelObj = useMemo(() => {
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (xp >= LEVELS[i].minXp) return LEVELS[i];
    }
    return LEVELS[0];
  }, [xp]);

  const levelProgressPct = useMemo(() => {
    const span = currentLevelObj.maxXp - currentLevelObj.minXp;
    const progress = xp - currentLevelObj.minXp;
    return Math.min(100, Math.max(5, Math.round((progress / span) * 100)));
  }, [xp, currentLevelObj]);

  const currentCefrLevel = useMemo(
    () => CEFR_LEVELS.find((l) => l.code === norwegianLevel) || CEFR_LEVELS[1],
    [norwegianLevel]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem('meolingo_cefr_level', norwegianLevel);
    } catch {}
  }, [norwegianLevel]);

  const getVideoCallPersonaForLevel = (persona, levelObj = currentCefrLevel) => {
    if (!persona || !levelObj) return persona;
    const baseStyle = persona.ttsStylePrompt || '';
    return {
      ...persona,
      ttsStylePrompt: baseStyle
        ? `${baseStyle} ${levelObj.voicePaceDirection}`
        : levelObj.voicePaceDirection
    };
  };

  // Scroll to bottom of chat when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Preload Web Speech API voices so browser populates voice list
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (wordTimerRef.current) {
        if (Array.isArray(wordTimerRef.current)) {
          wordTimerRef.current.forEach((id) => clearTimeout(id));
        } else {
          clearInterval(wordTimerRef.current);
        }
      }
      if (lipSyncRafRef.current) cancelAnimationFrame(lipSyncRafRef.current);
      if (activeSourceNodeRef.current) {
        try {
          activeSourceNodeNodeStop(activeSourceNodeRef.current);
        } catch (e) {}
      }
      if (fallbackCancelRef.current) fallbackCancelRef.current();
    };
  }, []);

  // Persist API keys locally for convenience
  useEffect(() => {
    try {
      if (userApiKey.trim()) {
        window.localStorage.setItem('meolingo_gemini_key', userApiKey.trim());
      } else {
        window.localStorage.removeItem('meolingo_gemini_key');
      }
    } catch {}
  }, [userApiKey]);

  useEffect(() => {
    try {
      if (customAvatarUrl.trim()) {
        window.localStorage.setItem(
          'meolingo_avatar_url',
          customAvatarUrl.trim()
        );
      } else {
        window.localStorage.removeItem('meolingo_avatar_url');
      }
    } catch {}
  }, [customAvatarUrl]);

  const disposeTalkingHead = () => {
    talkingHeadReadyRef.current = false;
    talkingHeadStreamActiveRef.current = false;
    const head = talkingHeadRef.current;
    talkingHeadRef.current = null;
    if (head) {
      try {
        head.dispose();
      } catch {}
    }
    if (talkingHeadContainerRef.current) {
      talkingHeadContainerRef.current.innerHTML = '';
    }
    setTalkingHeadStatus('idle');
    setTalkingHeadProgress(0);
    setTalkingHeadError('');
  };

  const getCachedAvatarUrl = async (rawUrl) => {
    if (!rawUrl || !rawUrl.startsWith('/avatars/')) return rawUrl;
    if (avatarBlobCacheRef.current.has(rawUrl)) {
      return avatarBlobCacheRef.current.get(rawUrl);
    }
    if (avatarPrefetchInFlightRef.current.has(rawUrl)) {
      return avatarPrefetchInFlightRef.current.get(rawUrl);
    }
    const promise = fetch(rawUrl)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob) return rawUrl;
        const blobUrl = URL.createObjectURL(blob);
        avatarBlobCacheRef.current.set(rawUrl, blobUrl);
        return blobUrl;
      })
      .catch(() => rawUrl)
      .finally(() => {
        avatarPrefetchInFlightRef.current.delete(rawUrl);
      });
    avatarPrefetchInFlightRef.current.set(rawUrl, promise);
    return promise;
  };

  // Preload 3D avatar GLB files in the background so Video Call opens seamlessly
  useEffect(() => {
    const selectedKey = selectedPersona.talkingHeadPreset || 'brunette';
    const selectedUrl =
      TALKINGHEAD_PRESETS[selectedKey]?.url || '/avatars/brunette.glb';
    // Prioritize selected persona first, then quietly warm the remaining presets
    getCachedAvatarUrl(selectedUrl).then(() => {
      Object.values(TALKINGHEAD_PRESETS).forEach((preset) => {
        if (preset.url !== selectedUrl) {
          getCachedAvatarUrl(preset.url);
        }
      });
    });
  }, [selectedPersona.talkingHeadPreset]);

  // Mount & load 3D TalkingHead avatar whenever Video Call is active
  useEffect(() => {
    if (step !== 'videocall') {
      disposeTalkingHead();
      return;
    }

    let cancelled = false;
    const container = talkingHeadContainerRef.current;
    if (!container) return;

    const initTalkingHead = async () => {
      disposeTalkingHead();
      setTalkingHeadStatus('loading');
      setTalkingHeadProgress(15);
      setTalkingHeadError('');

      try {
        const head = new TalkingHead(container, {
          lipsyncModules: [],
          lipsyncLang: 'no',
          cameraView: 'head',
          cameraDistance: 0,
          cameraY: 0.02,
          lightAmbientIntensity: 2.2,
          lightDirectIntensity: 28,
          lightSpotIntensity: 0,
          avatarMood: 'happy',
          pcmSampleRate: 24000
        });

        // Pre-register static lipsync processors (Norwegian primary + German/English fallback)
        head.lipsync['no'] = new LipsyncNo();
        head.lipsync['de'] = new LipsyncDe();
        head.lipsync['en'] = new LipsyncEn();

        talkingHeadRef.current = head;

        const presetKey = selectedPersona.talkingHeadPreset || 'brunette';
        const baseConfig =
          TALKINGHEAD_PRESETS[presetKey] || TALKINGHEAD_PRESETS.brunette;
        const resolvedUrl = customAvatarUrl.trim()
          ? customAvatarUrl.trim()
          : await getCachedAvatarUrl(baseConfig.url);

        if (cancelled) {
          try {
            head.dispose();
          } catch {}
          return;
        }

        const avatarConfig = customAvatarUrl.trim()
          ? {
              url: resolvedUrl,
              body: baseConfig.body,
              avatarMood: 'happy',
              lipsyncLang: 'no'
            }
          : { ...baseConfig, url: resolvedUrl };

        await head.showAvatar(avatarConfig, (ev) => {
          if (cancelled) return;
          if (ev?.lengthComputable && ev.total > 0) {
            setTalkingHeadProgress(
              Math.min(99, Math.round((ev.loaded / ev.total) * 100))
            );
          }
        });

        if (cancelled) {
          try {
            head.dispose();
          } catch {}
          return;
        }

        talkingHeadReadyRef.current = true;
        setTalkingHeadProgress(100);
        setTalkingHeadStatus('ready');

        // Start speaking queued opening script immediately with zero delay
        const pending = pendingVideoGreetingRef.current;
        if (pending) {
          pendingVideoGreetingRef.current = null;
          speakNorwegianText(
            pending.text,
            pending.messageId,
            pending.speed,
            pending.persona
          );
        }
      } catch (err) {
        if (cancelled) return;
        talkingHeadReadyRef.current = false;
        setTalkingHeadStatus('error');
        setTalkingHeadError(
          err?.message || 'Kunne ikke laste 3D TalkingHead-avatar'
        );
      }
    };

    initTalkingHead();

    return () => {
      cancelled = true;
      disposeTalkingHead();
    };
  }, [step, selectedPersona.id, selectedPersona.talkingHeadPreset, customAvatarUrl]);

  // Update TalkingHead facial mood based on speaking/listening state
  useEffect(() => {
    if (!talkingHeadReadyRef.current || !talkingHeadRef.current) return;
    try {
      talkingHeadRef.current.setMood(isListening ? 'neutral' : 'happy');
    } catch {}
  }, [isListening, isPlayingAudio]);

  // Video Call Timer
  useEffect(() => {
    if (step !== 'videocall') {
      setCallDurationSec(0);
      return;
    }
    const timer = setInterval(() => {
      setCallDurationSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const activeSourceNodeNodeStop = (node) => {
    if (!node) return;
    try {
      node.onended = null;
      node.stop();
      node.disconnect();
    } catch (e) {}
  };

  // Real-time Web Audio Analyser loop to drive SVG mouth lip-syncing
  const startLipSyncLoop = (analyserNode) => {
    if (lipSyncRafRef.current) cancelAnimationFrame(lipSyncRafRef.current);
    const dataArray = new Uint8Array(analyserNode.frequencyBinCount);

    const tick = () => {
      analyserNode.getByteTimeDomainData(dataArray);
      let sumSquares = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const normalized = (dataArray[i] - 128) / 128;
        sumSquares += normalized * normalized;
      }
      const rms = Math.sqrt(sumSquares / dataArray.length);
      // Map RMS amplitude cleanly into 0.0 -> 1.0 mouth openness
      const targetOpen = Math.min(1, Math.max(0, (rms - 0.015) * 7.5));
      setMouthOpenness((prev) => prev * 0.45 + targetOpen * 0.55);
      lipSyncRafRef.current = requestAnimationFrame(tick);
    };
    lipSyncRafRef.current = requestAnimationFrame(tick);
  };

  const stopLipSyncLoop = () => {
    if (lipSyncRafRef.current) {
      cancelAnimationFrame(lipSyncRafRef.current);
      lipSyncRafRef.current = null;
    }
    setMouthOpenness(0);
  };

  // Ensure shared AudioContext is created & resumed during user gesture
  const ensureAudioContext = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    if (!analyserRef.current && audioCtxRef.current) {
      const analyser = audioCtxRef.current.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(audioCtxRef.current.destination);
      analyserRef.current = analyser;
    }
    return audioCtxRef.current;
  };

  // ==========================================
  // 5. SPOKEN NORWEGIAN + SYNCHRONIZED SUBTITLE ENGINE
  // ==========================================
  const stopSpeaking = () => {
    if (talkingHeadRef.current && talkingHeadReadyRef.current) {
      try {
        talkingHeadRef.current.stopSpeaking();
      } catch {}
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (activeSourceNodeRef.current) {
      activeSourceNodeNodeStop(activeSourceNodeRef.current);
      activeSourceNodeRef.current = null;
    }
    if (fallbackCancelRef.current) {
      fallbackCancelRef.current();
      fallbackCancelRef.current = null;
    }
    if (wordTimerRef.current) {
      if (Array.isArray(wordTimerRef.current)) {
        wordTimerRef.current.forEach((id) => clearTimeout(id));
      } else {
        clearInterval(wordTimerRef.current);
      }
      wordTimerRef.current = null;
    }
    stopLipSyncLoop();
    setIsPlayingAudio(false);
    setIsLoadingAudio(false);
    setActiveAudioId(null);
    setSpokenWordIndex(-1);
  };

  const formatTtsModelLabel = (model) => {
    if (!model) return 'Gemini 3.8 Flash TTS';
    if (model.includes('3.8-flash-tts')) return 'Gemini 3.8 Flash TTS';
    if (model.includes('3.8-flash-lite')) return 'Gemini 3.8 Flash Lite TTS';
    if (model.includes('3.1-flash-tts')) return 'Gemini 3.1 Flash TTS';
    if (model.includes('2.5-pro')) return 'Gemini 2.5 Pro TTS';
    if (model.includes('2.5-flash')) return 'Gemini 2.5 Flash TTS';
    return model;
  };

  // Fetch neural Norwegian speech via /api/gemini-tts (with direct Gemini 3.8 TTS fallback if serverless route fails)
  const fetchGeminiTtsAudioBuffer = async (text, persona, ctx) => {
    const chosenVoice = persona?.ttsVoice || 'Fenrir';
    const dialectName = persona?.dialectName || 'Stavangersk';
    const personaName = persona?.name || 'Sander';
    const stylePrompt = persona?.ttsStylePrompt || '';
    const cacheKey = `${chosenVoice}:${dialectName}:${stylePrompt.slice(-60)}:${text}`;
    if (ttsCacheRef.current.has(cacheKey)) {
      return ttsCacheRef.current.get(cacheKey);
    }

    let audioData = null;
    let mimeType = 'audio/wav';
    let model = 'gemini-3.8-flash-tts';

    // 1. Primary path: server route (/api/gemini-tts via Vite locally or Vercel serverless function)
    try {
      const res = await fetch('/api/gemini-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voiceName: chosenVoice,
          personaName,
          dialectName,
          stylePrompt,
          apiKey: userApiKey.trim() || undefined
        })
      });

      if (res.ok) {
        const result = await res.json();
        if (result?.data) {
          audioData = result.data;
          mimeType = result.mimeType || 'audio/wav';
          model = result.model || 'gemini-3.8-flash-tts';
        }
      }
    } catch {
      // Fall through to direct browser Gemini TTS call if API key is available
    }

    // 2. Direct browser fallback: guarantees identical Gemini 3.8 Flash TTS on Vercel even if /api/gemini-tts is unavailable
    if (!audioData) {
      const directKey = userApiKey.trim();
      if (!directKey) {
        throw new Error('Gemini TTS unavailable and no client API key configured');
      }
      const promptText = stylePrompt.trim()
        ? `${stylePrompt.trim()}\n\nSpeak ONLY the following Norwegian line verbatim:\n${text}`
        : `Speak warmly, fluently, and conversationally as ${personaName} in authentic ${dialectName} Norwegian dialect, like chatting naturally with a friend over coffee. Say ONLY the following line verbatim:\n${text}`;

      const directModels = [
        'gemini-3.8-flash-tts',
        'gemini-3.1-flash-tts-preview',
        'gemini-2.5-flash-preview-tts',
        'gemini-3.8-flash-lite-tts'
      ];

      let lastErr = 'All direct Gemini TTS models failed';
      for (const candidateModel of directModels) {
        const apiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${candidateModel}:generateContent?key=${encodeURIComponent(directKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: {
                      voiceName: chosenVoice
                    }
                  }
                }
              }
            })
          }
        );

        if (!apiRes.ok) {
          lastErr = `${candidateModel}: HTTP ${apiRes.status}`;
          if ([404, 429, 500, 503].includes(apiRes.status)) continue;
          throw new Error(lastErr);
        }

        const result = await apiRes.json();
        const part = result?.candidates?.[0]?.content?.parts?.[0];
        if (part?.inlineData?.data) {
          audioData = part.inlineData.data;
          mimeType = part.inlineData.mimeType || 'audio/wav';
          model = candidateModel;
          break;
        }
      }

      if (!audioData) {
        throw new Error(lastErr);
      }
    }

    const rawBuffer = base64ToArrayBuffer(audioData);
    const headerBytes = new Uint8Array(rawBuffer, 0, Math.min(4, rawBuffer.byteLength));
    const isRiffWav =
      mimeType.toLowerCase().includes('wav') ||
      (headerBytes[0] === 0x52 &&
        headerBytes[1] === 0x49 &&
        headerBytes[2] === 0x46 &&
        headerBytes[3] === 0x46);

    let audioBuffer;
    if (isRiffWav) {
      // Properly decode RIFF WAV container (preserves exact sample rate & strips 44-byte header)
      audioBuffer = await ctx.decodeAudioData(rawBuffer.slice(0));
    } else {
      const rateMatch = mimeType.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
      const pcm16 = new Int16Array(rawBuffer);
      audioBuffer = ctx.createBuffer(1, pcm16.length, sampleRate);
      const channelData = audioBuffer.getChannelData(0);
      for (let i = 0; i < pcm16.length; i++) {
        channelData[i] = pcm16[i] / 32768.0;
      }
    }

    const entry = { audioBuffer, model };
    ttsCacheRef.current.set(cacheKey, entry);
    return entry;
  };

  const speakNorwegianText = async (
    text,
    messageId,
    speedOverride = null,
    persona = selectedPersona
  ) => {
    const rateToUse = speedOverride || playbackSpeed;

    // If clicking pause on currently playing message
    if (
      (isPlayingAudio || isLoadingAudio) &&
      activeAudioId === messageId &&
      !speedOverride
    ) {
      stopSpeaking();
      return;
    }

    stopSpeaking();

    // Unlock AudioContext immediately on user interaction
    const ctx = ensureAudioContext();
    playUiClickTone(ctx, 560);

    setActiveAudioId(messageId);
    setIsLoadingAudio(true);

    const words = text.split(/\s+/).filter(Boolean);

    // 1. Try Gemini Neural TTS (gemini-3.8-flash-tts) via Web Audio API
    if (ctx) {
      try {
        const { audioBuffer, model } = await fetchGeminiTtsAudioBuffer(
          text,
          persona,
          ctx
        );

        // Compute audio-envelope-aligned word timings (skips leading/mid/trailing silence)
        const timings = buildAudioAlignedWordTimings(text, audioBuffer, rateToUse);

        setIsLoadingAudio(false);
        setIsPlayingAudio(true);
        setAudioEngineStatus(formatTtsModelLabel(model));
        setSpokenWordIndex(0);

        // If TalkingHead 3D avatar is mounted & ready, play audio + Norwegian viseme lip-sync directly
        if (talkingHeadReadyRef.current && talkingHeadRef.current) {
          const headCtx = talkingHeadRef.current.audioCtx || ctx;
          const playbackBuffer = timeScaleAudioBuffer(
            headCtx,
            audioBuffer,
            rateToUse
          );

          // Lock subtitle word highlights and playback-end cleanup to TalkingHead's audio clock
          const markers = timings.words.map((_, wordIdx) => () => {
            setSpokenWordIndex(wordIdx);
          });
          const mtimes = timings.wtimes.slice();
          markers.push(() => {
            setIsPlayingAudio(false);
            setActiveAudioId(null);
            setSpokenWordIndex(-1);
          });
          mtimes.push(Math.max(timings.speechEndMs || timings.totalDurationMs, timings.totalDurationMs) + 60);

          talkingHeadRef.current.speakAudio(
            {
              audio: playbackBuffer,
              words: timings.words,
              wtimes: timings.wtimes,
              wdurations: timings.wdurations,
              markers,
              mtimes
            },
            { lipsyncLang: 'no' }
          );
          return;
        }

        // Schedule subtitle word highlights from audio-aligned word timings
        wordTimerRef.current = timings.wtimes.map((startMs, wordIdx) =>
          setTimeout(() => {
            setSpokenWordIndex(wordIdx);
          }, startMs)
        );

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = rateToUse;
        if (analyserRef.current) {
          source.connect(analyserRef.current);
          startLipSyncLoop(analyserRef.current);
        } else {
          source.connect(ctx.destination);
        }
        activeSourceNodeRef.current = source;

        source.onended = () => {
          if (Array.isArray(wordTimerRef.current)) {
            wordTimerRef.current.forEach((id) => clearTimeout(id));
          } else if (wordTimerRef.current) {
            clearInterval(wordTimerRef.current);
          }
          wordTimerRef.current = null;
          stopLipSyncLoop();
          setIsPlayingAudio(false);
          setActiveAudioId(null);
          setSpokenWordIndex(-1);
          activeSourceNodeRef.current = null;
        };

        source.start(0);
        return;
      } catch (ttsErr) {
        console.warn('[MeoLingo] Gemini TTS failed, falling back to browser speech:', ttsErr);
        // Proceed seamlessly to Layer 2 (Web Speech API / Web Audio Synth)
      }
    }

    setIsLoadingAudio(false);
    setIsPlayingAudio(true);
    setSpokenWordIndex(0);

    // 2. Try Browser Web Speech API with Chrome resume() + voice fallback fix
    if ('speechSynthesis' in window) {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        try {
          window.speechSynthesis.cancel();
          window.speechSynthesis.resume();

          const utterance = new SpeechSynthesisUtterance(text);
          const { voice: norwegianVoice, genderMatched } =
            pickBestNorwegianVoice(voices, persona?.gender || 'F');

          if (norwegianVoice) {
            utterance.voice = norwegianVoice;
            utterance.lang = norwegianVoice.lang;
          } else {
            utterance.lang = 'nb-NO';
          }

          utterance.rate = (persona?.rate || 1.0) * rateToUse;
          if (genderMatched) {
            utterance.pitch = persona?.pitch || 1.0;
          } else {
            // Adjust pitch cleanly if OS only provides one gender voice
            utterance.pitch = persona?.gender === 'M' ? 0.82 : 1.1;
          }
          utterance.volume = 1.0;

          setAudioEngineStatus('Nettleser-tale');

          const msPerWord = Math.round(310 / rateToUse);
          let idx = 0;
          let speechStarted = false;

          wordTimerRef.current = setInterval(() => {
            idx += 1;
            // Drive procedural mouth animation during browser speechSynthesis
            setMouthOpenness(0.25 + Math.random() * 0.6);
            if (idx < words.length) {
              setSpokenWordIndex(idx);
            } else {
              clearInterval(wordTimerRef.current);
            }
          }, msPerWord);

          utterance.onstart = () => {
            speechStarted = true;
            // Drive TalkingHead 3D viseme lip-sync alongside browser speechSynthesis
            if (
              step === 'videocall' &&
              talkingHeadReadyRef.current &&
              talkingHeadRef.current?.audioCtx
            ) {
              try {
                const estMs = Math.max(800, words.length * msPerWord);
                const timings = buildWordTimings(text, estMs);
                const silentBuf = createSilentAudioBuffer(
                  talkingHeadRef.current.audioCtx,
                  estMs / 1000
                );
                talkingHeadRef.current.speakAudio(
                  {
                    audio: silentBuf,
                    words: timings.words,
                    wtimes: timings.wtimes,
                    wdurations: timings.wdurations
                  },
                  { lipsyncLang: 'no' }
                );
              } catch {}
            }
          };

          utterance.onboundary = (event) => {
            if (event.name === 'word') {
              const charIndex = event.charIndex;
              const spokenSoFar = text.slice(0, charIndex);
              const wordIdx = spokenSoFar.split(/\s+/).length - 1;
              setSpokenWordIndex(Math.max(0, wordIdx));
            }
          };

          utterance.onend = () => {
            if (wordTimerRef.current) clearInterval(wordTimerRef.current);
            setMouthOpenness(0);
            setIsPlayingAudio(false);
            setActiveAudioId(null);
            setSpokenWordIndex(-1);
          };

          utterance.onerror = () => {
            if (wordTimerRef.current) clearInterval(wordTimerRef.current);
            setMouthOpenness(0);
            // If browser speech errored immediately, run Web Audio syllabic voice fallback
            if (!speechStarted && ctx) {
              setAudioEngineStatus('Syntetisk uttale');
              fallbackCancelRef.current = playSyllabicVoiceFallback(
                ctx,
                text,
                rateToUse,
                persona?.pitch || 1.0,
                (wIdx) => {
                  setSpokenWordIndex(wIdx);
                  setMouthOpenness(0.35 + (wIdx % 3) * 0.25);
                },
                () => {
                  setMouthOpenness(0);
                  setIsPlayingAudio(false);
                  setActiveAudioId(null);
                  setSpokenWordIndex(-1);
                }
              );
            } else {
              setIsPlayingAudio(false);
              setActiveAudioId(null);
              setSpokenWordIndex(-1);
            }
          };

          // Small 40ms delay prevents Chrome from swallowing speak() right after cancel()
          setTimeout(() => {
            window.speechSynthesis.speak(utterance);
          }, 40);
          return;
        } catch (e) {
          // Fall through to Layer 3 Web Audio syllabic synth
        }
      }
    }

    // 3. Layer 3: Guaranteed Audible Web Audio Syllabic Voice Synth
    if (ctx) {
      setAudioEngineStatus('Syntetisk uttale');
      fallbackCancelRef.current = playSyllabicVoiceFallback(
        ctx,
        text,
        rateToUse,
        persona?.pitch || 1.0,
        (wIdx) => {
          setSpokenWordIndex(wIdx);
          setMouthOpenness(0.35 + (wIdx % 3) * 0.25);
        },
        () => {
          setMouthOpenness(0);
          setIsPlayingAudio(false);
          setActiveAudioId(null);
          setSpokenWordIndex(-1);
        }
      );
    } else {
      setMouthOpenness(0);
      setIsPlayingAudio(false);
      setActiveAudioId(null);
      setSpokenWordIndex(-1);
    }
  };

  // ==========================================
  // 5B. REAL-TIME GEMINI LIVE VIDEO CALL SESSION (OPTION A)
  // ==========================================
  const cleanupLiveCallSession = () => {
    if (liveSessionPromiseRef.current) {
      liveSessionPromiseRef.current
        .then((session) => {
          if (session && session.close) session.close();
        })
        .catch(() => {});
      liveSessionPromiseRef.current = null;
    }
    for (const src of liveSourcesRef.current.values()) {
      try {
        src.stop();
      } catch (e) {}
    }
    liveSourcesRef.current.clear();
    if (liveInputCtxRef.current) {
      try {
        liveInputCtxRef.current.close();
      } catch (e) {}
      liveInputCtxRef.current = null;
    }
    if (liveOutputCtxRef.current) {
      try {
        liveOutputCtxRef.current.close();
      } catch (e) {}
      liveOutputCtxRef.current = null;
    }
    if (userMediaStreamRef.current) {
      userMediaStreamRef.current.getTracks().forEach((t) => t.stop());
      userMediaStreamRef.current = null;
    }
    setUserCameraOn(false);
    setLiveModeStatus('idle');
    setIsListening(false);
    stopLipSyncLoop();
  };

  const toggleUserWebcam = async () => {
    if (userCameraOn) {
      if (userMediaStreamRef.current) {
        userMediaStreamRef.current.getTracks().forEach((t) => t.stop());
        userMediaStreamRef.current = null;
      }
      setUserCameraOn(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 320, height: 240 },
        audio: false
      });
      userMediaStreamRef.current = stream;
      setUserCameraOn(true);
      setTimeout(() => {
        if (userVideoRef.current) {
          userVideoRef.current.srcObject = stream;
        }
      }, 60);
    } catch (err) {
      setSpeechError('Kamera ikke tilgjengelig i forhåndsvisning');
    }
  };

  const GEMINI_TEXT_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-3.8-flash',
    'gemini-3.6-flash',
    'gemini-3.5-flash'
  ];

  const callGeminiTextJson = async (payload, preferredModel = aiModel) => {
    const apiKey = userApiKey.trim();
    if (!apiKey) {
      throw new Error('No Gemini API key configured');
    }

    const candidates = [
      preferredModel,
      ...GEMINI_TEXT_MODELS.filter((m) => m !== preferredModel)
    ].filter(Boolean);

    let lastError = 'All Gemini text models failed';
    for (const model of candidates) {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        lastError = `${model}: HTTP ${res.status}`;
        if ([404, 429, 500, 503].includes(res.status)) continue;
        throw new Error(lastError);
      }

      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!raw) {
        lastError = `${model}: empty text response`;
        continue;
      }
      return JSON.parse(raw);
    }

    throw new Error(lastError);
  };

  const generateLevelAdaptedOpening = async (persona, topic, levelObj) => {
    const apiKey = userApiKey.trim();
    if (!apiKey) {
      return {
        openingDialect: topic.openingDialect,
        openingEnglish: topic.openingEnglish,
        hints: topic.hints || []
      };
    }

    try {
      const parsed = await callGeminiTextJson({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `You are ${persona.name} (${persona.age}), ${persona.job} from ${persona.city}, Norway, starting a live video call about "${topic.title} - ${topic.subtitle}".
Write a fresh opening greeting in Norwegian (${persona.dialectName} dialect) STRICTLY adapted to CEFR level ${levelObj.code} (${levelObj.label}):
${levelObj.llmInstruction}

IMPORTANT:
- For A1: Keep it VERY short and basic (e.g. 2 tiny sentences, 4-7 words each, A1 vocabulary only, easy yes/no or simple question).
- For A2: Keep it short and clear (2 simple everyday sentences, familiar words).
- For B1: Natural everyday conversation (2 sentences with light dialect).
- For B2: Fluent, expressive dialect with idioms (2-3 sentences).
- For C1: Rich, authentic native dialect, nuance, and humor (2-3 sentences).

Return strict JSON with:
- openingDialect: your opening spoken greeting in Norwegian tailored strictly to ${levelObj.code}.
- openingEnglish: natural English translation of openingDialect.
- hints: array of 3 objects [{ no, en }] with level-appropriate (${levelObj.code}) Norwegian replies the learner could say next.`
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              openingDialect: { type: 'STRING' },
              openingEnglish: { type: 'STRING' },
              hints: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    no: { type: 'STRING' },
                    en: { type: 'STRING' }
                  },
                  required: ['no', 'en']
                }
              }
            },
            required: ['openingDialect', 'openingEnglish', 'hints']
          }
        }
      });

      if (parsed?.openingDialect) {
        return {
          openingDialect: parsed.openingDialect,
          openingEnglish: parsed.openingEnglish || topic.openingEnglish,
          hints: parsed.hints?.length ? parsed.hints : topic.hints || []
        };
      }
    } catch (err) {
      console.warn('[MeoLingo] Level-adapted opening failed, using fallback:', err);
    }

    return {
      openingDialect: topic.openingDialect,
      openingEnglish: topic.openingEnglish,
      hints: topic.hints || []
    };
  };

  const startLiveVideoCall = async (personaOverride = null, topicOverride = null) => {
    ensureAudioContext();
    stopSpeaking();
    cleanupLiveCallSession();

    const activePersona = personaOverride?.id ? personaOverride : selectedPersona;
    const activeLevel = currentCefrLevel;
    const pacedPersona = getVideoCallPersonaForLevel(activePersona, activeLevel);
    const effectiveRate = Number(
      Math.max(0.7, Math.min(1.15, playbackSpeed * activeLevel.paceRate)).toFixed(2)
    );
    const personaTopics = activePersona.topics || PRESET_PERSONAS[0].topics;
    const matchingSelectedTopic =
      selectedTopic && personaTopics.some((t) => t.id === selectedTopic.id)
        ? selectedTopic
        : null;
    const activeTopic =
      topicOverride?.openingDialect
        ? topicOverride
        : matchingSelectedTopic || personaTopics[0];

    setSelectedPersona(activePersona);
    setSelectedTopic(activeTopic);
    setCurrentHints([]);

    setLiveAiCaption('');
    setLiveAiTranslation('');
    setLiveUserCaption('');
    setIsGenerating(true);
    setStep('videocall');
    setLiveModeStatus('connecting');

    // Attempt native Gemini Live API real-time WebSocket stream if an API key is provided
    try {
      const apiKey = userApiKey.trim();
      if (!apiKey) {
        throw new Error('No API key configured for Live WebSocket');
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const inputAudioContext = new AudioCtx({ sampleRate: 16000 });
      const outputAudioContext = new AudioCtx();
      liveInputCtxRef.current = inputAudioContext;
      liveOutputCtxRef.current = outputAudioContext;
      liveNextStartTimeRef.current = 0;

      const outputAnalyser = outputAudioContext.createAnalyser();
      outputAnalyser.fftSize = 256;
      outputAnalyser.connect(outputAudioContext.destination);
      startLipSyncLoop(outputAnalyser);

      const workletCode = `
        class RecorderProcessor extends AudioWorkletProcessor {
          process(inputs) {
            const input = inputs[0];
            if (input && input.length > 0) {
              this.port.postMessage(input[0]);
            }
            return true;
          }
        }
        registerProcessor('recorder-processor', RecorderProcessor);
      `;
      const workletBlob = new Blob([workletCode], {
        type: 'application/javascript'
      });
      const workletUrl = URL.createObjectURL(workletBlob);
      await inputAudioContext.audioWorklet.addModule(workletUrl);

      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      let currentInTranscript = '';
      let currentOutTranscript = '';

      const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`;
      const ws = new WebSocket(wsUrl);

      const sessionPromise = new Promise((resolve, reject) => {
        const connectTimeout = setTimeout(() => {
          try {
            ws.close();
          } catch {}
          reject(new Error('Gemini Live WebSocket timed out'));
        }, 2500);

        ws.onopen = () => {
          clearTimeout(connectTimeout);
          // Send initial BidiGenerateContent setup payload using latest Gemini 3.8 Live native audio model
          ws.send(
            JSON.stringify({
              setup: {
                model: 'models/gemini-3.8-live',
                generationConfig: {
                  responseModalities: ['AUDIO'],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: {
                        voiceName: activePersona.ttsVoice || 'Fenrir'
                      }
                    }
                  }
                },
                outputAudioTranscription: {},
                inputAudioTranscription: {},
                systemInstruction: {
                  parts: [
                    {
                      text: `Du er ${activePersona.name} (${activePersona.age}), ${activePersona.job} fra ${activePersona.city}. Du er i en ekte videosamtale (FaceTime) med en som lærer norsk på CEFR-nivå ${activeLevel.code} (${activeLevel.label}).
Tilpass både språkkompleksitet og taletempo strengt til nivå ${activeLevel.code}:
- Kompleksitet: ${activeLevel.llmInstruction}
- Tempo og stemme: ${activeLevel.voicePaceDirection}
Snakk naturlig og varmt på ${activePersona.dialectName} dialekt (${(activePersona.signatureWords || []).join(', ')}), tilpasset ${activeLevel.code}-nivået. Avslutt alltid med et hyggelig oppfølgingsspørsmål som passer nivå ${activeLevel.code}.`
                    }
                  ]
                }
              }
            })
          );

          const sessionAdapter = {
            sendRealtimeInput: (payload) => {
              if (ws.readyState !== WebSocket.OPEN) return;
              if (payload.audio) {
                ws.send(
                  JSON.stringify({
                    realtimeInput: {
                      mediaChunks: [
                        {
                          mimeType: payload.audio.mimeType,
                          data: payload.audio.data
                        }
                      ]
                    }
                  })
                );
              } else if (payload.text) {
                ws.send(
                  JSON.stringify({
                    clientContent: {
                      turns: [
                        {
                          role: 'user',
                          parts: [{ text: payload.text }]
                        }
                      ],
                      turnComplete: true
                    }
                  })
                );
              }
            },
            close: () => {
              try {
                ws.close();
              } catch (e) {}
            }
          };

          setLiveModeStatus('connected');
          setIsGenerating(false);
          setIsListening(true);
          const source = inputAudioContext.createMediaStreamSource(micStream);
          const recorder = new AudioWorkletNode(
            inputAudioContext,
            'recorder-processor'
          );
          recorder.port.onmessage = (event) => {
            const pcmBlob = createLivePcmBlob(event.data);
            sessionAdapter.sendRealtimeInput({ audio: pcmBlob });
          };
          source.connect(recorder);
          recorder.connect(inputAudioContext.destination);

          // Prompt persona to greet immediately at the learner's selected CEFR level
          sessionAdapter.sendRealtimeInput({
            text: `Start videosamtalen på ${activePersona.dialectName} dialekt tilpasset CEFR-nivå ${activeLevel.code} (${activeLevel.label}). Tema: "${activeTopic.title}". Tilpass lengde, ordforråd og taletempo til nivå ${activeLevel.code}.`
          });

          resolve(sessionAdapter);
        };

        ws.onerror = (err) => {
          reject(err);
        };
      });

      ws.onmessage = async (event) => {
        try {
          const rawData =
            event.data instanceof Blob ? await event.data.text() : event.data;
          const message = JSON.parse(rawData);

          if (message.serverContent?.inputTranscription) {
            currentInTranscript +=
              message.serverContent.inputTranscription.text || '';
            setLiveUserCaption(currentInTranscript);
          }
          if (message.serverContent?.outputTranscription) {
            currentOutTranscript +=
              message.serverContent.outputTranscription.text || '';
            setLiveAiCaption(currentOutTranscript);
          }
          if (message.serverContent?.turnComplete) {
            if (currentInTranscript.trim()) {
              awardPracticeXp(15);
            }
            currentInTranscript = '';
            currentOutTranscript = '';
          }

          const base64Audio =
            message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          if (base64Audio) {
            setIsPlayingAudio(true);
            const rawPcmBytes = decodeBase64(base64Audio);

            if (talkingHeadReadyRef.current && talkingHeadRef.current) {
              // Stream 24kHz PCM16 + real-time audio-derived visemes directly into TalkingHead 3D avatar
              try {
                if (!talkingHeadStreamActiveRef.current) {
                  talkingHeadStreamActiveRef.current = true;
                  await talkingHeadRef.current.streamStart(
                    {
                      sampleRate: 24000,
                      lipsyncType: 'visemes',
                      lipsyncLang: 'no'
                    },
                    () => setIsPlayingAudio(true),
                    () => setIsPlayingAudio(false)
                  );
                }
                const audioVisemes = pcm16ToAudioVisemes(rawPcmBytes, 24000);
                const payload = { audio: rawPcmBytes.buffer };
                if (audioVisemes.visemes.length > 0) {
                  payload.visemes = audioVisemes.visemes;
                  payload.vtimes = audioVisemes.vtimes;
                  payload.vdurations = audioVisemes.vdurations;
                }
                talkingHeadRef.current.streamAudio(payload);
              } catch {}
            } else {
              liveNextStartTimeRef.current = Math.max(
                liveNextStartTimeRef.current,
                outputAudioContext.currentTime
              );
              const audioBuffer = await decodeLivePcmAudioData(
                rawPcmBytes,
                outputAudioContext,
                24000,
                1
              );
              const source = outputAudioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputAnalyser);
              source.addEventListener('ended', () => {
                liveSourcesRef.current.delete(source);
                if (liveSourcesRef.current.size === 0) {
                  setIsPlayingAudio(false);
                }
              });
              source.start(liveNextStartTimeRef.current);
              liveNextStartTimeRef.current += audioBuffer.duration;
              liveSourcesRef.current.add(source);
            }
          }

          if (message.serverContent?.interrupted) {
            if (talkingHeadStreamActiveRef.current && talkingHeadRef.current) {
              try {
                talkingHeadRef.current.streamInterrupt();
              } catch {}
            }
            for (const src of liveSourcesRef.current.values()) {
              try {
                src.stop();
              } catch (e) {}
              liveSourcesRef.current.delete(src);
            }
            liveNextStartTimeRef.current = 0;
            setIsPlayingAudio(false);
          }
        } catch (parseErr) {
          // Ignore non-JSON frame
        }
      };

      ws.onclose = () => {
        setIsListening(false);
      };

      liveSessionPromiseRef.current = sessionPromise;
      await sessionPromise;
    } catch (err) {
      // Seamless video call fallback with TalkingHead 3D lip sync + CEFR level adaptation
      setLiveModeStatus('fallback');
      const ctx = ensureAudioContext();
      const adapted = await generateLevelAdaptedOpening(
        activePersona,
        activeTopic,
        activeLevel
      );
      setIsGenerating(false);
      setLiveAiCaption(adapted.openingDialect);
      setLiveAiTranslation(adapted.openingEnglish);
      if (adapted.hints?.length) {
        setCurrentHints(adapted.hints);
      }
      // Warm up Gemini TTS audio in parallel while TalkingHead finishes mounting
      if (ctx && userApiKey.trim()) {
        fetchGeminiTtsAudioBuffer(
          adapted.openingDialect,
          pacedPersona,
          ctx
        ).catch(() => {});
      }
      if (talkingHeadReadyRef.current) {
        speakNorwegianText(
          adapted.openingDialect,
          'videocall-init',
          effectiveRate,
          pacedPersona
        );
      } else {
        pendingVideoGreetingRef.current = {
          text: adapted.openingDialect,
          messageId: 'videocall-init',
          speed: effectiveRate,
          persona: pacedPersona
        };
      }
    }
  };

  // Handle spoken/typed turn while inside Video Call mode
  const handleVideoCallTurn = async (textToSubmit) => {
    const trimmed = (textToSubmit || inputText).trim();
    if (!trimmed || isGenerating) return;

    ensureAudioContext();
    stopSpeaking();
    setInputText('');
    setLiveUserCaption(trimmed);
    setIsGenerating(true);

    // If connected to Gemini Live WebSocket, send directly over real-time stream
    if (liveModeStatus === 'connected' && liveSessionPromiseRef.current) {
      liveSessionPromiseRef.current.then((session) => {
        session.sendRealtimeInput({ text: trimmed });
      });
      awardPracticeXp(15);
      setIsGenerating(false);
      return;
    }

    let result;
    try {
      result = await callGeminiRoleplayEngine(trimmed);
    } catch (err) {
      result = evaluateNorwegianTurnLocally(
        trimmed,
        selectedPersona,
        selectedTopic,
        turnCount
      );
    }

    awardPracticeXp(result.xpEarned || 20);
    setTurnCount((c) => c + 1);
    setLiveAiCaption(result.personaReply);
    setLiveAiTranslation(result.personaReplyTranslation);

    if (result.unlockedSlang && result.unlockedSlang.word) {
      unlockGlossaryWords(result.unlockedSlang, {
        prepend: true,
        onNewCount: (n) => setNewGlossaryCount((c) => c + n)
      });
    }

    if (result.suggestedHints && result.suggestedHints.length > 0) {
      setCurrentHints(result.suggestedHints);
    }

    setIsGenerating(false);
    const pacedPersona = getVideoCallPersonaForLevel(
      selectedPersona,
      currentCefrLevel
    );
    const effectiveRate = Number(
      Math.max(
        0.7,
        Math.min(1.15, playbackSpeed * currentCefrLevel.paceRate)
      ).toFixed(2)
    );
    speakNorwegianText(
      result.personaReply,
      `videocall-${Date.now()}`,
      effectiveRate,
      pacedPersona
    );
  };

  // ==========================================
  // 6. MICROPHONE SPEECH-TO-TEXT (WEB SPEECH API + FALLBACK)
  // ==========================================
  const toggleMicrophone = () => {
    setSpeechError(null);
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Provide an instant simulated spoken Norwegian phrase from hints so the user can test voice input anywhere
      setIsListening(true);
      setTimeout(() => {
        const sampleSpoken =
          currentHints?.[0]?.no ||
          'Eg vil gjerne ha ein stor kaffi, takk! Koss går det med deg i dag?';
        setInputText(sampleSpoken);
        setIsListening(false);
      }, 1200);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'nb-NO';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInputText(transcript);
      };

      recognition.onerror = () => {
        // Graceful fallback if mic permission is blocked inside iframe preview
        const fallbackPhrase =
          currentHints?.[0]?.no ||
          'Jeg synes det er veldig gøy å øve på å snakke norsk med deg!';
        setInputText(fallbackPhrase);
        setSpeechError(
          'Mikrofon i forhåndsvisning simulert – satte inn talefrase!'
        );
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      const fallbackPhrase =
        currentHints?.[0]?.no ||
        'Jeg vil gjerne bestille en kaffe og øve på dialekt!';
      setInputText(fallbackPhrase);
      setIsListening(false);
    }
  };

  // ==========================================
  // 7. PERSONA & TOPIC SELECTION HANDLERS
  // ==========================================
  const handleSelectPersona = (persona) => {
    ensureAudioContext();
    stopSpeaking();
    setSelectedPersona(persona);
    setSelectedTopic(null);
    unlockGlossaryWords(persona.initialGlossary || []);
    setStep('icebreaker');
  };

  const handleCreateCustomPersona = (e) => {
    e.preventDefault();
    if (!customForm.name.trim()) return;

    const isStavanger = customForm.dialectName.toLowerCase().includes('stavanger');
    const isTronder = customForm.dialectName.toLowerCase().includes('trønder');
    const isNord = customForm.dialectName.toLowerCase().includes('nord');

    const baseTemplate = isStavanger
      ? PRESET_PERSONAS[0]
      : isTronder
      ? PRESET_PERSONAS[1]
      : isNord
      ? PRESET_PERSONAS[2]
      : PRESET_PERSONAS[3];

    const customPersona = {
      ...baseTemplate,
      id: `custom-${Date.now()}`,
      name: customForm.name.trim(),
      age: parseInt(customForm.age, 10) || 29,
      job: customForm.job.trim() || 'Lokal kjentmann',
      city: customForm.city.trim() || 'Norge',
      dialectName: customForm.dialectName,
      vibe: customForm.vibe,
      emoji: '🦊',
      badge: 'Egendefinert',
      description: `${customForm.vibe}. Jobber som ${customForm.job} i ${customForm.city} og snakker ${customForm.dialectName}.`
    };

    setShowCustomBuilder(false);
    handleSelectPersona(customPersona);
  };

  const startConversationWithTopic = (topic) => {
    ensureAudioContext();
    stopSpeaking();
    setSelectedTopic(topic);
    setCurrentHints(topic.hints || []);
    setTurnCount(0);

    const initialMsgId = `msg-init-${Date.now()}`;
    const initialMessage = {
      id: initialMsgId,
      role: 'persona',
      dialectText: topic.openingDialect,
      bokmalText: topic.openingBokmal,
      englishText: topic.openingEnglish,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    setMessages([initialMessage]);
    setStep('chat');

    if (autoSpeak) {
      setTimeout(() => {
        speakNorwegianText(
          topic.openingDialect,
          initialMsgId,
          1.0,
          selectedPersona
        );
      }, 350);
    }
  };

  const handleSurpriseTopic = () => {
    const topics = selectedPersona.topics || PRESET_PERSONAS[0].topics;
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    startConversationWithTopic(randomTopic);
  };

  // ==========================================
  // 8. GEMINI API + FALLBACK CONVERSATION ENGINE
  // ==========================================
  const callGeminiRoleplayEngine = async (userMessage) => {
    const systemPrompt = `You are "${selectedPersona.name}", a ${selectedPersona.age}-year-old ${selectedPersona.job} from ${selectedPersona.city}, Norway.
You speak authentic ${selectedPersona.dialectName} dialect with a "${selectedPersona.vibe}" personality.
Signature dialect words you naturally use: ${(selectedPersona.signatureWords || []).join(', ')}.
Current conversation topic: "${selectedTopic?.title} - ${selectedTopic?.subtitle}".

IMPORTANT — Learner's target Norwegian proficiency level: ${currentCefrLevel.code} (${currentCefrLevel.label}).
${currentCefrLevel.llmInstruction}

The user is learning Norwegian and just said: "${userMessage}".
Evaluate their Norwegian message and respond in character, strictly matching the ${currentCefrLevel.code} complexity and pacing rules above.
Return a strict JSON object with these properties:
- score: integer from 0 to 100 evaluating grammar, vocabulary, and effort.
- grammarCorrection: string showing the corrected Norwegian sentence (pay attention to V2 word order inversions, en/ei/et noun genders, and definite suffixes). If already perfect, repeat their sentence with proper punctuation.
- dialectVersion: string showing how YOU (${selectedPersona.name}) would naturally phrase the user's exact thought in authentic ${selectedPersona.dialectName} dialect.
- explanation: 1 concise, encouraging sentence in Norwegian (with key grammatical terms) explaining any grammar correction or praising specific grammar they got right.
- xpEarned: integer between 10 and 30 based on accuracy and effort.
- unlockedSlang: object with { word, dialect, bokmal, english, example } for one authentic local dialect word or expression used in your reply.
- personaReply: your natural in-character spoken response in authentic ${selectedPersona.dialectName} dialect (2-3 sentences max), ALWAYS ending with a direct, engaging follow-up question in dialect to keep the conversation flowing.
- personaReplyBokmal: standard Bokmål transcription of your personaReply.
- personaReplyTranslation: natural English translation of your personaReply.
- suggestedHints: array of 3 objects [{ no, en }] offering natural Norwegian reply sentences the user could say next.`;

    const payload = {
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Conversation history so far:\n${messages
                .slice(-4)
                .map((m) =>
                  m.role === 'persona'
                    ? `${selectedPersona.name}: ${m.dialectText}`
                    : `Bruker: ${m.text}`
                )
                .join('\n')}\n\nBruker sier nå: "${userMessage}"`
            }
          ]
        }
      ],
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            score: { type: 'INTEGER' },
            grammarCorrection: { type: 'STRING' },
            dialectVersion: { type: 'STRING' },
            explanation: { type: 'STRING' },
            xpEarned: { type: 'INTEGER' },
            unlockedSlang: {
              type: 'OBJECT',
              properties: {
                word: { type: 'STRING' },
                dialect: { type: 'STRING' },
                bokmal: { type: 'STRING' },
                english: { type: 'STRING' },
                example: { type: 'STRING' }
              },
              required: ['word', 'dialect', 'bokmal', 'english', 'example']
            },
            personaReply: { type: 'STRING' },
            personaReplyBokmal: { type: 'STRING' },
            personaReplyTranslation: { type: 'STRING' },
            suggestedHints: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  no: { type: 'STRING' },
                  en: { type: 'STRING' }
                },
                required: ['no', 'en']
              }
            }
          },
          required: [
            'score',
            'grammarCorrection',
            'dialectVersion',
            'explanation',
            'xpEarned',
            'unlockedSlang',
            'personaReply',
            'personaReplyBokmal',
            'personaReplyTranslation',
            'suggestedHints'
          ]
        }
      }
    };

    return await callGeminiTextJson(payload);
  };

  const handleSendUserTurn = async (e) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isGenerating) return;

    ensureAudioContext();
    stopSpeaking();
    setInputText('');
    setIsGenerating(true);

    const userMsgId = `user-${Date.now()}`;
    const pendingUserMsg = {
      id: userMsgId,
      role: 'user',
      text: trimmed,
      coach: null,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    setMessages((prev) => [...prev, pendingUserMsg]);

    let result;
    try {
      result = await callGeminiRoleplayEngine(trimmed);
    } catch (err) {
      // Seamless, intelligent local multi-turn fallback simulation
      await new Promise((r) => setTimeout(r, 650));
      result = evaluateNorwegianTurnLocally(
        trimmed,
        selectedPersona,
        selectedTopic,
        turnCount
      );
    }

    // Update XP & Level check
    const oldLevel = currentLevelObj.level;
    const gainedXp = Math.max(10, Math.min(30, result.xpEarned || 20));
    const nextXp = xp + gainedXp;
    awardPracticeXp(gainedXp);

    const nextLevelObj =
      LEVELS.slice()
        .reverse()
        .find((l) => nextXp >= l.minXp) || LEVELS[0];
    if (nextLevelObj.level > oldLevel) {
      setLevelUpBanner(
        `Nivå opp! Du er nå Nivå ${nextLevelObj.level}: ${nextLevelObj.title}! 🎉`
      );
      setTimeout(() => setLevelUpBanner(null), 5000);
    }

    // Update Hearts in Challenge Mode if score < 55
    if (!chillMode && result.score < 55) {
      setHearts((h) => Math.max(1, h - 1));
    }

    // Unlock new slang word in Dialect Glossary
    if (result.unlockedSlang && result.unlockedSlang.word) {
      unlockGlossaryWords(result.unlockedSlang, {
        prepend: true,
        onNewCount: (n) => setNewGlossaryCount((c) => c + n)
      });
    }

    const personaReplyId = `persona-${Date.now()}`;
    const personaMsg = {
      id: personaReplyId,
      role: 'persona',
      dialectText: result.personaReply,
      bokmalText: result.personaReplyBokmal || result.personaReply,
      englishText: result.personaReplyTranslation,
      unlockedWord: result.unlockedSlang?.word,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    // Attach Block A (Grammar & Dialect Coach Card) to User Message, and append Block B (Persona Reply)
    setMessages((prev) =>
      prev
        .map((m) =>
          m.id === userMsgId
            ? {
                ...m,
                coach: {
                  score: result.score,
                  grammarCorrection: result.grammarCorrection,
                  dialectVersion: result.dialectVersion,
                  explanation: result.explanation,
                  xpEarned: gainedXp,
                  unlockedSlang: result.unlockedSlang
                }
              }
            : m
        )
        .concat(personaMsg)
    );

    if (result.suggestedHints && result.suggestedHints.length > 0) {
      setCurrentHints(result.suggestedHints);
    }

    setTurnCount((c) => c + 1);
    setIsGenerating(false);

    if (autoSpeak) {
      setTimeout(() => {
        speakNorwegianText(
          result.personaReply,
          personaReplyId,
          1.0,
          selectedPersona
        );
      }, 250);
    }
  };

  // Helper for rendering Topic Icon
  const renderTopicIcon = (iconName) => {
    switch (iconName) {
      case 'Coffee':
        return <Coffee className="w-6 h-6 text-amber-600" />;
      case 'Mountain':
        return <Mountain className="w-6 h-6 text-emerald-600" />;
      case 'ShoppingBag':
        return <ShoppingBag className="w-6 h-6 text-rose-600" />;
      default:
        return <Compass className="w-6 h-6 text-sky-600" />;
    }
  };

  // English display copy for the landing page & HUD (keeps persona voice/dialect configs untouched)
  const LEVEL_TITLES_EN = {
    1: 'Tourist',
    2: 'Newcomer',
    3: 'Neighbor',
    4: 'Dialect Friend',
    5: 'Local'
  };

  const LANDING_PERSONA_EN = {
    sander: {
      badge: 'Western Norway',
      job: 'Offshore Worker',
      dialectName: 'Stavanger',
      description:
        'Works two weeks on an offshore platform in the North Sea and has four weeks off in Stavanger. Loves coffee, surfing at Jæren, and a good chat.'
    },
    marte: {
      badge: 'Trøndelag',
      job: 'NTNU Student',
      dialectName: 'Trøndersk',
      description:
        'Studies marine technology in Trondheim and volunteers at Studentersamfundet. Speaks authentic Trøndersk with local contractions like "æ" and "itj".'
    }
  };

  // ==========================================
  // ==========================================
  // 9. RENDER UI
  // ==========================================
  const progressRingRadius = 34;
  const progressRingCircumference = 2 * Math.PI * progressRingRadius;
  const displayProgressPct = Math.max(8, Math.min(100, Math.round(levelProgressPct)));
  const progressRingOffset =
    progressRingCircumference * (1 - displayProgressPct / 100);

  const scrollToLandingSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#070e1c] text-slate-100 flex font-sans selection:bg-emerald-500/30">
      {/* ==========================================
          LEFT NAVIGATION SIDEBAR (LANDING PAGE)
         ========================================== */}
      {step === 'onboarding' && (
        <aside className="hidden lg:flex w-60 shrink-0 flex-col justify-between bg-[#0a1324] border-r border-slate-800/80 px-4 py-5 sticky top-0 h-screen">
          <div className="space-y-6">
            {/* Brand */}
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-3 px-2 group text-left w-full"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20 group-hover:brightness-110 transition-all shrink-0">
                <MessageSquare className="w-5 h-5 fill-slate-950/20 stroke-[2.4]" />
              </div>
              <div className="leading-tight">
                <span className="font-extrabold text-base tracking-tight text-white block">
                  Speak
                </span>
                <span className="font-extrabold text-base tracking-tight text-white block">
                  Norwegian!
                </span>
              </div>
            </button>

            {/* Primary Nav */}
            <nav className="space-y-1.5">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold text-sm transition-all"
              >
                <Home className="w-4 h-4 text-emerald-400" />
                <span>Home</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToLandingSection('landing-progress')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 font-medium text-sm transition-all"
              >
                <BarChart3 className="w-4 h-4" />
                <span>My Progress</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToLandingSection('landing-partners')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 font-medium text-sm transition-all"
              >
                <Play className="w-4 h-4" />
                <span>Practice</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowGlossary(true);
                  setNewGlossaryCount(0);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 font-medium text-sm transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span>Grammar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowGlossary(true);
                  setNewGlossaryCount(0);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 font-medium text-sm transition-all"
              >
                <Bookmark className="w-4 h-4" />
                <span>Vocabulary</span>
                {glossary.length > 0 && (
                  <span className="ml-auto text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300">
                    {glossary.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 font-medium text-sm transition-all"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
            </nav>
          </div>

          {/* Bottom Confidence Card */}
          <div className="rounded-2xl bg-gradient-to-b from-[#111f38] to-[#0c1629] border border-slate-700/60 p-4 relative overflow-hidden">
            <div className="relative z-10 space-y-2.5">
              <div className="text-xl leading-none">🇳🇴</div>
              <p className="text-sm font-bold text-white leading-snug">
                Learn Norwegian with confidence!
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Practice authentic dialects with synced live subtitles & instant coaching.
              </p>
              <button
                type="button"
                onClick={() => {
                  const firstPersona = PRESET_PERSONAS[0];
                  startLiveVideoCall(firstPersona, firstPersona.topics[0]);
                }}
                className="w-full mt-1 py-2 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Quick Video Call</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Right Column: Top HUD + Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* ==========================================
            PERSISTENT TOP GAMIFICATION HUD
           ========================================== */}
        <header className="sticky top-0 z-30 bg-[#0a1324]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 py-3">
          <div
            className={`${
              step === 'onboarding' ? 'max-w-[1220px]' : 'max-w-5xl'
            } mx-auto flex items-center justify-between gap-2 sm:gap-4`}
          >
            {/* Left: Back/Brand (or Voice & Subtitles Pill on Landing Desktop) */}
            <div className="flex items-center gap-2.5">
              {step !== 'onboarding' && (
                <button
                  onClick={() => {
                    stopSpeaking();
                    if (step === 'videocall') cleanupLiveCallSession();
                    setStep(
                      step === 'videocall' || step === 'chat'
                        ? 'icebreaker'
                        : 'onboarding'
                    );
                  }}
                  className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700/70 transition-all text-slate-200"
                  title="Back"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              {/* Brand button: shown on non-onboarding steps or mobile/tablet */}
              <button
                onClick={() => {
                  stopSpeaking();
                  if (step === 'videocall') cleanupLiveCallSession();
                  setStep('onboarding');
                }}
                className={`${
                  step === 'onboarding' ? 'flex lg:hidden' : 'flex'
                } items-center gap-2.5 group text-left`}
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-slate-950 font-black text-base shadow-sm group-hover:brightness-110 transition-all">
                  🇳🇴
                </div>
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-white">
                  Speak Norwegian!
                </span>
              </button>

              {/* Voice & Subtitles badge */}
              <div className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/70 border border-slate-700/70 text-slate-300 text-[11px] font-bold uppercase tracking-wider">
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Voice & Subtitles</span>
              </div>
            </div>

            {/* Right / Center Gamification Pills & Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Daily Streak */}
              <div
                className="flex items-center gap-1.5 bg-slate-800/80 border border-slate-700/80 px-3 py-1.5 rounded-full"
                title="Daily streak"
              >
                <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
                <span className="font-bold text-slate-100 text-xs sm:text-sm">
                  {streak}
                </span>
              </div>

              {/* XP Progress & Current Level */}
              <div className="hidden sm:flex items-center gap-3 bg-slate-800/80 border border-slate-700/80 px-3.5 py-1.5 rounded-full">
                <div className="flex flex-col min-w-[120px] md:min-w-[145px]">
                  <span className="text-[11px] font-bold text-slate-200 leading-none mb-1">
                    Level {currentLevelObj.level}:{' '}
                    {LEVEL_TITLES_EN[currentLevelObj.level] || currentLevelObj.title}
                  </span>
                  <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-500"
                      style={{ width: `${levelProgressPct}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-300 whitespace-nowrap">
                  {xp} XP
                </span>
              </div>

              {/* Hearts / Chill Mode Toggle */}
              <button
                onClick={() => {
                  setChillMode((prev) => !prev);
                  setHearts(5);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${
                  chillMode
                    ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-100 hover:border-rose-500/50'
                }`}
                title={
                  chillMode
                    ? 'Chill Mode (Unlimited hearts) – Click for Challenge Mode'
                    : 'Challenge Mode – Click for Chill Mode'
                }
              >
                <Heart
                  className={`w-4 h-4 ${
                    chillMode
                      ? 'text-sky-400 fill-sky-400'
                      : 'text-rose-500 fill-rose-500'
                  }`}
                />
                {chillMode ? (
                  <div className="flex items-center gap-1">
                    <InfinityIcon className="w-3.5 h-3.5 font-bold" />
                    <span className="hidden xl:inline text-xs font-bold">
                      Chill
                    </span>
                  </div>
                ) : (
                  <span className="font-bold text-xs sm:text-sm">
                    {hearts}
                  </span>
                )}
              </button>

              {/* Open Glossary CTA */}
              <button
                onClick={() => {
                  setShowGlossary(true);
                  setNewGlossaryCount(0);
                }}
                className="relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden md:inline">Open Glossary</span>
                <span className="bg-amber-950/15 px-1.5 py-0.5 rounded-full text-[11px] font-black">
                  {glossary.length}
                </span>
                {newGlossaryCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center shadow animate-bounce">
                    +{newGlossaryCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setShowSettings(true)}
                className="p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/80 transition-all"
                title="Settings & Gemini API Key"
              >
                <Settings className="w-4 h-4" />
              </button>

              {/* Account / Auth Button */}
              {user ? (
                <div className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-slate-800/90 border border-emerald-500/35">
                  <Cloud
                    className={`w-3.5 h-3.5 shrink-0 ${
                      syncStatus === 'error'
                        ? 'text-rose-400'
                        : syncStatus === 'saving' || syncStatus === 'loading'
                          ? 'text-amber-300 animate-pulse'
                          : 'text-emerald-400'
                    }`}
                    title={
                      syncStatus === 'error'
                        ? 'Cloud sync error'
                        : syncStatus === 'saving'
                          ? 'Saving progress...'
                          : 'Progress synced to cloud'
                    }
                  />
                  <span className="hidden lg:inline text-xs font-bold text-slate-200 max-w-[110px] truncate">
                    {user.user_metadata?.display_name ||
                      user.user_metadata?.full_name ||
                      user.email?.split('@')[0]}
                  </span>
                  <button
                    type="button"
                    onClick={signOut}
                    className="p-1.5 rounded-full hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                    title="Log out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode('login');
                    setShowAuthModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-bold text-xs sm:text-sm transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Log in</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile XP Bar */}
          <div className="sm:hidden mt-2.5 flex items-center gap-2 px-1">
            <span className="text-[11px] font-bold text-emerald-300 whitespace-nowrap">
              Level {currentLevelObj.level}:{' '}
              {LEVEL_TITLES_EN[currentLevelObj.level] || currentLevelObj.title}
            </span>
            <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${levelProgressPct}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-slate-400">{xp} XP</span>
          </div>
        </header>

        {/* Level Up Celebration Toast */}
        {levelUpBanner && (
          <div className="bg-emerald-500 text-white font-extrabold text-center py-2.5 px-4 shadow-md flex items-center justify-center gap-2 animate-bounce">
            <Sparkles className="w-5 h-5" />
            <span>{levelUpBanner}</span>
          </div>
        )}

        {/* ==========================================
            MAIN CONTENT AREA
           ========================================== */}
        <main
          className={`flex-1 ${
            step === 'onboarding' ? 'max-w-[1220px]' : 'max-w-5xl'
          } w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 flex flex-col`}
        >
          {/* ==========================================
              STEP 1: PERSONA & DIALECT BUILDER (ONBOARDING)
             ========================================== */}
          {step === 'onboarding' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Hero Banner with Norwegian Fjord Illustration */}
              <section className="relative rounded-3xl border border-slate-700/70 overflow-hidden shadow-2xl shadow-black/40 min-h-[250px] sm:min-h-[275px] flex items-center bg-[#0c172b]">
                {/* Scenic Fjord Backdrop */}
                <div className="absolute inset-0">
                  <NorwegianFjordBackdrop />
                </div>

                {/* Top-Right API Status Pill */}
                <button
                  type="button"
                  onClick={() => setShowSettings(true)}
                  className="absolute top-4 right-4 z-20 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/75 hover:bg-slate-900/90 backdrop-blur-md border border-slate-600/60 text-xs font-semibold text-slate-200 shadow-lg transition-all"
                >
                  <Key className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {userApiKey ? 'Gemini API key active' : 'Connect API key'}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      userApiKey
                        ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                        : 'bg-amber-400'
                    }`}
                  />
                </button>

                {/* Hero Copy & CTA */}
                <div className="relative z-10 p-6 sm:p-8 md:p-10 max-w-xl space-y-4">
                  <h1 className="text-3xl sm:text-[2.35rem] font-extrabold text-white tracking-tight leading-[1.12]">
                    Learn real spoken
                    <br />
                    Norwegian{' '}
                    <span className="text-emerald-400">
                      with live subtitles!
                    </span>
                  </h1>
                  <p className="text-slate-300/95 text-sm sm:text-[15px] leading-relaxed max-w-md">
                    In Norway, people speak local dialects in everyday life. Pick
                    a local character, hear authentic pronunciation with synced
                    subtitles, and get instant grammar help!
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => scrollToLandingSection('landing-partners')}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/30 transition-all active:scale-[0.98]"
                    >
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>Start Learning</span>
                      <ChevronRight className="w-4 h-4 -ml-1" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Norwegian CEFR Proficiency Level Selector (A1 - C1) */}
              <section
                id="landing-levels"
                className="rounded-3xl bg-[#0c1629]/90 border border-slate-800/90 p-5 shadow-xl shadow-black/25 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <div className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-white">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <span>Your Norwegian Level</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400">
                      Adapts conversation complexity, vocabulary, and speaking pace in Video Call.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 text-xs font-semibold self-start sm:self-auto whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>
                      Selected: {currentCefrLevel.code} – {currentCefrLevel.paceLabel}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {CEFR_LEVELS.map((lvl) => {
                    const active = norwegianLevel === lvl.code;
                    return (
                      <button
                        key={lvl.code}
                        type="button"
                        onClick={() => setNorwegianLevel(lvl.code)}
                        className={`relative rounded-2xl p-4 text-left transition-all overflow-hidden min-h-[104px] flex flex-col justify-between ${
                          active
                            ? 'bg-gradient-to-br from-emerald-500/25 via-emerald-600/15 to-teal-950/60 border-2 border-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.28)]'
                            : 'bg-[#111e36]/90 border border-slate-700/60 hover:border-slate-500/80 hover:bg-[#14233f]'
                        }`}
                      >
                        {/* Active top-right check badge */}
                        {active && (
                          <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center shadow">
                            <CheckCircle2 className="w-4 h-4 stroke-[2.6]" />
                          </span>
                        )}

                        <div className="relative z-10 pr-6">
                          <div
                            className={`text-lg font-extrabold tracking-tight ${
                              active ? 'text-white' : 'text-slate-100'
                            }`}
                          >
                            {lvl.code}
                          </div>
                          <div
                            className={`text-xs font-bold mt-0.5 ${
                              active ? 'text-emerald-200' : 'text-slate-300'
                            }`}
                          >
                            {lvl.label}
                          </div>
                          <div
                            className={`text-[11px] mt-0.5 ${
                              active ? 'text-emerald-100/85' : 'text-slate-400'
                            }`}
                          >
                            {lvl.paceLabel}
                          </div>
                        </div>

                        {/* Illustrated Norwegian landmark icon in bottom-right */}
                        <div className="absolute right-2.5 bottom-2 pointer-events-none">
                          <CefrLevelIcon code={lvl.code} active={active} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Bottom Dashboard Grid: Character Cards + Right Progress/Quick Actions */}
              <section
                id="landing-partners"
                className="grid grid-cols-1 xl:grid-cols-[1fr_1fr_275px] gap-5 items-stretch"
              >
                {/* Preset Character Cards (Crisp Light Cards) */}
                {PRESET_PERSONAS.map((persona) => {
                  const enCopy = LANDING_PERSONA_EN[persona.id];
                  const isPreviewPlaying =
                    activeAudioId === `preview-${persona.id}` && isPlayingAudio;
                  return (
                    <div
                      key={persona.id}
                      className="bg-[#f3f6fb] text-slate-900 rounded-3xl p-5 shadow-xl shadow-black/35 border border-white/70 flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div className="flex flex-col sm:flex-row gap-4">
                        {/* Portrait */}
                        <div className="w-full sm:w-32 h-44 sm:h-40 rounded-2xl overflow-hidden shrink-0 shadow-md bg-slate-200">
                          <PersonaPortrait persona={persona} />
                        </div>

                        {/* Persona Details */}
                        <div className="flex-1 min-w-0 flex flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                Available now
                              </span>
                              <h2 className="text-xl font-extrabold text-slate-900 mt-1 leading-tight">
                                {persona.name} ({persona.age})
                              </h2>
                              <p className="text-xs font-semibold text-slate-600 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate">
                                  {enCopy?.job || persona.job} • {persona.city}
                                </span>
                              </p>
                            </div>

                            {/* Circular Voice Sample Preview Button */}
                            <button
                              type="button"
                              onClick={() =>
                                speakNorwegianText(
                                  persona.topics[0].openingDialect,
                                  `preview-${persona.id}`,
                                  1.0,
                                  persona
                                )
                              }
                              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shrink-0 ${
                                isPreviewPlaying
                                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/40'
                                  : 'bg-slate-200/90 hover:bg-slate-300 text-slate-700'
                              }`}
                              title="Play voice sample"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed mt-2.5">
                            {enCopy?.description || persona.description}
                          </p>

                          {/* Signature Dialect Words */}
                          <div className="mt-3">
                            <span className="text-[11px] font-bold text-slate-700 block mb-1.5">
                              Signature dialect words:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {persona.signatureWords.map((word) => (
                                <span
                                  key={word}
                                  className="px-2 py-0.5 rounded-lg bg-slate-200/85 text-slate-700 text-[11px] font-bold"
                                >
                                  «{word}»
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Select Persona & Video Call Buttons */}
                      <div className="flex items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleSelectPersona(persona)}
                          className="flex-1 py-2.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm shadow-md shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                        >
                          <Play className="w-4 h-4 fill-white" />
                          <span>Chat & Speak</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const defaultTopic =
                              persona.topics?.[0] || PRESET_PERSONAS[0].topics[0];
                            startLiveVideoCall(persona, defaultTopic);
                          }}
                          className="py-2.5 px-4 rounded-2xl bg-slate-200/90 hover:bg-slate-300 text-slate-800 font-bold text-sm transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                          title={`Start live video call with ${persona.name}`}
                        >
                          <Video className="w-4 h-4 text-slate-700" />
                          <span>Video Call</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Right Column: Your Progress, Streak Reward & Quick Actions */}
                <div
                  id="landing-progress"
                  className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-4"
                >
                  {/* Your Progress Card */}
                  <div className="rounded-3xl bg-[#0e1a30] border border-slate-700/60 p-4 flex flex-col justify-between shadow-xl shadow-black/25">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-white">
                        <BarChart3 className="w-4 h-4 text-emerald-400" />
                        <span>Your Progress</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowGlossary(true);
                          setNewGlossaryCount(0);
                        }}
                        className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 transition-colors"
                      >
                        Glossary →
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Circular Progress Ring */}
                      <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                          <circle
                            cx="40"
                            cy="40"
                            r={progressRingRadius}
                            fill="none"
                            stroke="#1e293b"
                            strokeWidth="7"
                          />
                          <circle
                            cx="40"
                            cy="40"
                            r={progressRingRadius}
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="7"
                            strokeLinecap="round"
                            strokeDasharray={progressRingCircumference}
                            strokeDashoffset={progressRingOffset}
                            className="transition-all duration-500"
                          />
                        </svg>
                        <span className="absolute text-base font-extrabold text-white">
                          {displayProgressPct}%
                        </span>
                      </div>

                      {/* Skill Checklist */}
                      <div className="space-y-1.5 text-xs font-semibold text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Vocabulary ({glossary.length})</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Grammar Coach</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Speaking ({currentCefrLevel.code})</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-800/90 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-300 font-semibold">
                        <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
                        {xp} XP earned
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-bold text-[11px]">
                        Lvl {currentLevelObj.level}
                      </span>
                    </div>
                  </div>

                  {/* Keep Going Streak Card */}
                  <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-4 shadow-xl shadow-indigo-950/50 flex flex-col justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                        <Trophy className="w-5 h-5 text-amber-300" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-white leading-tight">
                          Keep going!
                        </h3>
                        <p className="text-xs text-indigo-100/90 mt-0.5">
                          {streak > 0
                            ? `You're on a ${streak}-day streak.`
                            : 'Complete a turn today to start your streak!'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectPersona(PRESET_PERSONAS[0])}
                      className="w-full py-2 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center justify-center gap-1 transition-all"
                    >
                      <span>Continue practicing</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Quick Actions Card */}
                  <div className="rounded-3xl bg-[#0e1a30] border border-slate-700/60 p-4 shadow-xl shadow-black/25">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                      Quick Actions
                    </h3>
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setShowGlossary(true);
                          setNewGlossaryCount(0);
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all text-left"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                        <span>Open Glossary</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowSettings(true)}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all text-left"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
                        <span>Voice & API Settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToLandingSection('landing-levels')}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all text-left"
                      >
                        <Settings className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Adjust Level</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

        {/* ==========================================
            STEP 2: MULTIPLE-CHOICE TOPIC STARTER (ICEBREAKER CARD)
           ========================================== */}
        {step === 'icebreaker' && (
          <div className="space-y-6 max-w-3xl mx-auto w-full animate-fadeIn">
            {/* Persona Banner */}
            <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${selectedPersona.avatarBg} flex items-center justify-center text-4xl border-b-4 border-black/15 shrink-0`}
                >
                  {selectedPersona.emoji}
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold mb-1">
                    Steg 2: Velg samtalestarter
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-800">
                    Hva vil du snakke med {selectedPersona.name} om?
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">
                    Dialekt: <strong className="text-slate-700">{selectedPersona.dialectName}</strong> • Personlighet:{' '}
                    <span className="italic">{selectedPersona.vibe}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                <button
                  onClick={startLiveVideoCall}
                  className="flex-1 sm:flex-initial px-4 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold text-sm border-b-4 border-indigo-700 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-2"
                >
                  <Video className="w-4 h-4" />
                  <span>Videosamtale</span>
                </button>

                <button
                  onClick={handleSurpriseTopic}
                  className="flex-1 sm:flex-initial px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-sm border-b-4 border-amber-600 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-2"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Overrask meg!</span>
                </button>
              </div>
            </div>

            {/* 4 Topic Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(selectedPersona.topics || PRESET_PERSONAS[0].topics).map(
                (topic, idx) => (
                  <button
                    key={topic.id}
                    onClick={() => startConversationWithTopic(topic)}
                    className="text-left bg-white hover:bg-emerald-50/40 rounded-3xl border-2 border-slate-200 hover:border-emerald-400 border-b-4 p-5 flex flex-col justify-between gap-4 active:translate-y-1 transition-all group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 group-hover:bg-white border-2 border-slate-200 flex items-center justify-center">
                          {renderTopicIcon(topic.icon)}
                        </div>
                        <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-xl bg-slate-100 text-slate-600">
                          Tema #{idx + 1}
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-slate-800 group-hover:text-emerald-700 transition-colors">
                        {topic.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {topic.subtitle}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-emerald-600">
                      <span>Start muntlig rollespill</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {/* ==========================================
            STEP 3: DUAL-LAYER SPOKEN + SUBTITLED CONVERSATION LOOP
           ========================================== */}
        {step === 'chat' && (
          <div className="flex-1 flex flex-col bg-white rounded-3xl border-2 border-slate-200 border-b-4 overflow-hidden shadow-sm">
            {/* Active Persona & Subtitle Controls Bar */}
            <div className="bg-slate-50 border-b-2 border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${selectedPersona.avatarBg} flex items-center justify-center text-2xl border-b-2 border-black/15`}
                >
                  {selectedPersona.emoji}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-slate-800 text-base">
                      {selectedPersona.name}
                    </h3>
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold text-[11px]">
                      {selectedPersona.dialectName}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold">
                    {selectedTopic?.title}
                  </p>
                </div>
              </div>

              {/* Spoken Speed & Subtitle Mode Controls */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Switch to Live Video Call Button */}
                <button
                  onClick={startLiveVideoCall}
                  className="px-3 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 border-b-2 border-indigo-700 text-white font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-xs"
                  title="Bytt til direkte videosamtale med sanntids leppesynkronisering"
                >
                  <Video className="w-4 h-4" />
                  <span>Videosamtale</span>
                </button>

                {/* Turtle Slow Mode Toggle */}
                <button
                  onClick={() =>
                    setPlaybackSpeed((s) => (s === 1.0 ? 0.75 : 1.0))
                  }
                  className={`px-3 py-1.5 rounded-xl font-extrabold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
                    playbackSpeed === 0.75
                      ? 'bg-amber-400 border-amber-600 text-slate-900'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                  title="Bytt mellom normal og rolig uttale (0.75x)"
                >
                  <span>🐢</span>
                  <span>{playbackSpeed === 0.75 ? '0.75x Rolig' : '1.0x Normal'}</span>
                </button>

                {/* Auto-Speak Toggle */}
                <button
                  onClick={() => setAutoSpeak((a) => !a)}
                  className={`px-3 py-1.5 rounded-xl font-extrabold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
                    autoSpeak
                      ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                      : 'bg-white border-slate-300 text-slate-500'
                  }`}
                  title="Automatisk opplesning av svar"
                >
                  {autoSpeak ? (
                    <Volume2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">Auto-tale</span>
                </button>

                {/* Subtitle Display Mode */}
                <button
                  onClick={() =>
                    setDefaultSubtitleMode((m) =>
                      m === 'dialect'
                        ? 'all'
                        : m === 'all'
                        ? 'hidden'
                        : 'dialect'
                    )
                  }
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border-b-2 border-indigo-200 text-indigo-800 font-extrabold text-xs flex items-center gap-1.5 transition-all"
                  title="Velg hvordan undertekster vises"
                >
                  <Subtitles className="w-4 h-4 text-indigo-600" />
                  <span>
                    {defaultSubtitleMode === 'dialect'
                      ? 'Kun dialekt-tekst'
                      : defaultSubtitleMode === 'all'
                      ? 'Dialekt + Bokmål/Eng'
                      : 'Lytte-modus (Skjul tekst)'}
                  </span>
                </button>
              </div>
            </div>

            {/* Chat Message Stream */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 max-h-[58vh] min-h-[360px]">
              {messages.map((msg) => {
                if (msg.role === 'persona') {
                  const isPlayingThis =
                    isPlayingAudio && activeAudioId === msg.id;
                  const isLoadingThis =
                    isLoadingAudio && activeAudioId === msg.id;
                  const showFullTranslation =
                    defaultSubtitleMode === 'all' ||
                    revealedTranslations[msg.id];
                  const isSubtitleHidden =
                    defaultSubtitleMode === 'hidden' &&
                    !revealedSubtitles[msg.id];
                  const dialectWords = (msg.dialectText || '').split(/\s+/);

                  return (
                    <div
                      key={msg.id}
                      className="flex items-start gap-3 max-w-2xl animate-fadeIn"
                    >
                      {/* Persona Avatar */}
                      <div
                        className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${selectedPersona.avatarBg} flex items-center justify-center text-2xl shrink-0 border-b-4 border-black/15 mt-1`}
                      >
                        {selectedPersona.emoji}
                      </div>

                      {/* BLOCK B: Fluent In-Character Spoken Reply + Subtitles */}
                      <div className="flex-1 bg-slate-100 rounded-3xl rounded-tl-md border-2 border-slate-200 p-4 sm:p-5 space-y-3 shadow-sm">
                        {/* Top Audio Player Bar (Spoken Norwegian First!) */}
                        <div className="flex items-center justify-between gap-3 bg-white rounded-2xl p-2.5 border-2 border-slate-200">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                speakNorwegianText(
                                  msg.dialectText,
                                  msg.id,
                                  null,
                                  selectedPersona
                                )
                              }
                              className={`px-3.5 h-10 rounded-xl flex items-center justify-center gap-1.5 font-extrabold text-xs border-b-4 active:border-b-0 active:translate-y-0.5 transition-all ${
                                isPlayingThis || isLoadingThis
                                  ? 'bg-amber-400 border-amber-600 text-slate-900'
                                  : 'bg-emerald-500 hover:bg-emerald-400 border-emerald-700 text-white'
                              }`}
                              title={
                                isPlayingThis
                                  ? 'Stopp lyd'
                                  : 'Spill av norsk uttale'
                              }
                            >
                              {isLoadingThis ? (
                                <>
                                  <Wand2 className="w-4 h-4 animate-spin" />
                                  <span>Laster lyd...</span>
                                </>
                              ) : isPlayingThis ? (
                                <>
                                  <Pause className="w-4 h-4" />
                                  <span>Stopp</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-4 h-4 fill-current" />
                                  <span>Spill av</span>
                                </>
                              )}
                            </button>

                            {/* Slow Turtle Play Button */}
                            <button
                              onClick={() =>
                                speakNorwegianText(
                                  msg.dialectText,
                                  msg.id,
                                  0.75,
                                  selectedPersona
                                )
                              }
                              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-700 font-extrabold text-xs border-b-2 border-slate-300 transition-all flex items-center gap-1"
                              title="Lytt sakte (0.75x)"
                            >
                              <span>🐢</span>
                              <span className="hidden sm:inline">Sakte</span>
                            </button>
                          </div>

                          {/* Animated Spoken Waveform */}
                          <div className="flex-1 flex items-center justify-center gap-1 h-7 px-2 overflow-hidden">
                            {[...Array(16)].map((_, barIdx) => (
                              <div
                                key={barIdx}
                                className={`w-1.5 rounded-full transition-all duration-150 ${
                                  isPlayingThis
                                    ? 'bg-emerald-500 animate-pulse'
                                    : isLoadingThis
                                    ? 'bg-amber-400 animate-bounce'
                                    : 'bg-slate-300'
                                }`}
                                style={{
                                  height: isPlayingThis
                                    ? `${Math.max(
                                        25,
                                        ((barIdx * 19 +
                                          Math.max(0, spokenWordIndex) * 13) %
                                          95)
                                      )}%`
                                    : `${25 + ((barIdx * 17) % 45)}%`
                                }}
                              />
                            ))}
                          </div>

                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg hidden sm:inline-block">
                            {audioEngineStatus}
                          </span>
                        </div>

                        {/* Interactive Synchronized Subtitles Box */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                              <Subtitles className="w-3.5 h-3.5 text-emerald-600" />
                              Undertekst ({selectedPersona.dialectName})
                            </span>
                            {defaultSubtitleMode === 'hidden' && (
                              <button
                                onClick={() =>
                                  setRevealedSubtitles((prev) => ({
                                    ...prev,
                                    [msg.id]: !prev[msg.id]
                                  }))
                                }
                                className="text-xs font-extrabold text-indigo-600 hover:underline flex items-center gap-1"
                              >
                                <Ear className="w-3.5 h-3.5" />
                                {isSubtitleHidden
                                  ? 'Vis undertekst'
                                  : 'Skjul undertekst'}
                              </button>
                            )}
                          </div>

                          {isSubtitleHidden ? (
                            <div
                              onClick={() =>
                                setRevealedSubtitles((prev) => ({
                                  ...prev,
                                  [msg.id]: true
                                }))
                              }
                              className="cursor-pointer p-4 rounded-2xl bg-slate-200/70 border-2 border-dashed border-slate-300 text-center text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                            >
                              🎧 Lytt til {selectedPersona.name} først! Klikk her for
                              å vise underteksten.
                            </div>
                          ) : (
                            <p className="text-base sm:text-lg font-bold text-slate-800 leading-relaxed bg-slate-900/5 p-3.5 rounded-2xl border border-slate-200/80">
                              {dialectWords.map((word, wIdx) => {
                                const isHighlighted =
                                  isPlayingThis && spokenWordIndex === wIdx;
                                return (
                                  <span
                                    key={wIdx}
                                    className={`inline-block mr-1.5 px-1 rounded transition-colors ${
                                      isHighlighted
                                        ? 'bg-amber-300 text-slate-900 font-black shadow-sm scale-105'
                                        : ''
                                    }`}
                                  >
                                    {word}
                                  </span>
                                );
                              })}
                            </p>
                          )}
                        </div>

                        {/* Toggleable Standard Bokmål & English Subtitles */}
                        <div className="pt-1 flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                            <button
                              onClick={() =>
                                setRevealedTranslations((prev) => ({
                                  ...prev,
                                  [msg.id]: !prev[msg.id]
                                }))
                              }
                              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl transition-colors"
                            >
                              <Languages className="w-4 h-4" />
                              <span>
                                {showFullTranslation
                                  ? 'Skjul Bokmål / Engelsk oversettelse'
                                  : 'Vis Standard Bokmål / Engelsk oversettelse'}
                              </span>
                            </button>

                            {msg.unlockedWord && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900 font-extrabold text-xs">
                                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                                Nytt ord: «{msg.unlockedWord}»
                              </span>
                            )}
                          </div>

                          {showFullTranslation && (
                            <div className="bg-white rounded-2xl p-3.5 border-2 border-indigo-100 space-y-2 text-xs sm:text-sm animate-fadeIn">
                              <div>
                                <span className="font-extrabold text-slate-700 uppercase text-[11px] tracking-wider block">
                                  🇳🇴 Standard Bokmål:
                                </span>
                                <p className="text-slate-800 font-semibold">
                                  {msg.bokmalText}
                                </p>
                              </div>
                              <div className="pt-1.5 border-t border-slate-100">
                                <span className="font-extrabold text-slate-500 uppercase text-[11px] tracking-wider block">
                                  🇬🇧 English Subtitle:
                                </span>
                                <p className="text-slate-600 italic">
                                  {msg.englishText}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }

                // USER MESSAGE + BLOCK A: GRAMMAR & DIALECT COACH CARD
                const coach = msg.coach;
                const scoreColor = !coach
                  ? 'emerald'
                  : coach.score >= 80
                  ? 'emerald'
                  : coach.score >= 55
                  ? 'amber'
                  : 'rose';

                return (
                  <div
                    key={msg.id}
                    className="flex flex-col items-end space-y-2.5 animate-fadeIn"
                  >
                    {/* User Spoken/Written Bubble */}
                    <div className="max-w-xl bg-emerald-500 text-white rounded-3xl rounded-tr-md px-5 py-3.5 border-b-4 border-emerald-700 shadow-sm flex items-center gap-3">
                      <p className="font-bold text-base leading-relaxed">
                        {msg.text}
                      </p>
                      <button
                        onClick={() =>
                          speakNorwegianText(msg.text, msg.id, 1.0, {
                            rate: 1.0,
                            pitch: 1.0
                          })
                        }
                        className="p-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-400 text-white shrink-0"
                        title="Hør ditt eget svar"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* BLOCK A: THE GRAMMAR & DIALECT COACH CARD */}
                    {coach && (
                      <div
                        className={`max-w-xl w-full rounded-3xl border-2 border-b-4 p-4 sm:p-5 space-y-3 transition-all ${
                          scoreColor === 'emerald'
                            ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
                            : scoreColor === 'amber'
                            ? 'bg-amber-50/90 border-amber-300 text-amber-950'
                            : 'bg-rose-50/90 border-rose-300 text-rose-950'
                        }`}
                      >
                        {/* Top Score & XP Header */}
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-black/10">
                          <div className="flex items-center gap-2">
                            {scoreColor === 'emerald' ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                            ) : scoreColor === 'amber' ? (
                              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                            ) : (
                              <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                            )}
                            <span className="font-black text-sm sm:text-base">
                              Språk- og dialekt-coach: {coach.score}%
                            </span>
                          </div>

                          <span className="px-3 py-1 rounded-full bg-white font-black text-xs text-emerald-700 border border-emerald-300 shadow-sm">
                            +{coach.xpEarned} XP 🌟
                          </span>
                        </div>

                        {/* Grammar Correction Section */}
                        <div className="space-y-1 text-xs sm:text-sm">
                          <span className="font-extrabold uppercase tracking-wider text-[11px] opacity-75 block">
                            Grammatikk & Ordstilling (Bokmål):
                          </span>
                          <p className="font-bold text-slate-900 bg-white/80 px-3 py-2 rounded-xl border border-black/5">
                            ✓ {coach.grammarCorrection}
                          </p>
                          <p className="text-slate-700 font-medium pt-0.5">
                            💡 {coach.explanation}
                          </p>
                        </div>

                        {/* "How My Dialect Says It" Section */}
                        <div className="bg-white rounded-2xl p-3 border-2 border-amber-200 flex items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 block">
                              🗣️ Slik sier {selectedPersona.name} det på{' '}
                              {selectedPersona.dialectName}:
                            </span>
                            <p className="font-black text-slate-800 text-sm sm:text-base">
                              «{coach.dialectVersion}»
                            </p>
                          </div>

                          <button
                            onClick={() =>
                              speakNorwegianText(
                                coach.dialectVersion,
                                `coach-${msg.id}`,
                                0.95,
                                selectedPersona
                              )
                            }
                            className="p-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 border-b-4 border-amber-600 active:border-b-0 active:translate-y-0.5 transition-all shrink-0"
                            title="Hør dialekt-versjonen"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Loading Indicator while Persona is thinking */}
              {isGenerating && (
                <div className="flex items-center gap-3 animate-pulse">
                  <div
                    className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${selectedPersona.avatarBg} flex items-center justify-center text-xl`}
                  >
                    {selectedPersona.emoji}
                  </div>
                  <div className="bg-slate-100 rounded-2xl px-4 py-3 border-2 border-slate-200 text-xs font-extrabold text-slate-600 flex items-center gap-2">
                    <Wand2 className="w-4 h-4 text-emerald-600 animate-spin" />
                    <span>
                      {selectedPersona.name} vurderer norsken din og svarer på{' '}
                      {selectedPersona.dialectName}...
                    </span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* ==========================================
                WORD BANK / HINT DRAWER ABOVE CHAT BAR
               ========================================== */}
            <div className="bg-slate-50 border-t-2 border-slate-200 px-4 py-2.5">
              <div className="flex items-center justify-between mb-2">
                <button
                  onClick={() => setShowWordBank((w) => !w)}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-800 bg-amber-100 hover:bg-amber-200 border border-amber-300 px-3 py-1.5 rounded-xl transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  <span>
                    {showWordBank
                      ? 'Skjul Ordbank / Forslag (3)'
                      : 'Står du fast? Vis Ordbank / Forslag (3)'}
                  </span>
                </button>

                {speechError && (
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                    🎤 {speechError}
                  </span>
                )}
              </div>

              {showWordBank && currentHints.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pb-1 animate-fadeIn">
                  {currentHints.map((hint, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setInputText(hint.no)}
                      className="text-left p-2.5 rounded-2xl bg-white hover:bg-emerald-50 border-2 border-slate-200 hover:border-emerald-400 border-b-4 active:border-b-2 active:translate-y-0.5 transition-all group"
                    >
                      <p className="text-xs font-extrabold text-slate-800 group-hover:text-emerald-800">
                        «{hint.no}»
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {hint.en}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ==========================================
                USER VOICE & TEXT INPUT BAR
               ========================================== */}
            <form
              onSubmit={handleSendUserTurn}
              className="bg-white border-t-2 border-slate-200 p-3 sm:p-4 flex items-center gap-2 sm:gap-3"
            >
              {/* Web Speech API Microphone Button */}
              <button
                type="button"
                onClick={toggleMicrophone}
                className={`p-3.5 rounded-2xl font-extrabold border-b-4 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2 shrink-0 ${
                  isListening
                    ? 'bg-rose-500 border-rose-700 text-white animate-pulse'
                    : 'bg-sky-500 hover:bg-sky-400 border-sky-700 text-white'
                }`}
                title="Snakk norsk i mikrofonen (Tale-til-tekst)"
              >
                {isListening ? (
                  <>
                    <MicOff className="w-5 h-5" />
                    <span className="hidden sm:inline text-xs">Lytter...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5" />
                    <span className="hidden sm:inline text-xs">Snakk</span>
                  </>
                )}
              </button>

              {/* Norwegian Input Field */}
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Svar ${selectedPersona.name} på norsk (eller trykk Snakk / velg fra Ordbank)...`}
                className="flex-1 bg-slate-100 focus:bg-white rounded-2xl px-4 py-3.5 text-sm sm:text-base font-bold text-slate-800 placeholder:text-slate-400 border-2 border-slate-200 focus:border-emerald-500 focus:outline-none transition-colors"
              />

              {/* Send Turn Button */}
              <button
                type="submit"
                disabled={!inputText.trim() || isGenerating}
                className={`px-5 py-3.5 rounded-2xl font-extrabold text-sm sm:text-base border-b-4 transition-all flex items-center gap-2 shrink-0 ${
                  !inputText.trim() || isGenerating
                    ? 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-500 hover:bg-emerald-400 border-emerald-700 text-white active:border-b-0 active:translate-y-1 shadow-sm'
                }`}
              >
                <span>Send</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ==========================================
            STEP 4: OPTION A - REAL-TIME VIDEO CALL MODE (VIDEOSAMTALE)
           ========================================== */}
        {step === 'videocall' && (
          <div className="flex-1 flex flex-col bg-slate-950 text-white rounded-3xl border-2 border-slate-800 border-b-4 overflow-hidden shadow-2xl animate-fadeIn">
            {/* Top Video Call Status Header */}
            <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-black text-base sm:text-lg text-white">
                      {selectedPersona.name} ({selectedPersona.city})
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {selectedPersona.dialectName}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      {currentCefrLevel.code} • {currentCefrLevel.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 flex items-center gap-2">
                    <span>
                      {String(Math.floor(callDurationSec / 60)).padStart(2, '0')}
                      :{String(callDurationSec % 60).padStart(2, '0')}
                    </span>
                    <span>•</span>
                    <span>
                      {liveModeStatus === 'connected'
                        ? '⚡ Gemini Live Sanntid (Sub-500ms)'
                        : '🎥 Sanntids Leppesynk-modus'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {talkingHeadStatus === 'ready' ? (
                  <span className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-extrabold text-xs flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>3D TalkingHead</span>
                  </span>
                ) : talkingHeadStatus === 'loading' ? (
                  <span className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 font-extrabold text-xs flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Laster 3D-avatar ({talkingHeadProgress}%)</span>
                  </span>
                ) : talkingHeadStatus === 'error' ? (
                  <span
                    className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/40 font-extrabold text-xs"
                    title={talkingHeadError}
                  >
                    3D-fallback aktiv
                  </span>
                ) : null}
                <button
                  onClick={() => {
                    cleanupLiveCallSession();
                    if (messages.length === 0 && selectedTopic) {
                      startConversationWithTopic(selectedTopic);
                    } else {
                      setStep('chat');
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 flex items-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  <span>Bytt til tekst-chat</span>
                </button>
              </div>
            </div>

            {/* Main FaceTime Video Stage */}
            <div className="relative flex-1 min-h-[340px] sm:min-h-[400px] flex flex-col justify-start">
              {/* Persona Real-Time 3D TalkingHead WebGL Stage + Dark Studio Backdrop */}
              <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center">
                {talkingHeadStatus !== 'ready' && (
                  <div className="flex flex-col items-center gap-3 text-slate-300 z-0">
                    <div className="w-12 h-12 rounded-full border-4 border-emerald-400/25 border-t-emerald-400 animate-spin" />
                    <p className="text-xs font-extrabold tracking-wide text-slate-300">
                      {talkingHeadStatus === 'error'
                        ? talkingHeadError || 'Kunne ikke laste 3D-avatar'
                        : `Åpner ${selectedPersona.name} (${talkingHeadProgress}%)...`}
                    </p>
                  </div>
                )}
                {/* TalkingHead 3D WebGL Canvas Container */}
                <div
                  ref={talkingHeadContainerRef}
                  className={`absolute inset-0 w-full h-full transition-opacity duration-200 ${
                    talkingHeadStatus === 'ready'
                      ? 'opacity-100'
                      : 'opacity-0 pointer-events-none'
                  }`}
                />
              </div>

              {/* Top Overlay: Live Status Pill & Picture-in-Picture User Camera */}
              <div className="relative z-10 p-4 flex items-start justify-between pointer-events-none">
                <div className="pointer-events-auto bg-slate-950/70 backdrop-blur-md border border-white/10 rounded-2xl px-3.5 py-2 flex items-center gap-2 text-xs font-extrabold">
                  {isPlayingAudio ? (
                    <>
                      <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                      <span className="text-emerald-300">
                        {selectedPersona.name} snakker...
                      </span>
                    </>
                  ) : isListening ? (
                    <>
                      <Radio className="w-4 h-4 text-rose-400 animate-ping" />
                      <span className="text-rose-300">Lytter til deg nå...</span>
                    </>
                  ) : isGenerating ? (
                    <>
                      <Wand2 className="w-4 h-4 text-amber-400 animate-spin" />
                      <span className="text-amber-300">Tenker på svar...</span>
                    </>
                  ) : (
                    <>
                      <PhoneCall className="w-4 h-4 text-sky-400" />
                      <span className="text-slate-200">
                        Klar – trykk Snakk eller skriv under
                      </span>
                    </>
                  )}
                </div>

                {/* Picture-in-Picture Self View */}
                <div className="pointer-events-auto w-28 h-36 sm:w-36 sm:h-44 rounded-2xl bg-slate-900/90 border-2 border-white/20 shadow-2xl overflow-hidden flex flex-col items-center justify-center relative">
                  {userCameraOn ? (
                    <video
                      ref={userVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  ) : (
                    <div className="text-center p-2 space-y-1">
                      <div className="w-10 h-10 rounded-full bg-slate-800 mx-auto flex items-center justify-center text-lg">
                        🧑‍🎓
                      </div>
                      <p className="text-[11px] font-bold text-slate-300">
                        Deg (Norsk)
                      </p>
                      <button
                        onClick={toggleUserWebcam}
                        className="text-[10px] font-extrabold text-emerald-400 hover:underline"
                      >
                        Slå på kamera
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Dedicated Subtitle Dock Below Avatar (never covers avatar face) */}
            {(liveUserCaption || liveAiCaption) && (
              <div className="bg-slate-950 border-t border-slate-800 px-3 py-2 space-y-1.5">
                {liveUserCaption && (
                  <div className="max-w-xl ml-auto bg-emerald-600/90 text-white px-2.5 py-1 rounded-xl rounded-br-sm text-[9px] sm:text-[10px] font-semibold border border-emerald-400/30 leading-tight">
                    <span className="opacity-75 text-[8px] uppercase mr-1">
                      Du sa:
                    </span>
                    «{liveUserCaption}»
                  </div>
                )}

                {liveAiCaption && (
                  <div className="max-w-2xl mx-auto bg-slate-900/90 border border-white/10 rounded-xl px-3 py-1.5 text-center space-y-0.5">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="text-[9px] font-extrabold uppercase tracking-wider text-amber-400">
                        {selectedPersona.name} ({selectedPersona.dialectName})
                      </span>
                      <button
                        onClick={() =>
                          speakNorwegianText(
                            liveAiCaption,
                            'videocall-replay',
                            Number(
                              Math.max(
                                0.7,
                                Math.min(1.15, playbackSpeed * currentCefrLevel.paceRate)
                              ).toFixed(2)
                            ),
                            getVideoCallPersonaForLevel(
                              selectedPersona,
                              currentCefrLevel
                            )
                          )
                        }
                        className="p-0.5 rounded bg-white/10 hover:bg-white/20 text-white"
                        title="Hør på nytt"
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-[10px] sm:text-[11px] font-bold text-white leading-snug">
                      «{liveAiCaption}»
                    </p>
                    {liveAiTranslation && (
                      <p className="text-[9px] sm:text-[10px] text-slate-400 italic leading-snug">
                        {liveAiTranslation}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Quick Reply Chips inside Video Call */}
            {currentHints.length > 0 && (
              <div className="bg-slate-900/95 border-t border-slate-800 px-4 py-2 flex items-center gap-2 overflow-x-auto">
                <span className="text-[11px] font-extrabold text-amber-400 uppercase shrink-0">
                  Hurtigsvar:
                </span>
                {currentHints.map((hint, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleVideoCallTurn(hint.no)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white text-xs font-bold whitespace-nowrap border border-slate-700 transition-colors"
                  >
                    {hint.no}
                  </button>
                ))}
              </div>
            )}

            {/* Video Call Control Dock */}
            <div className="bg-slate-900 border-t border-slate-800 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
              {/* Media Controls (Mic, Camera, Hang Up) */}
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    if (liveModeStatus === 'connected') {
                      setIsListening((l) => !l);
                    } else {
                      toggleMicrophone();
                    }
                  }}
                  className={`p-3.5 rounded-2xl font-extrabold border-b-4 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2 ${
                    isListening
                      ? 'bg-rose-500 border-rose-700 text-white animate-pulse'
                      : 'bg-emerald-500 hover:bg-emerald-400 border-emerald-700 text-white'
                  }`}
                  title="Snakk i mikrofonen"
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-5 h-5" />
                      <span className="text-xs">Lytter...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-5 h-5" />
                      <span className="text-xs">Snakk</span>
                    </>
                  )}
                </button>

                <button
                  onClick={toggleUserWebcam}
                  className={`p-3.5 rounded-2xl border-b-4 active:border-b-0 active:translate-y-1 transition-all ${
                    userCameraOn
                      ? 'bg-sky-500 border-sky-700 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-950 text-slate-300'
                  }`}
                  title="Slå kamera av/på"
                >
                  {userCameraOn ? (
                    <Video className="w-5 h-5" />
                  ) : (
                    <VideoOff className="w-5 h-5" />
                  )}
                </button>

                <button
                  onClick={() => {
                    stopSpeaking();
                    cleanupLiveCallSession();
                    setStep('icebreaker');
                  }}
                  className="p-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 border-b-4 border-rose-800 text-white active:border-b-0 active:translate-y-1 transition-all flex items-center gap-1.5 font-extrabold text-xs"
                  title="Legg på"
                >
                  <PhoneOff className="w-5 h-5" />
                  <span className="hidden sm:inline">Avslutt</span>
                </button>
              </div>

              {/* Optional Text Fallback Bar during Call */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleVideoCallTurn(inputText);
                }}
                className="flex-1 min-w-[220px] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={`Skriv eller snakk til ${selectedPersona.name}...`}
                  className="flex-1 bg-slate-800 focus:bg-slate-700 text-white placeholder:text-slate-400 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold border border-slate-700 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isGenerating}
                  className="px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-extrabold text-xs border-b-4 border-emerald-700 disabled:border-slate-950 transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
      </div>

      {/* ==========================================
          DIALECT GLOSSARY DRAWER MODAL
         ========================================== */}
      {showGlossary && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl border-l-2 border-slate-200">
            <div className="p-5 bg-amber-400 border-b-4 border-amber-600 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-6 h-6 text-slate-900" />
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    Din Dialektordbok
                  </h2>
                  <p className="text-xs font-bold text-amber-950">
                    {glossary.length} lokale uttrykk låst opp i samtaler
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGlossary(false)}
                className="p-2 rounded-xl bg-amber-500/40 hover:bg-amber-500/70 text-slate-900 font-bold"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {glossary.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 rounded-2xl border-2 border-slate-200 border-b-4 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black text-slate-800">
                        «{item.word}»
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-extrabold text-xs">
                        {item.dialect}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        speakNorwegianText(
                          `${item.word}. ${item.example}`,
                          `gloss-${idx}`,
                          0.95,
                          selectedPersona
                        )
                      }
                      className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white border-b-2 border-emerald-700"
                      title="Hør uttale"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-xs space-y-1">
                    <p className="font-bold text-slate-700">
                      🇳🇴 Bokmål:{' '}
                      <span className="font-semibold">{item.bokmal}</span>
                    </p>
                    <p className="font-bold text-slate-500">
                      🇬🇧 Engelsk:{' '}
                      <span className="font-normal">{item.english}</span>
                    </p>
                  </div>

                  {item.example && (
                    <p className="text-xs italic bg-white p-2.5 rounded-xl border border-slate-200 text-slate-700">
                      Eksempel: «{item.example}»
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          CUSTOM PERSONA BUILDER MODAL
         ========================================== */}
      {showCustomBuilder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 max-w-lg w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500 text-white flex items-center justify-center font-black">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-800">
                    Bygg egen samtalepartner
                  </h2>
                  <p className="text-xs text-slate-500 font-semibold">
                    Skreddersy personlighet, yrke og norsk dialekt
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCustomBuilder(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomPersona} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1">
                    Navn
                  </label>
                  <input
                    type="text"
                    required
                    value={customForm.name}
                    onChange={(e) =>
                      setCustomForm({ ...customForm, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1">
                    Alder
                  </label>
                  <input
                    type="number"
                    required
                    value={customForm.age}
                    onChange={(e) =>
                      setCustomForm({ ...customForm, age: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1">
                    Yrke / Rolle
                  </label>
                  <input
                    type="text"
                    required
                    value={customForm.job}
                    onChange={(e) =>
                      setCustomForm({ ...customForm, job: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1">
                    By / Sted
                  </label>
                  <input
                    type="text"
                    required
                    value={customForm.city}
                    onChange={(e) =>
                      setCustomForm({ ...customForm, city: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1">
                  Dialektregion
                </label>
                <select
                  value={customForm.dialectName}
                  onChange={(e) =>
                    setCustomForm({
                      ...customForm,
                      dialectName: e.target.value
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm bg-white"
                >
                  <option value="Stavangersk">
                    Stavangersk (Rogaland – «eg», «ikkje», «løye»)
                  </option>
                  <option value="Trøndersk">
                    Trøndersk (Trondheim – «æ», «itj», «korsn»)
                  </option>
                  <option value="Nordnorsk">
                    Nordnorsk (Lofoten / Tromsø – «æ», «ikkje», «peise»)
                  </option>
                  <option value="Standard Østnorsk">
                    Standard Østnorsk / Oslo («jeg», «ikke», «digg»)
                  </option>
                  <option value="Bergensk / Vestlandsk">
                    Bergensk / Vestlandsk («eg», «ikkje», skarre-r)
                  </option>
                </select>
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1">
                  Personlighet / Vibe
                </label>
                <input
                  type="text"
                  required
                  value={customForm.vibe}
                  onChange={(e) =>
                    setCustomForm({ ...customForm, vibe: e.target.value })
                  }
                  placeholder="f.eks. Vittig, tålmodig eller gretten-men-hjertevarm"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1 transition-all"
              >
                Start med {customForm.name}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          SETTINGS & GEMINI API KEY MODAL
         ========================================== */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 max-w-lg w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-slate-800 text-white flex items-center justify-center">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-800">
                    AI & Lydinnstillinger
                  </h2>
                  <p className="text-xs text-slate-500 font-semibold">
                    Konfigurer Gemini API-nøkkel og undertekster
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3.5 text-xs text-emerald-950 space-y-1">
                <p className="font-extrabold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  100 % klar til bruk med eller uten egen API-nøkkel!
                </p>
                <p className="text-emerald-800 leading-relaxed">
                  Appen bruker automatisk innebygd Gemini-tilkobling eller den
                  lokale norske V2-grammatikk- og dialektmotoren hvis feltet
                  står tomt. Du kan også lime inn din egen Gemini API-nøkkel for
                  direkte <code className="font-mono">gemini-2.5-flash</code>{' '}
                  kall.
                </p>
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1">
                  Gemini API-nøkkel (Anbefalt for naturlig norsk HD-stemme)
                </label>
                <input
                  type="password"
                  value={userApiKey}
                  onChange={(e) => setUserApiKey(e.target.value)}
                  placeholder="AIzaSy... (Gratis på aistudio.google.com)"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-mono text-sm"
                />
              </div>

              <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-indigo-600" />
                    3D TalkingHead Avatar (100 % gratis i nettleseren)
                  </p>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Aktiv
                  </span>
                </div>
                <p className="text-[11px] text-indigo-800 leading-relaxed">
                  Bruker realistiske 3D-avatarer med Oculus-visem leppesynk fra
                  TalkingHead direkte i WebGL uten API-nøkkel. Du kan valgfritt
                  lime inn din egen Ready Player Me / Avaturn{' '}
                  <code className="font-mono">.glb</code>-lenke under.
                </p>
                <input
                  type="text"
                  value={customAvatarUrl}
                  onChange={(e) => setCustomAvatarUrl(e.target.value)}
                  placeholder="Valgfri custom .glb URL (la stå tom for innebygde 3D-avatarer)"
                  className="w-full px-3 py-2 rounded-xl border-2 border-indigo-200 bg-white font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1">
                    Gemini-modell
                  </label>
                  <select
                    value={aiModel}
                    onChange={(e) => setAiModel(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-xs bg-white"
                  >
                    <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Fast)</option>
                    <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite</option>
                    <option value="gemini-3.8-flash">gemini-3.8-flash</option>
                    <option value="gemini-3.6-flash">gemini-3.6-flash</option>
                    <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1">
                    Standard undertekst
                  </label>
                  <select
                    value={defaultSubtitleMode}
                    onChange={(e) => setDefaultSubtitleMode(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-xs bg-white"
                  >
                    <option value="dialect">Vis dialekt-undertekst</option>
                    <option value="all">Vis dialekt + Bokmål & Engelsk</option>
                    <option value="hidden">Skjul undertekst først (Lytt)</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowSettings(false)}
              className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1 transition-all"
            >
              Lagre innstillinger
            </button>
          </div>
        </div>
      )}

      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          initialMode={authModalMode}
        />
      )}
    </div>
  );
}