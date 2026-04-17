gsap.registerPlugin(SplitText, CustomEase);
CustomEase.create("hop", "0.9, 0, 0.1, 1");
CustomEase.create("glide", "0.8, 0, 0.2, 1");

let lenis;

document.addEventListener("DOMContentLoaded", () => {
    if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
    }
    window.addEventListener("load", () => {
        window.scrollTo(0, 0);
    });
    
    document.body.classList.add("no-scroll");

    const lenis = new Lenis();
    lenis.stop();
    lenis.scrollTo(0, { immediate: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    let preloaderComplete = false;

    const preloaderTexts = document.querySelectorAll(".preloader p");
    const preloaderBtn = document.querySelector(".preloader-btn-container");
    const btnOutlineTrack = document.querySelector(".stroke-track");
    const btnOutlineProgress = document.querySelector(".stroke-progress");
    const svgPathLenght = btnOutlineTrack.getTotalLength();

    gsap.set([btnOutlineTrack, btnOutlineProgress], {
        strokeDasharray: svgPathLenght,
        strokeDashoffset: svgPathLenght,
    });

    preloaderTexts.forEach((p) => {
        new SplitText(p, {
            type: "lines",
            linesClass: "line",
            mask: "lines",
        });
    });

    new SplitText(".hero h1", {
        type: "words",
        wordsClass: "word",
        mask: "words",
    });

    const introTl = gsap.timeline({ delay: 1 });

    introTl.to(".preloader .p-row .line", {
        y: "0%",
        duration: 0.75,
        ease: "power3.out",
        stagger: 0.1,
    }).to(btnOutlineTrack, {
        strokeDashoffset: 0,
        duration: 2,
        ease: "hop",
    },
    "<",
    ).to(".pbc-svg-strokes svg", {
        rotation: 270,
        duration: 2,
        ease: "hop",
    },
    "<",
    );

    const progressStops = [0.2, 0.25, 0.85, 1].map((base, i) => {
        if (i == 3) return 1;
        return base + (Math.random() - 0.5) * 0.1;
    });

    progressStops.forEach((stop, i) => {
        introTl.to(btnOutlineProgress, {
            strokeDashoffset: svgPathLenght - svgPathLenght * stop,
            duration: 0.75,
            ease: "glide",
            delay: i == 0 ? 0.3 : 0.3 + Math.random() * 0.2,
        });
    });

    introTl.to("#pbc-logo", {
        opacity: 0,
        duration: 0.35,
        ease: "power1.out",
    },
    "-=0.25",
    ).to(preloaderBtn, {
        scale: 0.9,
        duration: 1.5,
        ease: "hop",
    },
    "-=0.5",
    ).to("#pbc-label .line", {
        y: "0%",
        duration: 0.75,
        ease: "power3.out",
        onComplete: () => {
            preloaderComplete = true;
        },
    },
    "-=0.75",
    ).to("#btn-music", {
        opacity: 1,
        duration: 1,
        ease: "power2.out"
    }, "-=0.25");

    const bgMusic = document.getElementById("bg-music");
    const btnMusic = document.getElementById("btn-music");

    // Función que hace la animación (sirve para ambos botones)
    function iniciarExperiencia(conMusica) {
        if (!preloaderComplete) return;
        preloaderComplete = false;

        // Si le dijimos que sí a la música, le da play
        if (conMusica) {
            bgMusic.play().catch(err => console.log("Error de audio:", err));
        }

        const exitTl = gsap.timeline();

        // Escondemos el botón nuevo para que no estorbe
        gsap.to("#btn-music", { opacity: 0, duration: 0.3, y: 20 });

        // TU ANIMACIÓN INTACTA
        exitTl.to(".preloader", {
            scale: 0.75,
            duration: 1.25,
            ease: "hop",
        }).to([btnOutlineTrack, btnOutlineProgress], {
            strokeDashoffset: -svgPathLenght,
            duration: 1.25,
            ease: "hop",
        }, "<"
        ).to("#pbc-label .line", {
            y: "-100%",
            duration: 0.75,
            ease: "power3.out",
        }, "-=1.25"
        ).to("#pbc-outro-label .line", {
            y: "0%",
            duration: 0.75,
            ease: "power3.out",
        }, "-=0.75"
        ).to(".preloader", {
            clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)",
            duration: 1.5,
            ease: "hop",
        }).to(".preloader-revealer", {
            clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)",
            duration: 1.5,
            ease: "hop",
            onComplete: () => {
                gsap.set(".preloader", { display: "none" });
                document.body.classList.remove("no-scroll");
                lenis.start();
            },
        }, "-=1.45"
        ).to(".hero", {
            scale: 1,
            duration: 1.25,
            ease: "hop",
        }).to(".hero h1 .word", {
            y: "0%",
            duration: 1,
            ease: "glide",
            stagger: 0.05,
        }, "-=1.75");
    }

    // ACÁ ESTÁ LA MAGIA: Le asignamos la función a cada botón
    preloaderBtn.addEventListener("click", () => iniciarExperiencia(false)); // Círculo: normal SIN música
    btnMusic.addEventListener("click", () => iniciarExperiencia(true));      // Botón nuevo: normal CON música
});

//
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

gsap.registerPlugin(ScrollTrigger);

document.addEventListener("DOMContentLoaded", () => {

//Three.js
    const footerContainer = document.querySelector(".footer-container");
    const container = document.getElementById("footer-canvas");
    
    let modelGroup = new THREE.Group(); 
    let baseScale = 1;
    let modelBaseRotationX = 0.5;
    let modelBaseZ = -1;
    let modelBaseRotationY = Math.PI;

    const mouse = { x: 0, y: 0 };
    window.addEventListener("mousemove", (e) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, container.offsetWidth / container.offsetHeight, 0.1, 1000);
    camera.position.set(0, 0, 3); 

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(container.offsetWidth, container.offsetHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    //renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.5));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 3);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    scene.add(modelGroup);

    function updateModelScale() {
        if (modelGroup.children.length > 0) {
            const isMobile = window.innerWidth < 768;
            
            const multiplier = isMobile ? 5.0 : 4.0; 
            
            modelGroup.scale.setScalar(baseScale * multiplier);
            
            modelGroup.position.y = isMobile ? -1.8 : -1.0;
        }
    }

    const loader = new GLTFLoader();
    loader.load("jesus_christ_statue.glb", (glb) => {
        const rawModel = glb.scene;
        const box = new THREE.Box3().setFromObject(rawModel);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        rawModel.position.set(-center.x, -center.y, -center.z);
        modelGroup.add(rawModel);

        const maxDim = Math.max(size.x, size.y, size.z);
        baseScale = 1 / maxDim;
        
        modelGroup.rotation.y = modelBaseRotationY;

        updateModelScale(); 
    });

    ScrollTrigger.create({
        trigger: "footer",
        start: "top bottom",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
            const progress = self.progress;
            gsap.set(footerContainer, { y: `${-35 * (1 - progress)}%` });
            modelBaseZ = -1 * (1 - progress);
            modelBaseRotationX = 0.5 * (1 - progress);
        },
    });

    function animate() {
        requestAnimationFrame(animate);
        if (modelGroup) {
            const targetRotationY = (mouse.x * 0.3) + modelBaseRotationY;
            const targetRotationX = -mouse.y * 0.2 + modelBaseRotationX;

            modelGroup.rotation.y += (targetRotationY - modelGroup.rotation.y) * 0.05;
            modelGroup.rotation.x += (targetRotationX - modelGroup.rotation.x) * 0.05;
            modelGroup.position.z += (modelBaseZ - modelGroup.position.z) * 0.05;
        }
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener("resize", () => {
        camera.aspect = container.offsetWidth / container.offsetHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.offsetWidth, container.offsetHeight);
        
        
        updateModelScale();
    });

    gsap.set(".footer-row-main-title", { opacity: 0 });

    ScrollTrigger.create({
        trigger: "footer",
        start: "top 80%",
        onEnter: () => {
            gsap.to(".footer-row-main-title", {
                opacity: 1,
                y: 0,
                duration: 1.5,
                ease: "power2.out",
                delay: 0.8
            });
        },

        onLeaveBack: () => {
            gsap.to(".footer-row-main-title", { opacity: 0, y: 1, duration: 1 });
        }
    });

    // --- Animación de las Secciones 1, 2 y 3 ---
const sections = [".one", ".two", ".three"];

sections.forEach((sec) => {
    const sectionEl = document.querySelector(sec);
    const textToReveal = sectionEl.querySelectorAll(".reveal-type");

    // Dividimos el texto en líneas para el efecto de revelado
    const split = new SplitText(textToReveal, {
        type: "lines",
        linesClass: "line-wrapper"
    });

    // Envolvemos cada línea en un div interno para animar el translateY
    textToReveal.forEach(el => {
        const lines = el.querySelectorAll(".line-wrapper");
        lines.forEach(line => {
            const inner = document.createElement("div");
            inner.className = "line-inner";
            inner.innerHTML = line.innerHTML;
            line.innerHTML = "";
            line.appendChild(inner);
            
            // Estilo rápido por JS para no ensuciar el CSS
            gsap.set(inner, { y: "105%" });
        });
    });

    // Creamos el ScrollTrigger
    gsap.to(sectionEl.querySelectorAll(".line-inner"), {
        y: "0%",
        duration: 1.2,
        ease: "hop", // Usando tu curva personalizada
        stagger: 0.1,
        scrollTrigger: {
            trigger: sectionEl,
            start: "top 60%", // Empieza cuando la sección está al 60% del viewport
            toggleActions: "play none none reverse"
        }
    });

    // Dentro de tu código de ScrollTrigger para secciones:
gsap.to(sectionEl.querySelector(".btn-container"), {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: "power2.out",
    delay: 0.5, // Aparece justo después del texto
    scrollTrigger: {
        trigger: sectionEl,
        start: "top 60%",
    }
});
});
});