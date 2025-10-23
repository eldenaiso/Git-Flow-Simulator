document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);

    // --- 1. Animación de carga de la página ---
    gsap.set(".page-header, .control-panel, #graph-area, .grid-title, .explanation-card", { autoAlpha: 0 });
    gsap.set(".control-button", { y: 20 });
    gsap.set(".university-logo", { scale: 0, rotate: -180 });
    gsap.set(".header-text h1, .header-text p", { y: 30 });

    const tl = gsap.timeline({ defaults: { duration: 0.8, ease: "power3.out" } });
    tl.to(".page-header", { autoAlpha: 1 })
      .to(".university-logo", { scale: 1, rotate: 0, ease: "back.out(1.7)" }, "-=0.5")
      .to(".header-text h1", { autoAlpha: 1, y: 0 }, "-=0.6")
      .to(".header-text p", { autoAlpha: 1, y: 0 }, "-=0.5")
      .to(".control-panel", { autoAlpha: 1, x: 0 }, "-=0.6")
      .to("#graph-area", { autoAlpha: 1, x: 0 }, "<")
      .to(".grid-title", { autoAlpha: 1, y: 0 }, "-=0.4")
      .to(".control-button", { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1 }, "-=0.5");

    // --- 2. Animación de las tarjetas al hacer Scroll ---
    gsap.utils.toArray(".explanation-card").forEach(card => {
        const cardTl = gsap.timeline({
            scrollTrigger: {
                trigger: card,
                start: "top 85%",
                toggleActions: "play none none none",
            }
        });
        cardTl.to(card, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" })
              .from(card.querySelectorAll("h3, p, li"), { autoAlpha: 0, y: 15, duration: 0.4, stagger: 0.1 }, "-=0.3");
    });

    // --- 3. LÓGICA DE MODAL PARA TARJETAS (CORREGIDA) ---

    const overlay = document.getElementById("modal-overlay");
    const previewBox = document.getElementById("animation-preview");
    const previewTextContainer = document.getElementById("preview-text-container");
    const previewSvg = d3.select("#preview-svg");
    let activeCard = null; 

    gsap.utils.toArray(".explanation-card").forEach(card => {
        
        card.addEventListener("mouseenter", () => {
            if (gsap.getProperty(overlay, "display") === "block") return;
            gsap.to(card, { y: -5, duration: 0.3, ease: "power2.out" });
        });

        card.addEventListener("mouseleave", () => {
            if (gsap.getProperty(overlay, "display") === "block") return;
            gsap.to(card, { y: 0, duration: 0.3, ease: "power2.out" });
        });

        card.addEventListener("click", () => {
            activeCard = card; 
            const cardId = card.id;
            const cardRect = card.getBoundingClientRect();
            
            // 1. Copiar el texto
            previewTextContainer.innerHTML = card.innerHTML;

            // 2. Calcular posición INICIAL
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            const fromX = cardRect.left + cardRect.width / 2 - centerX;
            const fromY = cardRect.top + cardRect.height / 2 - centerY;

            // 3. Preparamos todo
            gsap.set(overlay, { display: "block", autoAlpha: 0 });
            
            // --- ESTA ES LA CORRECCIÓN ---
            // Establecemos el ESTADO FINAL (visible y centrado)
            // El CSS ya lo centra, solo necesitamos hacerlo 'flex' y visible
            gsap.set(previewBox, { 
                display: "flex", 
                autoAlpha: 1 
            }); 
            // --- FIN DE LA CORRECCIÓN ---

            card.classList.add("card-is-active");
            document.body.classList.add("is-modal-active");

            // 4. Animamos el overlay
            gsap.to(overlay, { autoAlpha: 1, duration: 0.4 });
            
            // 5. Animamos la caja DESDE (from) la pos/tamaño de la tarjeta
            // (Ahora animará DESDE este estado HASTA el estado que acabamos de poner con set)
            gsap.from(previewBox, {
                duration: 0.5,
                ease: "expo.out",
                autoAlpha: 0, // Animar desde invisible
                width: cardRect.width,
                height: cardRect.height,
                x: fromX,
                y: fromY,
                onComplete: () => {
                    // 6. Reproducir la animación correspondiente
                    if (cardId === "main-explanation") {
                        window.runGitAnimation.playMain(previewSvg);
                    } else if (cardId === "develop-explanation") {
                        window.runGitAnimation.playDevelop(previewSvg);
                    } else if (cardId === "feature-explanation") {
                        window.runGitAnimation.playFeatureLogin(previewSvg);
                        gsap.delayedCall(1.2, () => window.runGitAnimation.playFeatureStyle(previewSvg));
                    } else if (cardId === "hotfix-explanation") {
                        window.runGitAnimation.playHotfix(previewSvg);
                    }
                }
            });
        });
    });

    // --- 4. CERRAR EL MODAL (CON EL ARREGLO 'clearProps') ---
    overlay.addEventListener("click", () => {
        if (!activeCard) return;

        const cardRect = activeCard.getBoundingClientRect();

        // Calculamos el DESPLAZAMIENTO HASTA la tarjeta
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        const toX = cardRect.left + cardRect.width / 2 - centerX;
        const toY = cardRect.top + cardRect.height / 2 - centerY;
        
        window.runGitAnimation.reset(previewSvg);

        // 1. Animar el overlay para que desaparezca
        gsap.to(overlay, { autoAlpha: 0, duration: 0.4 });

        // 2. Animar la caja HASTA (to) la pos/tamaño de la tarjeta
        gsap.to(previewBox, {
            duration: 0.5,
            ease: "expo.inOut",
            autoAlpha: 0,
            width: cardRect.width,
            height: cardRect.height,
            x: toX,
            y: toY,
            onComplete: () => {
                // --- EL ARREGLO PARA "SOLO FUNCIONA UNA VEZ" ---
                
                // Limpia TODAS las propiedades en línea de GSAP
                gsap.set(previewBox, { clearProps: "all" });
                gsap.set(overlay, { clearProps: "all" });

                // Vuelve a aplicar 'display: none'
                gsap.set(previewBox, { display: "none" });
                gsap.set(overlay, { display: "none" });
                
                // Limpia el texto
                previewTextContainer.innerHTML = "";
                
                // Limpia el estado
                activeCard.classList.remove("card-is-active");
                document.body.classList.remove("is-modal-active");
                activeCard = null;
            }
        });
    });
});