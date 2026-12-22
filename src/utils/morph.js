/**
 * Minimal, SVG-safe in-place DOM morpher.
 * Preserves existing nodes so CSS transitions (rings, bars, water vessel, checkmarks),
 * scroll position, and focused inputs remain completely smooth without page flashes.
 */
function syncAttributes(fromEl, toEl) {
  const fromAttrs = fromEl.attributes;
  const toAttrs = toEl.attributes;

  // Remove old attributes
  for (let i = fromAttrs.length - 1; i >= 0; i--) {
    const name = fromAttrs[i].name;
    if (!toEl.hasAttribute(name)) {
      fromEl.removeAttribute(name);
    }
  }

  // Add/update new attributes
  for (let i = 0; i < toAttrs.length; i++) {
    const { name, value } = toAttrs[i];
    if (fromEl.getAttribute(name) !== value) {
      fromEl.setAttribute(name, value);
    }
  }
}

function syncFormState(fromEl, toEl) {
  const tag = fromEl.tagName;
  if (tag === 'INPUT') {
    const isFocused = document.activeElement === fromEl;
    if (fromEl.type === 'checkbox' || fromEl.type === 'radio') {
      fromEl.checked = toEl.checked;
    } else if (!isFocused && fromEl.value !== toEl.value) {
      fromEl.value = toEl.value;
    }
  } else if (tag === 'TEXTAREA') {
    const isFocused = document.activeElement === fromEl;
    if (!isFocused && fromEl.value !== toEl.value) {
      fromEl.value = toEl.value;
    }
  } else if (tag === 'SELECT') {
    if (fromEl.value !== toEl.value) {
      fromEl.value = toEl.value;
    }
  }
}

function morphNode(fromNode, toNode) {
  // Replace if node type or tag or SVG/HTML namespace differs
  if (
    fromNode.nodeType !== toNode.nodeType ||
    fromNode.nodeName !== toNode.nodeName ||
    fromNode.namespaceURI !== toNode.namespaceURI
  ) {
    fromNode.replaceWith(toNode.cloneNode(true));
    return;
  }

  // Text or comment node
  if (fromNode.nodeType === Node.TEXT_NODE || fromNode.nodeType === Node.COMMENT_NODE) {
    if (fromNode.nodeValue !== toNode.nodeValue) {
      fromNode.nodeValue = toNode.nodeValue;
    }
    return;
  }

  // Skip morphing focused textarea content so typing cursor never jumps
  if (fromNode.tagName === 'TEXTAREA' && document.activeElement === fromNode) {
    syncAttributes(fromNode, toNode);
    return;
  }

  syncAttributes(fromNode, toNode);
  syncFormState(fromNode, toNode);

  // Don't recurse inside textarea (value synced above)
  if (fromNode.tagName === 'TEXTAREA') return;

  // Match keyed children when possible, otherwise index-based morph
  const fromChildren = Array.from(fromNode.childNodes);
  const toChildren = Array.from(toNode.childNodes);
  const max = Math.max(fromChildren.length, toChildren.length);

  for (let i = 0; i < max; i++) {
    const f = fromChildren[i];
    const t = toChildren[i];
    if (!f && t) {
      fromNode.appendChild(t.cloneNode(true));
    } else if (f && !t) {
      f.remove();
    } else {
      morphNode(f, t);
    }
  }
}

export function morphChildren(container, html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const nextNodes = Array.from(tpl.content.childNodes);
  const curNodes = Array.from(container.childNodes);
  const max = Math.max(curNodes.length, nextNodes.length);

  for (let i = 0; i < max; i++) {
    const cur = curNodes[i];
    const nxt = nextNodes[i];
    if (!cur && nxt) {
      container.appendChild(nxt.cloneNode(true));
    } else if (cur && !nxt) {
      cur.remove();
    } else {
      morphNode(cur, nxt);
    }
  }
}

