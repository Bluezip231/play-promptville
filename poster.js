(() => {
  'use strict';
  const bake = window.PromptvilleBake;
  const images = new Map();
  function artwork(cupcakes) {
    const src = cupcakes ? bake.image.cupcakes : bake.image.pie;
    if (!images.has(src)) {
      const image = new Image();
      image.src = src;
      images.set(src, image);
    }
    return images.get(src);
  }
  async function draw(canvas, poster) {
    const pic = artwork(poster.cupcakes);
    await pic.decode();
    // Draw once at print resolution. Saving uses these very same pixels.
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const ink = bake.colors[poster.color], paper = '#fff0cf', teal = '#103f41';
    const size = poster.size ?? 1;
    const rect = (x,y,w,h,color) => { ctx.fillStyle = color; ctx.fillRect(x,y,w,h); };
    function line(text,y,font,color,maxWidth=1050) {
      ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text,W/2,y,maxWidth);
    }
    rect(0,0,W,H,paper);
    for (const [pad,weight] of [[22,9],[40,2]]) {
      ctx.strokeStyle=ink; ctx.lineWidth=weight;
      ctx.strokeRect(pad,pad,W-2*pad,H-2*pad);
    }
    line('R O S E ’ S   D I N E R',132,'bold 52px Arial',teal);
    for (const x of [100,892]) rect(x,128,208,4,ink);
    line('Bake Sale',307,'italic bold '+[182,222,264][size]+'px Georgia',ink,1070);
    const scale=Math.min(1080/pic.width,542/pic.height);
    const w=scale*pic.width,h=scale*pic.height;
    ctx.drawImage(pic,(W-w)/2,720-h/2,w,h);
    rect(60,1020,1080,150,ink);
    line(poster.day.toUpperCase()+'  •  '+bake.timeOf(poster),1100,
      'bold '+[63,78,93][size]+'px Georgia',paper,1000);
    line('In the park',1260,'italic bold '+[71,88,101][size]+'px Georgia',teal);
    line(poster.cupcakes ? 'Cherry pie, cookies & cupcakes' : 'Cherry pie & cookies',
      1380,'bold '+[48,56,64][size]+'px Georgia',ink);
    canvas.dataset.ready = 'true';

  }
  async function save(canvas, poster) {
    if (canvas.dataset.ready !== 'true') await draw(canvas, poster);
    const blob = await new Promise((resolve,reject) => canvas.toBlob(data => data ? resolve(data) : reject(Error('Image unavailable')), 'image/png'));
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'Roses-bake-sale.png'; document.body.append(link);
    link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  window.PromptvillePoster = { draw, save };
})();
