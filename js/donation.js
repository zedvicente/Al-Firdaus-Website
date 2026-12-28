document.addEventListener('DOMContentLoaded', () => {
  const copyText = async (value) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return;
    }

    // Fallback for browsers or previews without Clipboard API access.
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    field.style.pointerEvents = 'none';
    document.body.appendChild(field);
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);

    let copied = false;
    try {
      copied = document.execCommand('copy');
    } finally {
      field.remove();
    }
    if (!copied) throw new Error('Clipboard copy was blocked.');
  };

  document.querySelectorAll('.payment-card [data-copy]').forEach((button) => {
    let resetTimer;
    const originalLabel = button.textContent.trim();

    button.addEventListener('click', async () => {
      const value = button.dataset.copy || '';
      if (!value) return;

      try {
        await copyText(value);
        button.textContent = 'Copied!';
        button.classList.add('copy-success');

        // Remove any old confirmation text below the buttons.
        const card = button.closest('.payment-card');
        const message = card?.querySelector('[data-copy-message]');
        if (message) {
          message.textContent = '';
          message.hidden = true;
          message.style.display = 'none';
        }

        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          button.textContent = originalLabel;
          button.classList.remove('copy-success');
        }, 4000);
      } catch (error) {
        // No duplicate confirmation line; restore the button label on failure.
        button.textContent = originalLabel;
        button.classList.remove('copy-success');
      }
    });
  });
});
