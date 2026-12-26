const fs = require('fs');
const path = require('path');

const VIEWS = path.join(__dirname, 'views');

// Turns a piece of a page into plain text
function toText(html) {
    return html
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
}

function matchAll(html, regex) {
    return [...new Set([...html.matchAll(regex)].map((m) => toText(m[1])).filter(Boolean))];
}

// Name, introduction, pieces, tickets, opening hours and contacts of one museum or monument page
function describePage(folder, file) {
    const html = fs.readFileSync(path.join(VIEWS, folder, file), 'utf8');
    const intro = matchAll(html, /<h4>([\s\S]*?)<\/h4>/g).join(' ');
    const pieces = matchAll(html, /class="front"[^>]*>([\s\S]*?)<\/div>/g).join('; ');
    const start = html.indexOf('>', html.indexOf('id="Appointments"')) + 1;
    const visit = html.includes('id="Appointments"') ? toText(html.slice(start).replace(/<script[\s\S]*/, '')) : '';

    return [
        `## ${file.replace(/\s*\.html$/, '')} (${folder === 'Museums' ? 'museum' : 'monument'})`,
        intro,
        pieces && `Pieces shown: ${pieces}`,
        visit,
    ].filter(Boolean).join('\n');
}

// Read from the pages themselves, so the chatbot stays up to date when a page changes
function loadSiteInfo() {
    try {
        return ['Museums', 'Pages']
            .flatMap((folder) => fs.readdirSync(path.join(VIEWS, folder))
                .filter((file) => file.endsWith('.html'))
                .map((file) => describePage(folder, file)))
            .join('\n\n');
    } catch (err) {
        console.error('Could not read the pages for the chatbot:', err.message);
        return '';
    }
}

module.exports = loadSiteInfo();
