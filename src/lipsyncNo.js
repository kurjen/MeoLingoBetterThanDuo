/**
 * Norwegian Oculus-viseme lip-sync processor and audio-envelope word/viseme aligner
 * for @met4citizen/talkinghead.
 */

export class LipsyncNo {
  constructor() {
    this.visemeDurations = {
      aa: 0.95,
      E: 0.9,
      I: 0.92,
      O: 0.96,
      U: 0.95,
      PP: 1.08,
      SS: 1.2,
      TH: 1.0,
      DD: 1.05,
      FF: 1.0,
      kk: 1.2,
      nn: 0.88,
      RR: 0.88,
      CH: 1.1,
      sil: 1.0
    };

    this.specialDurations = { ' ': 1, ',': 3, '-': 0.5, '–': 2 };
  }

  preProcessText(s) {
    return (s || '')
      .replace(/[#_*":;()[\]]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  wordsToVisemes(w) {
    const word = (w || '').toLowerCase();
    const o = { words: w, visemes: [], times: [], durations: [] };
    let t = 0;
    let i = 0;

    const pushViseme = (viseme, durScale = 1.0) => {
      if (!viseme) return;
      const d = (this.visemeDurations[viseme] || 1) * durScale;
      if (o.visemes.length > 0 && o.visemes[o.visemes.length - 1] === viseme) {
        o.durations[o.durations.length - 1] += 0.65 * d;
        t += 0.65 * d;
      } else {
        o.visemes.push(viseme);
        o.times.push(t);
        o.durations.push(d);
        t += d;
      }
    };

    while (i < word.length) {
      const c = word[i];
      const next2 = word.slice(i, i + 2);
      const next3 = word.slice(i, i + 3);

      // Pause / punctuation
      if (this.specialDurations[c]) {
        t += this.specialDurations[c];
        i += 1;
        continue;
      }

      // 3-letter Norwegian consonant clusters
      if (next3 === 'skj' || next3 === 'sch') {
        pushViseme('CH', 1.1);
        i += 3;
        continue;
      }

      // 2-letter Norwegian diphthongs & digraphs
      if (next2 === 'ei' || next2 === 'eg') {
        if (next2 === 'ei') {
          pushViseme('E', 0.8);
          pushViseme('I', 0.7);
          i += 2;
          continue;
        }
      }
      if (next2 === 'øy' || next2 === 'øi') {
        pushViseme('O', 0.8);
        pushViseme('I', 0.7);
        i += 2;
        continue;
      }
      if (next2 === 'au' || next2 === 'eu') {
        pushViseme('aa', 0.8);
        pushViseme('U', 0.75);
        i += 2;
        continue;
      }
      if (next2 === 'ai') {
        pushViseme('aa', 0.8);
        pushViseme('I', 0.7);
        i += 2;
        continue;
      }
      if (next2 === 'sj' || next2 === 'kj' || next2 === 'tj' || next2 === 'rs') {
        pushViseme('CH', 1.0);
        i += 2;
        continue;
      }
      if (next2 === 'ng' || next2 === 'nk') {
        pushViseme('nn', 0.85);
        pushViseme('kk', 0.8);
        i += 2;
        continue;
      }
      if (next2 === 'hv' || next2 === 'hj' || next2 === 'gj') {
        // Silent h/g in Norwegian ("hva", "hjem", "gjøre")
        pushViseme(next2[1] === 'v' ? 'FF' : 'I', 0.9);
        i += 2;
        continue;
      }
      if (next2 === 'kk' || next2 === 'ck') {
        pushViseme('kk', 1.1);
        i += 2;
        continue;
      }
      if (next2 === 'pp' || next2 === 'bb' || next2 === 'mm') {
        pushViseme('PP', 1.1);
        i += 2;
        continue;
      }
      if (next2 === 'tt' || next2 === 'dd' || next2 === 'rd') {
        pushViseme('DD', 1.05);
        i += 2;
        continue;
      }
      if (next2 === 'ss') {
        pushViseme('SS', 1.15);
        i += 2;
        continue;
      }
      if (next2 === 'll' || next2 === 'nn') {
        pushViseme('nn', 1.0);
        i += 2;
        continue;
      }
      if (next2 === 'ff') {
        pushViseme('FF', 1.05);
        i += 2;
        continue;
      }
      if (next2 === 'rr') {
        pushViseme('RR', 1.05);
        i += 2;
        continue;
      }

      // Single Norwegian letters
      switch (c) {
        case 'a':
          pushViseme('aa');
          break;
        case 'e':
          pushViseme('E');
          break;
        case 'æ':
          pushViseme('aa', 0.95);
          break;
        case 'i':
        case 'j':
          pushViseme('I');
          break;
        case 'y':
          pushViseme('U', 0.85);
          break;
        case 'o':
        case 'å':
          pushViseme('O');
          break;
        case 'ø':
          pushViseme('O', 0.9);
          break;
        case 'u':
          pushViseme('U');
          break;
        case 'p':
        case 'b':
        case 'm':
          pushViseme('PP');
          break;
        case 'f':
        case 'v':
        case 'w':
          pushViseme('FF');
          break;
        case 's':
        case 'z':
        case 'x':
          pushViseme('SS');
          break;
        case 't':
        case 'd':
          pushViseme('DD');
          break;
        case 'n':
        case 'l':
          pushViseme('nn');
          break;
        case 'r':
          pushViseme('RR');
          break;
        case 'k':
        case 'g':
        case 'c':
        case 'q':
          pushViseme('kk');
          break;
        case 'h':
          pushViseme('E', 0.45);
          break;
        default:
          break;
      }
      i += 1;
    }

    return o;
  }
}

/**
 * Analyze an AudioBuffer's RMS energy envelope to find active speech intervals
 * (skipping leading silence, mid-sentence pauses, and trailing silence) and
 * align words directly onto the voiced segments.
 */
export function buildAudioAlignedWordTimings(text, audioBuffer, playbackRate = 1.0) {
  const words = (text || '').split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return { words: [], wtimes: [], wdurations: [], totalDurationMs: 0 };
  }

  const rate = playbackRate > 0 ? playbackRate : 1.0;
  const totalDurationMs = Math.round((audioBuffer.duration / rate) * 1000);

  if (!audioBuffer || audioBuffer.length === 0) {
    return buildFallbackLinearTimings(words, totalDurationMs);
  }

  const samples = audioBuffer.getChannelData(0);
  const sampleRate = audioBuffer.sampleRate;
  const frameMs = 15;
  const frameSize = Math.max(1, Math.round((sampleRate * frameMs) / 1000));
  const frameCount = Math.floor(samples.length / frameSize);

  if (frameCount < 4) {
    return buildFallbackLinearTimings(words, totalDurationMs);
  }

  // Compute RMS energy per 15ms frame
  const rms = new Float32Array(frameCount);
  let maxRms = 0;
  for (let f = 0; f < frameCount; f++) {
    let sum = 0;
    const offset = f * frameSize;
    for (let j = 0; j < frameSize; j++) {
      const s = samples[offset + j];
      sum += s * s;
    }
    const val = Math.sqrt(sum / frameSize);
    rms[f] = val;
    if (val > maxRms) maxRms = val;
  }

  if (maxRms < 0.005) {
    return buildFallbackLinearTimings(words, totalDurationMs);
  }

  // Adaptive speech threshold: 7% of peak RMS (clamped to sensible floor)
  const threshold = Math.max(0.012, maxRms * 0.075);

  // Extract raw active intervals
  const rawSegments = [];
  let segStart = -1;
  for (let f = 0; f < frameCount; f++) {
    if (rms[f] >= threshold) {
      if (segStart === -1) segStart = f;
    } else if (segStart !== -1) {
      rawSegments.push([segStart * frameMs, f * frameMs]);
      segStart = -1;
    }
  }
  if (segStart !== -1) {
    rawSegments.push([segStart * frameMs, frameCount * frameMs]);
  }

  if (rawSegments.length === 0) {
    return buildFallbackLinearTimings(words, totalDurationMs);
  }

  // Merge micro-gaps (< 150ms, e.g. plosives p/t/k) while preserving real phrase pauses
  const minGapMs = 150;
  const merged = [rawSegments[0].slice()];
  for (let i = 1; i < rawSegments.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = rawSegments[i];
    if (curr[0] - prev[1] < minGapMs) {
      prev[1] = curr[1];
    } else {
      merged.push(curr.slice());
    }
  }

  // Drop tiny click artifacts (< 45ms) if other real segments exist
  const voiced = merged.filter(([s, e]) => e - s >= 45);
  const segments = (voiced.length > 0 ? voiced : merged).map(([s, e]) => [
    s / rate,
    e / rate
  ]);

  // Weight each word by phonetic length (+ slight extra weight for punctuation at end)
  const weights = words.map((w) => {
    const letters = w.replace(/[^a-zA-ZæøåÆØÅ0-9]/g, '').length;
    return Math.max(2, letters);
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  // Compute total voiced duration across all detected speech segments
  const totalVoicedMs = segments.reduce((sum, [s, e]) => sum + (e - s), 0);
  if (totalVoicedMs <= 0) {
    return buildFallbackLinearTimings(words, totalDurationMs);
  }

  // Map a virtual voiced-time cursor onto actual timeline positions (skipping silence!)
  const mapVoicedMsToTimeline = (vMs) => {
    let remaining = vMs;
    for (let i = 0; i < segments.length; i++) {
      const [s, e] = segments[i];
      const len = e - s;
      if (remaining <= len || i === segments.length - 1) {
        return Math.min(e, s + Math.max(0, remaining));
      }
      remaining -= len;
    }
    return segments[segments.length - 1][1];
  };

  const wtimes = [];
  const wdurations = [];
  let voicedCursor = 0;

  for (let i = 0; i < words.length; i++) {
    const wordVoicedDur = (weights[i] / totalWeight) * totalVoicedMs;
    const startMs = mapVoicedMsToTimeline(voicedCursor);
    const endMs = mapVoicedMsToTimeline(voicedCursor + wordVoicedDur);
    wtimes.push(Math.round(startMs));
    wdurations.push(Math.max(70, Math.round(endMs - startMs)));
    voicedCursor += wordVoicedDur;
  }

  return {
    words,
    wtimes,
    wdurations,
    totalDurationMs,
    speechEndMs: Math.round(segments[segments.length - 1][1])
  };
}

function buildFallbackLinearTimings(words, totalDurationMs) {
  const weights = words.map((w) =>
    Math.max(2, w.replace(/[^a-zA-ZæøåÆØÅ0-9]/g, '').length)
  );
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const wtimes = [];
  const wdurations = [];
  let cursor = 0;
  for (let i = 0; i < words.length; i++) {
    const dur = Math.max(80, Math.round((weights[i] / totalWeight) * totalDurationMs));
    wtimes.push(Math.round(cursor));
    wdurations.push(dur);
    cursor += dur;
  }
  return {
    words,
    wtimes,
    wdurations,
    totalDurationMs,
    speechEndMs: totalDurationMs
  };
}

/**
 * Resample an AudioBuffer to match a non-1.0 playbackRate (e.g. 0.75x slow mode)
 * so TalkingHead.speakAudio plays at the exact requested speed with locked lip-sync.
 */
export function timeScaleAudioBuffer(ctx, audioBuffer, playbackRate = 1.0) {
  if (!playbackRate || Math.abs(playbackRate - 1.0) < 0.01) {
    return audioBuffer;
  }
  const channels = audioBuffer.numberOfChannels;
  const oldLen = audioBuffer.length;
  const newLen = Math.max(1, Math.round(oldLen / playbackRate));
  const scaled = ctx.createBuffer(channels, newLen, audioBuffer.sampleRate);

  for (let ch = 0; ch < channels; ch++) {
    const src = audioBuffer.getChannelData(ch);
    const dst = scaled.getChannelData(ch);
    for (let i = 0; i < newLen; i++) {
      const srcPos = i * playbackRate;
      const idx = Math.floor(srcPos);
      const frac = srcPos - idx;
      const s0 = src[Math.min(idx, oldLen - 1)];
      const s1 = src[Math.min(idx + 1, oldLen - 1)];
      dst[i] = s0 + (s1 - s0) * frac;
    }
  }
  return scaled;
}

/**
 * Derive real-time Oculus visemes directly from a PCM16 audio chunk (used for
 * Gemini Live WebSocket streaming so lip movement stays synced even when text
 * transcription lags behind audio chunks).
 */
export function pcm16ToAudioVisemes(pcmBytes, sampleRate = 24000) {
  const pcm16 = new Int16Array(
    pcmBytes.buffer,
    pcmBytes.byteOffset,
    Math.floor(pcmBytes.byteLength / 2)
  );
  const frameMs = 50;
  const frameSize = Math.max(1, Math.round((sampleRate * frameMs) / 1000));
  const visemes = [];
  const vtimes = [];
  const vdurations = [];

  for (let offset = 0; offset < pcm16.length; offset += frameSize) {
    const end = Math.min(pcm16.length, offset + frameSize);
    const count = end - offset;
    if (count < 16) break;

    let sumSq = 0;
    let zeroCrossings = 0;
    let prev = pcm16[offset];
    for (let i = offset; i < end; i++) {
      const sample = pcm16[i] / 32768.0;
      sumSq += sample * sample;
      if ((pcm16[i] >= 0 && prev < 0) || (pcm16[i] < 0 && prev >= 0)) {
        zeroCrossings += 1;
      }
      prev = pcm16[i];
    }

    const rms = Math.sqrt(sumSq / count);
    const zcr = zeroCrossings / count;
    const tMs = Math.round((offset / sampleRate) * 1000);
    const durMs = Math.round((count / sampleRate) * 1000);

    let viseme = 'sil';
    if (rms >= 0.025) {
      if (zcr > 0.22) {
        viseme = 'SS';
      } else if (zcr > 0.14) {
        viseme = rms > 0.12 ? 'E' : 'FF';
      } else if (rms > 0.18) {
        viseme = 'aa';
      } else if (rms > 0.08) {
        viseme = 'O';
      } else {
        viseme = 'E';
      }
    }

    if (viseme !== 'sil') {
      visemes.push(viseme);
      vtimes.push(tMs);
      vdurations.push(durMs);
    }
  }

  return { visemes, vtimes, vdurations };
}
