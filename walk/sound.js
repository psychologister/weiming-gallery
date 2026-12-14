// 未名湖散步 · D 宫五声。所有声音在第一次操作时合成，时钟跟随音频设备。
(() => {
  'use strict';
  let ctx, out, room, water, leaves, noise, key, purr;
  let muted = false, away = false, audible, sleep;
  let nextAir = 0, nextLap = 2.8, nextFoot = 0, nextSong = 0, nextBird = 0, phrase = 0, side = 1;
  const heard = Object.create(null);
  const rand = (a, b) => a + Math.random() * (b - a);
  const tau = 2 * Math.PI;
  const tunes = [
    [[0, -5], [.18, 4], [.87, 2], [1.95, 0]],
    [[0, -12], [.26, 7], [1.55, 9], [2.15, 4]],
    [[0, 2], [.74, 4], [1.26, 7]],
    [[0, -3], [.35, 4], [1.46, 2], [2.64, -5]],
    [[0, -5], [.23, 0], [1.42, 4], [2.14, 2], [3.52, 0]]
  ];

  function sample(seconds, fn) {
    const rate = 24000;
    const buf = ctx.createBuffer(1, Math.round(rate * seconds), rate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = fn(i / rate);
    return buf;
  }
  function gain(value, bus) {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(bus);
    return g;
  }
  function sound(buffer, rate, time, bus, loop = false, offset = 0) {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = loop;
    src.playbackRate.value = rate;
    src.connect(bus);
    src.start(time, offset);
    return src;
  }
  function band(freq, q, bus) {
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    f.connect(bus);
    return f;
  }
  function bed(freq, q, rate, pan) {
    let bus = out;
    if (ctx.createStereoPanner) {
      bus = ctx.createStereoPanner();
      bus.pan.value = pan;
      bus.connect(out);
    }
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 2600;
    soft.connect(bus);
    const level = gain(0, soft);
    sound(noise, rate, ctx.currentTime, band(freq, q, level), true, rand(0, 3));
    return level.gain;
  }
  function build() {
    out = gain(0, ctx.destination);
    room = gain(1, out);
    const echo = ctx.createDelay();
    echo.delayTime.value = .24;
    room.connect(echo);
    echo.connect(gain(.12, out));
    noise = sample(5.73, () => rand(-1, 1));
    water = bed(410, .55, .74, -.38);
    leaves = bed(1540, .9, .97, .42);
    // One soft, felt-struck wooden key. The upper partials decay first.
    key = sample(3.2, t => {
      const phase = tau * 293.665 * t;
      return Math.min(1, t * 108, (3.2 - t) * 6) *
        (.79 * Math.sin(phase) * Math.exp(-2.1 * t)
        + .16 * Math.sin(phase * 2.003) * Math.exp(-5 * t)
        + .09 * Math.sin(phase * 3.97) * Math.exp(-13 * t)
        + rand(-.017, .017) * Math.exp(-69 * t));
    });
    // A pulsing filtered breath, with two changes of direction.
    let air = 0, throat = 0;
    purr = sample(2.65, t => {
      air += .078 * (rand(-1, 1) - air);
      throat += .014 * (air - throat);
      const pulse = .5 + .5 * Math.sin(tau * 24 * t + 1.7 * Math.sin(5 * t));
      const breath = .24 + .76 * Math.abs(Math.sin(t * 3.15));
      return (air - throat) * (.17 + pulse * pulse) * breath * Math.min(1, t * 6, (2.65 - t) * 3);
    });
    nextSong = ctx.currentTime + .55;
    nextBird = ctx.currentTime + rand(5, 9);
  }
  function sync() {
    if (!ctx) return;
    const on = !muted && !away && !document.hidden;
    if (on && ctx.state !== 'running') ctx.resume().catch(() => {});
    if (on === audible) return;
    audible = on;
    clearTimeout(sleep);
    out.gain.setTargetAtTime(on ? .82 : 0, ctx.currentTime, on ? .16 : .014);
    if (!on) sleep = setTimeout(() => {
      if (!audible) ctx.suspend().catch(() => {});
    }, 100);
  }
  function start() {
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try { ctx = new Audio(); } catch { return; }
      build();
    }
    sync();
  }
  function play(notes, time, strength) {
    for (const [delay, pitch] of notes) {
      const velocity = strength * rand(.8, 1) * (pitch < 0 ? .79 : 1);
      sound(key, 2 ** (pitch / 12), time + delay, gain(velocity, room));
    }
  }
  function envelope(time, len, amp, bus) {
    const g = gain(0, bus);
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(amp, time + len * .16);
    g.gain.exponentialRampToValueAtTime(.00001, time + len);
    return g;
  }
  function brush(time, freq, len, amp) {
    sound(noise, 1, time, band(freq, .85, envelope(time, len, amp, out)), false, rand(0, 4)).stop(time + len);
  }
  function glide(time, from, to, len, amp) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(from, time);
    osc.frequency.exponentialRampToValueAtTime(to, time + len * .57);
    osc.connect(envelope(time, len, amp, room));
    osc.start(time);
    osc.stop(time + len);
  }
  function bird(t, vol) {
    const hz = rand(1280, 1600);
    glide(t, hz, hz * 1.38, .24, vol);
    glide(t + .17, hz * 1.21, hz * .93, .29, vol * .76);
    if (Math.random() > .4) glide(t + .51, hz, hz * 1.15, .14, vol * .65);
    nextBird = t + rand(16, 29);
  }
  function step(progress, walking, landed) {
    if (!audible || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    if (t >= nextAir) {
      nextAir = t + .2;
      const lake = Math.sin(Math.PI * progress);
      water.setTargetAtTime(.046 + lake * .024 + .009 * Math.sin(.89 * t), t, .3);
      leaves.setTargetAtTime(.015 + .006 * Math.sin(.57 * t) + .004 * Math.sin(.92 * t), t, .45);
      if (t >= nextLap) {
        const hz = rand(345, 510);
        brush(t, hz, 1.08, .041 + .022 * lake);
        glide(t + .22, hz, hz * 1.68, .123, .019);
        glide(t + rand(.32, .52), hz * .78, hz * 1.28, .16, .013);
        nextLap = t + rand(4.5, 8.8);
      }
    }
    if (landed && walking > .15 && t >= nextFoot) {
      side = -side;
      nextFoot = t + .16; // Guard rapid restarts. The heel strike sets the rhythm.
      brush(t, rand(185, 244), .13, .21 * walking);
      brush(t + .022, 930 + 115 * side, .15, .045 * walking);
    }
    if (t >= nextSong) {
      play(tunes[phrase++ % tunes.length], t + .02, .087);
      nextSong = t + rand(8.2, 13.4);
    }
    if (t >= nextBird) bird(t + .02, .014);
  }
  function cue(type) {
    if (!audible) return;
    const t = ctx.currentTime + .02;
    if (t < heard[type]) return;
    heard[type] = t + .55;
    if (type === 'pet') {
      heard.pet = t + 2.65;
      sound(purr, 1, t, gain(.34, out));
      play([[.11, 7], [.45, 9]], t, .079);
    } else if (type === 'rumble') {
      heard.rumble=t+2.47
      sound(purr, 1, t, gain(.32, out))
    } else if (type === 'hello') {
      glide(t, 588, 782, .15, .033)
      glide(t+.16, 782, 523, .28, .025)
    } else if (type === 'bird') {
      heard.bird = t + 1.1;
      bird(t, .026);
    } else if (type === 'fish') {
      brush(t, 670, .43, .093);
      glide(t, 341, 704, .151, .053);
      glide(t + .17, 451, 811, .115, .031);
    } else if(type==='bell'){
      for(const [hz,level] of [[392,.068],[784,.024],[1179,.014],[1955,.007]]){
        glide(t,hz,hz*.999,3.8,level)
        glide(t+1.61,hz,hz*.999,2.41,level*.53)
      }
    } else if(type==='paper'){
      brush(t,1450,.36,.065)
      glide(t+.21,660,988,.6,.025)
    } else if (type === 'photo') {
      brush(t, 830, .07, .16);
      brush(t + .064, 1570, .055, .073);
    } else if (type === 'end') {
      heard.end = t + 6;
      nextLap = t + 6;
      nextSong = nextBird = t + 15;
      play([[0, -12], [.17, 0], [.62, 4], [1, 7], [1.83, 9], [2.29, 4],
        [2.86, 2], [3.76, -12], [3.95, -5], [4.16, 0]], t, .103);
    }
  }
  document.addEventListener('visibilitychange', sync);
  for (const name of ['blur', 'pagehide', 'focus', 'pageshow']) {
    window.addEventListener(name, () => { away = name === 'blur' || name === 'pagehide'; sync(); });
  }
  window.LakeSound = { start, mute(on) { muted = !!on; sync(); }, step, cue };
})();
