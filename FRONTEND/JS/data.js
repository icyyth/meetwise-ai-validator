// data.js - Dữ liệu mẫu
window.meetings = [
    { id: 1, name: "Review Q1 Budget", time: "2026-04-01T10:00", type: "Họp tài chính", status: "ready", score: 95, members: ["Nguyễn Văn A", "Trần Thị B"], docs: ["Q3_Report.xlsx"] },
    { id: 2, name: "Sprint Planning", time: "2026-04-02T09:00", type: "Sprint Review", status: "pending", score: 40, members: ["Lê Văn C"], docs: [] }
];

window.rules = [];
window.agentLog = [];

window.templates = [
    { 
        name: "Họp Tài Chính Q3", 
        desc: "Yêu cầu sự hiện diện của CFO và bảng tính ngân sách.", 
        conditions: [
            { type: "Phê duyệt", cond: "đã được duyệt", target: "CFO" },
            { type: "Tài liệu Drive", cond: "đã cập nhật", target: "Budget_2026.xlsx" }
        ] 
    },
    { 
        name: "Sprint Review", 
        desc: "Đảm bảo có đủ PM và tài liệu thuyết trình.", 
        conditions: [
            { type: "Thành viên", cond: "đã xác nhận", target: "Project Manager" },
            { type: "Tài liệu Drive", cond: "đã tồn tại", target: "Demo_Slide.pptx" }
        ] 
    }
];