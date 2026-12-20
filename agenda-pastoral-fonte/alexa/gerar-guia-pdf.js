// Gera o PDF "Agenda Pastoral na Alexa - guia de teste" a partir de guia-testadores.html.
// Rodar: node gerar-guia-pdf.js [saida.pdf]   (precisa do Playwright e do Google Chrome)
const path=require('path');
const pw=require(process.env.PLAYWRIGHT||'playwright');
(async()=>{const b=await pw.chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
 const p=await b.newPage();await p.goto('file://'+path.join(__dirname,'guia-testadores.html'));await p.waitForTimeout(300);
 const out=process.argv[2]||path.join(__dirname,'Agenda Pastoral na Alexa - guia de teste.pdf');
 await p.pdf({path:out,format:'A4',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:'<span></span>',
  footerTemplate:'<div style="width:100%;font-size:8pt;color:#6c6860;text-align:center;font-family:Arial">Página <span class="pageNumber"></span> de <span class="totalPages"></span></div>'});
 await b.close();console.log('PDF:',out)})();
