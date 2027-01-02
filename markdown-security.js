window.renderMarkdown = function (markdown) {
    const template = document.createElement('template');
    template.innerHTML = DOMPurify.sanitize(marked.parse(markdown), {
        ADD_TAGS: ['iframe'],
        ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder']
    });

    template.content.querySelectorAll('iframe').forEach(iframe => {
        try {
            const url = new URL(iframe.getAttribute('src'), window.location.href);
            const allowedHost = [
                'youtube.com',
                'www.youtube.com',
                'youtube-nocookie.com',
                'www.youtube-nocookie.com'
            ].includes(url.hostname);

            if (url.protocol !== 'https:' || !allowedHost || !/^\/embed\/[A-Za-z0-9_-]+$/.test(url.pathname)) {
                iframe.remove();
                return;
            }

            iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
            iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
            iframe.setAttribute('loading', 'lazy');
        } catch {
            iframe.remove();
        }
    });

    template.content.querySelectorAll('pre').forEach(pre => {
        if (pre.querySelector('.markdown-code-copy')) return;

        const code = pre.querySelector('code');
        if (!code) return;

        pre.classList.add('markdown-code-block');

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'markdown-code-copy';
        button.setAttribute('aria-label', 'Copia codice');
        button.setAttribute('title', 'Copia codice');
        button.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M8 7V4h12v12h-3V7H8zm-4 4h12v10H4V11zm2 2v6h8v-6H6z"/>
            </svg>
        `;
        pre.appendChild(button);
    });

    return template.innerHTML;
};

async function copyMarkdownCode(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();

    const copied = document.execCommand('copy');
    textarea.remove();
    if (!copied) throw new Error('Impossibile copiare il testo');
}

document.addEventListener('click', async event => {
    const button = event.target.closest('.markdown-code-copy');
    if (!button) return;

    const pre = button.closest('pre');
    const code = pre?.querySelector('code');
    if (!code) return;

    try {
        await copyMarkdownCode(code.textContent);
        if (event.detail > 0) button.blur();
        button.classList.add('copied');
        button.setAttribute('aria-label', 'Codice copiato');
        button.setAttribute('title', 'Codice copiato');
        window.setTimeout(() => {
            button.classList.remove('copied');
            button.setAttribute('aria-label', 'Copia codice');
            button.setAttribute('title', 'Copia codice');
        }, 1800);
    } catch {
        if (event.detail > 0) button.blur();
        button.classList.add('copy-error');
        button.setAttribute('aria-label', 'Errore nella copia');
        button.setAttribute('title', 'Errore nella copia');
        window.setTimeout(() => {
            button.classList.remove('copy-error');
            button.setAttribute('aria-label', 'Copia codice');
            button.setAttribute('title', 'Copia codice');
        }, 1800);
    }
});
