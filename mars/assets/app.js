'use strict';
const MARS_ASSET_BASE = new URL('.', document.currentScript.src).href;

document.querySelectorAll('[data-comparison]').forEach(widget => {
  const stage = widget.querySelector('.compare-stage');
  const range = widget.querySelector('input[type=range]');
  const overlay = widget.querySelector('.compare-overlay');
  const base = widget.querySelector('.compare-base');
  const update = () => {
    stage.style.setProperty('--split', `${range.value}%`);
    range.setAttribute('aria-valuetext', `${range.value} percent SAM, ${100-range.value} percent MARS`);
  };
  range.setAttribute('aria-label', 'SAM versus MARS comparison position');
  range.addEventListener('input', update);
  update();
  widget.querySelectorAll('[data-sample]').forEach(button => {
    button.addEventListener('click', () => {
      const sample = button.dataset.sample;
      const version = `?v=${button.dataset.sampleVersion}`;
      overlay.src = `${MARS_ASSET_BASE}images/compare-${sample}-sam.webp${version}`;
      base.src = `${MARS_ASSET_BASE}images/compare-${sample}-mars.webp${version}`;
      overlay.alt = `SAM: ${button.textContent.trim()}, five positive points`;
      base.alt = `MARS: ${button.textContent.trim()}, identical five positive points`;
      widget.querySelector('[data-compare-dataset]').textContent = `${button.dataset.sampleDataset} · 5 positive points`;
      widget.querySelectorAll('[data-sample]').forEach(b => b.setAttribute('aria-pressed', String(b===button)));
    });
  });
});

document.querySelectorAll('[data-benchmark]').forEach(panel=> {
  function render(dataset) {
    const rows=window.MARS_RESULTS[dataset];
    panel.querySelector('[data-benchmark-title]').textContent=dataset;
    panel.querySelector('[data-table-caption]').textContent=`${dataset} · mIoU / mBIoU (%)`;
    panel.querySelector('[data-benchmark-body]').innerHTML=rows.map(row=> {
      const best=[Math.max(row[1],row[3],row[5]),Math.max(row[2],row[4],row[6])];
      const cells=row.slice(1).map((value,i)=>`<td class="${value===best[i%2]?'winner':''}">${value.toFixed(2)}</td>`).join('');
      return `<tr><th scope="row">${row[0]} ${row[0]===1?'point':'points'}</th>${cells}</tr>`;
    }).join('');
    panel.querySelectorAll('[data-dataset]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.dataset===dataset)));
  }
  panel.querySelectorAll('[data-dataset]').forEach(button=>button.addEventListener('click',()=>render(button.dataset.dataset)));
  render('HQSeg-44K');
});

document.querySelectorAll('[data-gallery]').forEach(gallery=>{
  gallery.querySelectorAll('[data-gallery-image]').forEach(button=>button.addEventListener('click',()=>{
    const name=button.dataset.galleryImage;
    const image=gallery.querySelector('[data-gallery-target]');
    image.src=`${MARS_ASSET_BASE}images/${name}.webp`;
    image.alt=button.dataset.galleryAlt || `${button.textContent.trim()} results: input, ground truth, SAM, HQ-SAM, MARS with five positive points`;
    gallery.querySelectorAll('[data-gallery-image]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  }));
});

const dialog=document.querySelector('.image-dialog');
document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>{
  const source=button.querySelector('img');
  dialog.querySelector('img').src=source.src;
  dialog.querySelector('img').alt=source.alt;
  dialog.querySelector('p').textContent=source.alt;
  dialog.showModal();
}));
dialog.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});

document.querySelectorAll('.copy-citation').forEach(button=>button.addEventListener('click',async()=>{
  const box=button.closest('.citation-box');
  const text=box.querySelector('code').textContent;
  try{
    if(navigator.clipboard && window.isSecureContext){await navigator.clipboard.writeText(text);}
    else{
      const field=document.createElement('textarea');field.value=text;
      field.style.position='fixed';field.style.left='-10000px';document.body.append(field);field.select();
      const copied=document.execCommand('copy');field.remove();if(!copied)throw new Error('Copy unavailable');button.focus();
    }
    box.querySelector('.copy-status').textContent='Citation copied.';
    button.textContent='Copied';
    setTimeout(()=>{button.textContent='Copy BibTeX';},2000);
  }catch{
    box.querySelector('.copy-status').textContent='Copy is unavailable here. Select the citation below to copy it manually.';
    const selection=getSelection(),range=document.createRange();range.selectNodeContents(box.querySelector('code'));selection.removeAllRanges();selection.addRange(range);
  }
}));
