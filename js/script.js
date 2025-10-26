// Mapa de emociones a emoji y texto
const EMOTIONS = {
    red: { emoji: '😡', label: 'Enojado' },
    yellow: { emoji: '🤔', label: 'Pensativo' },
    green: { emoji: '😄', label: 'Alegre' }
};

// Elementos DOM
const faceEl = document.getElementById('face');
const captionEl = document.getElementById('caption');
const buttons = Array.from(document.querySelectorAll('.btn'));
const themeToggle = document.getElementById('theme-toggle');
const highContrastStylesheet = document.getElementById('high-contrast-stylesheet');
const mainStylesheet = document.getElementById('main-stylesheet');

// Estado de la aplicación
let currentEmotion = null;
let idx = 1; // Índice para navegación por teclado

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Inicializar audio
    audioManager.initOnFirstInteraction();
    
    // Cargar última emoción
    loadLastEmotion();
    
    // Configurar event listeners
    setupEventListeners();
    
    // Configurar navegación por teclado
    setupKeyboardNavigation();
    
    // Configurar toggle de tema
    setupThemeToggle();
    
    // Enfocar botón central inicialmente
    focusButton(idx);
    
    // Manejar audio en móviles
    setupMobileAudio();
}

// Configurar event listeners
function setupEventListeners() {
    buttons.forEach(btn => {
        btn.addEventListener('click', handleEmotionClick);
    });
}

// Configurar navegación por teclado
function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                idx = (idx - 1 + buttons.length) % buttons.length;
            } else {
                idx = (idx + 1) % buttons.length;
            }
            focusButton(idx);
        }
        
        if (e.key === 'Enter' || e.key === ' ') {
            const active = document.activeElement;
            if (active && active.classList && active.classList.contains('btn')) {
                active.click();
            }
        }
    });
}

// Configurar toggle de tema alto contraste
function setupThemeToggle() {
    if (themeToggle) {
        // Verificar preferencia del sistema
        if (window.matchMedia('(prefers-contrast: high)').matches) {
            enableHighContrast();
        }
        
        themeToggle.addEventListener('click', toggleHighContrast);
    }
}

// Configurar audio para móviles
function setupMobileAudio() {
    document.addEventListener('touchstart', function once() {
        if (audioManager.ctx && audioManager.ctx.state === 'suspended') {
            audioManager.ctx.resume();
        }
        document.removeEventListener('touchstart', once);
    }, { passive: true });
}

// Manejar clic en emoción
function handleEmotionClick(e) {
    const btn = e.currentTarget;
    const key = btn.dataset.emotion;
    
    activateButton(btn);
    showEmotion(key);
    playForEmotion(key);
    triggerVibration();
    
    // Registrar emoción
    emotionTracker.recordEmotion(key, EMOTIONS[key].label);
}

// Mostrar emoción
function showEmotion(key) {
    const info = EMOTIONS[key];
    
    // Animación de transición
    faceEl.style.transform = 'scale(0.86) rotate(-6deg)';
    faceEl.style.opacity = '0.2';
    
    setTimeout(() => {
        faceEl.textContent = info.emoji;
        captionEl.textContent = info.label;
        faceEl.style.transform = 'scale(1.06) rotate(3deg)';
        faceEl.style.opacity = '1';
        
        // Añadir clase de animación
        faceEl.classList.add('emotion-change');
        
        // Pequeño rebote al final
        setTimeout(() => {
            faceEl.style.transform = 'scale(1) rotate(0deg)';
            faceEl.classList.remove('emotion-change');
        }, 220);
        
        // Anunciar para lectores de pantalla
        announceEmotion(info.label);
        
        // Guardar última selección
        saveLastEmotion(key);
        
    }, 140);
}

// Activar botón con animación
function activateButton(el) {
    el.animate([
        { transform: 'scale(1)' },
        { transform: 'scale(0.96)' },
        { transform: 'scale(1)' }
    ], {
        duration: 250,
        easing: 'ease-out'
    });
}

// Enfocar botón
function focusButton(i) {
    if (buttons[i]) {
        buttons[i].focus();
    }
}

// Reproducir sonido para emoción
function playForEmotion(key) {
    // Mostrar estado de carga
    const btn = document.getElementById(`btn-${key}`);
    if (btn) {
        btn.classList.add('loading');
        setTimeout(() => btn.classList.remove('loading'), 1000);
    }
    
    // Intentar reproducir sonido
    const success = audioManager.playForEmotion(key);
    
    // Fallback si hay error
    if (!success) {
        console.warn('Usando fallback de audio');
        const frequencies = { red: 220, yellow: 440, green: 660 };
        audioManager.playFallbackSound(frequencies[key], 0.5);
    }
}

// Anunciar emoción para lectores de pantalla
function announceEmotion(label) {
    const announcement = document.getElementById('announcement');
    if (announcement) {
        announcement.textContent = `Emoción seleccionada: ${label}`;
        
        // Limpiar después de un tiempo
        setTimeout(() => {
            announcement.textContent = '';
        }, 2000);
    }
}

// Activar vibración (si está disponible)
function triggerVibration() {
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }
}

// Guardar última emoción
function saveLastEmotion(key) {
    try {
        localStorage.setItem('lastEmotion', key);
    } catch (e) {
        console.warn('Error guardando última emoción:', e);
    }
}

// Cargar última emoción
function loadLastEmotion() {
    try {
        const last = localStorage.getItem('lastEmotion');
        if (last && EMOTIONS[last]) {
            // Mostrar la última emoción pero no reproducir sonido
            const info = EMOTIONS[last];
            faceEl.textContent = info.emoji;
            captionEl.textContent = info.label;
            currentEmotion = last;
        }
    } catch (e) {
        console.warn('Error cargando última emoción:', e);
    }
}

// Alternar modo alto contraste
function toggleHighContrast() {
    if (highContrastStylesheet.disabled) {
        enableHighContrast();
    } else {
        disableHighContrast();
    }
}

// Activar modo alto contraste
function enableHighContrast() {
    highContrastStylesheet.disabled = false;
    if (themeToggle) {
        themeToggle.textContent = 'Modo normal';
    }
    document.body.classList.add('high-contrast');
}

// Desactivar modo alto contraste
function disableHighContrast() {
    highContrastStylesheet.disabled = true;
    if (themeToggle) {
        themeToggle.textContent = 'Modo alto contraste';
    }
    document.body.classList.remove('high-contrast');
}