  const audio = {
    ctx: null, master: null, waterGain: null, fireGain: null, muted: true, started: false,
    init() {
      if (this.started) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.0001;
        this.master.connect(this.ctx.destination);

        // Soft pentatonic ambient drone
        const drone = this.ctx.createOscillator();
        const droneGain = this.ctx.createGain();
        drone.type = "sine";
        drone.frequency.value = 146.83; // D3
        droneGain.gain.value = 0.06;
        drone.connect(droneGain).connect(this.master);
        drone.start();

        // Filtered noise for flowing river water
        const bufSize = this.ctx.sampleRate * 2;
        const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const ch = noiseBuf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) ch[i] = (Math.random() * 2 - 1) * 0.5;

        const waterSrc = this.ctx.createBufferSource();
        waterSrc.buffer = noiseBuf;
        waterSrc.loop = true;
        const wFilter = this.ctx.createBiquadFilter();
        wFilter.type = "bandpass";
        wFilter.frequency.value = 540;
        wFilter.Q.value = 0.9;
        this.waterGain = this.ctx.createGain();
        this.waterGain.gain.value = 0.001;
        waterSrc.connect(wFilter).connect(this.waterGain).connect(this.master);
        waterSrc.start();

        // Warm low crackle for Fire chapter (火之炼)
        const fireSrc = this.ctx.createBufferSource();
        fireSrc.buffer = noiseBuf;
        fireSrc.loop = true;
        const fFilter = this.ctx.createBiquadFilter();
        fFilter.type = "lowpass";
        fFilter.frequency.value = 220;
        this.fireGain = this.ctx.createGain();
        this.fireGain.gain.value = 0.001;
        fireSrc.connect(fFilter).connect(this.fireGain).connect(this.master);
        fireSrc.start();

        this.started = true;
        this.muted = false;
        this.master.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.5);
        muteBtn.textContent = "声音开";
      } catch (e) {}
    },
    toggleMute() {
      if (!this.started) { this.init(); return; }
      this.muted = !this.muted;
      this.master.gain.setTargetAtTime(this.muted ? 0.0001 : 0.45, this.ctx.currentTime, 0.25);
      muteBtn.textContent = this.muted ? "静音" : "声音开";
    },
    update(flow, inFire) {
      if (!this.started || this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      this.waterGain.gain.setTargetAtTime(0.01 + flow * 0.22, t, 0.15);
      this.fireGain.gain.setTargetAtTime(inFire ? 0.12 : 0.001, t, 0.45);
    },
    playDrop() {
      if (!this.started || this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, t);
      osc.frequency.exponentialRampToValueAtTime(290, t + 0.18);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.28);
    }
  };

