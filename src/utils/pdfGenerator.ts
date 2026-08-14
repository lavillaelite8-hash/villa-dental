import html2pdf from 'html2pdf.js';

const convertOklchInCssText = (cssText: string): string => {
  if (!cssText.includes('oklch')) return cssText;

  // Temporary element to resolve oklch colors using browser's native CSS engine
  const temp = document.createElement('div');
  document.body.appendChild(temp);

  const result = cssText.replace(/oklch\([^)]+\)/gi, (match) => {
    try {
      temp.style.color = match;
      const computed = window.getComputedStyle(temp).color;
      if (computed && !computed.includes('oklch')) {
        return computed;
      }
      return '#334155';
    } catch {
      return '#334155';
    }
  });

  document.body.removeChild(temp);
  return result;
};

export const downloadPrescriptionPDF = (elementId: string, filename: string): boolean => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error('Prescription element not found');
    return false;
  }

  const opt = {
    margin: 10,
    filename: filename.endsWith('.pdf') ? filename : `${filename}.pdf`,
    image: { type: 'jpeg' as const, quality: 0.98 },
    html2canvas: { 
      scale: 2, 
      useCORS: true, 
      logging: false,
      backgroundColor: '#ffffff',
      onclone: (clonedDoc: Document) => {
        // 1. Sanitize all <style> tags in the cloned document by converting oklch(...) to rgb(...)
        const styles = clonedDoc.querySelectorAll('style');
        styles.forEach((style) => {
          if (style.innerHTML && style.innerHTML.includes('oklch')) {
            style.innerHTML = convertOklchInCssText(style.innerHTML);
          }
        });

        // 2. Also check inline styles on elements in the cloned document
        const allElements = clonedDoc.querySelectorAll<HTMLElement>('*');
        allElements.forEach((el) => {
          if (el.getAttribute('style') && el.getAttribute('style')?.includes('oklch')) {
            const sanitizedStyle = convertOklchInCssText(el.getAttribute('style') || '');
            el.setAttribute('style', sanitizedStyle);
          }
        });
      }
    },
    jsPDF: { unit: 'mm' as const, format: 'a4', orientation: 'portrait' as const }
  };

  try {
    html2pdf().set(opt).from(element).save();
    return true;
  } catch (err) {
    console.error('Error generating PDF:', err);
    return false;
  }
};
