import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Helper function to wait for Google Fonts to load
const waitForFontsToLoad = async (): Promise<boolean> => {
  if (!document.fonts) return true; // Browser doesn't support font loading API

  const maxWait = 5000; // 5 seconds max wait
  const startTime = Date.now();
  const fontsToCheck = ['Inter', 'Noto Sans SC'];

  while (Date.now() - startTime < maxWait) {
    let allFontsLoaded = true;

    for (const fontFamily of fontsToCheck) {
      const fontFaceSet = Array.from(document.fonts);
      const fontLoaded = fontFaceSet.some(
        font => font.family === fontFamily && font.status === 'loaded'
      );
      if (!fontLoaded) {
        allFontsLoaded = false;
        break;
      }
    }

    if (allFontsLoaded) {
      console.log('All fonts loaded successfully');
      return true;
    }

    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.warn('Font loading timeout, proceeding anyway');
  return true; // Proceed even if fonts aren't fully loaded
};

export const generatePdf = async (elementId: string, fileName: string) => {
  const element = document.getElementById(elementId);

  // Better error handling with detailed logging
  if (!element) {
    console.error(`Element with id "${elementId}" not found in DOM`);
    alert(`Error: Invoice preview not found. Please refresh and try again.`);
    return;
  }

  // Check if element has content
  if (element.offsetHeight === 0) {
    console.error(`Element with id "${elementId}" has no height`);
    alert(`Error: Invoice preview is empty. Please try again.`);
    return;
  }

  // Check element visibility
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    console.error(`Element with id "${elementId}" is not visible`);
    alert(`Error: Invoice preview is not visible. Please try again.`);
    return;
  }

  console.log('=== PDF Generation Started ===');
  console.log('Element ID:', elementId);
  console.log('Element found:', !!element);
  console.log('Element dimensions:', {
    offsetWidth: element.offsetWidth,
    offsetHeight: element.offsetHeight,
    clientWidth: element.clientWidth,
    clientHeight: element.clientHeight,
    scrollWidth: element.scrollWidth,
    scrollHeight: element.scrollHeight
  });
  console.log('Element styles:', {
    display: window.getComputedStyle(element).display,
    visibility: window.getComputedStyle(element).visibility,
    opacity: window.getComputedStyle(element).opacity
  });

  console.log('Starting PDF generation for:', fileName);
  console.log('Element size:', rect.width, 'x', rect.height);

  // Wait for fonts to load
  await waitForFontsToLoad();

  // Small additional delay to ensure CSS is fully applied
  await new Promise(resolve => setTimeout(resolve, 300));

  try {
    // 1. Capture the element as a canvas
    // Optimized configuration for CDN Tailwind support
    const canvas = await html2canvas(element, {
      // Lower scale for better compatibility
      scale: 2, // Reduced from 2.5
      // Improved CORS handling
      useCORS: true,
      // Enable logging for debugging
      logging: true,
      // Force white background
      backgroundColor: '#ffffff',
      // Allow tainted canvas for cross-origin resources
      allowTaint: true,
      // Try to preserve color profile
      colorProfile: true,
      // Increase image timeout
      imageTimeout: 10000,
      // Remove temporary container
      removeContainer: true,
      // Better text rendering
      letterRendering: true,
      // Disable CSP for canvas generation
      useStrictContentSecurityPolicy: false,
      // New options for better CDN support
      foreignObjectRendering: false, // Disable for better compatibility
      // Ensure proper width/height
      width: rect.width,
      height: rect.height,
      // Better scaling
      windowWidth: rect.width,
      windowHeight: rect.height,
      // Don't remove container immediately
      onclone: (clonedDoc) => {
        // Force Tailwind styles to apply in cloned document
        console.log('Cloned document ready, element height:', clonedDoc.getElementById(elementId)?.offsetHeight);
      }
    });

    console.log('=== Canvas Generated ===');
    console.log('Canvas size:', { width: canvas.width, height: canvas.height });

    const imgData = canvas.toDataURL('image/png', 1.0);
    console.log('Canvas data URL length:', imgData.length);

    // Debug: Show canvas preview in browser
    const previewWindow = window.open('', '_blank', 'width=800,height=1000');
    if (previewWindow) {
      previewWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Canvas Preview</title>
          <style>
            body { margin: 20px; font-family: sans-serif; }
            h2 { color: #333; }
            .info { margin: 10px 0; color: #666; }
            .canvas-container { border: 2px solid #ccc; display: inline-block; }
            img { display: block; }
          </style>
        </head>
        <body>
          <h2>HTML2Canvas Output Preview</h2>
          <p class="info">This shows what html2canvas captured from your invoice preview.</p>
          <p class="info">If this looks correct, the issue is with jsPDF. If this is blank/white, the issue is with html2canvas not capturing styles.</p>
          <p class="info"><strong>Canvas size:</strong> ${canvas.width} x ${canvas.height} pixels</p>
          <div class="canvas-container">
            <img src="${imgData}" alt="Canvas preview" style="max-width: 100%; height: auto;" />
          </div>
        </body>
        </html>
      `);
      previewWindow.document.close();
    } else {
      console.warn('Preview window blocked by popup blocker. Check the generated PDF instead.');
    }

    // 2. Initialize jsPDF (A4 size)
    // A4 dimensions in mm: 210 x 297
    const pdf = new jsPDF('p', 'mm', 'a4');

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    // 3. Calculate aspect ratio to fit image on page
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = imgWidth / imgHeight;

    // Determine dimensions in PDF
    const widthInPdf = pdfWidth;
    const heightInPdf = widthInPdf / ratio;

    // 4. Add image to PDF
    pdf.addImage(imgData, 'PNG', 0, 0, widthInPdf, heightInPdf, undefined, 'FAST');

    // 5. Save
    console.log('=== Saving PDF ===');
    console.log('File name:', fileName);
    console.log('PDF dimensions:', { width: pdfWidth, height: pdfHeight });
    pdf.save(`${fileName}.pdf`);

    console.log('=== PDF Generation Complete ===');
  } catch (error) {
    console.error('=== Error generating PDF ===');
    console.error('Error details:', error);
    alert(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};
