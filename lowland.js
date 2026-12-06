const Lowland = {
  // OH NO, IT'S ANOTHER JS FRAMEWORK!
  // Pretty much just reactive JSX for Web Components.
  // Inspired by Alpine.js.
  
  // Components are either functions with the signature (props, state, ctx)...
  // ...or classes with a constructor with signature (props, ctx) and a render() method.
  
  // Why class components? To prevent Functional Hell.
  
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
  
  NO_WARN_USE_WEIRD: false,
  
  e(tag, attr, ...children) {
    let e;
    if (typeof tag === "string") {
      e = document.createElement(tag);
    } else if (tag == this.FRAG) {
      e = document.createDocumentFragment();
    }
    if (tag !== this.FRAG) {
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
    const isClass =
      typeof component === "function" &&
      typeof component.prototype?.render === "function";
    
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
        
        this._cleanup = () => {};
        
        this._ctx = {
          element: this,
          
          get children() {
            return self._children;
          },
          
          once(fn) {
            if (isClass && !Lowland.NO_WARN_USE_WEIRD) console.warn(`\
Lowland.js: You probably shouldn't use ctx.once inside a class component.
  Class components can usually use the constructor instead.
  If this is intentional, please set Lowland.NO_WARN_USE_WEIRD to true.`);
            
            if (!self._initialized) {
              fn();
              self._initialized = true;
            }
          },
          
          cleanup(fn) {
            if (isClass && !Lowland.NO_WARN_USE_WEIRD) console.warn(`\
Lowland.js: You probably shouldn't use ctx.cleanup inside a class component.
  Class components can usually define the cleanup method instead.
  If this is intentional, please set Lowland.NO_WARN_USE_WEIRD to true.`);
            
            self._cleanup = fn;
          },
          
          shadow(mode = "open") {
            self._container = self.shadowRoot ?? self.attachShadow({ mode });
          },
          
          fields(obj, key, value) {
            if (!isClass && !Lowland.NO_WARN_USE_WEIRD) console.warn(`\
Lowland.js: You probably shouldn't use ctx.fields inside a function component.
  Function components can usually use state instead.
  If this is intentional, please set Lowland.NO_WARN_USE_WEIRD to true.`);

            if (typeof key === "object") {
              for (const [k, v] of Object.entries(key)) {
                this.fields(obj, k, v);
              }
              return;
            }

            let current = value;

            Object.defineProperty(obj, key, {
              get() {
                return current;
              },
              set(v) {
                current = v;
                self.render();
              },
              enumerable: true,
              configurable: true
            });
          }
        }
        
        this._initialized = false;
        this._container = this;
      }

      connectedCallback() {
        for (const attr of this.getAttributeNames()) {
          this._attrs[attr] = this.getAttribute(attr);
        }
        this._children = [...this.children];
        this._observer.observe(this, { attributes: true });
        
        if (isClass) {
          this._inst = new component(this._attrs, this._ctx);
          if (this._inst.cleanup) {
            this._cleanup = this._inst.cleanup.bind(this._inst);
          }
        }
        
        this.render();
      }

      disconnectedCallback() {
        this._observer.disconnect();
        this._cleanup();
      }
      
      render() {
        if (this._rendering) return;

        this._rendering = true;
        try {
          const el = !isClass ? component(this._attrs, this._state, this._ctx) : this._inst.render();
          
          this._container.replaceChildren(el);
        } finally {
          this._rendering = false;
        }
      }
    }
  }
};

export default Lowland;