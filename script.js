// Python Kod Editörü ve Oyunlaştırma Platformu
// Ana JavaScript Dosyası
import { getTodayKey, readStats, writeStats } from './modules/stats.js';
import { logResult, exportLogs } from './modules/logging.js';
import { calculateLevel, calculateLevelProgress, getLevelBadge, overallProgress } from './modules/progress.js';

class PythonEditor {
    constructor() {
        this.pyodide = null;
        this.pyReady = false;
        this.currentTask = null;
        this.tasks = [];
        this.score = parseInt(localStorage.getItem('totalScore') || '0');
        this.completedTasks = JSON.parse(localStorage.getItem('completedTasks') || '[]');
        this.currentStarterCode = '';
        this.hasUserEdited = false;
        this.hintUsed = false;
        this.solutionShown = false;
        
        this.initializeElements();
        this.loadPyodide();
        this.loadTasks();
        this.setupEventListeners();
        this.updateUI();
        this.loadTheme();
    }

    initializeElements() {
        // DOM elementlerini al
        this.elements = {
            pyodideStatus: document.getElementById('pyodideStatus'),
            levelNumber: document.getElementById('levelNumber'),
            levelBadge: document.getElementById('levelBadge'),
            levelBar: document.getElementById('levelBar'),
            scoreValue: document.getElementById('scoreValue'),
            newPointsBadge: document.getElementById('newPointsBadge'),
            themeToggle: document.getElementById('themeToggle'),
            mapBtn: document.getElementById('mapBtn'),
            exportLogsBtn: document.getElementById('exportLogsBtn'),
            tasksList: document.getElementById('tasksList'),
            completedTasks: document.getElementById('completedTasks'),
            totalTasks: document.getElementById('totalTasks'),
            dailySummary: document.getElementById('dailySummary'),
            currentTaskTitle: document.getElementById('currentTaskTitle'),
            currentTaskDescription: document.getElementById('currentTaskDescription'),
            codeEditor: document.getElementById('codeEditor'),
            runBtn: document.getElementById('runBtn'),
            resetBtn: document.getElementById('resetBtn'),
            hintBtn: document.getElementById('hintBtn'),
            clearOutputBtn: document.getElementById('clearOutputBtn'),
            outputContent: document.getElementById('outputContent'),
            errorContent: document.getElementById('errorContent'),
            comparisonContent: document.getElementById('comparisonContent'),
            feedbackArea: document.getElementById('feedbackArea'),
            showSolutionBtn: document.getElementById('showSolutionBtn'),
            solutionCard: document.getElementById('solutionCard'),
            solutionCode: document.getElementById('solutionCode'),
            solutionSteps: document.getElementById('solutionSteps'),
            copySolutionBtn: document.getElementById('copySolutionBtn'),
            confettiCanvas: document.getElementById('confettiCanvas'),
            mapModal: document.getElementById('mapModal'),
            mapModalBackdrop: document.getElementById('mapModalBackdrop'),
            mapModalClose: document.getElementById('mapModalClose'),
            mapGrid: document.getElementById('mapGrid')
        };
    }

    async loadPyodide() {
        try {
            this.updatePyodideStatus('Python yükleniyor...', false);
            
            // Pyodide'ı yükle
            this.pyodide = await loadPyodide({
                indexURL: "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/"
            });
            
            // Temel paketleri yükle
            await this.pyodide.loadPackage(['numpy', 'matplotlib']);
            
            this.updatePyodideStatus('Python runtime başarıyla yüklendi! ✅', true);
            this.elements.outputContent.innerHTML = `
                <div class="welcome-message">
                    🎉 Python hazır! Artık kodunuzu çalıştırabilirsiniz.
                    <br><br>
                    📚 Mevcut paketler: numpy, matplotlib
                    <br>
                    💡 Sol panelden bir görev seçerek başlayın!
                </div>
            `;
            
            // Py hazır
            this.pyReady = true;
            this.updateRunButtonDisabled();
            
        } catch (error) {
            console.error('Pyodide yükleme hatası:', error);
            this.updatePyodideStatus('Python yüklenemedi ❌', false);
            this.elements.outputContent.innerHTML = `
                <div class="error-message">
                    ❌ Python runtime yüklenemedi. Sayfa yenilenerek tekrar denenebilir.
                    <br><br>
                    Hata: ${error.message}
                </div>
            `;
        }
    }

    updatePyodideStatus(text, isReady) {
        this.elements.pyodideStatus.innerHTML = `
            <span class="status-text">${text}</span>
            ${!isReady ? '<div class="loading-spinner"></div>' : ''}
        `;
        
        if (isReady) {
            this.elements.pyodideStatus.classList.add('status-ready');
        }
    }

    async loadTasks() {
        try {
            // Önce tasks.json dosyasını kontrol et, yoksa örnek görevler oluştur
            let tasksData;
            try {
                const response = await fetch('./tasks.json');
                if (response.ok) {
                    tasksData = await response.json();
                } else {
                    throw new Error('tasks.json bulunamadı');
                }
            } catch (error) {
                // Örnek görevler oluştur
                tasksData = this.createSampleTasks();
                console.log('tasks.json bulunamadı, örnek görevler oluşturuldu');
            }
            
            this.tasks = tasksData.tasks || tasksData;
            this.renderTasks();
            this.updateTaskStats();
            
        } catch (error) {
            console.error('Görevler yüklenemedi:', error);
            this.elements.tasksList.innerHTML = `
                <div class="task-loading" style="color: var(--error-color);">
                    ❌ Görevler yüklenemedi
                </div>
            `;
        }
    }

    createSampleTasks() {
        return [
            {
                id: 1,
                title: "🌟 Merhaba Dünya",
                description: "Python'da ilk programınızı yazın",
                level: 1,
                difficulty: 1,
                category: "Temel",
                sampleCode: "# İlk Python programınız\nprint('Merhaba Dünya!')",
                expectedOutput: "Merhaba Dünya!",
                hint: "print() fonksiyonu kullanarak metni yazdırabilirsiniz",
                points: 10
            },
            {
                id: 2,
                title: "🔢 Basit Matematik",
                description: "İki sayının toplamını hesaplayın",
                level: 1,
                difficulty: 1,
                category: "Matematik",
                sampleCode: "# İki sayının toplamını hesaplayın\na = 5\nb = 3\nsonuc = a + b\nprint(sonuc)",
                expectedOutput: "8",
                hint: "Değişken tanımlayıp + operatörü kullanabilirsiniz",
                points: 15
            },
            {
                id: 3,
                title: "💭 Değişkenler",
                description: "Değişken tanımlama ve kullanma",
                level: 1,
                difficulty: 2,
                category: "Değişkenler",
                sampleCode: "# Değişkenler ile çalışma\nisim = 'Python'\nyas = 30\nprint(f'Merhaba, ben {isim} ve {yas} yaşındayım')",
                expectedOutput: "Merhaba, ben Python ve 30 yaşındayım",
                hint: "f-string formatını kullanarak değişkenleri yazdırabilirsiniz",
                points: 20
            },
            {
                id: 4,
                title: "🔄 Basit Döngü",
                description: "1'den 5'e kadar sayıları yazdırın",
                level: 2,
                difficulty: 2,
                category: "Döngüler",
                sampleCode: "# 1'den 5'e kadar sayıları yazdırın\nfor i in range(1, 6):\n    print(i)",
                expectedOutput: "1\n2\n3\n4\n5",
                hint: "range() fonksiyonu ve for döngüsü kullanın",
                points: 25
            },
            {
                id: 5,
                title: "❓ Koşul Kontrolü",
                description: "Bir sayının çift mi tek mi olduğunu kontrol edin",
                level: 2,
                difficulty: 3,
                category: "Koşullar",
                sampleCode: "# Sayının çift/tek kontrolü\nsayi = 4\nif sayi % 2 == 0:\n    print('Çift')\nelse:\n    print('Tek')",
                expectedOutput: "Çift",
                hint: "% (modulo) operatörü ve if-else yapısı kullanın",
                points: 30
            }
        ];
    }

    renderTasks() {
        const tasksHTML = this.tasks.map(task => {
            const isCompleted = this.completedTasks.includes(task.id);
            const difficultyValue = Math.max(0, Math.min(3, Number(task.difficulty) || 0));
            const difficultyDots = '●'.repeat(difficultyValue) + '○'.repeat(3 - difficultyValue);
            
            return `
                <div class="task-card ${isCompleted ? 'completed' : ''}" 
                     data-task-id="${task.id}">
                    <div class="task-title">
                        ${task.title} ${isCompleted ? '✅' : ''}
                    </div>
                    <div class="task-description">
                        ${task.description}
                    </div>
                    <div class="task-meta">
                        <div class="task-difficulty">
                            <span style="margin-right: 4px;">${difficultyDots}</span>
                        </div>
                        <div class="task-points">
                            ${task.points} puan
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        this.elements.tasksList.innerHTML = tasksHTML;
    }

    setupEventListeners() {
        // Tema değiştirme
        this.elements.themeToggle.addEventListener('click', () => {
            this.toggleTheme();
        });

        // Görev seçimi
        this.elements.tasksList.addEventListener('click', (e) => {
            const taskCard = e.target.closest('.task-card');
            if (taskCard) {
                const taskId = parseInt(taskCard.dataset.taskId);
                this.selectTask(taskId);
            }
        });

        // Kod çalıştırma
        this.elements.runBtn.addEventListener('click', () => {
            this.runCode();
        });

        // Kodu sıfırlama
        this.elements.resetBtn.addEventListener('click', () => {
            this.resetCode();
        });

        // İpucu gösterme
        this.elements.hintBtn.addEventListener('click', () => {
            this.showHint();
            this.hintUsed = true;
            this.updateSolutionAvailability();
        });

        // Çıktı temizleme
        this.elements.clearOutputBtn.addEventListener('click', () => {
            this.clearOutput();
        });

        // Harita açma/kapama
        if (this.elements.mapBtn) {
            this.elements.mapBtn.addEventListener('click', () => {
                this.openMapModal();
            });
        }
        if (this.elements.mapModalBackdrop) {
            this.elements.mapModalBackdrop.addEventListener('click', () => this.closeMapModal());
        }
        if (this.elements.mapModalClose) {
            this.elements.mapModalClose.addEventListener('click', () => this.closeMapModal());
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeMapModal();
        });

        // Çözüm gösterme
        if (this.elements.showSolutionBtn) {
            this.elements.showSolutionBtn.addEventListener('click', () => this.onShowSolutionClick());
        }
        if (this.elements.copySolutionBtn) {
            this.elements.copySolutionBtn.addEventListener('click', () => this.copySolutionToClipboard());
        }

        // Log indir
        if (this.elements.exportLogsBtn) {
            this.elements.exportLogsBtn.addEventListener('click', () => exportLogs());
        }

        // Editör tuş kısayolları
        this.elements.codeEditor.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                this.runCode();
            }
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.resetCode();
            }
        });

        // Editörde değişiklik takibi
        this.elements.codeEditor.addEventListener('input', () => {
            const current = this.elements.codeEditor.value.trim();
            this.hasUserEdited = current !== this.currentStarterCode.trim();
            this.updateRunButtonDisabled();
        });
    }

    selectTask(taskId) {
        // Önceki seçili görevi temizle
        document.querySelectorAll('.task-card').forEach(card => {
            card.classList.remove('selected');
        });

        // Yeni görevi seç
        const taskCard = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskCard) {
            taskCard.classList.add('selected');
        }

        // Görev bilgilerini al
        this.currentTask = this.tasks.find(task => task.id === taskId);
        if (this.currentTask) {
            this.elements.currentTaskTitle.textContent = this.currentTask.title;
            this.elements.currentTaskDescription.textContent = this.currentTask.description;

            // Başlangıç iskeleti: yalnızca görev bilgisi ve TODO
            const scaffold = `# Görev: ${this.currentTask.title}\n# Açıklama: ${this.currentTask.description}\n# TODO: Çözümü buraya yazın\n`;
            this.currentStarterCode = scaffold;
            this.elements.codeEditor.value = scaffold;
            this.hasUserEdited = false;
            this.updateRunButtonDisabled();

            // Çözüm butonunu başlangıçta kapalı yap ve kartı gizle
            if (this.elements.showSolutionBtn) {
                this.elements.showSolutionBtn.disabled = true;
            }
            if (this.elements.solutionCard) {
                this.elements.solutionCard.style.display = 'none';
            }
            this.hintUsed = false;
            this.solutionShown = false;
            this.updateSolutionAvailability();

            // LocalStorage'a kaydet
            localStorage.setItem('selectedTaskId', taskId.toString());
            
            // Geri bildirimi temizle
            this.clearFeedback();
        }
    }

    async runCode() {
        if (!this.pyodide) {
            this.showError('Python henüz yüklenmedi. Lütfen bekleyin.');
            return;
        }

        if (!this.hasUserEdited) {
            this.elements.feedbackArea.innerHTML = `
                <div class="feedback-message" style="background-color: rgba(37, 99, 235, 0.1); border: 1px solid var(--primary-color); color: var(--primary-color);">
                    ✍️ Önce başlangıç iskeletini düzenleyin, ardından çalıştırın.
                </div>
            `;
            return;
        }

        const code = this.elements.codeEditor.value.trim();
        if (!code) {
            this.showError('Lütfen çalıştırılacak kod yazın.');
            return;
        }

        try {
            // Çıktıyı temizle
            this.clearOutput();
            this.trackAttempt();
            
            // Python stdout'u yakala
            this.pyodide.runPython(`
import sys
from io import StringIO
sys.stdout = StringIO()
            `);

            // Kullanıcı kodunu çalıştır
            this.pyodide.runPython(code);

            // Çıktıyı al
            const output = this.pyodide.runPython("sys.stdout.getvalue()").trim();
            
            // Çıktıyı göster
            this.elements.outputContent.textContent = output || '(Çıktı yok)';
            this.elements.outputContent.style.display = 'block';

            // Eğer görev seçiliyse çıktıyı kontrol et
            if (this.currentTask) {
                this.checkTaskOutput(output);
            }

        } catch (error) {
            this.showError(`Python Hatası:\n${error.message}`);
        }
    }

    onShowSolutionClick() {
        if (!this.currentTask) return;
        // İlk gösterimde -5 ceza uygula
        if (!this.solutionShown) {
            const stats = this.readStats();
            const key = this.getTodayKey();
            const today = stats[key] || { attempts: 0, successes: 0 };
            const confirmText = `Çözümü görmek için 5 puan düşülecek. Devam edilsin mi? (Bugün deneme: ${today.attempts})`;
            if (!confirm(confirmText)) return;
            if (this.score >= 5) {
                this.score -= 5;
                localStorage.setItem('totalScore', this.score.toString());
                this.updateUI();
            }
            this.solutionShown = true;
        }

        // Çözümü yükle
        const solutionCode = this.currentTask.solutionCode || this.currentTask.sampleCode || '# Çözüm mevcut değil';
        const solutionSteps = this.currentTask.solutionSteps || [];
        if (this.elements.solutionCode) this.elements.solutionCode.textContent = solutionCode;
        if (this.elements.solutionSteps) this.elements.solutionSteps.innerHTML = Array.isArray(solutionSteps)
            ? '<ul>' + solutionSteps.map(s => `<li>${s}</li>`).join('') + '</ul>'
            : `<div>${solutionSteps}</div>`;
        if (this.elements.solutionCard) this.elements.solutionCard.style.display = 'block';
    }

    copySolutionToClipboard() {
        if (!this.elements.solutionCode) return;
        const text = this.elements.solutionCode.textContent || '';
        navigator.clipboard.writeText(text);
        this.elements.copySolutionBtn.textContent = 'Kopyalandı ✓';
        setTimeout(() => { this.elements.copySolutionBtn.textContent = 'Kopyala'; }, 1200);
    }

    checkTaskOutput(actualOutput) {
        const expectedOutput = this.currentTask.expectedOutput.trim();
        const actualOutputClean = actualOutput.trim();

        if (actualOutputClean === expectedOutput) {
            // Başarılı!
            this.showSuccess();
            this.completeTask();
            // Başarılı log
            logResult({
                taskId: this.currentTask.id,
                title: this.currentTask.title,
                success: true,
                points: this.currentTask.points,
                timestamp: new Date().toISOString()
            });
        } else {
            // Yanlış çıktı
            this.showComparison(expectedOutput, actualOutputClean);
            // Başarısız log
            logResult({
                taskId: this.currentTask.id,
                title: this.currentTask.title,
                success: false,
                expected: expectedOutput,
                actual: actualOutputClean,
                timestamp: new Date().toISOString()
            });
        }
    }

    completeTask() {
        if (!this.currentTask || this.completedTasks.includes(this.currentTask.id)) {
            return;
        }

        // Puan ekle
        this.score += this.currentTask.points;
        localStorage.setItem('totalScore', this.score.toString());

        // Yeni puan rozetini kısa süre göster
        this.showNewPoints(this.currentTask.points);

        // Tamamlanan görevlere ekle
        this.completedTasks.push(this.currentTask.id);
        localStorage.setItem('completedTasks', JSON.stringify(this.completedTasks));

        // Günlük başarı sayacını artır
        this.trackSuccess();

        // UI'ı güncelle
        this.updateUI();
        this.updateTaskStats();
        this.markTaskCompleted(this.currentTask.id);

        // Konfeti animasyonu
        this.playConfetti();

        // Seviye kontrolü
        this.checkLevelUp();

        // Başarı sonrası çözüm gösterme gereksiz; butonu devre dışı bırak
        if (this.elements.showSolutionBtn) {
            this.elements.showSolutionBtn.disabled = true;
        }
    }

    updateSolutionAvailability() {
        if (!this.currentTask || !this.elements.showSolutionBtn) return;
        const stats = this.readStats();
        const key = this.getTodayKey();
        const today = stats[key] || { attempts: 0, successes: 0 };
        const isCompleted = this.completedTasks.includes(this.currentTask.id);
        const canShow = (today.attempts >= 2 || this.hintUsed) && !isCompleted;
        this.elements.showSolutionBtn.disabled = !canShow;
    }

    showSuccess() {
        const successMessage = `
            <div class="feedback-message feedback-success">
                🎉 Tebrikler! Görev başarıyla tamamlandı!
                <br>
                💰 +${this.currentTask.points} puan kazandınız!
            </div>
        `;
        this.elements.feedbackArea.innerHTML = successMessage;
    }

    showComparison(expected, actual) {
        const comparisonHTML = `
            <div class="feedback-message feedback-error">
                ❌ Çıktı beklenenle eşleşmiyor
            </div>
        `;
        
        this.elements.comparisonContent.innerHTML = `
            <div style="margin-bottom: 1rem;">
                <strong>🎯 Beklenen Çıktı:</strong>
                <div style="background: rgba(16, 185, 129, 0.1); padding: 0.5rem; border-radius: 4px; margin-top: 0.5rem;">
                    ${expected || '(Boş çıktı)'}
                </div>
            </div>
            <div>
                <strong>📤 Aldığınız Çıktı:</strong>
                <div style="background: rgba(239, 68, 68, 0.1); padding: 0.5rem; border-radius: 4px; margin-top: 0.5rem;">
                    ${actual || '(Boş çıktı)'}
                </div>
            </div>
        `;
        
        this.elements.comparisonContent.style.display = 'block';
        this.elements.feedbackArea.innerHTML = comparisonHTML;

        // Çözüm erişim durumunu güncelle
        this.updateSolutionAvailability();
    }

    showError(errorMessage) {
        this.elements.errorContent.textContent = errorMessage;
        this.elements.errorContent.style.display = 'block';
        this.elements.outputContent.style.display = 'none';
        
        const errorFeedback = `
            <div class="feedback-message feedback-error">
                ❌ Kod çalıştırılamadı. Hata mesajını kontrol edin.
            </div>
        `;
        this.elements.feedbackArea.innerHTML = errorFeedback;
    }

    resetCode() {
        if (this.currentTask) {
            this.elements.codeEditor.value = this.currentStarterCode || "# Görev için başlangıç iskeleti bulunamadı.\n# TODO: Çözümü buraya yazın";
            this.hasUserEdited = false;
        } else {
            this.elements.codeEditor.value = "# Python kodunuzu buraya yazın...\n";
            this.hasUserEdited = false;
        }
        this.clearOutput();
        this.clearFeedback();
        this.updateRunButtonDisabled();
    }

    showHint() {
        if (!this.currentTask) {
            alert('Önce bir görev seçin!');
            return;
        }

        const hintMessage = `
            <div class="feedback-message" style="background-color: rgba(37, 99, 235, 0.1); border: 1px solid var(--primary-color); color: var(--primary-color);">
                💡 İpucu: ${this.currentTask.hint}
            </div>
        `;
        this.elements.feedbackArea.innerHTML = hintMessage;
    }

    clearOutput() {
        this.elements.outputContent.style.display = 'block';
        this.elements.errorContent.style.display = 'none';
        this.elements.comparisonContent.style.display = 'none';
        this.elements.outputContent.innerHTML = '<div class="welcome-message">Kod çıktısı burada görünecek...</div>';
    }

    clearFeedback() {
        this.elements.feedbackArea.innerHTML = '';
    }

    updateUI() {
        // Puan güncelle
        this.elements.scoreValue.textContent = this.score;

        // Seviye hesapla ve güncelle
        const level = calculateLevel(this.score);
        const progress = calculateLevelProgress(this.score);
        
        this.elements.levelNumber.textContent = level;
        this.elements.levelBar.style.width = `${progress}%`;
        if (this.elements.levelBadge) {
            this.elements.levelBadge.textContent = getLevelBadge(level);
        }

        // Günlük özet
        this.updateDailySummary();
    }

    updateRunButtonDisabled() {
        const shouldDisable = !this.pyReady || !this.hasUserEdited;
        if (this.elements.runBtn) this.elements.runBtn.disabled = shouldDisable;
    }

    calculateLevel(score) {
        if (score < 21) return 1;
        if (score < 51) return 2;
        if (score < 101) return 3;
        return 4;
    }

    calculateLevelProgress(score) {
        if (score < 21) return (score / 20) * 100;
        if (score < 51) return ((score - 20) / 30) * 100;
        if (score < 101) return ((score - 50) / 50) * 100;
        return 100;
    }

    checkLevelUp() {
        const oldLevel = calculateLevel(this.score - this.currentTask.points);
        const newLevel = calculateLevel(this.score);
        
        if (newLevel > oldLevel) {
            this.elements.levelNumber.classList.add('level-up');
            setTimeout(() => {
                this.elements.levelNumber.classList.remove('level-up');
            }, 600);
            
            const levelUpMessage = `
                <div class="feedback-message feedback-success">
                    🌟 Seviye Atlandı! Artık Seviye ${newLevel}siniz!
                </div>
            `;
            setTimeout(() => {
                this.elements.feedbackArea.innerHTML += levelUpMessage;
            }, 1000);
        }
    }

    showNewPoints(points) {
        if (!this.elements.newPointsBadge) return;
        this.elements.newPointsBadge.textContent = `+${points}`;
        this.elements.newPointsBadge.style.display = 'inline-block';
        setTimeout(() => {
            this.elements.newPointsBadge.style.display = 'none';
        }, 2000);
    }

    getLevelBadge(level) {
        switch (level) {
            case 1: return 'Çaylak';
            case 2: return 'Gelişen';
            case 3: return 'Usta Adayı';
            default: return 'Usta Kodlayıcı';
        }
    }

    // Günlük istatistikler
    getTodayKey() {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    readStats() {
        try { return JSON.parse(localStorage.getItem('dailyStats') || '{}'); }
        catch { return {}; }
    }

    writeStats(stats) {
        localStorage.setItem('dailyStats', JSON.stringify(stats));
    }

    trackAttempt() {
        if (!this.currentTask) return;
        const stats = this.readStats();
        const key = this.getTodayKey();
        stats[key] = stats[key] || { attempts: 0, successes: 0 };
        stats[key].attempts += 1;
        this.writeStats(stats);
        this.updateDailySummary();
        this.updateSolutionAvailability();
    }

    trackSuccess() {
        const stats = this.readStats();
        const key = this.getTodayKey();
        stats[key] = stats[key] || { attempts: 0, successes: 0 };
        stats[key].successes += 1;
        this.writeStats(stats);
        this.updateDailySummary();
    }

    updateDailySummary() {
        if (!this.elements.dailySummary) return;
        const stats = this.readStats();
        const key = this.getTodayKey();
        const today = stats[key] || { attempts: 0, successes: 0 };
        this.elements.dailySummary.textContent = `Bugün: ${today.successes}✓ / ${today.attempts} deneme`;
    }

    // Genel ilerleme yüzdesi
    getOverallProgress() {
        return overallProgress(this.completedTasks.length, this.tasks.length);
    }

    // Görev haritası
    openMapModal() {
        if (!this.elements.mapModal) return;
        this.renderMap();
        this.elements.mapModal.style.display = 'block';
        this.elements.mapModal.classList.add('show');
    }

    closeMapModal() {
        if (!this.elements.mapModal) return;
        this.elements.mapModal.classList.remove('show');
        this.elements.mapModal.style.display = 'none';
    }

    renderMap() {
        if (!this.elements.mapGrid) return;
        const byCategory = {};
        for (const task of this.tasks) {
            byCategory[task.category] = byCategory[task.category] || [];
            byCategory[task.category].push(task);
        }
        const categories = Object.keys(byCategory);
        const progress = this.getOverallProgress();
        const html = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <div class="progress-inline">
                    <span>Genel İlerleme</span>
                    <div class="bar"><div class="fill" style="width:${progress}%"></div></div>
                    <span>${progress}%</span>
                </div>
                <div style="font-size:0.9rem;color:var(--text-secondary);">
                    Tamamlanan: ${this.completedTasks.length} / ${this.tasks.length}
                </div>
            </div>
        ` + categories.map(cat => {
            const items = byCategory[cat].map(t => {
                const done = this.completedTasks.includes(t.id);
                return `
                    <div class="map-item ${done ? 'completed' : ''}" data-task-id="${t.id}">
                        <div class="map-title">${t.title} ${done ? '✅' : ''}</div>
                        <div class="map-category">Kategori: ${t.category} • Puan: ${t.points}</div>
                    </div>
                `;
            }).join('');
            return `
                <div>
                    <h4 style="margin:6px 2px 8px; color: var(--text-secondary);"># ${cat}</h4>
                    <div class="map-grid">${items}</div>
                </div>
            `;
        }).join('');
        this.elements.mapGrid.innerHTML = html || '<div>Gösterilecek görev bulunamadı.</div>';

        // Harita içinden görev seçimi
        this.elements.mapGrid.querySelectorAll('.map-item').forEach(el => {
            el.addEventListener('click', () => {
                const id = parseInt(el.getAttribute('data-task-id'));
                this.selectTask(id);
                this.closeMapModal();
            });
        });
    }

    updateTaskStats() {
        this.elements.completedTasks.textContent = this.completedTasks.length;
        this.elements.totalTasks.textContent = this.tasks.length;
    }

    markTaskCompleted(taskId) {
        const taskCard = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskCard) {
            taskCard.classList.add('completed');
            const titleElement = taskCard.querySelector('.task-title');
            if (titleElement && !titleElement.textContent.includes('✅')) {
                titleElement.textContent += ' ✅';
            }
        }
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Tema butonunu güncelle
        this.elements.themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌗';
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
            this.elements.themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌗';
        }
    }

    playConfetti() {
        const canvas = this.elements.confettiCanvas;
        const ctx = canvas.getContext('2d');
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const confetti = [];
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dda0dd'];
        
        for (let i = 0; i < 100; i++) {
            confetti.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * 3 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 8 + 4
            });
        }
        
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            for (let i = confetti.length - 1; i >= 0; i--) {
                const c = confetti[i];
                
                ctx.fillStyle = c.color;
                ctx.fillRect(c.x, c.y, c.size, c.size);
                
                c.x += c.vx;
                c.y += c.vy;
                c.vy += 0.1;
                
                if (c.y > canvas.height) {
                    confetti.splice(i, 1);
                }
            }
            
            if (confetti.length > 0) {
                requestAnimationFrame(animate);
            }
        }
        
        animate();
        
        setTimeout(() => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }, 3000);
    }
}

// Sayfa yüklendiğinde editörü başlat
document.addEventListener('DOMContentLoaded', () => {
    window.pythonEditor = new PythonEditor();
    
    // Sayfa kapatılırken durum kaydet
    window.addEventListener('beforeunload', () => {
        // Mevcut görev bilgisini kaydet
        if (window.pythonEditor.currentTask) {
            localStorage.setItem('lastCode', window.pythonEditor.elements.codeEditor.value);
        }
    });
    
    // Sayfa yüklendiğinde önceki seçili görevi geri yükle
    const savedTaskId = localStorage.getItem('selectedTaskId');
    const savedCode = localStorage.getItem('lastCode');
    
    if (savedTaskId) {
        setTimeout(() => {
            window.pythonEditor.selectTask(parseInt(savedTaskId));
            if (savedCode) {
                window.pythonEditor.elements.codeEditor.value = savedCode;
            }
        }, 1000);
    }
});