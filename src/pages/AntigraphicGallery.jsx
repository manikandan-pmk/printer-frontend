import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import gsap from 'gsap';
// IMPORT MEDIAPIPE
import { FilesetResolver, GestureRecognizer } from '@mediapipe/tasks-vision';

/* ═══════════════════════════════════════════════════════
   HOLOGRAM WIREFRAME SHADER
   ═══════════════════════════════════════════════════════ */
const blueprintVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const blueprintFragmentShader = `
  uniform float uTime;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;

  void main() {
    float fresnel = 1.0 - abs(dot(vNormal, vViewDir));
    fresnel = pow(fresnel, 2.2);

    vec3 cyanColor = vec3(0.0, 0.88, 1.0);
    vec3 blueColor = vec3(0.0, 0.4, 1.0);
    vec3 finalColor = mix(blueColor, cyanColor, fresnel);

    float scan = sin(vWorldPos.y * 40.0 + uTime * 2.0) * 0.5 + 0.5;
    scan = smoothstep(0.3, 0.7, scan) * 0.15;

    float alpha = fresnel * 0.85 + 0.1 + scan;
    alpha *= uOpacity;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

/* ═══════════════════════════════════════════════════════
   PROCEDURAL GEOMETRIES (Fallback)
   ═══════════════════════════════════════════════════════ */
function createFallbackGeometry(index) {
  const geometries = [
    () => new THREE.TorusKnotGeometry(0.6, 0.2, 128, 32),
    () => new THREE.IcosahedronGeometry(0.7, 1),
    () => new THREE.OctahedronGeometry(0.75, 2),
    () => new THREE.DodecahedronGeometry(0.7, 1),
    () => new THREE.TorusGeometry(0.55, 0.25, 24, 64)
  ];
  return geometries[index % geometries.length]();
}

// HELPER: Generate random stats for models
const generateRandomStats = () => {
  const hours = Math.floor(Math.random() * 14) + 1;
  const mins = Math.floor(Math.random() * 59);
  const layers = Math.floor(Math.random() * 1200) + 150;
  const materials = ['PLA', 'PETG', 'ABS', 'TPU', 'ASA', 'CARBON FIBER'];
  const material = materials[Math.floor(Math.random() * materials.length)];
  return {
    printTime: `${hours}h ${mins.toString().padStart(2, '0')}m`,
    layers: layers,
    material: material
  };
};

export default function AntigraphicGallery() {
  const [modelName, setModelName] = useState('CONNECTING TO SERVER...');
  const [modelIdx, setModelIdx] = useState('UNIT 00 / 00');
  const [isExplodedActive, setIsExplodedActive] = useState(false);
  
  // NEW: State for the side details panel
  const [modelStats, setModelStats] = useState({ printTime: '--', layers: '--', material: '--' });
  
  // Tracking States
  const [gestureStatus, setGestureStatus] = useState('HAND TRACKING OFFLINE');
  const [voiceStatus, setVoiceStatus] = useState('VOICE TRACKING OFFLINE');
  const [showPrinterPopup, setShowPrinterPopup] = useState(false);

  // DOM Refs
  const containerRef = useRef(null);
  const particlesRef = useRef(null);
  const bootScreenRef = useRef(null);
  const bootFillRef = useRef(null);
  const bootStatusRef = useRef(null);
  const bootLogoRef = useRef(null);
  const fileInputRef = useRef(null);
  const webcamRef = useRef(null); 
  
  // Controls Refs
  const arrowLeftRef = useRef(null);
  const arrowRightRef = useRef(null);
  const diagBtnRef = useRef(null);
  const loadBtnRef = useRef(null);
  const gestureBtnRef = useRef(null);
  const voiceBtnRef = useRef(null); 

  // Backend API URL
  const API_BASE_URL = 'http://localhost:8000/api/models';

  useEffect(() => {
    let animationFrameId;
    let particlesFrameId;
    
    // SAFETY FLAGS
    let isDestroyed = false;   
    let isOverridden = false;  

    let modelFiles = [];
    const slots = [];
    let activeIndex = 0;
    let isExploded = false;

    // --- Voice Tracking State ---
    let recognition = null;
    let conversationState = 'IDLE';

    // --- MediaPipe Hand Tracking Setup ---
    let gestureRecognizer = null;
    let webcamRunning = false;
    let lastVideoTime = -1;
    
    // Gesture state variables
    let swipeCooldown = 0;
    let prevWristX = null;
    let prevPinchDist = null;

    // --- Voice Control System ---
    const speak = (text) => {
      window.speechSynthesis.cancel(); 
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = 0.9;
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    };

    const initVoiceTracking = () => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setVoiceStatus('VOICE API NOT SUPPORTED');
        return;
      }

      setVoiceStatus('INITIALIZING MIC...');
      recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setVoiceStatus('VOICE LISTENING ONLINE');
      };

      recognition.onresult = (event) => {
        if (isDestroyed) return;
        let transcript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }

        transcript = transcript.toLowerCase().trim();
        console.log("System heard:", transcript);

        if (conversationState === 'IDLE') {
          if (transcript.includes('select this model') || transcript.includes('use this model') || transcript.includes('select model')) {
            conversationState = 'WAITING_CONFIRM';
            speak("Okay, this model is selected. Is it okay for printing?");
          }
        } 
        else if (conversationState === 'WAITING_CONFIRM') {
          if (
            transcript.includes('yes') ||
            transcript.includes('yeah') ||
            transcript.includes('ok') ||
            transcript.includes('okay') ||
            transcript.includes('confirm')
          ) {
            speak("Attempting connection to hardware.");
            setShowPrinterPopup(true);
            conversationState = 'IDLE';
            
            setTimeout(() => {
              if (!isDestroyed) setShowPrinterPopup(false);
            }, 5000);
          } 
          else if (transcript.includes('no') || transcript.includes('cancel')) {
            speak("Selection cancelled. Awaiting new command.");
            conversationState = 'IDLE';
          }
        }
      };

      recognition.onerror = (e) => {
        console.error("Voice Recognition Error:", e.error);
        if (e.error === 'not-allowed') setVoiceStatus('MIC ACCESS DENIED');
      };

      recognition.onend = () => {
        if (!isDestroyed && voiceStatus !== 'MIC ACCESS DENIED') {
          try { recognition.start(); } catch(e) {}
        }
      };

      recognition.start();
    };

    // --- Hand Tracking System ---
    const initHandTracking = async () => {
      try {
        setGestureStatus('LOADING AI MODELS...');
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO"
        });

        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (webcamRef.current) {
          webcamRef.current.srcObject = stream;
          webcamRef.current.addEventListener('loadeddata', predictWebcam);
          webcamRunning = true;
          setGestureStatus('GESTURE CONTROL ONLINE');
        }
      } catch (err) {
        console.error("Camera access denied or failed to load AI.", err);
        setGestureStatus('CAMERA ACCESS DENIED');
      }
    };

    const predictWebcam = () => {
      if (!webcamRunning || isDestroyed || !gestureRecognizer) return;

      const video = webcamRef.current;
      if (video && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        const results = gestureRecognizer.recognizeForVideo(video, Date.now());

        if (results.gestures.length > 0) {
          const gesture = results.gestures[0][0].categoryName;
          const landmarks = results.landmarks[0];
          
          const wrist = landmarks[0];
          const thumb = landmarks[4];
          const index = landmarks[8];

          if (gesture === "Closed_Fist" && swipeCooldown <= 0) {
            if (conversationState === 'IDLE') {
              conversationState = 'WAITING_CONFIRM';
              speak("Selected model is okay for you to print?");
            }
            swipeCooldown = 60; 
          }

          if (gesture === "Open_Palm" && swipeCooldown <= 0) {
            if (prevWristX !== null) {
              const deltaX = wrist.x - prevWristX;
              if (deltaX < -0.06) { 
                navigate(-1);
                swipeCooldown = 60;
              } else if (deltaX > 0.06) { 
                navigate(1);
                swipeCooldown = 60;
              }
            }
            prevWristX = wrist.x;
          } else {
            prevWristX = null;
          }

          if (gesture === "None" || gesture === "Pointing_Up") {
            const dist = Math.hypot(index.x - thumb.x, index.y - thumb.y);
            if (prevPinchDist !== null) {
              const deltaZoom = (dist - prevPinchDist) * 15; 
              const slot = slots[activeIndex];
              if (slot && !isExploded) {
                slot.camera.position.z -= deltaZoom;
                slot.camera.position.z = Math.max(1.5, Math.min(slot.camera.position.z, 8));
              }
            }
            prevPinchDist = dist;
          } else {
            prevPinchDist = null;
          }

          if (swipeCooldown > 0) swipeCooldown--;
        }
      }
      
      if (!isDestroyed) {
        requestAnimationFrame(predictWebcam);
      }
    };

    // --- Particles Background ---
    const initParticles = () => {
      const c = particlesRef.current;
      if (!c) return () => {};
      const ctx = c.getContext('2d');
      let W, H;
      const pts = [];
      const N = 60;

      const resize = () => { W = c.width = window.innerWidth; H = c.height = window.innerHeight; };
      resize();
      window.addEventListener('resize', resize);

      for (let i = 0; i < N; i++) {
        pts.push({
          x: Math.random() * (W || 1920), y: Math.random() * (H || 1080),
          vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2,
          r: Math.random() * 1.1 + 0.3,
          a: Math.random() * 0.3 + 0.04
        });
      }

      const draw = () => {
        if (isDestroyed) return;
        ctx.clearRect(0, 0, W, H);
        for (const p of pts) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
          if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0,240,255,${p.a})`;
          ctx.fill();
        }
        particlesFrameId = requestAnimationFrame(draw);
      };
      draw();
      
      return () => {
        window.removeEventListener('resize', resize);
        cancelAnimationFrame(particlesFrameId);
      };
    };
    const cleanupParticles = initParticles();

    // --- API Fetch Logic ---
    const fetchModelsFromServer = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/`);
        if (!response.ok) throw new Error("Failed to fetch");
        
        const data = await response.json();
        if (isDestroyed || isOverridden) return; 
        
        if (data.models && data.models.length > 0) {
          modelFiles = data.models.map(filename => ({
            file: `${API_BASE_URL}/${filename}`,
            name: filename,
            ...generateRandomStats() // Assign random stats here
          }));
        }
      } catch (error) {
        console.error("API Error: Could not fetch models from server.", error);
      }

      if (isDestroyed || isOverridden) return;

      if (modelFiles.length === 0) {
        modelFiles = [
          { file: "fallback_mode", name: "NO SERVER CONNECTION - FALLBACK", ...generateRandomStats() }
        ];
      }
      activeIndex = Math.floor(modelFiles.length / 2);
    };

    // --- Boot Sequence ---
    const runBootSequence = () => {
      const msgs = [
        "ESTABLISHING API LINK", "FETCHING STL Blueprints", "BUILDING MESHES",
        "SYNCING PULSE FIELD", "RENDERING HOLOGRAPHICS", "SYSTEM ONLINE"
      ];

      gsap.to(bootLogoRef.current, { opacity: 1, duration: 0.5 });
      gsap.to(bootStatusRef.current, { opacity: 1, duration: 0.5, delay: 0.25 });

      let pct = 0;
      const tick = setInterval(() => {
        if (isDestroyed || isOverridden) {
          clearInterval(tick);
          return;
        }

        pct += Math.random() * 14 + 5;
        if (pct > 100) pct = 100;
        if(bootFillRef.current) bootFillRef.current.style.width = pct + '%';
        if(bootStatusRef.current) bootStatusRef.current.textContent = msgs[Math.min(Math.floor(pct / 18), msgs.length - 1)];
        
        if (pct >= 100) {
          clearInterval(tick);
          setTimeout(() => {
            if (isDestroyed || isOverridden) return;
            if(bootScreenRef.current) {
                bootScreenRef.current.style.opacity = '0';
                bootScreenRef.current.style.pointerEvents = 'none';
            }
            setTimeout(() => { 
                if (isDestroyed || isOverridden) return;
                if(bootScreenRef.current) bootScreenRef.current.remove(); 
                revealGallery(); 
            }, 900);
          }, 350);
        }
      }, 130);
    };

   const initializeApp = async () => {
      await fetchModelsFromServer();
      if (!isDestroyed && !isOverridden) {
        runBootSequence();
      }
    };
    
    initializeApp();

    // --- Gallery Logic ---
    function getSlotConfig(offsetFromCenter) {
      const abs = Math.abs(offsetFromCenter);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (abs === 0) return { scale: 1.2, blur: 0, opacity: 1.0, width: w, height: h, transX: 0, z: 20 };
      const sign = Math.sign(offsetFromCenter);
      if (abs === 1) return { scale: 0.7, blur: 4, opacity: 0.5, width: h * 0.4, height: h * 0.5, transX: sign * (w * 0.35), z: 10 };
      return { scale: 0.5, blur: 10, opacity: 0.2, width: h * 0.3, height: h * 0.4, transX: sign * (w * 0.45), z: 5 };
    }

    function createSlot(index) {
      const cfg = modelFiles[index];

      const slotDiv = document.createElement('div');
      slotDiv.className = 'absolute top-1/2 left-1/2 flex flex-col items-center justify-center transition-[filter] duration-75 cursor-pointer shrink-0 outline-none border-none bg-transparent';
      slotDiv.id = `slot-${index}`;
      containerRef.current.appendChild(slotDiv);

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.style.outline = 'none';
      renderer.domElement.style.display = 'block';
      slotDiv.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 1000);
      camera.position.set(0, 0, 4);
      camera.lookAt(0, 0, 0);

      scene.add(new THREE.AmbientLight(0x003355, 0.5));
      const pt1 = new THREE.PointLight(0x00f0ff, 1.5, 10);
      pt1.position.set(2, 3, 3);
      scene.add(pt1);
      const pt2 = new THREE.PointLight(0x0066ff, 1.0, 10);
      pt2.position.set(-2, -1, 2);
      scene.add(pt2);

      const ringGeo = new THREE.RingGeometry(0.75, 0.85, 64);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.2, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2; ring.position.y = -0.95;
      scene.add(ring);

      const innerRingGeo = new THREE.RingGeometry(0.55, 0.75, 64);
      const innerRingMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.06, side: THREE.DoubleSide });
      const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
      innerRing.rotation.x = -Math.PI / 2; innerRing.position.y = -0.94;
      scene.add(innerRing);

      const grid = new THREE.GridHelper(3, 16, 0x002233, 0x001118);
      grid.position.y = -0.96;
      grid.material.opacity = 0.3; grid.material.transparent = true;
      scene.add(grid);

      const label = document.createElement('div');
      label.className = 'absolute bottom-[20%] left-1/2 -translate-x-1/2 font-["Rajdhani"] font-normal text-[12px] tracking-[4px] uppercase text-[rgba(0,240,255,0.55)] whitespace-nowrap pointer-events-none text-center';
      label.textContent = cfg.name;
      slotDiv.appendChild(label);

      const modelGroup = new THREE.Group();
      scene.add(modelGroup);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableZoom = true; 
      controls.enablePan = false;
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.enabled = false; 

      const slot = {
        index, el: slotDiv, renderer, scene, camera, controls,
        ring, ringMaterial: ringMat, innerRing, innerRingMat,
        modelGroup, label, meshes: [],
        floatTween: null, loaded: false, originalPositions: []
      };

      loadModel(slot, cfg, index);
      return slot;
    }

    function loadModel(slot, cfg, index) {
      const loader = new STLLoader();
      
      loader.load(
        cfg.file,
        (geometry) => {
          if (isDestroyed) return;
          const mat = new THREE.ShaderMaterial({
            vertexShader: blueprintVertexShader, fragmentShader: blueprintFragmentShader,
            uniforms: { uTime: { value: 0 }, uOpacity: { value: 1.0 } },
            transparent: true, wireframe: true, side: THREE.DoubleSide, depthWrite: false
          });
          const mesh = new THREE.Mesh(geometry, mat);

          const solidMat = new THREE.ShaderMaterial({
            vertexShader: blueprintVertexShader, fragmentShader: blueprintFragmentShader,
            uniforms: { uTime: { value: 0 }, uOpacity: { value: 0.4 } },
            transparent: true, wireframe: false, side: THREE.DoubleSide, depthWrite: false
          });
          const solidMesh = new THREE.Mesh(geometry.clone(), solidMat);

          centerAndScaleModel(mesh); centerAndScaleModel(solidMesh);
          slot.modelGroup.add(mesh); slot.modelGroup.add(solidMesh);
          slot.meshes.push(mesh, solidMesh);
          slot.loaded = true;
          startFloating(slot);
        },
        undefined,
        (err) => {
          if (isDestroyed) return;
          console.warn(`Failed to load ${cfg.file}, applying fallback.`);
          const geo = createFallbackGeometry(index);
          const mat = new THREE.ShaderMaterial({
            vertexShader: blueprintVertexShader, fragmentShader: blueprintFragmentShader,
            uniforms: { uTime: { value: 0 }, uOpacity: { value: 1.0 } },
            transparent: true, wireframe: true, side: THREE.DoubleSide, depthWrite: false
          });
          const mesh = new THREE.Mesh(geo, mat);

          const solidMat = new THREE.ShaderMaterial({
            vertexShader: blueprintVertexShader, fragmentShader: blueprintFragmentShader,
            uniforms: { uTime: { value: 0 }, uOpacity: { value: 0.4 } },
            transparent: true, wireframe: false, side: THREE.DoubleSide, depthWrite: false
          });
          const solidMesh = new THREE.Mesh(geo.clone(), solidMat);

          slot.modelGroup.add(mesh); slot.modelGroup.add(solidMesh);
          slot.meshes.push(mesh, solidMesh);
          slot.loaded = true;
          startFloating(slot);
        }
      );
    }

    function centerAndScaleModel(model) {
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const s = 1.0 / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(s);
      model.position.sub(center.multiplyScalar(s));
    }

    function startFloating(slot) {
      slot.floatTween = gsap.to({}, {
        duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut",
        onUpdate: function () {
          const p = this.progress();
          const pulse = Math.sin(p * Math.PI);
          slot.ringMaterial.opacity = 0.15 + pulse * 0.55;
          slot.innerRingMat.opacity = 0.04 + pulse * 0.2;
          const rs = 1.0 + pulse * 0.12;
          slot.ring.scale.set(rs, rs, rs);
          slot.innerRing.scale.set(rs * 1.05, rs * 1.05, rs * 1.05);
        }
      });
    }

    function updateLayout(animate = true) {
      slots.forEach((slot, i) => {
        const offset = i - activeIndex;
        const cfg = getSlotConfig(offset);

        slot.renderer.setSize(cfg.width, cfg.height);
        slot.camera.aspect = cfg.width / cfg.height;
        slot.camera.updateProjectionMatrix();
        slot.el.style.zIndex = cfg.z;

        if (animate) {
          gsap.to(slot.el, { 
            duration: 0.7, ease: "power2.out", 
            opacity: cfg.opacity, xPercent: -50, yPercent: -50, x: cfg.transX, y: 0
          });
          gsap.to({ blur: parseFloat(slot.el.style.filter?.match(/\d+/) || 0) }, {
            blur: cfg.blur, duration: 0.7, ease: "power2.out",
            onUpdate: function () { slot.el.style.filter = `blur(${this.targets()[0].blur}px)`; }
          });
          gsap.to(slot.modelGroup.scale, {
            x: cfg.scale, y: cfg.scale, z: cfg.scale,
            duration: 0.7, ease: "power2.out"
          });
        } else {
          slot.el.style.opacity = cfg.opacity;
          slot.el.style.filter = `blur(${cfg.blur}px)`;
          slot.modelGroup.scale.setScalar(cfg.scale);
          gsap.set(slot.el, { xPercent: -50, yPercent: -50, x: cfg.transX, y: 0 });
        }

        const labelOpa = offset === 0 ? 0 : (Math.abs(offset) === 1 ? 0.3 : 0.1);
        if (animate) gsap.to(slot.label, { opacity: labelOpa, duration: 0.5 });
        else slot.label.style.opacity = labelOpa;
      });

      updateInfoPanel();
    }

    function updateInfoPanel() {
      if(!modelFiles[activeIndex]) return;
      const prod = modelFiles[activeIndex];
      
      // Update Main Details
      setModelName(prod.name);
      setModelIdx(`UNIT ${String(activeIndex + 1).padStart(2, '0')} / ${String(modelFiles.length).padStart(2, '0')}`);
      
      // Update Sidebar Stats
      setModelStats({
        printTime: prod.printTime,
        layers: prod.layers,
        material: prod.material
      });
    }

    function navigate(direction) {
      if (isExploded) toggleExplodedView();
      const next = activeIndex + direction;
      if (next < 0 || next >= slots.length) return;
      activeIndex = next;
      updateLayout(true);
      
      slots.forEach((s, i) => {
        if (s.controls) s.controls.enabled = (i === activeIndex);
      });
    }

    function toggleExplodedView() {
      const slot = slots[activeIndex];
      if (!slot || !slot.loaded) return;

      isExploded = !isExploded;
      setIsExplodedActive(isExploded);

      if (isExploded) {
        const meshes = [];
        slot.modelGroup.traverse(c => { if (c.isMesh) meshes.push(c); });

        if (meshes.length <= 1 && meshes[0]) {
          slot.originalPositions = [{ obj: meshes[0], pos: meshes[0].position.clone(), rot: meshes[0].rotation.clone() }];
          gsap.to(meshes[0].rotation, {
            x: meshes[0].rotation.x + Math.PI * 0.5, y: meshes[0].rotation.y + Math.PI,
            duration: 1.2, ease: "power2.out"
          });
        } else {
          slot.originalPositions = meshes.map(m => ({ obj: m, pos: m.position.clone(), rot: m.rotation.clone() }));
          meshes.forEach((mesh, i) => {
            const angle = (i / meshes.length) * Math.PI * 2;
            const rad = 0.8 + Math.random() * 0.6;
            gsap.to(mesh.position, {
              x: mesh.position.x + Math.cos(angle) * rad,
              y: mesh.position.y + (Math.random() - 0.5) * 1.2,
              z: mesh.position.z + Math.sin(angle) * rad,
              duration: 1.2, ease: "back.out(1.2)"
            });
            gsap.to(mesh.rotation, {
              x: mesh.rotation.x + (Math.random() - 0.5) * 0.5,
              y: mesh.rotation.y + (Math.random() - 0.5) * 0.5,
              duration: 1.2, ease: "power2.out"
            });
          });
        }
      } else {
        if (slot.originalPositions) {
          slot.originalPositions.forEach(({ obj, pos, rot }) => {
            gsap.to(obj.position, { x: pos.x, y: pos.y, z: pos.z, duration: 0.8, ease: "power2.inOut" });
            gsap.to(obj.rotation, { x: rot.x, y: rot.y, z: rot.z, duration: 0.8, ease: "power2.inOut" });
          });
        }
      }
    }

    // --- Events ---
    const handleKeyDown = e => {
      if (e.key === 'ArrowLeft') navigate(-1);
      if (e.key === 'ArrowRight') navigate(1);
      if (e.key === 'd' || e.key === 'D') toggleExplodedView();
    };

    const handleContainerClick = e => {
      const el = e.target.closest('div[id^="slot-"]');
      if (!el) return;
      const idx = slots.findIndex(s => s.el === el);
      if (idx === -1 || idx === activeIndex) return;
      navigate(idx > activeIndex ? 1 : -1);
    };

    const handleFileChange = (e) => {
      const files = Array.from(e.target.files);
      if (files.length === 0) return;
      isOverridden = true; 

      if(bootScreenRef.current) {
        bootScreenRef.current.style.opacity = '0';
        bootScreenRef.current.style.pointerEvents = 'none';
      }

      containerRef.current.innerHTML = '';
      slots.length = 0;
      
      modelFiles = files.map(file => ({
        file: URL.createObjectURL(file),
        name: file.name,
        ...generateRandomStats() // Attach stats to locally uploaded files
      }));

      activeIndex = 0;
      modelFiles.forEach((cfg, i) => slots.push(createSlot(i)));

      updateLayout(false);
      updateInfoPanel();
      gsap.to(containerRef.current, { opacity: 1, duration: 0.5 });
      if (!animationFrameId) animate();
    };

    document.addEventListener('keydown', handleKeyDown);
    if(containerRef.current) containerRef.current.addEventListener('click', handleContainerClick);
    
    const leftBtn = arrowLeftRef.current;
    const rightBtn = arrowRightRef.current;
    const diagBtn = diagBtnRef.current;
    const lBtn = loadBtnRef.current;
    const gBtn = gestureBtnRef.current;
    const vBtn = voiceBtnRef.current;
    const fileInp = fileInputRef.current;

    const onNavLeft = () => navigate(-1);
    const onNavRight = () => navigate(1);
    const onLoadClick = () => fileInp.click();

    if(leftBtn) leftBtn.addEventListener('click', onNavLeft);
    if(rightBtn) rightBtn.addEventListener('click', onNavRight);
    if(diagBtn) diagBtn.addEventListener('click', toggleExplodedView);
    if(lBtn) lBtn.addEventListener('click', onLoadClick);
    if(fileInp) fileInp.addEventListener('change', handleFileChange);
    if(gBtn) gBtn.addEventListener('click', initHandTracking);
    if(vBtn) vBtn.addEventListener('click', initVoiceTracking);

    const handleResize = () => updateLayout(false);
    window.addEventListener('resize', handleResize);

    // --- Render Loop ---
    const clock = new THREE.Clock();
    function animate() {
      if (isDestroyed) return;
      animationFrameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      slots.forEach(slot => {
        slot.modelGroup.traverse(child => {
          if (child.isMesh && child.material.uniforms) {
            child.material.uniforms.uTime.value = t;
          }
        });
        if (slot.controls) slot.controls.update(); 
        slot.renderer.render(slot.scene, slot.camera);
      });
    }

    function revealGallery() {
      if (isDestroyed || isOverridden) return;
      
      for (let i = 0; i < modelFiles.length; i++) slots.push(createSlot(i));
      updateLayout(false);
      updateInfoPanel();
      animate();

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Animate Stats Panel in sequence
      gsap.set('#stats-panel', { x: 30 });

      tl.to(containerRef.current, { opacity: 1, duration: 0.8 })
        .to('.corner-brkt',         { opacity: 1, duration: 0.5, stagger: 0.06 }, "-=0.4")
        .to('#hud-title',           { opacity: 1, duration: 0.5 }, "-=0.3")
        .to('#hud-subtitle',        { opacity: 1, duration: 0.5 }, "-=0.25")
        .to('#info-panel',          { opacity: 1, duration: 0.5 }, "-=0.25")
        .to('#stats-panel',         { opacity: 1, x: 0, duration: 0.6, ease: "power2.out" }, "-=0.25") // Reveal Stats
        .to(diagBtnRef.current,     { opacity: 1, duration: 0.4 }, "-=0.2")
        .to(loadBtnRef.current,     { opacity: 1, duration: 0.4 }, "-=0.2")
        .to(gestureBtnRef.current,  { opacity: 1, duration: 0.4 }, "-=0.2")
        .to(voiceBtnRef.current,    { opacity: 1, duration: 0.4 }, "-=0.2")
        .to('.nav-arrow',           { opacity: 1, duration: 0.4, stagger: 0.08 }, "-=0.2")
        .to('#key-hint',            { opacity: 1, duration: 0.4 }, "-=0.15");

      slots.forEach((slot, i) => {
        const delay = Math.abs(i - activeIndex) * 0.12;
        const cfg = getSlotConfig(i - activeIndex);
        gsap.set(slot.el, { opacity: 0, xPercent: -50, yPercent: -50, x: cfg.transX, y: 30 });
        gsap.to(slot.el, {
          opacity: cfg.opacity, y: 0, duration: 0.9, delay: 0.2 + delay, ease: "power2.out"
        });
      });
    }

    // Cleanup
    return () => {
      isDestroyed = true; 
      webcamRunning = false;
      cleanupParticles();
      cancelAnimationFrame(animationFrameId);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      
      if (recognition) recognition.stop();
      window.speechSynthesis.cancel();
      
      if(containerRef.current) {
        containerRef.current.removeEventListener('click', handleContainerClick);
        containerRef.current.innerHTML = ''; 
      }
      
      if(leftBtn) leftBtn.removeEventListener('click', onNavLeft);
      if(rightBtn) rightBtn.removeEventListener('click', onNavRight);
      if(diagBtn) diagBtn.removeEventListener('click', toggleExplodedView);
      if(lBtn) lBtn.removeEventListener('click', onLoadClick);
      if(fileInp) fileInp.removeEventListener('change', handleFileChange);
      if(gBtn) gBtn.removeEventListener('click', initHandTracking);
      if(vBtn) vBtn.removeEventListener('click', initVoiceTracking);
      
      if (webcamRef.current && webcamRef.current.srcObject) {
        webcamRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="w-full h-screen overflow-hidden bg-black text-[#e0e8f0] select-none font-['Rajdhani',sans-serif]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@300;400;500;600;700&family=Orbitron:wght@400;500;600;700&display=swap');
        
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(200px); }
        }
      `}</style>

      {/* Boot Screen */}
      <div ref={bootScreenRef} className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center gap-5 transition-opacity duration-900">
        <div ref={bootLogoRef} className="font-['Orbitron'] text-[13px] font-semibold tracking-[10px] uppercase text-[#00f0ff] opacity-0">
          ANTIGRAPHIC SYSTEMS
        </div>
        <div className="w-[280px] h-[2px] bg-[rgba(0,240,255,0.08)] rounded-[2px] overflow-hidden">
          <div ref={bootFillRef} className="w-0 h-full bg-gradient-to-r from-[#00f0ff] to-[#0066ff] rounded-[2px]"></div>
        </div>
        <div ref={bootStatusRef} className="font-['Rajdhani'] text-[10px] font-normal tracking-[5px] uppercase text-[rgba(0,240,255,0.35)] opacity-0">
          INITIALIZING
        </div>
      </div>

      <canvas ref={particlesRef} className="fixed inset-0 z-[1] pointer-events-none"></canvas>
      <div className="fixed inset-0 pointer-events-none z-[50]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,240,255,0.008) 2px, rgba(0,240,255,0.008) 4px)' }}></div>
      <div className="fixed inset-0 pointer-events-none z-[49]" style={{ backgroundImage: 'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.75) 100%)' }}></div>

      {/* Corner Brackets */}
      <div className="corner-brkt fixed z-[55] pointer-events-none opacity-0 top-4 left-4"><svg viewBox="0 0 36 36" className="w-[36px] h-[36px]"><polyline points="0,14 0,0 14,0" fill="none" stroke="rgba(0,240,255,0.22)" strokeWidth="1"/></svg></div>
      <div className="corner-brkt fixed z-[55] pointer-events-none opacity-0 top-4 right-4"><svg viewBox="0 0 36 36" className="w-[36px] h-[36px]"><polyline points="22,0 36,0 36,14" fill="none" stroke="rgba(0,240,255,0.22)" strokeWidth="1"/></svg></div>
      <div className="corner-brkt fixed z-[55] pointer-events-none opacity-0 bottom-4 left-4"><svg viewBox="0 0 36 36" className="w-[36px] h-[36px]"><polyline points="0,22 0,36 14,36" fill="none" stroke="rgba(0,240,255,0.22)" strokeWidth="1"/></svg></div>
      <div className="corner-brkt fixed z-[55] pointer-events-none opacity-0 bottom-4 right-4"><svg viewBox="0 0 36 36" className="w-[36px] h-[36px]"><polyline points="22,36 36,36 36,22" fill="none" stroke="rgba(0,240,255,0.22)" strokeWidth="1"/></svg></div>

      <div className="fixed top-[32px] left-1/2 -translate-x-1/2 z-[60] text-center pointer-events-none">
        <div id="hud-title" className="font-['Orbitron'] text-[12px] font-medium tracking-[8px] uppercase text-[#00f0ff] opacity-0">ANTIGRAPHIC GALLERY</div>
        <div id="hud-subtitle" className="font-['Rajdhani'] text-[10px] font-light tracking-[5px] uppercase text-[rgba(0,240,255,0.4)] mt-[6px] opacity-0">Server-Linked Blueprint Interface</div>
      </div>

      <div ref={containerRef} className="fixed inset-0 z-[10] opacity-0"></div>

      {/* NEW SIDE PANEL */}
      <div id="stats-panel" className="fixed top-1/2 right-[10%] -translate-y-1/2 z-[60] flex flex-col gap-5 pointer-events-none opacity-0 w-[240px]">
        <div className="border-l border-[rgba(0,240,255,0.4)] pl-4 relative">
          <div className="absolute top-0 left-0 w-1.5 h-[1px] bg-[#00f0ff]"></div>
          <div className="absolute bottom-0 left-0 w-1.5 h-[1px] bg-[#00f0ff]"></div>

          <div className="mb-4">
            <div className="font-['Rajdhani'] text-[10px] font-semibold tracking-[4px] uppercase text-[rgba(0,240,255,0.5)]">File Name</div>
            <div className="font-['Orbitron'] text-[13px] tracking-[1.5px] text-[#00f0ff] truncate" title={modelName}>{modelName}</div>
          </div>

          <div className="mb-4">
            <div className="font-['Rajdhani'] text-[10px] font-semibold tracking-[4px] uppercase text-[rgba(0,240,255,0.5)]">Est. Print Time</div>
            <div className="font-['Orbitron'] text-[16px] tracking-[2px] text-white">{modelStats.printTime}</div>
          </div>

          <div className="mb-4">
            <div className="font-['Rajdhani'] text-[10px] font-semibold tracking-[4px] uppercase text-[rgba(0,240,255,0.5)]">Layer Count</div>
            <div className="font-['Orbitron'] text-[16px] tracking-[2px] text-white">{modelStats.layers}</div>
          </div>

          <div>
            <div className="font-['Rajdhani'] text-[10px] font-semibold tracking-[4px] uppercase text-[rgba(0,240,255,0.5)]">Filament</div>
            <div className="font-['Orbitron'] text-[16px] tracking-[2px] text-white">{modelStats.material}</div>
          </div>
        </div>
      </div>

      <div id="info-panel" className="fixed bottom-[10%] left-1/2 -translate-x-1/2 z-[60] text-center pointer-events-none opacity-0">
        <div className="font-['Orbitron'] text-[18px] font-medium tracking-[6px] uppercase text-[#00f0ff] shadow-[#00f0ff_0_0_20px]">{modelName}</div>
        <div className="font-['Rajdhani'] text-[12px] font-light tracking-[8px] uppercase text-[rgba(0,240,255,0.35)] mt-2">{modelIdx}</div>
      </div>

      <button ref={arrowLeftRef} className="nav-arrow fixed top-1/2 left-[32px] -translate-y-1/2 z-[65] bg-transparent border-none w-[42px] h-[42px] flex items-center justify-center cursor-pointer transition-all duration-300 opacity-0 hover:bg-[rgba(0,240,255,0.05)] hover:shadow-[0_0_18px_rgba(0,240,255,0.1)] group rounded-md outline-none">
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[#00f0ff] stroke-[1.5] stroke-linecap-round stroke-linejoin-round group-hover:stroke-[#00f0ff]"><polyline points="15,4 7,12 15,20"/></svg>
      </button>
      <button ref={arrowRightRef} className="nav-arrow fixed top-1/2 right-[32px] -translate-y-1/2 z-[65] bg-transparent border-none w-[42px] h-[42px] flex items-center justify-center cursor-pointer transition-all duration-300 opacity-0 hover:bg-[rgba(0,240,255,0.05)] hover:shadow-[0_0_18px_rgba(0,240,255,0.1)] group rounded-md outline-none">
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-[#00f0ff] stroke-[1.5] stroke-linecap-round stroke-linejoin-round group-hover:stroke-[#00f0ff]"><polyline points="9,4 17,12 9,20"/></svg>
      </button>

      {/* PIP Camera Feed with Status Indicators */}
      <div className="fixed top-[32px] left-[32px] z-[65] rounded-md overflow-hidden border border-[rgba(0,240,255,0.2)] bg-black shadow-[0_0_15px_rgba(0,240,255,0.05)] w-[160px] h-[120px]">
        <video 
          ref={webcamRef} 
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover transform -scale-x-100 opacity-70"
        />
        <div className="absolute bottom-1 left-0 w-full flex flex-col items-center gap-[2px] bg-black/70 py-1">
          <div className="font-['Rajdhani'] text-[8px] tracking-[2px] uppercase text-[#00f0ff]">{gestureStatus}</div>
          <div className="font-['Rajdhani'] text-[8px] tracking-[2px] uppercase text-[#ff3366]">{voiceStatus}</div>
        </div>
      </div>

      <button 
        ref={diagBtnRef} 
        className={`fixed bottom-[32px] right-[32px] z-[65] bg-transparent font-['Rajdhani'] font-medium text-[11px] tracking-[4px] uppercase py-[10px] px-[24px] cursor-pointer transition-all duration-300 backdrop-blur-[4px] opacity-0 border border-transparent
        ${isExplodedActive ? 'border-[#ff3366] text-[#ff3366] shadow-[0_0_22px_rgba(255,51,102,0.18)]' : 'text-[rgba(0,240,255,0.65)] hover:border-[#00f0ff] hover:text-[#00f0ff] hover:shadow-[0_0_22px_rgba(0,240,255,0.12),inset_0_0_18px_rgba(0,240,255,0.04)]'}`}
      >
        Diagnostics
      </button>

      <button 
        ref={loadBtnRef} 
        className="fixed bottom-[84px] right-[32px] z-[65] bg-[rgba(0,240,255,0.05)] border border-transparent text-[#00f0ff] font-['Rajdhani'] font-medium text-[11px] tracking-[4px] uppercase py-[10px] px-[24px] cursor-pointer transition-all duration-300 backdrop-blur-[4px] opacity-0 hover:bg-[rgba(0,240,255,0.15)] hover:border-[#00f0ff] hover:shadow-[0_0_22px_rgba(0,240,255,0.12)]"
      >
        Load Local Overrides (.STL)
      </button>

      <button 
        ref={gestureBtnRef} 
        className="fixed bottom-[136px] right-[32px] z-[65] bg-[rgba(0,240,255,0.05)] border border-transparent text-[#00f0ff] font-['Rajdhani'] font-medium text-[11px] tracking-[4px] uppercase py-[10px] px-[24px] cursor-pointer transition-all duration-300 backdrop-blur-[4px] opacity-0 hover:bg-[rgba(0,240,255,0.15)] hover:border-[#00f0ff] hover:shadow-[0_0_22px_rgba(0,240,255,0.12)]"
      >
        Enable Gesture Tracking
      </button>

      <button 
        ref={voiceBtnRef} 
        className="fixed bottom-[188px] right-[32px] z-[65] bg-[rgba(0,240,255,0.05)] border border-transparent text-[#00f0ff] font-['Rajdhani'] font-medium text-[11px] tracking-[4px] uppercase py-[10px] px-[24px] cursor-pointer transition-all duration-300 backdrop-blur-[4px] opacity-0 hover:bg-[rgba(0,240,255,0.15)] hover:border-[#00f0ff] hover:shadow-[0_0_22px_rgba(0,240,255,0.12)]"
      >
        Enable Voice Control
      </button>

      <input ref={fileInputRef} type="file" multiple accept=".stl" className="hidden" />

      <div id="key-hint" className="fixed bottom-[38px] left-[32px] z-[65] font-['Rajdhani'] text-[10px] font-normal tracking-[3px] uppercase text-[rgba(0,240,255,0.25)] leading-[1.8] pointer-events-none opacity-0">
        ← → Navigate &nbsp;·&nbsp; Mouse Drag to Rotate &nbsp;·&nbsp; Scroll to Zoom &nbsp;·&nbsp; D Diagnostics <br/>
        <span className="text-[#00f0ff] opacity-60">VOICE: "Select this model" &nbsp;·&nbsp; GESTURES: Open Palm Swipe &nbsp;·&nbsp; Pinch &nbsp;·&nbsp; Closed Fist to Select</span>
      </div>

      {/* Hardware Offline Popup */}
      <div 
        className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] transition-all duration-500 flex flex-col items-center justify-center 
          ${showPrinterPopup ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`}
      >
        <div className="bg-[#0a0a0c] border border-[#ff3366] shadow-[0_0_30px_rgba(255,51,102,0.2)] p-8 rounded-sm relative overflow-hidden min-w-[320px] text-center">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-[#ff3366] opacity-50 animate-[scan_2s_ease-in-out_infinite]"></div>
          
          <svg viewBox="0 0 24 24" className="w-12 h-12 stroke-[#ff3366] stroke-2 fill-none mx-auto mb-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>

          <div className="font-['Orbitron'] text-[16px] font-bold tracking-[4px] uppercase text-[#ff3366] mb-2">
            SYSTEM ALERT
          </div>
          <div className="font-['Rajdhani'] text-[12px] font-medium tracking-[2px] uppercase text-[rgba(255,51,102,0.8)] mb-6">
            Unable to establish connection.<br/>
            FlashForge hardware is currently OFFLINE.
          </div>
          
          <button 
            onClick={() => setShowPrinterPopup(false)}
            className="bg-transparent border border-[#ff3366] text-[#ff3366] font-['Rajdhani'] font-semibold text-[11px] tracking-[4px] uppercase py-[8px] px-[24px] transition-all duration-300 hover:bg-[#ff3366] hover:text-black cursor-pointer"
          >
            Acknowledge
          </button>
        </div>
      </div>
    </div>
  );
}