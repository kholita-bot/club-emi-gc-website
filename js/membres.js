/* =====================================================================
   CHARGEMENT DYNAMIQUE DES MEMBRES (1ÈRE & 2ÈME ANNÉE) — bureau.html
   Source : data/membres.json
   ===================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const grid2a = document.getElementById('membres-2a-grid');
    const grid1a = document.getElementById('membres-1a-grid');
    const count2a = document.getElementById('membres-2a-count');
    const count1a = document.getElementById('membres-1a-count');

    if (!grid2a && !grid1a) return;

    const linkedinSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z"/></svg>`;

    const escapeHtml = str => String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const renderMemberCard = m => {
        const safeName = escapeHtml(m.nom);
        const safeCellule = escapeHtml(`Cellule ${m.cellule}`);
        const photoSrc = encodeURI(m.photo);

        const mediaHtml = m.linkedin
            ? `<a class="ed-portrait-link" href="${escapeHtml(m.linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="Profil LinkedIn de ${safeName}">
                   <img src="${photoSrc}" alt="${safeName} - ${safeCellule}" loading="lazy" decoding="async">
                   <span class="ed-portrait-overlay" aria-hidden="true">${linkedinSvg}</span>
               </a>`
            : `<img src="${photoSrc}" alt="${safeName} - ${safeCellule}" loading="lazy" decoding="async">`;

        const portraitClass = m.linkedin ? 'ed-portrait' : 'ed-portrait ed-shine';

        return `
            <article class="ed-member">
                <div class="${portraitClass}">
                    ${mediaHtml}
                </div>
                <span class="ed-member-role">${safeCellule}</span>
                <h3 class="ed-member-name">${safeName}</h3>
            </article>
        `;
    };

    const padCount = n => `${String(n).padStart(2, '0')} ${n > 1 ? 'membres' : 'membre'}`;

    fetch('data/membres.json')
        .then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        })
        .then(data => {
            const membres = Array.isArray(data.membres) ? data.membres : [];
            const deuxieme = membres.filter(m => Number(m.annee) === 2);
            const premiere = membres.filter(m => Number(m.annee) === 1);

            if (grid2a) {
                grid2a.innerHTML = deuxieme.map(renderMemberCard).join('');
            }
            if (count2a) {
                count2a.textContent = padCount(deuxieme.length);
            }
            if (grid1a) {
                grid1a.innerHTML = premiere.map(renderMemberCard).join('');
            }
            if (count1a) {
                count1a.textContent = padCount(premiere.length);
            }
        })
        .catch(() => {
            if (grid2a) grid2a.innerHTML = '<p class="mono-label">Impossible de charger data/membres.json.</p>';
            if (grid1a) grid1a.innerHTML = '<p class="mono-label">Impossible de charger data/membres.json.</p>';
        });
});
