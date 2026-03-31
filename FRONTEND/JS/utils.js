// utils.js - Hàm tiện ích toàn cục
window.utils = {
    fmtTime: (t) => {
        if (!t) return 'Chưa xác định';
        return new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    },
    scoreColor: (s) => s >= 75 ? 'var(--ready)' : s >= 45 ? 'var(--pending)' : 'var(--unsat)',
    statusBadge: (s) => {
        const map = { ready: ['badge-ready', 'Sẵn sàng'], pending: ['badge-pending', 'Chờ xử lý'], unsat: ['badge-unsat', 'Không đủ ĐK'] };
        const [cls, label] = map[s] || ['badge-pending', '—'];
        return `<span class="badge ${cls}"><span class="badge-dot"></span>${label}</span>`;
    }
};

// Hàm toast toàn cục
window.toast = function(msg, type = 'info') {
    const toastEl = document.getElementById('toast');
    if (!toastEl) return;
    
    const icon = type === 'error' ? '❌' : type === 'warn' ? '⚠️' : type === 'success' ? '✅' : 'ℹ️';
    document.getElementById('toast-icon').innerHTML = icon;
    document.getElementById('toast-msg').innerHTML = msg;
    
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 3000);
};
// ========== THÊM VÀO CUỐI FILE utils.js ==========
// Bổ sung thêm hàm mà không xóa nội dung cũ

window.utils.getConditionIcon = function(type) {
    const icons = {
        'Tài liệu Drive': '📄',
        'Phê duyệt': '✅',
        'Thành viên': '👥',
        'Thời gian': '⏰',
        'Jira Ticket': '🎫'
    };
    return icons[type] || '📌';
};

window.utils.fmtLogTime = function() {
    const now = new Date();
    return `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}`;
};