let totalScannedFiles = 0;
let totalQuarantined = 0;
let activeThreats = [];
let scanInterval = null;

// مسارات وهمية تحاكي أداة Autopsy
const samplePaths = [
    "C:\\Windows\\System32\\drivers\\etc\\hosts",
    "C:\\Users\\Maria\\Downloads\\setup_patch.exe",
    "C:\\Program Files\\Common Files\\system.dll",
    "C:\\Users\\Maria\\AppData\\Local\\Temp\\payload.bat",
    "C:\\Users\\Maria\\Documents\\Financial_Report.pdf.exe",
    "C:\\Windows\\SysWOW64\\kernel32.dll",
    "D:\\Backup\\Autopsy_Case_01\\evidence.img"
];

// قاعدة بيانات تهديدات للمحاكاة
const simulatedThreatsDB = [
    {
        id: 1,
        name: "Trojan.Win32.AgentTesla",
        path: "C:\\Users\\Maria\\Downloads\\setup_patch.exe",
        risk: "خطورة عالية (High)"
    },
    {
        id: 2,
        name: "Malware.Script.Dropper",
        path: "C:\\Users\\Maria\\AppData\\Local\\Temp\\payload.bat",
        risk: "خطورة متوسطة (Medium)"
    },
    {
        id: 3,
        name: "Ransomware.LockBit.Sim",
        path: "C:\\Users\\Maria\\Documents\\Financial_Report.pdf.exe",
        risk: "خطورة حرجة (Critical)"
    }
];

// إضافة سجل في نافذة Terminal
function addLog(message) {
    const terminal = document.getElementById("terminal-logs");
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    const entry = document.createElement("div");
    entry.className = "log-entry";
    entry.textContent = `[${time}] ${message}`;
    terminal.prepend(entry);
}

function clearLogs() {
    document.getElementById("terminal-logs").innerHTML = "";
    addLog("تم مسح سجل الأحداث.");
}

// بدء محاكاة الفحص
function startScan(type) {
    if (scanInterval) clearInterval(scanInterval);

    const progressArea = document.getElementById("scan-progress-area");
    const progressFill = document.getElementById("progress-fill");
    const scanPercent = document.getElementById("scan-percent");
    const scanPath = document.getElementById("scan-path");
    const threatsContainer = document.getElementById("threats-container");
    const cleanMessage = document.getElementById("clean-message");

    progressArea.classList.remove("hidden");
    threatsContainer.classList.add("hidden");
    cleanMessage.classList.add("hidden");

    let progress = 0;
    const filesIncrement = type === 'quick' ? 145 : 620;
    const scanLabel = type === 'quick' ? "الفحص السريع (Quick Scan)" : "الفحص الشامل (Full Scan)";

    addLog(`بدء تشغيل ${scanLabel} عبر محرك Autopsy...`);

    scanInterval = setInterval(() => {
        progress += type === 'quick' ? 10 : 5;
        if (progress > 100) progress = 100;

        progressFill.style.width = `${progress}%`;
        scanPercent.textContent = `${progress}%`;

        // تحديث المسار الوهمي والعداد
        const randomPath = samplePaths[Math.floor(Math.random() * samplePaths.length)];
        scanPath.textContent = randomPath;
        totalScannedFiles += filesIncrement;
        document.getElementById("stat-scanned").textContent = totalScannedFiles.toLocaleString();

        if (progress === 100) {
            clearInterval(scanInterval);
            scanPath.textContent = "اكتمل الفحص.";
            finishScan(type);
        }
    }, 250);
}

// إنهاء الفحص وإظهار النتائج
function finishScan(type) {
    activeThreats = type === 'quick'
        ? [simulatedThreatsDB[0], simulatedThreatsDB[1]]
        : [...simulatedThreatsDB];

    addLog(`اكتمل الفحص. تم العثور على ${activeThreats.length} تهديدات محتملة!`);
    updateSystemStatus(false);
    renderThreats();
}

// عرض قائمة التهديدات
function renderThreats() {
    const threatsContainer = document.getElementById("threats-container");
    const threatsList = document.getElementById("threats-list");
    const threatCount = document.getElementById("threat-count");
    const cleanMessage = document.getElementById("clean-message");

    if (activeThreats.length === 0) {
        threatsContainer.classList.add("hidden");
        cleanMessage.classList.remove("hidden");
        updateSystemStatus(true);
        return;
    }

    threatsContainer.classList.remove("hidden");
    cleanMessage.classList.add("hidden");
    threatCount.textContent = activeThreats.length;
    threatsList.innerHTML = "";

    activeThreats.forEach(threat => {
        const item = document.createElement("div");
        item.className = "threat-item";
        item.innerHTML = `
            <div class="threat-details">
                <strong>${threat.name} (${threat.risk})</strong>
                <span class="code-font">${threat.path}</span>
            </div>
            <div class="threat-actions">
                <button class="btn-quarantine" onclick="handleThreat(${threat.id}, 'quarantine')">عزل (Quarantine)</button>
                <button class="btn-delete" onclick="handleThreat(${threat.id}, 'delete')">حذف (Delete)</button>
            </div>
        `;
        threatsList.appendChild(item);
    });
}

// التعامل مع التهديد (عزل أو حذف)
function handleThreat(id, action) {
    const target = activeThreats.find(t => t.id === id);
    if (!target) return;

    activeThreats = activeThreats.filter(t => t.id !== id);
    totalQuarantined++;
    document.getElementById("stat-quarantined").textContent = totalQuarantined;

    if (action === 'quarantine') {
        addLog(`[QUARANTINE] تم عزل الملف المصاب: ${target.name}`);
    } else {
        addLog(`[DELETED] تم حذف التهديد نهائياً: ${target.name}`);
    }

    renderThreats();
}

// تحديث حالة النظام في الشريط العلوي
function updateSystemStatus(isSafe) {
    const badge = document.getElementById("system-status");
    const text = document.getElementById("status-text");

    if (isSafe) {
        badge.className = "status-badge status-safe";
        text.textContent = "حالة النظام: آمن ومُحصّن (Protected)";
    } else {
        badge.className = "status-badge status-danger";
        text.textContent = "تنبيه: النظام معرض للخطر (At Risk)";
    }
}

// ==========================================
// وحدة التشفير وفك التشفير (XOR + Base64)
// ==========================================
function processCrypto(mode) {
    const input = document.getElementById("crypto-input").value.trim();
    const key = document.getElementById("secret-key").value.trim();
    const output = document.getElementById("crypto-output");
    const errorBox = document.getElementById("crypto-error");

    errorBox.classList.add("hidden");
    output.value = "";

    if (!input || !key) {
        errorBox.textContent = "⚠️ يرجى إدخال النص والمفتاح السري معاً لإتمام العملية.";
        errorBox.classList.remove("hidden");
        return;
    }

    try {
        if (mode === 'encrypt') {
            const encrypted = xorCipher(input, key);
            // تحويل النص المشفر إلى Base64 نظيف مع بصمة للتحقق من المفتاح
            const payload = btoa(unescape(encodeURIComponent(key + "::" + encrypted)));
            output.value = payload;
            addLog(`[ENCRYPT] تم تشفير نص بنجاح باستخدام مفتاح سري (${input.length} حرف).`);
        } else {
            const decoded = decodeURIComponent(escape(atob(input)));
            const separatorIndex = decoded.indexOf("::");

            if (separatorIndex === -1) {
                throw new Error("صيغة النص المشفر غير صالحة.");
            }

            const originalKey = decoded.substring(0, separatorIndex);
            const encryptedData = decoded.substring(separatorIndex + 2);

            if (originalKey !== key) {
                addLog(`[SECURITY ALERT] محاولة فك تشفير فاشلة — مفتاح سري غير صحيح!`);
                errorBox.textContent = "⛔ تم رفض الوصول (Access Denied): المفتاح السري المدخل غير صحيح!";
                errorBox.classList.remove("hidden");
                return;
            }

            const decrypted = xorCipher(encryptedData, key);
            output.value = decrypted;
            addLog(`[DECRYPT] تم فك تشفير النص واستعادته بنجاح.`);
        }
    } catch (err) {
        errorBox.textContent = "❌ خطأ: النص المدخل ليس نصاً مشفراً صالحاً.";
        errorBox.classList.remove("hidden");
    }
}

function xorCipher(text, key) {
    let result = "";
    for (let i = 0; i < text.length; i++) {
        const charCode = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
        result += String.fromCharCode(charCode);
    }
    return result;
}

function copyResult() {
    const output = document.getElementById("crypto-output");
    if (!output.value) return;
    output.select();
    document.execCommand("copy");
    addLog("[CLIPBOARD] تم نسخ نتيجة التشفير إلى الحافظة.");
}
