import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const generateComplaintPDF = async (complaint) => {
  const element = document.getElementById('complaint-report-content');
  if (!element) return;

  // Ensure element is scrolled to top for full capture
  window.scrollTo(0, 0);

  const canvas = await html2canvas(element, {
    scale: 3,
    useCORS: true,
    backgroundColor: '#ffffff',
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  
  // Calculate aspect ratio
  const imgProps = pdf.getImageProperties(imgData);
  const canvasRatio = imgProps.height / imgProps.width;
  const contentHeight = pdfWidth * canvasRatio;

  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, contentHeight);
  pdf.save(`CivicFix_Report_${complaint.id}.pdf`);
};
