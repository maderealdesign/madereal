const italyLogo = '<img loading="lazy" alt="" width="210" height="220" src="/menus-assets/assets/hero-menus/little-italy-logo.webp">';
const starters = ['Tomato soup', 'Cheesy garlic bread', 'Tomato garlic bread', 'Classic bruschetta'];

export const menuPrintArt = `
<figure class="me-print-art" data-print-art>
  <div class="mp-scene">
    <div class="mp-paper" aria-hidden="true">
      <div class="mp-sheet">
        ${italyLogo}
        <span class="mp-label">Food menu</span>
        <span class="mp-course">Starters</span>
        ${starters.map(name => `<div class="mp-item">${name}<i></i>£9.00</div>`).join('')}
      </div>
    </div>
    <div class="mp-device" aria-hidden="true">
      <div class="mp-screen">
        <div class="mp-status"><span>9:41</span><span></span></div>
        <img class="mp-home" src="/assets/hospitality/littleitaly-mobile.webp" width="390" height="844" alt="" loading="lazy">
        <img class="mp-dishes" src="/menus-assets/assets/menus/little-italy-mobile.webp" width="390" height="780" alt="" loading="lazy">
      </div>
    </div>
    <a class="mp-tent" href="https://littleitaly.madereal.uk/" aria-label="View the Little Italy menu">
      <span class="mp-front">
        ${italyLogo}
        <img class="mp-code" width="205" height="205" src="/menus-assets/assets/plain-v3/little-italy-qr.svg" alt="" loading="lazy">
        <span class="mp-label">Scan for menu</span>
      </span>
    </a>
  </div>
</figure>`;
