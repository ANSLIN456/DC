import React, { useState, useEffect, useRef } from 'react';
import {
  Star,
  Box,
  Image as ImageIcon,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Check,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

export default function ProductDetails({
  product,
  onBack,
  onAddToCart,
  onBuyNow,
  storeSettings,
}) {
  const brandPrefix =
    (storeSettings?.storeName || 'DC').trim().replace(/\.+$/, '') || 'DC';

  const activeProduct = product || {
    id: 1,
    name: 'Pastel Studio Oversized Tee',
    category: 'OVERSIZED',
    price: 1299,
    mrp: 2499,
    stock: 10,
    rating: 4.8,
    reviewsCount: 342,
    modelUrl: '/models/tshirt-mockup.glb',
    backPrintImage: '',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=1000&auto=format&fit=crop',
    ],
  };

  const rawModelUrl = (activeProduct.modelUrl || '').trim();
const modelUrl =
  !rawModelUrl || rawModelUrl.includes('t-shirt.mockup.glb')
    ? '/models/tshirt-mockup.glb'
    : rawModelUrl;

  const backPrintUrl =
    activeProduct.backPrintImage ||
    activeProduct.printImage ||
    '';

  const galleryImages =
    Array.isArray(activeProduct.gallery) && activeProduct.gallery.length > 0
      ? activeProduct.gallery
      : [activeProduct.image].filter(Boolean);

  const availableSizes =
    Array.isArray(activeProduct.sizes) && activeProduct.sizes.length > 0
      ? activeProduct.sizes
      : ['S', 'M', 'L', 'XL', 'XXL'];

  const [selectedImage, setSelectedImage] = useState(galleryImages[0] || '');
  const [selectedSize, setSelectedSize] = useState(
    availableSizes.includes('L') ? 'L' : availableSizes[0] || 'L'
  );
  const [selectedColor, setSelectedColor] = useState({ name: 'Obsidian Black', hex: '#141311' });
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [deliveryMsg, setDeliveryMsg] = useState('');

  const [viewMode, setViewMode] = useState('2D');
  const [autoRotate, setAutoRotate] = useState(false);
  const [angleDeg, setAngleDeg] = useState(180);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [modelStatus, setModelStatus] = useState('');

  const mountRef = useRef(null);
  const modelGroupRef = useRef(null);
  const garmentSceneRef = useRef(null);
  const shirtMaterialsRef = useRef([]);
  const backPrintMeshRef = useRef(null);
  const normalizedBoxRef = useRef(null);
  const threeRef = useRef(null);
  const cameraRef = useRef(null);
  const isDraggingRef = useRef(false);
  const prevXRef = useRef(0);
  const autoRotateRef = useRef(autoRotate);

  useEffect(() => {
    setSelectedImage(galleryImages[0] || activeProduct.image || '');
    setSelectedSize(availableSizes.includes('L') ? 'L' : availableSizes[0] || 'L');
    setQuantity(1);
  }, [activeProduct.id]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    shirtMaterialsRef.current.forEach((mat) => {
      if (mat && mat.color) {
        mat.color.set(selectedColor.hex);
        mat.needsUpdate = true;
      }
    });
  }, [selectedColor]);

  useEffect(() => {
    if (cameraRef.current) {
      cameraRef.current.position.z = 5.2 / zoomLevel;
    }
  }, [zoomLevel]);

  const clearBackPrintMesh = (garment) => {
    if (backPrintMeshRef.current) {
      garment?.remove(backPrintMeshRef.current);
      if (backPrintMeshRef.current.geometry) backPrintMeshRef.current.geometry.dispose();
      if (backPrintMeshRef.current.material) {
        if (backPrintMeshRef.current.material.map) {
          backPrintMeshRef.current.material.map.dispose();
        }
        backPrintMeshRef.current.material.dispose();
      }
      backPrintMeshRef.current = null;
    }
  };

  // Apply back print tightly onto the rear surface of the garment
  const applyBackPrintTexture = (
    THREE,
    garment,
    normalizedBox,
    targetScene,
    imageUrl
  ) => {
    if (!THREE || !garment || !normalizedBox) return;

    clearBackPrintMesh(garment);
    if (!imageUrl) return;

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    loader.load(
      imageUrl,
      (texture) => {
        if (texture.colorSpace !== undefined) {
          texture.colorSpace = THREE.SRGBColorSpace;
        }
        texture.needsUpdate = true;

        garment.updateMatrixWorld(true);

        const width = Math.max(
          0.32,
          (normalizedBox.max.x - normalizedBox.min.x) * 0.34
        );
        const height = Math.max(
          0.32,
          (normalizedBox.max.y - normalizedBox.min.y) * 0.32
        );
        const centerY =
          (normalizedBox.min.y + normalizedBox.max.y) * 0.5 +
          height * 0.08;

        const segX = 48;
        const segY = 48;
        const planeGeo = new THREE.PlaneGeometry(width, height, segX, segY);
        const posAttr = planeGeo.attributes.position;

        const garmentMeshes = [];
        garment.traverse((obj) => {
          if (obj.isMesh && obj !== backPrintMeshRef.current) {
            garmentMeshes.push(obj);
          }
        });

        const raycaster = new THREE.Raycaster();
        const localDir = new THREE.Vector3(0, 0, 1);
        const dirWorld = localDir
          .clone()
          .transformDirection(garment.matrixWorld)
          .normalize();

        const hitZs = new Float32Array(posAttr.count);
        const validHits = new Uint8Array(posAttr.count);

        const originLocal = new THREE.Vector3();
        const originWorld = new THREE.Vector3();
        const rayStartZ = normalizedBox.min.z - 5;

        for (let i = 0; i < posAttr.count; i++) {
          const localX = posAttr.getX(i);
          const localY = posAttr.getY(i) + centerY;

          originLocal.set(-localX, localY, rayStartZ);
          originWorld.copy(originLocal).applyMatrix4(garment.matrixWorld);

          raycaster.set(originWorld, dirWorld);
          raycaster.near = 0;
          raycaster.far = 20;

          const hits = raycaster.intersectObjects(garmentMeshes, false);
          if (hits.length > 0) {
            const hitLocal = garment.worldToLocal(hits[0].point.clone());
            hitZs[i] = hitLocal.z;
            validHits[i] = 1;
          }
        }

        const gridWidth = segX + 1;
        const originalHits = validHits.slice();

        for (let i = 0; i < posAttr.count; i++) {
          if (originalHits[i]) continue;

          const row = Math.floor(i / gridWidth);
          const col = i % gridWidth;

          let bestIndex = -1;
          let bestDistance = Infinity;

          for (let j = 0; j < posAttr.count; j++) {
            if (!originalHits[j]) continue;
            const otherRow = Math.floor(j / gridWidth);
            const otherCol = j % gridWidth;
            const dx = col - otherCol;
            const dy = row - otherRow;
            const distance = dx * dx + dy * dy;
            if (distance < bestDistance) {
              bestDistance = distance;
              bestIndex = j;
            }
          }

          if (bestIndex !== -1) {
            hitZs[i] = hitZs[bestIndex];
            validHits[i] = 1;
          }
        }

        let hasValidHit = false;
        for (let i = 0; i < validHits.length; i++) {
          if (validHits[i]) {
            hasValidHit = true;
            break;
          }
        }

        if (!hasValidHit) {
          console.warn('No garment surface detected.');
          planeGeo.dispose();
          texture.dispose();
          return;
        }

        const surfaceOffset = 0.001;
        for (let i = 0; i < posAttr.count; i++) {
          const localX = posAttr.getX(i);
          const localY = posAttr.getY(i) + centerY;
          const surfaceZ = hitZs[i] - surfaceOffset;
          posAttr.setXYZ(i, localX, localY, -surfaceZ);
        }

        posAttr.needsUpdate = true;
        planeGeo.computeVertexNormals();
        planeGeo.computeBoundingSphere();

        const planeMat = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.01,
          depthWrite: true,
          depthTest: true,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });

        const backPrintMesh = new THREE.Mesh(planeGeo, planeMat);
        backPrintMesh.rotation.y = Math.PI;
        backPrintMesh.renderOrder = 10;

        garment.add(backPrintMesh);
        backPrintMeshRef.current = backPrintMesh;
        backPrintMesh.updateMatrixWorld(true);
      },
      undefined,
      (err) => {
        console.warn('Back print image could not be loaded:', imageUrl, err);
      }
    );
  };

  useEffect(() => {
    if (
      viewMode === '3D' &&
      threeRef.current &&
      modelGroupRef.current &&
      normalizedBoxRef.current
    ) {
      applyBackPrintTexture(
        threeRef.current,
        modelGroupRef.current,
        normalizedBoxRef.current,
        garmentSceneRef.current,
        backPrintUrl
      );
    }
  }, [backPrintUrl, viewMode]);

  const priceValue =
    Number(String(activeProduct.price ?? 0).replace(/[₹,\s]/g, '')) || 0;
  const mrpValue =
    Number(String(activeProduct.mrp ?? priceValue).replace(/[₹,\s]/g, '')) ||
    priceValue;
  const stockValue = Number.isFinite(Number(activeProduct.stock))
    ? Math.max(0, Number(activeProduct.stock))
    : 10;

  const discountPercentage =
    mrpValue > priceValue && mrpValue > 0
      ? Math.round(((mrpValue - priceValue) / mrpValue) * 100)
      : 0;

  const selectedProductDetails = {
    ...activeProduct,
    image: selectedImage || activeProduct.image,
    backPrintImage: backPrintUrl,
    price: priceValue,
    selectedSize,
    selectedColor,
    size: selectedSize,
    color: selectedColor,
    quantity,
  };

  const handleAddToBag = () => {
    if (stockValue <= 0) return;
    onAddToCart?.(selectedProductDetails);
  };

  const handleBuyNow = () => {
    if (stockValue <= 0) return;
    onBuyNow?.(selectedProductDetails);
  };

  useEffect(() => {
    if (viewMode !== '3D') return;

    let renderer;
    let frameId;
    let resizeObserver;
    let cancelled = false;
    const container = mountRef.current;

    const loadScript = (src) =>
      new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
          if (existing.dataset.loaded === 'true') return resolve();
          existing.addEventListener('load', () => resolve(), { once: true });
          existing.addEventListener('error', reject, { once: true });
          return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => {
          script.dataset.loaded = 'true';
          resolve();
        };
        script.onerror = reject;
        document.head.appendChild(script);
      });

    const normalizeAndMountModel = (THREE, loadedScene, garment) => {
      const tintedMaterials = [];

      loadedScene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;

          if (child.material) {
            const mats = Array.isArray(child.material)
              ? child.material.map((m) => m.clone())
              : [child.material.clone()];

            mats.forEach((m) => {
              if (m.color) {
                m.color.set(selectedColor.hex);
                m.needsUpdate = true;
                tintedMaterials.push(m);
              }
            });

            child.material = Array.isArray(child.material) ? mats : mats[0];
          }
        }
      });

      const rawBox = new THREE.Box3().setFromObject(loadedScene);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      rawBox.getSize(size);
      rawBox.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 2.2 / maxDim;

      loadedScene.scale.setScalar(scale);
      loadedScene.position.set(
        -center.x * scale,
        -center.y * scale,
        -center.z * scale
      );

      shirtMaterialsRef.current = tintedMaterials;
      garmentSceneRef.current = loadedScene;
      garment.add(loadedScene);

      const fittedBox = new THREE.Box3().setFromObject(loadedScene);
      normalizedBoxRef.current = fittedBox;

      applyBackPrintTexture(THREE, garment, fittedBox, loadedScene, backPrintUrl);
    };

    const initScene = async () => {
      try {
        setModelStatus('Loading 3D garment...');
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
        await loadScript(
          'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'
        );
      } catch (err) {
        console.error('Failed to load Three.js / GLTFLoader:', err);
        setModelStatus('3D viewer unavailable.');
        return;
      }

      if (cancelled || !container || !window.THREE) return;

      const THREE = window.THREE;
      threeRef.current = THREE;
      container.innerHTML = '';

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(
        34,
        Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
        0.1,
        100
      );

      camera.position.set(0, 0.05, 5.2 / zoomLevel);
      camera.lookAt(0, 0, 0);
      cameraRef.current = camera;

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(
        Math.max(container.clientWidth, 1),
        Math.max(container.clientHeight, 1)
      );

      if (renderer.outputColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }

      container.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xffffff, 0x8b8175, 1.8));

      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(3, 4, 5);
      scene.add(key);

      const fill = new THREE.DirectionalLight(0xe8d9bd, 1.2);
      fill.position.set(-4, 1, 3);
      scene.add(fill);

      const rim = new THREE.DirectionalLight(0xffffff, 1.8);
      rim.position.set(-2, 3, -4);
      scene.add(rim);

      const garment = new THREE.Group();
      scene.add(garment);
      modelGroupRef.current = garment;

      garment.rotation.set(0, Math.PI, 0);
      setAngleDeg(180);

      if (typeof THREE.GLTFLoader === 'function') {
        const loader = new THREE.GLTFLoader();
        const candidateUrls = [
          encodeURI(modelUrl),
          '/models/tshirt-mockup.glb',
        ].filter((u, idx, arr) => u && arr.indexOf(u) === idx);

        const tryLoadAt = (index) => {
          if (cancelled) return;
          if (index >= candidateUrls.length) {
            setModelStatus('Unable to load 3D model');
            return;
          }

          loader.load(
            candidateUrls[index],
            (gltf) => {
              if (cancelled) return;
              normalizeAndMountModel(THREE, gltf.scene, garment);
              setModelStatus('');
            },
            undefined,
            () => {
              tryLoadAt(index + 1);
            }
          );
        };

        tryLoadAt(0);
      } else {
        setModelStatus('GLTFLoader not available');
      }

      const animate = () => {
        if (cancelled) return;

        frameId = requestAnimationFrame(animate);

        if (autoRotateRef.current && !isDraggingRef.current) {
          garment.rotation.y += 0.004;

          const degrees =
            ((Math.round((garment.rotation.y * 180) / Math.PI) % 360) + 360) % 360;

          setAngleDeg(degrees);
        }

        renderer.render(scene, camera);
      };

      animate();

      resizeObserver = new ResizeObserver(() => {
        if (!container || !renderer) return;

        const w = Math.max(container.clientWidth, 1);
        const h = Math.max(container.clientHeight, 1);

        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });

      resizeObserver.observe(container);
    };

    initScene();

    return () => {
      cancelled = true;

      if (frameId) cancelAnimationFrame(frameId);
      if (resizeObserver) resizeObserver.disconnect();

      if (renderer) {
        renderer.dispose();

        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }

      modelGroupRef.current = null;
      garmentSceneRef.current = null;
      shirtMaterialsRef.current = [];
      backPrintMeshRef.current = null;
      normalizedBoxRef.current = null;
      threeRef.current = null;
      cameraRef.current = null;
    };
  }, [viewMode, modelUrl]);

  const handlePointerDown = (e) => {
    if (viewMode !== '3D') return;

    isDraggingRef.current = true;
    setAutoRotate(false);

    if (e.currentTarget.setPointerCapture && e.pointerId !== undefined) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    prevXRef.current = e.clientX;
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current || !modelGroupRef.current) return;

    const clientX = e.clientX;
    const deltaX = clientX - prevXRef.current;

    modelGroupRef.current.rotation.y += deltaX * 0.015;

    const deg =
      (Math.round((modelGroupRef.current.rotation.y * 180) / Math.PI) % 360 + 360) % 360;

    setAngleDeg(deg);
    prevXRef.current = clientX;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const jumpToAngle = (targetDeg) => {
    if (!modelGroupRef.current) return;

    setAutoRotate(false);
    modelGroupRef.current.rotation.y = (targetDeg * Math.PI) / 180;
    setAngleDeg(targetDeg);
  };

  return (
    <div className="pt-28 pb-24 px-6 lg:px-16 text-white min-h-screen">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* Navigation */}
        <div className="liquid-glass rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-[0.2em] text-white hover:text-[#d4af37] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Collections</span>
          </button>

          <div className="text-xs text-white/60 tracking-wider uppercase">
            {brandPrefix} Store / <span className="text-white font-semibold">{activeProduct.category}</span> / <span className="text-[#d4af37] font-bold">{activeProduct.name}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

          {/* Product Gallery */}
          <div className="lg:col-span-7 space-y-4">

            <div className="liquid-glass flex items-center justify-between px-4 py-3 rounded-2xl">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-[#d4af37]" />

                <span className="text-xs font-bold tracking-[0.18em] uppercase text-white">
                  {viewMode === '3D'
                    ? '360° 3D Back Print Inspection'
                    : 'High-Resolution Gallery'}
                </span>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => setViewMode('2D')}
                  className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
                    viewMode === '2D'
                      ? 'bg-[#d4af37] text-black shadow-md'
                      : 'liquid-input text-white/75 hover:text-[#d4af37]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>2D Photos</span>
                </button>

                <button
                  onClick={() => {
                    setViewMode('3D');
                    setAutoRotate(false);
                    setAngleDeg(180);
                  }}
                  className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
                    viewMode === '3D'
                      ? 'bg-gradient-to-r from-[#967315] via-[#d4af37] to-[#b38728] text-black shadow-[0_0_20px_rgba(212,175,55,0.4)]'
                      : 'liquid-gold text-[#e7c36b]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>360° 3D View</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">

              {/* Thumbnails */}
              <div className="sm:col-span-2 flex sm:flex-col gap-3 order-2 sm:order-1">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`relative h-20 w-20 sm:w-full rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                      selectedImage === imgUrl
                        ? 'border-[#d4af37] shadow-[0_0_16px_rgba(212,175,55,0.38)] scale-[1.03]'
                        : 'border-white/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>

              {/* Main Image / 3D Viewer */}
              <div className="sm:col-span-10 order-1 sm:order-2">

                {viewMode === '2D' ? (
                  <div className="liquid-glass relative h-[520px] rounded-[28px] overflow-hidden group">
                    <img
                      src={selectedImage || activeProduct.image}
                      alt={activeProduct.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />

                    <span className="liquid-gold absolute top-4 left-4 text-[#e7c36b] px-3.5 py-1 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase">
                      {activeProduct.category} EDITION
                    </span>

                    <button
                      onClick={() => {
                        setViewMode('3D');
                        setAutoRotate(false);
                        setAngleDeg(180);
                      }}
                      className="liquid-gold absolute bottom-4 right-4 text-[#e7c36b] px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase flex items-center space-x-2 shadow-xl hover:bg-[#d4af37] hover:text-black transition-all cursor-pointer"
                    >
                      <Box className="w-4 h-4" />
                      <span>Inspect 3D Back Print</span>
                    </button>
                  </div>
                ) : (
                  <div
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    style={{ touchAction: 'none' }}
                    className="liquid-gold relative h-[520px] rounded-[28px] overflow-hidden bg-[radial-gradient(circle_at_50%_35%,rgba(212,175,55,0.16)_0%,rgba(16,185,129,0.08)_50%,rgba(8,8,8,0.85)_100%)] cursor-grab active:cursor-grabbing select-none"
                  >
                    <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 z-20">
                      <span className="liquid-glass text-[#e7c36b] px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-[0.18em] uppercase pointer-events-none">
                        360° Turntable • {angleDeg}° ({angleDeg > 90 && angleDeg < 270 ? 'Back View' : 'Front View'})
                      </span>

                      <div className="flex space-x-1.5">
                        {[
                          { label: 'Back (180°)', deg: 180 },
                          { label: 'Side (90°)', deg: 90 },
                          { label: 'Front (0°)', deg: 0 },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            onClick={() => jumpToAngle(preset.deg)}
                            className="liquid-glass hover:bg-[#d4af37] text-white hover:text-black px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider transition-colors cursor-pointer"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {modelStatus && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                        <span className="liquid-glass px-4 py-2 text-xs text-[#e7c36b] rounded-xl">
                          {modelStatus}
                        </span>
                      </div>
                    )}

                    <div ref={mountRef} className="w-full h-full" />

                    <div className="liquid-glass absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl z-20">
                      <span className="text-[11px] text-[#e7c36b] font-medium">
                        {backPrintUrl
                          ? '⟳ Uploaded back print applied on rear • Drag to rotate 360°'
                          : '⟳ Upload a Back Print in Admin to display on rear • Drag to rotate 360°'}
                      </span>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setAutoRotate(!autoRotate)}
                          className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                            autoRotate
                              ? 'bg-[#d4af37] text-black'
                              : 'bg-white/10 text-white hover:bg-white/20'
                          }`}
                        >
                          <RotateCw className="w-3.5 h-3.5 inline mr-1" />
                          {autoRotate ? 'Spinning' : 'Auto Spin'}
                        </button>

                        <button
                          onClick={() => setZoomLevel((z) => Math.max(0.8, +(z - 0.1).toFixed(1)))}
                          className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-[#d4af37] hover:text-black cursor-pointer"
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setZoomLevel((z) => Math.min(1.3, +(z + 0.1).toFixed(1)))}
                          className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-[#d4af37] hover:text-black cursor-pointer"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* Product Information */}
          <div className="lg:col-span-5 space-y-6 liquid-glass p-8 rounded-[28px]">

            <div className="space-y-2 border-b border-white/10 pb-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold tracking-[0.25em] uppercase text-[#d4af37]">
                  {brandPrefix} LUXURY ATELIER
                </span>

                <span
                  className={`text-xs px-3 py-0.5 rounded-full font-semibold ${
                    stockValue > 0
                      ? 'liquid-emerald text-emerald-300'
                      : 'bg-red-950/50 border border-red-700/60 text-red-300'
                  }`}
                >
                  {stockValue > 0 ? `● In Stock (${stockValue})` : '● Out of Stock'}
                </span>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-white">
                {activeProduct.name}
              </h1>

              {activeProduct.description && (
                <p className="text-xs text-white/65 leading-relaxed pt-1">
                  {activeProduct.description}
                </p>
              )}

              <div className="flex items-center space-x-3 pt-1">
                <div className="flex items-center text-[#d4af37]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#d4af37]" />
                  ))}
                </div>

                <span className="text-xs font-bold text-white">
                  {activeProduct.rating || 4.8} out of 5
                </span>

                <span className="text-xs text-white/50 underline cursor-pointer">
                  ({activeProduct.reviewsCount || 0} Verified Ratings)
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="space-y-2 border-b border-white/10 pb-5">
              <span className="liquid-gold inline-block text-[#e7c36b] text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
                {activeProduct.badge || 'Limited Time Luxury Deal'}
              </span>

              <div className="flex items-baseline space-x-3 pt-1">
                {discountPercentage > 0 && (
                  <span className="liquid-emerald px-2.5 py-0.5 rounded-full text-lg font-bold text-emerald-300">
                    -{discountPercentage}%
                  </span>
                )}

                <span className="text-4xl font-extrabold text-white">
                  ₹{priceValue.toLocaleString('en-IN')}
                </span>
              </div>

              <p className="text-xs text-white/55">
                M.R.P.: <span className="line-through">₹{mrpValue.toLocaleString('en-IN')}</span> • Inclusive of all taxes
              </p>
            </div>

            {/* Colour Selection */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-white">
                Garment Colour (Updates 3D T-Shirt): <span className="text-[#d4af37]">{selectedColor.name}</span>
              </label>

              <div className="flex space-x-3">
                {[
                  { name: 'Obsidian Black', hex: '#141311' },
                  { name: 'Alabaster Pearl', hex: '#f5f2eb' },
                  { name: 'Champagne Gold', hex: '#d4af37' },
                  { name: 'Royal Burgundy', hex: '#4a121a' },
                ].map((col) => (
                  <button
                    key={col.name}
                    onClick={() => setSelectedColor(col)}
                    style={{ backgroundColor: col.hex }}
                    className={`w-9 h-9 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${
                      selectedColor.name === col.name
                        ? 'border-[#d4af37] ring-2 ring-[#d4af37]/40 scale-110'
                        : 'border-white/25'
                    }`}
                    title={col.name}
                  >
                    {selectedColor.name === col.name && (
                      <Check className={`w-4 h-4 ${col.name === 'Alabaster Pearl' ? 'text-black' : 'text-white'}`} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-white">
                  Select Size: <span className="text-[#d4af37]">{selectedSize}</span>
                </span>

                <span className="text-[#d4af37] underline cursor-pointer font-semibold">
                  Size Chart
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2.5">
                {availableSizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-md'
                        : 'liquid-input text-white hover:border-[#d4af37]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Quantity
              </span>

              <div className="liquid-input flex items-center rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  disabled={quantity <= 1}
                  className="px-4 py-2 text-lg font-semibold text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  −
                </button>

                <span className="min-w-10 text-center text-sm font-bold text-white">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.min(stockValue, current + 1))}
                  disabled={quantity >= stockValue}
                  className="px-4 py-2 text-lg font-semibold text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            {/* Delivery Check */}
            <div className="space-y-2 pt-1">
              <label className="text-xs font-bold uppercase tracking-wider text-white">
                Check Delivery & Cash on Delivery
              </label>

              <div className="flex space-x-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => {
                    setPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setDeliveryMsg('');
                  }}
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  placeholder="Enter 6-digit Pincode"
                  className="liquid-input flex-1 px-3.5 py-2 text-xs"
                />

                <button
                  onClick={() =>
                    setDeliveryMsg(
                      /^[1-9][0-9]{5}$/.test(pincode)
                        ? `Pincode format is valid: ${pincode}. Delivery availability will be confirmed at checkout.`
                        : 'Please enter a valid 6-digit Indian pincode.'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-[#d4af37] text-black text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-white transition"
                >
                  Check
                </button>
              </div>

              {deliveryMsg && (
                <p
                  className={`text-xs font-semibold ${
                    deliveryMsg.startsWith('Pincode format')
                      ? 'text-emerald-300'
                      : 'text-red-400'
                  }`}
                >
                  {deliveryMsg}
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4 pt-3">
              <button
                onClick={handleAddToBag}
                disabled={stockValue <= 0}
                className="liquid-gold py-4 rounded-2xl text-[#e7c36b] font-bold text-xs tracking-[0.2em] uppercase hover:bg-[#d4af37] hover:text-black transition-all cursor-pointer disabled:opacity-40"
              >
                Add to Bag
              </button>

              <button
                onClick={handleBuyNow}
                disabled={stockValue <= 0}
                className="py-4 rounded-2xl bg-gradient-to-r from-[#c59b42] to-[#f1d18a] text-black font-bold text-xs tracking-[0.2em] uppercase shadow-lg hover:brightness-110 transition-all cursor-pointer disabled:opacity-40"
              >
                Buy Now
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}