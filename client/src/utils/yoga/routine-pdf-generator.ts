import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

type RoutinePose = {
  position: number;
  timeSeconds?: number | null;
  notes?: string | null;
  pose: {
    englishName?: string | null;
    slug?: string | null;
    images: { imageUrl: string; idx: number }[];
  };
};

type RoutineData = {
  id: string;
  name: string;
  description?: string | null;
  level?: string | null;
  tags?: string[] | null;
  emojis?: string | null;
  ownerId?: string | null;
  ownerNickname?: string;
  poses: RoutinePose[];
};

export async function generateRoutinePdf({ routine }: { routine: RoutineData }): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  let y = 20;

  // Title (strip emojis as jsPDF doesn't support them in default fonts)
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  const title = routine.name;
  doc.text(title, pageWidth / 2, y, { align: 'center' });
  y += 12;

  // Metadata section
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);

  if (routine.level) {
    doc.text(`Level: ${routine.level}`, margin, y);
    y += 5;
  }

  if (routine.ownerNickname || routine.ownerId) {
    const author = routine.ownerNickname || routine.ownerId?.split('@')[0] || 'Anonymous';
    doc.text(`Created by: ${author}`, margin, y);
    y += 5;
  }

  if (routine.tags && routine.tags.length > 0) {
    doc.text(`Tags: ${routine.tags.join(', ')}`, margin, y);
    y += 5;
  }

  // Description
  if (routine.description) {
    y += 3;
    doc.setTextColor(60);
    doc.setFontSize(10);
    const descLines = doc.splitTextToSize(routine.description, pageWidth - margin * 2);
    doc.text(descLines, margin, y);
    y += descLines.length * 4 + 5;
  }

  doc.setTextColor(0);
  y += 5;

  // Poses table
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`Poses (${routine.poses.length})`, margin, y);
  y += 8;

  const sortedPoses = routine.poses.toSorted((a, b) => a.position - b.position);
  const tableData = sortedPoses.map((p) => {
    const row = [p.position.toString(), p.pose.englishName || '-', p.timeSeconds ? `${p.timeSeconds}s` : '-', p.notes || ''];
    return row;
  });

  autoTable(doc, {
    startY: y,
    head: [['#', 'Pose Name', 'Duration', 'Notes']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [46, 125, 50], // primary green
      textColor: 255,
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 55 },
      2: { cellWidth: 22, halign: 'center' },
      3: { cellWidth: 'auto' },
    },
    margin: { left: margin, right: margin },
  });

  // Save the PDF
  const filename = `${routine.name.replaceAll(/[^a-zA-Z0-9]/g, '_')}_routine.pdf`;
  doc.save(filename);
}
