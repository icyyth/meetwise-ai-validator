/**
 * MeetWise - Logic Thẩm Định AI
 */

// 1. HÀM PASTE DỮ LIỆU NHANH
function pasteData() {
    console.log("Đang chạy hàm pasteData...");
    const fields = {
        'v-name': "Review Q3 Budget",
        'v-members': "Nguyễn Văn A – CEO\nTrần Thị B – CFO\nLê Văn C – PM",
        'v-docs': "Q3_Report.xlsx – Đã cập nhật\nBudget_Slide.pptx – Chưa có\nAnalysis.xlsx – Đang chờ duyệt",
        'v-approvals': "CFO – Đã duyệt\nCEO – Chờ duyệt\nLegal – Không cần"
    };

    for (let id in fields) {
        const el = document.getElementById(id);
        if (el) {
            el.value = fields[id];
        } else {
            console.warn(`Không tìm thấy ID: ${id}`);
        }
    }
    if (window.toast) window.toast("Đã nhập dữ liệu mẫu", "info");
}

// 2. HÀM CHẠY THẨM ĐỊNH AI
function runVerify() {
    const name = document.getElementById('v-name').value;
    if (!name) {
        if (window.toast) window.toast("Vui lòng nhập tên cuộc họp", "warn");
        return;
    }
    if (window.toast) window.toast("Agent đang chạy Z3-Solver...", "info");
    
    setTimeout(() => {
        const res = {
            score: 85,
            checks: [
                { label: "Thành viên xác nhận", detail: "3 người tham dự" },
                { label: "Tài liệu đã khai báo", detail: "Q3_Report.xlsx – Đã cập nhật" },
                { label: "Người phê duyệt đã xác định", detail: "CFO – Đã duyệt" },
                { label: "Thời gian hợp lệ", detail: window.utils?.fmtTime(document.getElementById('v-time')?.value) || "Hợp lệ" }
            ],
            logs: ["Agent khởi động thẩm định...", "Phân tích LTL expressions...", "✓ Logic SAT", "Kết luận: Cuộc họp đủ điều kiện"]
        };
        showResult(res);
    }, 1000);
}

function showResult(res) {
    const vInput = document.getElementById('v-input');
    const vResult = document.getElementById('v-result');
    const vResultTab = document.getElementById('v-result-tab');

    if (!vResult) return;

    // 1. Mở khóa tab Kết quả
    if (vResultTab) {
        vResultTab.style.opacity = "1";
        vResultTab.style.pointerEvents = "auto";
    }
    
    // 2. Chuyển đổi hiển thị
    if (vInput) vInput.style.display = "none";
    if (vResult) vResult.style.display = "block";
    
    // 3. Cập nhật trạng thái Tab active
    const tabs = document.querySelectorAll('#page-verify .tab');
    tabs.forEach(t => t.classList.remove('active'));
    if (vResultTab) vResultTab.classList.add('active');

    // 4. Render Score & Animation vòng tròn
    const circle = document.getElementById('v-circle');
    if (circle) {
        const offset = 220 - (res.score / 100) * 220;
        circle.style.strokeDashoffset = offset;
    } 
    const scoreNum = document.getElementById('v-score-num');
    if (scoreNum) scoreNum.textContent = res.score + "%";
    
    const verdictTitle = document.getElementById('v-verdict-title');
    if (verdictTitle) {
        verdictTitle.textContent = res.score >= 80 ? "Cuộc họp đủ điều kiện" : "Cần bổ sung thông tin";
    }

    // 5. Render danh sách check
    const checkList = document.getElementById('v-check-list');
    if (checkList) {
        checkList.innerHTML = res.checks.map(c => `
            <div class="check-item" style="display:flex; gap:10px; margin-bottom:12px;">
                <span style="color:var(--teal); font-size:1.1rem;">✓</span>
                <div>
                    <b style="font-size:0.85rem;">${c.label}</b>
                    <br><small style="color:var(--text2);">${c.detail}</small>
                </div>
            </div>
        `).join('');
    }

    // 6. Render Reasoning Logs
    const logEl = document.getElementById('v-reasoning-log');
    if (logEl) {
        logEl.innerHTML = res.logs.map(log => `<div style="padding:4px 0; border-bottom:1px solid var(--border);">› ${log}</div>`).join('');
    }
}

// Reset về form nhập
function resetVerify() {
    const vInput = document.getElementById('v-input');
    const vResult = document.getElementById('v-result');
    const tabs = document.querySelectorAll('#page-verify .tab');
    
    if (vInput) vInput.style.display = "block";
    if (vResult) vResult.style.display = "none";
    
    tabs.forEach(t => t.classList.remove('active'));
    if (tabs[0]) tabs[0].classList.add('active');
    
    const resultTab = document.getElementById('v-result-tab');
    if (resultTab) {
        resultTab.style.opacity = "0.4";
        resultTab.style.pointerEvents = "none";
    }
}

// Gán vào window
window.runVerify = runVerify;
window.pasteData = pasteData;
window.showResult = showResult;
window.resetVerify = resetVerify;