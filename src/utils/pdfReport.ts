import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MaintenanceRequest, Property, ReportMetrics, User } from '../types.js';

interface GenerateFinancialPDFParams {
  reports: ReportMetrics;
  properties: Property[];
  maintenanceRequests: MaintenanceRequest[];
  currentUser?: User | null;
}

const formatINRForPDF = (amount?: number): string => {
  const safeAmount = Math.round(amount ?? 0);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.abs(safeAmount));
  return safeAmount < 0 ? `-INR ${formatted}` : `INR ${formatted}`;
};

const getLastAutoTableFinalY = (doc: jsPDF, fallbackY: number): number => {
  const docWithTable = doc as unknown as { lastAutoTable?: { finalY?: number } };
  return docWithTable.lastAutoTable?.finalY ?? fallbackY;
};

export const generateFinancialStatementPDF = ({
  reports,
  properties,
  maintenanceRequests,
  currentUser,
}: GenerateFinancialPDFParams): void => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const now = new Date();
  const dateISO = now.toISOString().split('T')[0];
  const statementMonth = now.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
  const generatedTimestamp = now.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // --- Header Banner ---
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 36, 'F');
  doc.setFillColor(79, 70, 229); // indigo-600 accent strip
  doc.rect(0, 36, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('PropPulse Property Management', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(199, 210, 254); // indigo-200
  doc.text('Financial Statement & Rental Income Summary', margin, 21);

  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text(`Statement Period: ${statementMonth}`, margin, 29);

  // Right-aligned metadata in header
  doc.setTextColor(226, 232, 240);
  doc.setFontSize(8.5);
  doc.text(`Generated: ${generatedTimestamp}`, pageWidth - margin, 15, { align: 'right' });
  if (currentUser) {
    doc.text(
      `Prepared By: ${currentUser.name} (${currentUser.role.toUpperCase()})`,
      pageWidth - margin,
      21,
      { align: 'right' }
    );
  }
  doc.setTextColor(110, 231, 183); // emerald-300
  doc.text('Reporting Currency: INR', pageWidth - margin, 29, { align: 'right' });

  // --- Financial Calculations ---
  const propertyRows = properties.map((prop) => {
    const rentPerUnit = prop.monthlyRent ?? 45000;
    const monthlyGross = prop.occupiedUnits * rentPerUnit;
    const potentialMonthly = prop.totalUnits * rentPerUnit;
    const occupancyPct = prop.totalUnits > 0 ? Math.round((prop.occupiedUnits / prop.totalUnits) * 100) : 0;
    return {
      prop,
      rentPerUnit,
      monthlyGross,
      potentialMonthly,
      annualGross: monthlyGross * 12,
      occupancyPct,
    };
  });

  const computedMonthlyRent =
    propertyRows.length > 0
      ? propertyRows.reduce((sum, row) => sum + row.monthlyGross, 0)
      : reports.totalRevenueINR ?? 0;

  const potentialMonthlyRent =
    propertyRows.length > 0
      ? propertyRows.reduce((sum, row) => sum + row.potentialMonthly, 0)
      : computedMonthlyRent;

  const vacancyLossMonthly = Math.max(0, potentialMonthlyRent - computedMonthlyRent);

  const computedMaintenanceCost =
    maintenanceRequests.length > 0
      ? maintenanceRequests.reduce((sum, req) => sum + (req.estimatedCost ?? 2500), 0)
      : reports.maintenanceCostINR ?? 0;

  const netMonthlyIncome = computedMonthlyRent - computedMaintenanceCost;
  const netMarginPct =
    computedMonthlyRent > 0 ? ((netMonthlyIncome / computedMonthlyRent) * 100).toFixed(1) : '0.0';

  const totalUnitsAll = properties.reduce((sum, p) => sum + p.totalUnits, 0);
  const occupiedUnitsAll = properties.reduce((sum, p) => sum + p.occupiedUnits, 0);

  // --- Section 1: Executive Financial Summary KPIs ---
  let currentY = 46;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('1. Executive Financial Summary', margin, currentY);
  currentY += 4;

  const cardGap = 3.5;
  const cardWidth = (contentWidth - cardGap * 3) / 4;
  const cardHeight = 22;

  const summaryCards = [
    {
      label: 'Monthly Gross Rent',
      value: formatINRForPDF(computedMonthlyRent),
      sub: `${occupiedUnitsAll}/${totalUnitsAll || reports.totalTenants} units occupied`,
      bg: [236, 253, 245] as [number, number, number],
      border: [167, 243, 208] as [number, number, number],
      valueColor: [4, 120, 87] as [number, number, number],
    },
    {
      label: 'Maintenance Outflow',
      value: formatINRForPDF(computedMaintenanceCost),
      sub: `${maintenanceRequests.length || reports.totalMaintenanceRequests} work orders`,
      bg: [255, 251, 235] as [number, number, number],
      border: [253, 230, 138] as [number, number, number],
      valueColor: [180, 83, 9] as [number, number, number],
    },
    {
      label: 'Net Monthly Income',
      value: formatINRForPDF(netMonthlyIncome),
      sub: `Margin: ${netMarginPct}%`,
      bg: [238, 242, 255] as [number, number, number],
      border: [199, 210, 254] as [number, number, number],
      valueColor: [67, 56, 202] as [number, number, number],
    },
    {
      label: 'Annualized Net Yield',
      value: formatINRForPDF(netMonthlyIncome * 12),
      sub: `Occupancy: ${reports.occupancyRate}%`,
      bg: [248, 250, 252] as [number, number, number],
      border: [203, 213, 225] as [number, number, number],
      valueColor: [15, 23, 42] as [number, number, number],
    },
  ];

  summaryCards.forEach((card, index) => {
    const x = margin + index * (cardWidth + cardGap);
    doc.setFillColor(...card.bg);
    doc.setDrawColor(...card.border);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, currentY, cardWidth, cardHeight, 2, 2, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(card.label, x + 3, currentY + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...card.valueColor);
    doc.text(card.value, x + 3, currentY + 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(card.sub, x + 3, currentY + 18.5);
  });

  currentY += cardHeight + 9;

  // --- Section 2: Income Statement & Cash Flow Summary ---
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('2. Portfolio Income Statement', margin, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: margin, right: margin },
    theme: 'grid',
    head: [['Financial Line Item', 'Monthly Amount', 'Annualized Projection']],
    body: [
      [
        'Gross Potential Rental Income (100% Occupancy)',
        formatINRForPDF(potentialMonthlyRent),
        formatINRForPDF(potentialMonthlyRent * 12),
      ],
      [
        'Less: Vacancy & Unoccupied Unit Loss',
        formatINRForPDF(-vacancyLossMonthly),
        formatINRForPDF(-vacancyLossMonthly * 12),
      ],
      [
        'Effective Gross Rental Revenue',
        formatINRForPDF(computedMonthlyRent),
        formatINRForPDF(computedMonthlyRent * 12),
      ],
      [
        'Less: Maintenance & Operational Outflows',
        formatINRForPDF(-computedMaintenanceCost),
        formatINRForPDF(-computedMaintenanceCost * 12),
      ],
    ],
    foot: [
      [
        'Net Operating Income (NOI)',
        formatINRForPDF(netMonthlyIncome),
        formatINRForPDF(netMonthlyIncome * 12),
      ],
    ],
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
    },
    footStyles: {
      fillColor: [238, 242, 255],
      textColor: [49, 46, 129],
      fontStyle: 'bold',
      fontSize: 9,
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { halign: 'right', cellWidth: 42 },
      2: { halign: 'right', cellWidth: 46 },
    },
  });

  currentY = getLastAutoTableFinalY(doc, currentY + 45) + 9;

  // --- Section 3: Rental Income Summary by Property ---
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('3. Rental Income Summary by Property', margin, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: margin, right: margin },
    theme: 'striped',
    head: [
      [
        'Property Name',
        'Location',
        'Units (Occ/Tot)',
        'Occ %',
        'Rent / Unit',
        'Monthly Rent',
        'Annual Projection',
      ],
    ],
    body:
      propertyRows.length > 0
        ? propertyRows.map(({ prop, rentPerUnit, monthlyGross, annualGross, occupancyPct }) => [
            prop.name,
            prop.location,
            `${prop.occupiedUnits} / ${prop.totalUnits}`,
            `${occupancyPct}%`,
            formatINRForPDF(rentPerUnit),
            formatINRForPDF(monthlyGross),
            formatINRForPDF(annualGross),
          ])
        : [['No properties available', '-', '-', '-', '-', '-', '-']],
    foot: [
      [
        `Portfolio Total (${properties.length} Properties)`,
        '',
        `${occupiedUnitsAll} / ${totalUnitsAll}`,
        `${reports.occupancyRate}%`,
        '',
        formatINRForPDF(computedMonthlyRent),
        formatINRForPDF(computedMonthlyRent * 12),
      ],
    ],
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 8,
    },
    columnStyles: {
      0: { cellWidth: 44 },
      1: { cellWidth: 26 },
      2: { halign: 'center', cellWidth: 22 },
      3: { halign: 'center', cellWidth: 14 },
      4: { halign: 'right', cellWidth: 24 },
      5: { halign: 'right', cellWidth: 25 },
      6: { halign: 'right', cellWidth: 27 },
    },
  });

  currentY = getLastAutoTableFinalY(doc, currentY + 45) + 9;

  // --- Section 4: Maintenance & Repair Cost Ledger ---
  if (currentY > pageHeight - 55) {
    doc.addPage();
    currentY = 18;
  }

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('4. Maintenance & Operational Expense Ledger', margin, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: margin, right: margin },
    theme: 'striped',
    head: [['Ticket ID', 'Property & Unit', 'Issue Description', 'Category', 'Priority', 'Status', 'Est. Cost']],
    body:
      maintenanceRequests.length > 0
        ? maintenanceRequests.map((req) => [
            req.id.toUpperCase(),
            `${req.propertyName} (${req.unitNumber})`,
            req.issueTitle,
            req.category,
            req.priority,
            req.status,
            formatINRForPDF(req.estimatedCost ?? 2500),
          ])
        : [['-', '-', 'No maintenance expenses recorded', '-', '-', '-', formatINRForPDF(0)]],
    foot: [
      [
        `Total (${maintenanceRequests.length} Requests)`,
        '',
        '',
        '',
        '',
        '',
        formatINRForPDF(computedMaintenanceCost),
      ],
    ],
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [30, 41, 59],
    },
    footStyles: {
      fillColor: [254, 243, 199],
      textColor: [146, 64, 14],
      fontStyle: 'bold',
      fontSize: 8,
    },
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 38 },
      2: { cellWidth: 44 },
      3: { cellWidth: 20 },
      4: { cellWidth: 16 },
      5: { cellWidth: 20 },
      6: { halign: 'right', cellWidth: 24 },
    },
  });

  currentY = getLastAutoTableFinalY(doc, currentY + 45) + 9;

  // --- Section 5: Operational Metrics & Amenity Utilization ---
  if (currentY > pageHeight - 50) {
    doc.addPage();
    currentY = 18;
  }

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('5. Operational Performance & Amenity Summary', margin, currentY);

  const amenitySummaryText =
    reports.topAmenitiesBooked.length > 0
      ? reports.topAmenitiesBooked.map((a) => `${a.name} (${a.count})`).join(', ')
      : 'No amenity bookings recorded';

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: margin, right: margin },
    theme: 'grid',
    head: [['Operational Indicator', 'Current Value']],
    body: [
      ['Total Managed Properties', `${reports.totalProperties}`],
      ['Active Registered Tenants', `${reports.totalTenants}`],
      ['Portfolio Occupancy Rate', `${reports.occupancyRate}%`],
      [
        'Maintenance Ticket Breakdown',
        `Pending: ${reports.pendingRequests} | In Progress: ${reports.inProgressRequests} | Completed: ${reports.completedRequests}`,
      ],
      ['Average Ticket Resolution Time', `${reports.avgResolutionTimeHours} hours`],
      ['Total Amenity Reservations', `${reports.amenityBookingCount}`],
      ['Top Booked Amenities', amenitySummaryText],
    ],
    headStyles: {
      fillColor: [51, 65, 85],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 62 },
      1: { cellWidth: 'auto' },
    },
  });

  // --- Footer on every page ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'PropPulse Analytics • Financial Statement & Rental Income Summary (Confidential)',
      margin,
      pageHeight - 8.5
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8.5, {
      align: 'right',
    });
  }

  doc.save(`proppulse_financial_statement_${dateISO}.pdf`);
};
