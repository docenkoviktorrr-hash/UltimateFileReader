// Матричный фон
class MatrixBackground {
    constructor(canvasId) {
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'matrixCanvas';
        document.getElementById(canvasId).appendChild(this.canvas);
        
        this.ctx = this.canvas.getContext('2d');
        this.chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%\"'#&_(),.;:?!\\|{}<>[]^~";
        this.drops = [];
        
        this.init();
        this.animate();
        
        window.addEventListener('resize', () => this.init());
    }
    
    init() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        const columns = Math.floor(this.canvas.width / 20);
        this.drops = [];
        
        for(let i = 0; i < columns; i++) {
            this.drops[i] = {
                y: Math.random() * this.canvas.height,
                speed: 2 + Math.random() * 5,
                char: this.chars[Math.floor(Math.random() * this.chars.length)]
            };
        }
    }
    
    draw() {
        // Полупрозрачный черный фон для эффекта следа
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.font = '15px "Roboto Mono", monospace';
        
        for(let i = 0; i < this.drops.length; i++) {
            // Случайный цвет для символов (от зеленого до голубого)
            const hue = 120 + Math.random() * 60;
            this.ctx.fillStyle = `hsla(${hue}, 100%, 50%, ${0.5 + Math.random() * 0.5})`;
            
            const char = this.chars[Math.floor(Math.random() * this.chars.length)];
            this.ctx.fillText(char, i * 20, this.drops[i].y);
            
            this.drops[i].y += this.drops[i].speed;
            
            // Случайная смена символа
            if(Math.random() > 0.95) {
                this.drops[i].char = this.chars[Math.floor(Math.random() * this.chars.length)];
            }
            
            // Сброс капли
            if(this.drops[i].y > this.canvas.height) {
                this.drops[i].y = -20;
                this.drops[i].speed = 2 + Math.random() * 5;
            }
        }
    }
    
    animate() {
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Основной класс FileReader
class UltimateFileReader {
    constructor() {
        this.fileCount = 0;
        this.currentFile = null;
        this.theme = 'matrix';
        
        this.initElements();
        this.initEvents();
        this.initMatrix();
        this.updateFileCount();
    }
    
    initElements() {
        this.fileInput = document.getElementById('fileInput');
        this.selectFileBtn = document.getElementById('selectFileBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.themeToggle = document.getElementById('themeToggle');
        this.copyBtn = document.getElementById('copyBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.dropZone = document.getElementById('dropZone');
        this.fileContent = document.getElementById('fileContent');
        this.fileInfo = document.getElementById('fileInfo');
        this.fileStats = document.getElementById('fileStats');
        this.lineCounter = document.getElementById('lineCounter');
        this.terminal = document.getElementById('terminal');
        this.fileCountElement = document.getElementById('fileCount');
        this.notification = document.getElementById('notification');
    }
    
    initEvents() {
        this.selectFileBtn.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFiles(e.target.files));
        this.clearBtn.addEventListener('click', () => this.clearAll());
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.copyBtn.addEventListener('click', () => this.copyContent());
        this.downloadBtn.addEventListener('click', () => this.downloadContent());
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        
        // Drag and drop
        this.dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.dropZone.classList.add('drag-over');
        });
        
        this.dropZone.addEventListener('dragleave', () => {
            this.dropZone.classList.remove('drag-over');
        });
        
        this.dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            this.dropZone.classList.remove('drag-over');
            this.handleFiles(e.dataTransfer.files);
        });
        
        this.dropZone.addEventListener('click', () => this.fileInput.click());
    }
    
    initMatrix() {
        new MatrixBackground('matrix');
    }
    
    async handleFiles(files) {
        if (!files.length) return;
        
        for (let file of files) {
            await this.processFile(file);
        }
        
        this.fileCount += files.length;
        this.updateFileCount();
        this.showNotification(`Загружено ${files.length} файл(ов)`, 'success');
    }
    
    async processFile(file) {
        this.currentFile = file;
        
        // Обновляем информацию о файле
        this.updateFileInfo(file);
        
        // Читаем содержимое файла
        const content = await this.readFile(file);
        
        // Обновляем статистику
        this.updateFileStats(content);
        
        // Отображаем содержимое с подсветкой
        this.displayContent(content, file.name);
        
        // Логируем в терминал
        this.logToTerminal(`> Файл "${file.name}" загружен (${file.size} байт)`);
    }
    
    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error('Ошибка чтения файла'));
            
            // Пытаемся прочитать как текст
            reader.readAsText(file);
        });
    }
    
    updateFileInfo(file) {
        const fileInfoHTML = `
            <div class="info-item">
                <strong>Имя файла:</strong> <span class="highlight">${file.name}</span>
            </div>
            <div class="info-item">
                <strong>Тип:</strong> ${file.type || 'Неизвестно'}
            </div>
            <div class="info-item">
                <strong>Размер:</strong> ${this.formatFileSize(file.size)}
            </div>
            <div class="info-item">
                <strong>Изменен:</strong> ${new Date(file.lastModified).toLocaleString()}
            </div>
            <div class="info-item">
                <strong>Расширение:</strong> ${this.getFileExtension(file.name)}
            </div>
        `;
        
        this.fileInfo.innerHTML = fileInfoHTML;
    }
    
    updateFileStats(content) {
        const lines = content.split('\n').length;
        const words = content.split(/\s+/).filter(w => w.length > 0).length;
        const chars = content.length;
        const bytes = new Blob([content]).size;
        
        const statsHTML = `
            <div class="stat-item">
                <strong>Строк:</strong> <span class="highlight">${lines}</span>
            </div>
            <div class="stat-item">
                <strong>Слов:</strong> ${words}
            </div>
            <div class="stat-item">
                <strong>Символов:</strong> ${chars}
            </div>
            <div class="stat-item">
                <strong>Байт:</strong> ${bytes}
            </div>
            <div class="stat-item">
                <strong>Плотность:</strong> ${(words/lines).toFixed(2)} слов/строку
            </div>
        `;
        
        this.fileStats.innerHTML = statsHTML;
        
        // Обновляем счетчик строк
        this.updateLineCounter(lines);
    }
    
    displayContent(content, fileName) {
        // Очищаем предыдущее содержимое
        this.fileContent.innerHTML = '';
        
        // Разделяем на строки и добавляем с анимацией
        const lines = content.split('\n');
        
        // Подсветка синтаксиса
        const highlightedContent = this.highlightSyntax(content, fileName);
        
        // Разбиваем обработанный контент на строки
        const highlightedLines = highlightedContent.split('\n');
        
        highlightedLines.forEach((line, index) => {
            const lineDiv = document.createElement('div');
            lineDiv.className = 'file-content-line';
            lineDiv.innerHTML = line || '&nbsp;';
            this.fileContent.appendChild(lineDiv);
        });
    }
    
    highlightSyntax(content, fileName) {
        const extension = this.getFileExtension(fileName);
        
        // Простая подсветка синтаксиса
        let highlighted = content
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        
        if (['js', 'javascript'].includes(extension)) {
            highlighted = this.highlightJS(highlighted);
        } else if (['css'].includes(extension)) {
            highlighted = this.highlightCSS(highlighted);
        } else if (['html', 'htm'].includes(extension)) {
            highlighted = this.highlightHTML(highlighted);
        } else if (['json'].includes(extension)) {
            highlighted = this.highlightJSON(highlighted);
        }
        
        return highlighted;
    }
    
    highlightJS(code) {
        const patterns = {
            'keyword': /\b(const|let|var|function|return|if|else|for|while|class|import|export|from|default)\b/g,
            'string': /(["'`].*?["'`])/g,
            'comment': /(\/\/.*|\/\*[\s\S]*?\*\/)/g,
            'number': /\b\d+\b/g,
            'function': /\b([a-zA-Z_$][a-zA-Z0-9_$]*)(?=\()/g
        };
        
        Object.entries(patterns).forEach(([cls, pattern]) => {
            code = code.replace(pattern, `<span class="${cls}">$&</span>`);
        });
        
        return code;
    }
    
    highlightCSS(code) {
        const patterns = {
            'selector': /([^{}]+)(?={)/g,
            'property': /([a-zA-Z-]+)(?=:)/g,
            'value': /(:)([^;]+)/g,
            'comment': /(\/\*[\s\S]*?\*\/)/g
        };
        
        Object.entries(patterns).forEach(([cls, pattern]) => {
            code = code.replace(pattern, `<span class="${cls}">$&</span>`);
        });
        
        return code;
    }
    
    highlightHTML(code) {
        const patterns = {
            'tag': /(&lt;\/?[a-zA-Z][^&]*?&gt;)/g,
            'attribute': /([a-zA-Z-]+)(?==)/g,
            'string': /(["'][^"']*["'])/g,
            'comment': /(&lt;!--[\s\S]*?--&gt;)/g
        };
        
        Object.entries(patterns).forEach(([cls, pattern]) => {
            code = code.replace(pattern, `<span class="${cls}">$&</span>`);
        });
        
        return code;
    }
    
    highlightJSON(code) {
        try {
            const obj = JSON.parse(code);
            return JSON.stringify(obj, null, 2)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?)/g, 
                    (match) => {
                        if (match.endsWith(':')) {
                            return `<span class="attribute">${match}</span>`;
                        }
                        return `<span class="string">${match}</span>`;
                    })
                .replace(/\b(true|false|null)\b/g, `<span class="keyword">$&</span>`)
                .replace(/\b\d+\b/g, `<span class="number">$&</span>`);
        } catch {
            return code;
        }
    }
    
    updateLineCounter(lines) {
        this.lineCounter.innerHTML = '';
        for (let i = 1; i <= lines; i++) {
            const lineNumber = document.createElement('div');
            lineNumber.textContent = i;
            this.lineCounter.appendChild(lineNumber);
        }
    }
    
    logToTerminal(message) {
        const line = document.createElement('div');
        line.className = 'terminal-line';
        line.textContent = message;
        
        this.terminal.appendChild(line);
        this.terminal.scrollTop = this.terminal.scrollHeight;
    }
    
    copyContent() {
        if (!this.currentFile) {
            this.showNotification('Нет файла для копирования', 'error');
            return;
        }
        
        navigator.clipboard.writeText(this.fileContent.textContent)
            .then(() => this.showNotification('Содержимое скопировано в буфер', 'success'))
            .catch(() => this.showNotification('Ошибка копирования', 'error'));
    }
    
    downloadContent() {
        if (!this.currentFile) {
            this.showNotification('Нет файла для скачивания', 'error');
            return;
        }
        
        const blob = new Blob([this.fileContent.textContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        
        a.href = url;
        a.download = `copy_${this.currentFile.name}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Файл скачан', 'success');
    }
    
    toggleFullscreen() {
        const viewer = document.querySelector('.viewer-section');
        
        if (!document.fullscreenElement) {
            viewer.requestFullscreen().catch(err => {
                this.showNotification(`Ошибка: ${err.message}`, 'error');
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    clearAll() {
        this.currentFile = null;
        this.fileContent.innerHTML = '// Выберите файл для просмотра его содержимого\n// Поддерживаемые форматы: TXT, JS, CSS, HTML, JSON, CSV, XML, Markdown';
        this.fileInfo.innerHTML = '<p>Файл не выбран</p>';
        this.fileStats.innerHTML = '<p>Данные появятся после загрузки</p>';
        this.lineCounter.innerHTML = '<div>1</div>';
        
        this.logToTerminal('> Все данные очищены');
        this.showNotification('Все данные очищены', 'info');
    }
    
    toggleTheme() {
        const themes = ['matrix', 'cyberpunk', 'dark', 'ocean'];
        const themeColors = {
            'matrix': { primary: '#0ff', secondary: '#f0f' },
            'cyberpunk': { primary: '#ff0080', secondary: '#00ff80' },
            'dark': { primary: '#fff', secondary: '#888' },
            'ocean': { primary: '#00ffff', secondary: '#0080ff' }
        };
        
        const currentIndex = themes.indexOf(this.theme);
        this.theme = themes[(currentIndex + 1) % themes.length];
        const colors = themeColors[this.theme];
        
        // Динамическое изменение цветов
        document.documentElement.style.setProperty('--primary-color', colors.primary);
        document.documentElement.style.setProperty('--secondary-color', colors.secondary);
        
        this.showNotification(`Тема изменена: ${this.theme}`, 'info');
    }
    
    showNotification(message, type) {
        this.notification.textContent = message;
        this.notification.className = `notification show ${type}`;
        
        setTimeout(() => {
            this.notification.classList.remove('show');
        }, 3000);
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    getFileExtension(filename) {
        return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2).toLowerCase();
    }
    
    updateFileCount() {
        this.fileCountElement.textContent = this.fileCount;
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new UltimateFileReader();
    
    // Добавляем стили для уведомлений
    const style = document.createElement('style');
    style.textContent = `
        .notification.success {
            border-left-color: #55ff55;
            background: rgba(0, 80, 0, 0.95);
        }
        .notification.error {
            border-left-color: #ff5555;
            background: rgba(80, 0, 0, 0.95);
        }
        .notification.info {
            border-left-color: #5555ff;
            background: rgba(0, 0, 80, 0.95);
        }
        .highlight {
            color: var(--primary-color, #0ff);
            font-weight: bold;
        }
        .info-item, .stat-item {
            margin-bottom: 10px;
            padding: 8px;
            background: rgba(0, 0, 0, 0.2);
            border-radius: 5px;
        }
    `;
    document.head.appendChild(style);
});