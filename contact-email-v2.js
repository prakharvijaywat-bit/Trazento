// Render contact addresses client-side without a crawlable Cloudflare email-protection link.
for (const node of document.querySelectorAll('[data-email-user][data-email-domain]')) {
  const email = node.dataset.emailUser + '@' + node.dataset.emailDomain;
  node.textContent = email;
  if (node.tagName === 'A') node.href = 'mailto:' + email;
}
