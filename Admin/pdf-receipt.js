/* ============================================================
   PDF RECEIPT GENERATOR
   Dùng jsPDF (đã import trong admin.html)
   Gọi: printReceipt(rowData)
   rowData = { code, bank, account, amount, processedAt }
============================================================ */

function formatTimePDF(ts) {
    if (!ts) return '—';
    let date;
    if (ts.toDate) date = ts.toDate();
    else if (ts.seconds) date = new Date(ts.seconds * 1000);
    else date = new Date(ts);
    return date.toLocaleString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
}

function printReceipt(data) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });

    const W = doc.internal.pageSize.getWidth();   // 148 mm
    const H = doc.internal.pageSize.getHeight();  // 210 mm
    const amount = Number(data.amount || 0);

    // ─── Helpers ────────────────────────────────────────────
    const cx = (text, y, size, style = 'normal', color = [30, 10, 20]) => {
        doc.setFontSize(size);
        doc.setFont('helvetica', style);
        doc.setTextColor(...color);
        doc.text(text, W / 2, y, { align: 'center' });
    };
    const lx = (text, x, y, size, style = 'normal', color = [60, 20, 35]) => {
        doc.setFontSize(size);
        doc.setFont('helvetica', style);
        doc.setTextColor(...color);
        doc.text(text, x, y);
    };
    const rx = (text, x, y, size, style = 'normal', color = [20, 20, 20]) => {
        doc.setFontSize(size);
        doc.setFont('helvetica', style);
        doc.setTextColor(...color);
        doc.text(text, x, y, { align: 'right' });
    };
    const hline = (y, x1 = 10, x2 = W - 10, r = 180, g = 140, b = 100, lw = 0.3) => {
        doc.setDrawColor(r, g, b);
        doc.setLineWidth(lw);
        doc.line(x1, y, x2, y);
    };
    const rect = (x, y, w, h, fill, stroke) => {
        if (fill) doc.setFillColor(...fill);
        if (stroke) doc.setDrawColor(...stroke);
        doc.setLineWidth(0.4);
        doc.roundedRect(x, y, w, h, 3, 3, fill && stroke ? 'FD' : fill ? 'F' : 'S');
    };

    // ─── Background ────────────────────────────────────────
    // Deep dark background
    doc.setFillColor(26, 5, 9);
    doc.rect(0, 0, W, H, 'F');

    // Top glow (rose)
    doc.setFillColor(100, 10, 30);
    doc.ellipse(30, 0, 45, 22, 'F');
    doc.setFillColor(60, 5, 18);
    doc.ellipse(30, 0, 55, 30, 'F');

    // Bottom glow (gold)
    doc.setFillColor(80, 55, 10);
    doc.ellipse(W - 25, H, 40, 20, 'F');
    doc.setFillColor(50, 35, 5);
    doc.ellipse(W - 25, H, 50, 28, 'F');

    // ─── Top gold rule ──────────────────────────────────────
    // Gradient-like: draw 3 lines of decreasing opacity
    doc.setDrawColor(212, 168, 75);
    doc.setLineWidth(0.8);
    doc.line(0, 3, W, 3);
    doc.setDrawColor(180, 130, 50);
    doc.setLineWidth(0.3);
    doc.line(0, 4.5, W, 4.5);

    // ─── Header block ───────────────────────────────────────
    cx('PHIEU XAC NHAN', 18, 9, 'bold', [212, 168, 75]);
    cx('CHUYEN KHOAN THANH CONG', 25, 6, 'normal', [240, 204, 128]);

    // Flower divider
    cx('~ 🌸 ~', 32, 10, 'normal', [232, 25, 74]);

    // ─── Receipt ID pill ────────────────────────────────────
    const refNo = `8M3-${(data.code || 'XXX').toUpperCase()}-${Date.now().toString().slice(-5)}`;
    rect(W / 2 - 30, 35, 60, 9, [42, 10, 20], [212, 168, 75]);
    cx(`So: ${refNo}`, 41, 7, 'bold', [240, 204, 128]);

    // ─── Status badge ────────────────────────────────────────
    rect(W / 2 - 20, 47, 40, 8, [10, 60, 35], [29, 184, 122]);
    cx('HOAN THANH  ✓', 53, 7.5, 'bold', [29, 184, 122]);

    // ─── Separator ──────────────────────────────────────────
    hline(59, 10, W - 10, 212, 168, 75, 0.5);

    // ─── Info rows ──────────────────────────────────────────
    const rows = [
        { label: 'Ma nguoi choi', value: (data.code || '—').toUpperCase() },
        { label: 'Ngan hang', value: (data.bank || '—').toUpperCase() },
        { label: 'So tai khoan', value: data.account || '—' },
        { label: 'Thoi gian xu ly', value: formatTimePDF(data.processedAt || data.createdAt) },
    ];

    let rowY = 68;
    rows.forEach((r, i) => {
        // Alternating row tint
        if (i % 2 === 0) {
            doc.setFillColor(40, 12, 22);
            doc.roundedRect(10, rowY - 5, W - 20, 11, 2, 2, 'F');
        }
        lx(r.label, 15, rowY + 1, 7.5, 'normal', [180, 140, 100]);
        rx(r.value, W - 14, rowY + 1, 8, 'bold', [253, 234, 234]);
        rowY += 14;
    });

    hline(rowY + 2, 10, W - 10, 180, 130, 50, 0.4);

    // ─── Amount highlight ───────────────────────────────────
    const amountY = rowY + 15;
    rect(10, amountY - 7, W - 20, 20, [12, 50, 28], [29, 184, 122]);

    lx('SO TIEN CHUYEN', 16, amountY + 3, 7, 'bold', [100, 210, 155]);
    rx(`${amount.toLocaleString('vi-VN')} VND`, W - 14, amountY + 3, 13, 'bold', [29, 184, 122]);

    // ─── Note ───────────────────────────────────────────────
    const noteY = amountY + 24;
    cx('Noi dung chuyen khoan:', noteY, 7, 'normal', [160, 130, 80]);
    cx(`Chuc Mung 8/3 - Ma: ${(data.code || '').toUpperCase()}`, noteY + 7, 8.5, 'bold', [240, 204, 128]);

    hline(noteY + 13, 10, W - 10, 180, 130, 50, 0.3);

    // ─── Stamp / watermark circle ───────────────────────────
    const stampX = W - 30, stampY = noteY + 30;
    doc.setDrawColor(232, 25, 74);
    doc.setLineWidth(0.6);
    doc.circle(stampX, stampY, 16, 'S');
    doc.setDrawColor(232, 25, 74);
    doc.setLineWidth(0.3);
    doc.circle(stampX, stampY, 14, 'S');
    cx('DA', noteY + 23, 7, 'bold', [232, 25, 74]);
    cx('DUYET', noteY + 30, 6.5, 'bold', [232, 25, 74]);
    cx('8/3', noteY + 37, 6, 'normal', [240, 204, 128]);

    // ─── Signature line ─────────────────────────────────────
    lx('Nguoi xu ly', 15, noteY + 36, 7, 'normal', [140, 100, 70]);
    hline(noteY + 28, 14, 55, 140, 100, 70, 0.3);

    // ─── Footer ─────────────────────────────────────────────
    hline(H - 18, 0, W, 100, 50, 60, 0.5);
    doc.setDrawColor(212, 168, 75);
    doc.setLineWidth(0.8);
    doc.line(0, H - 17, W, H - 17);

    cx('Mini Game 8/3 · Chuc Mung Ngay Quoc Te Phu Nu', H - 11, 6.5, 'normal', [180, 130, 60]);
    cx('Tai lieu nay duoc xuat tu he thong tu dong', H - 6, 5.5, 'normal', [120, 80, 50]);

    // ─── Corner decorations ─────────────────────────────────
    // Top-left petals
    doc.setFontSize(14);
    doc.setTextColor(180, 30, 60);
    doc.text('🌸', 3, 10);

    // Top-right petals
    doc.text('🌸', W - 12, 10);

    // ─── Save ───────────────────────────────────────────────
    const fileName = `phieu-xac-nhan-${(data.code || 'khach').toLowerCase()}-${Date.now()}.pdf`;
    doc.save(fileName);
}