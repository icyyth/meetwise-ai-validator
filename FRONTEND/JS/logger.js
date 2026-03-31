// logger.js - Quản lý Agent Log (Tạo mới)
if (!window.agentLog) window.agentLog = [];

window.addAgentLog = function(message, type = 'info') {
    const time = window.utils?.fmtLogTime ? window.utils.fmtLogTime() : new Date().toLocaleTimeString();
    const logEntry = { time, message, type };
    window.agentLog.unshift(logEntry);
    
    if (window.agentLog.length > 100) window.agentLog = window.agentLog.slice(0, 100);
    
    // Nếu đang ở trang log, render lại
    if (document.getElementById('page-log')?.style.display !== 'none') {
        if (typeof window.renderLog === 'function') window.renderLog();
    }
    return logEntry;
};

window.clearAgentLog = function() {
    window.agentLog = [];
    if (typeof window.renderLog === 'function') window.renderLog();
    if (window.toast) window.toast("Đã xóa toàn bộ log", "info");
};

window.renderLog = function() {
    const logs = window.agentLog || [];
    const container = document.getElementById('log-container');
    if(!container) return;
    
    if (logs.length === 0) {
        container.innerHTML = '<div style="padding:20px; text-align:center; color:var(--text3);">Chưa có hoạt động nào</div>';
        return;
    }
    
    container.innerHTML = `
        <div style="margin-bottom:16px; display:flex; justify-content:flex-end;">
            <button class="btn btn-ghost btn-sm" onclick="clearAgentLog()">🗑️ Xóa log</button>
        </div>
        <div style="font-family:var(--mono); font-size:0.8rem;">
            ${logs.map(log => {
                let color = { success: 'var(--teal)', error: 'var(--pink)', warning: 'var(--amber)', info: 'var(--text2)' }[log.type] || 'var(--text2)';
                return `<div style="padding:8px 12px; border-bottom:1px solid var(--border);">
                    <span style="color:var(--text3);">[${log.time}]</span>
                    <span style="color:${color}; margin-left:8px;">${log.message}</span>
                </div>`;
            }).join('')}
        </div>
    `;
};