document.addEventListener("DOMContentLoaded", () => {
    
    // --- Referencias a los SVG ---
    const mainSvg = d3.select("#git-graph");
    const previewSvg = d3.select("#preview-svg");

    // --- Definición del ViewBox (Lienzo Fijo) ---
    const svgWidth = 1000;
    const svgHeight = 450;
    const padding = { top: 40, right: 180, bottom: 40, left: 50 };
    const lanes = {
        main: 50,
        hotfix: 110,
        develop: 170,
        featureLogin: 230,
        featureStyle: 290
    };

    // --- Funciones de Configuración de SVG ---
    // Esta función configura CUALQUIER SVG que le pases
    function setupSvg(svg) {
        svg.attr("viewBox", `0 0 ${svgWidth} ${svgHeight}`)
           .attr("preserveAspectRatio", "xMidYMid meet");
        
        // Asegurarse de que las definiciones (punta de flecha) existan
        if (svg.select("defs").empty()) {
            svg.append("defs").append("marker")
                .attr("id", svg.attr("id") + "-arrowhead") // ID único
                .attr("viewBox", "0 -5 10 10")
                .attr("refX", 8).attr("refY", 0)
                .attr("orient", "auto")
                .attr("markerWidth", 8).attr("markerHeight", 8)
                .append("path")
                .attr("d", "M0,-5L10,0L0,5")
                .attr("fill", "#6a737d");
        }
    }

    // --- Funciones de Dibujo (Ahora aceptan un 'svg' como argumento) ---

    function drawBranch(svg, id, cssClass, label, y, startX, endX) {
        const path = svg.append("path")
            .attr("id", id)
            .attr("class", `branch ${cssClass}`)
            .attr("d", `M ${startX} ${y} L ${endX} ${y}`);
        
        animatePath(path.node());
        addLabel(svg, label, endX + 10, y + 5);
    }

    function drawNewFeatureBranch(svg, id, cssClass, label, startY, endY, startX, endX) {
        const branchOffX = startX + 50; 
        const path = svg.append("path")
            .attr("id", id)
            .attr("class", `branch ${cssClass}`)
            .attr("d", `M ${startX} ${startY} C ${branchOffX} ${startY}, ${branchOffX} ${endY}, ${branchOffX + 20} ${endY} L ${endX} ${endY}`);
        
        animatePath(path.node());
        addLabel(svg, label, endX + 10, endY + 5);
    }

    function drawMergeArrow(svg, startY, endY, startX) {
        const mergeX = startX + 50; 
        const arrowheadId = svg.attr("id") + "-arrowhead"; // Obtener el ID de flecha correcto
        const path = svg.append("path")
            .attr("class", "merge-arrow")
            .attr("d", `M ${startX} ${startY} C ${mergeX} ${startY}, ${mergeX} ${endY}, ${mergeX + 20} ${endY}`)
            .attr("marker-end", `url(#${arrowheadId})`);
        
        animatePath(path.node());
    }

    function addLabel(svg, text, x, y) {
        const labelNode = svg.append("text")
            .attr("class", "branch-label")
            .attr("x", x)
            .attr("y", y)
            .text(text)
            .node();
        
        gsap.from(labelNode, {
            duration: 0.5,
            scale: 0.5,
            opacity: 0,
            ease: "back.out(1.7)"
        });
    }

    function animatePath(pathNode) {
        const length = pathNode.getTotalLength();
        if (length === 0) return; // Evitar errores en paths vacíos
        gsap.set(pathNode, {
            strokeDasharray: length,
            strokeDashoffset: length
        });
        gsap.to(pathNode, {
            duration: 1,
            strokeDashoffset: 0,
            ease: "power2.inOut"
        });
    }

    function resetSimulation(svg) {
        svg.selectAll("path, text").remove();
    }
    
    function animateButtonClick(button) {
        gsap.timeline()
            .to(button, { scale: 0.95, duration: 0.1, ease: "power1.in" })
            .to(button, { scale: 1, duration: 0.3, ease: "back.out(1.7)" });
    }

    // --- Lógica de Simulación (Ahora aceptan un 'svg') ---

    function initRepo(svg) {
        resetSimulation(svg);
        drawBranch(svg, "main", "main-branch", "main", lanes.main, padding.left, svgWidth - padding.right);
    }

    function createDevelop(svg) {
        drawNewFeatureBranch(svg, "develop", "develop-branch", "develop", lanes.main, lanes.develop, padding.left + 50, svgWidth - padding.right);
    }

    function createFeatureLogin(svg) {
        drawNewFeatureBranch(svg, "login", "feature-login-branch", "feature/add-login", lanes.develop, lanes.featureLogin, padding.left + 150, 500);
    }

    function mergeFeatureLogin(svg) {
        drawMergeArrow(svg, lanes.featureLogin, lanes.develop, 500);
        
        const developBranch = svg.select("#develop");
        if (developBranch.empty()) return; // Salir si la rama no existe

        const oldPath = developBranch.attr("d");
        const newSegment = ` L ${svgWidth - padding.right} ${lanes.develop}`;
        
        // *** AQUÍ ESTÁ EL ARREGLO DEL "DETALLE" ***
        // Creamos un path temporal SÓLO para el nuevo segmento
        const extensionPath = svg.append("path")
            .attr("class", developBranch.attr("class"))
            .attr("d", `M 500 ${lanes.develop}` + newSegment); // Empezar desde el punto de merge

        // Animamos el dibujado de ese nuevo segmento
        animatePath(extensionPath.node());

        // Cuando la animación termina, actualizamos el path original y borramos el temporal
        gsap.delayedCall(1, () => {
            developBranch.attr("d", oldPath + newSegment);
            extensionPath.remove();
        });
    }

    function createFeatureStyle(svg) {
        drawNewFeatureBranch(svg, "style", "feature-style-branch", "feature/style-homepage", lanes.develop, lanes.featureStyle, padding.left + 250, 650);
    }

    function createHotfix(svg) {
        drawNewFeatureBranch(svg, "hotfix", "hotfix-branch", "hotfix/critical-bug", lanes.main, lanes.hotfix, padding.left + 350, 700);
    }

    function mergeHotfix(svg) {
        drawMergeArrow(svg, lanes.hotfix, lanes.main, 700);
        drawMergeArrow(svg, lanes.hotfix, lanes.develop, 700);
    }

    // --- Event Listeners (Solo para el SVG principal) ---
    document.getElementById("btnInit").addEventListener("click", (e) => {
        animateButtonClick(e.currentTarget);
        initRepo(mainSvg);
    });
    document.getElementById("btnDevelop").addEventListener("click", (e) => {
        animateButtonClick(e.currentTarget);
        createDevelop(mainSvg);
    });
    document.getElementById("btnFeatureLogin").addEventListener("click", (e) => {
        animateButtonClick(e.currentTarget);
        createFeatureLogin(mainSvg);
    });
    document.getElementById("btnMergeLogin").addEventListener("click", (e) => {
        animateButtonClick(e.currentTarget);
        mergeFeatureLogin(mainSvg);
    });
    document.getElementById("btnFeatureStyle").addEventListener("click", (e) => {
        animateButtonClick(e.currentTarget);
        createFeatureStyle(mainSvg);
    });
    document.getElementById("btnHotfix").addEventListener("click", (e) => {
        animateButtonClick(e.currentTarget);
        createHotfix(mainSvg);
    });
    document.getElementById("btnMergeHotfix").addEventListener("click", (e) => {
        animateButtonClick(e.currentTarget);
        mergeHotfix(mainSvg);
    });
    document.getElementById("btnReset").addEventListener("click", (e) => {
        animateButtonClick(e.currentTarget);
        initRepo(mainSvg);
    });

    // --- Lógica para la Previsualización (Accesible Globalmente) ---
    // Creamos un objeto global para que 'animations.js' pueda llamarlo
    window.runGitAnimation = {
        playMain: (svg) => {
            initRepo(svg);
        },
        playDevelop: (svg) => {
            initRepo(svg);
            createDevelop(svg);
        },
        playFeatureLogin: (svg) => {
            initRepo(svg);
            createDevelop(svg);
            createFeatureLogin(svg);
            // También mostramos el merge para la tarjeta de feature
            mergeFeatureLogin(svg);
        },
        playFeatureStyle: (svg) => {
            initRepo(svg);
            createDevelop(svg);
            createFeatureStyle(svg); // Sin merge
        },
        playHotfix: (svg) => {
            initRepo(svg);
            createDevelop(svg); // Asumimos que develop existe
            createHotfix(svg);
            mergeHotfix(svg);
        },
        reset: (svg) => {
            resetSimulation(svg);
        }
    };

    // --- Configuración Inicial ---
    setupSvg(mainSvg);
    setupSvg(previewSvg);
    gsap.delayedCall(1, () => initRepo(mainSvg));
});