const Lowland = {
  // OH NO, IT'S ANOTHER JS FRAMEWORK!
  // Pretty much just reactive JSX for Web Components.
  // Inspired by Alpine.js.
  
  // Components are functions with the signature (props, state).
  // NO useState!
  
  FRAG: Symbol("Lowland.FRAG"),
  
  dom: {
    append(parent, child) {
      if (Array.isArray(child)) {
        child.forEach(c => this.append(parent, c));
      } else if (child instanceof Node) {
        parent.appendChild(child);
      } else if (child != null && child !== false) {
        parent.appendChild(
          document.createTextNode(String(child))
        );
      }
    }
  },
  
  e(tag, attr, ...children) {
    const e = tag != this.FRAG ? document.createElement(tag) : document.createDocumentFragment();
    if (tag != this.FRAG) {
      if (attr) {
        for (const [k, v] of Object.entries(attr)) {
          if (k.startsWith("on") && typeof v === "function") {
            e.addEventListener(k.slice(2).toLowerCase(), v);
          } else {
            e.setAttribute(k, v);
          }
        }
      }
    }
    for (const c of children) {
      this.dom.append(e, c);
    }
    return e;
  },
  
  create(component) {
    return class extends HTMLElement {
      constructor() {
        super();
        const self = this;
        
        this._attrs = {};
        
        this._state = new Proxy({}, {
          set(target, prop, value) {
            target[prop] = value;
            self.render();
            return true;
          }
        });
        
        this._observer = new MutationObserver((mutations) => {
          for (const m of mutations) {
            if (m.type === 'attributes') {
              this._attrs[m.attributeName] = this.getAttribute(m.attributeName);
              this.render();
            }
          }
        });
      }

      connectedCallback() {
        for (const attr of this.getAttributeNames()) {
          this._attrs[attr] = this.getAttribute(attr);
        }
        this._observer.observe(this, { attributes: true });
        this.render();
      }

      disconnectedCallback() {
        this._observer.disconnect();
      }
      
      render() {
        if (this._rendering) return;

        this._rendering = true;
        try {
          const el = component(this._attrs, this._state);
          this.replaceChildren(el);
        } finally {
          this._rendering = false;
        }
      }
    }
  }
};

export default Lowland;