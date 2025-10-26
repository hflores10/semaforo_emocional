// Gestor de seguimiento de emociones
class EmotionTracker {
    constructor() {
        this.storageKey = 'emotionHistory';
        this.statsKey = 'emotionStats';
        this.currentEmotion = null;
        this.history = this.loadHistory();
        this.stats = this.loadStats();
    }

    // Cargar historial desde localStorage
    loadHistory() {
        try {
            return JSON.parse(localStorage.getItem(this.storageKey)) || [];
        } catch (e) {
            console.warn('Error cargando historial:', e);
            return [];
        }
    }

    // Cargar estadísticas desde localStorage
    loadStats() {
        try {
            return JSON.parse(localStorage.getItem(this.statsKey)) || { red: 0, yellow: 0, green: 0, total: 0 };
        } catch (e) {
            console.warn('Error cargando estadísticas:', e);
            return { red: 0, yellow: 0, green: 0, total: 0 };
        }
    }

    // Guardar historial en localStorage
    saveHistory() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.history));
        } catch (e) {
            console.warn('Error guardando historial:', e);
        }
    }

    // Guardar estadísticas en localStorage
    saveStats() {
        try {
            localStorage.setItem(this.statsKey, JSON.stringify(this.stats));
        } catch (e) {
            console.warn('Error guardando estadísticas:', e);
        }
    }

    // Registrar una nueva emoción
    recordEmotion(emotion, label) {
        const timestamp = new Date().toISOString();
        const entry = { emotion, label, timestamp };
        
        // Agregar al historial
        this.history.unshift(entry);
        if (this.history.length > 100) { // Limitar tamaño
            this.history = this.history.slice(0, 100);
        }
        
        // Actualizar estadísticas
        if (this.stats[emotion] !== undefined) {
            this.stats[emotion]++;
            this.stats.total++;
        }
        
        // Guardar cambios
        this.saveHistory();
        this.saveStats();
        
        // Actualizar interfaz si es necesario
        this.updateStatsDisplay();
        
        return entry;
    }

    // Obtener estadísticas
    getStats() {
        return { ...this.stats };
    }

    // Obtener historial reciente
    getRecentHistory(limit = 10) {
        return this.history.slice(0, limit);
    }

    // Exportar datos
    exportData() {
        return {
            history: this.history,
            stats: this.stats,
            exportDate: new Date().toISOString()
        };
    }

    // Actualizar visualización de estadísticas
    updateStatsDisplay() {
        const statsElement = document.getElementById('stats');
        if (statsElement) {
            statsElement.textContent = `Estadísticas: ${this.stats.total} emociones`;
        }
    }

    // Reiniciar estadísticas
    resetStats() {
        this.stats = { red: 0, yellow: 0, green: 0, total: 0 };
        this.saveStats();
        this.updateStatsDisplay();
    }

    // Reiniciar historial
    resetHistory() {
        this.history = [];
        this.saveHistory();
    }
}

// Instancia global del gestor de emociones
const emotionTracker = new EmotionTracker();