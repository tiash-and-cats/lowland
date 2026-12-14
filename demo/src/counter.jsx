import Lowland from "@tiash-and-cats/lowland";

class TodoList {
  constructor(props, ctx) {
    ctx.shadow();

    ctx.fields(this, {
      items: ctx.children.filter(c => c.tagName.toUpperCase() === "X-ITEM")
        .map(c => ({ text: c.textContent, checked: c.hasAttribute("checked") }))
    });

    this.input = <input placeholder="Title..." />;
  }

  addItem() {
    const input = this.input.value;
    
    if (!input.trim()) {
      alert("You must write something!");
      return;
    }

    this.items = [
      ...this.items,
      {
        text: input,
        checked: false
      }
    ];

    this.input.value = "";
    this.input.focus();
  }

  removeItem(index) {
    this.items = this.items.filter((_, i) => i !== index);
  }

  toggleItem(index) {
    this.items = this.items.map((item, i) =>
      i === index
        ? { ...item, checked: !item.checked }
        : item
    );
  }
  
  renderTodoListItem(item, index) {
    return (
      <li
        class={item.checked ? "checked" : ""}
        onclick={() => this.toggleItem(index)}
      >
        {item.text}

        <span
          class="close"
          onclick={e => {
            e.stopPropagation();
            this.removeItem(index);
          }}
        >
          ×
        </span>
      </li>
    );
  }

  render() {
    return (
      <>
        <style>
          {`          
            /* Include the padding and border in an element's total width and height */
            * {
              box-sizing: border-box;
            }

            /* Remove margins and padding from the list */
            ul {
              margin: 0;
              padding: 0;
            }

            /* Style the list items */
            ul li {
              cursor: pointer;
              position: relative;
              padding: 12px 8px 12px 40px;
              list-style-type: none;
              background: #eee;
              font-size: 18px;
              transition: 0.2s;
              
              /* make the list items unselectable */
              -webkit-user-select: none;
              -moz-user-select: none;
              -ms-user-select: none;
              user-select: none;
            }

            /* Set all odd list items to a different color (zebra-stripes) */
            ul li:nth-child(odd) {
              background: #f9f9f9;
            }

            /* Darker background-color on hover */
            ul li:hover {
              background: #ddd;
            }

            /* When clicked on, add a background color and strike out text */
            ul li.checked {
              background: #888;
              color: #fff;
              text-decoration: line-through;
            }

            /* Add a "checked" mark when clicked on */
            ul li.checked::before {
              content: '';
              position: absolute;
              border-color: #fff;
              border-style: solid;
              border-width: 0 2px 2px 0;
              top: 10px;
              left: 16px;
              transform: rotate(45deg);
              height: 15px;
              width: 7px;
            }

            /* Style the close button */
            .close {
              position: absolute;
              right: 0;
              top: 0;
              padding: 12px 16px 12px 16px;
            }

            .close:hover {
              background-color: #f44336;
              color: white;
            }

            /* Style the header */
            .header {
              background-color: #f44336;
              padding: 30px 40px;
              color: white;
              text-align: center;
            }

            /* Clear floats after the header */
            .header:after {
              content: "";
              display: table;
              clear: both;
            }

            /* Style the input */
            input {
              margin: 0;
              border: none;
              border-radius: 0;
              width: 75%;
              padding: 10px;
              float: left;
              font-size: 16px;
            }

            /* Style the "Add" button */
            .addBtn {
              padding: 10px;
              width: 25%;
              background: #d9d9d9;
              color: #555;
              float: left;
              text-align: center;
              font-size: 16px;
              cursor: pointer;
              transition: 0.3s;
              border: none;
            }

            .addBtn:hover {
              background-color: #bbb;
            }
          `}
        </style>

        <div class="header">
          <h2>An Authentic Lowland.js To-Do List&trade;</h2>

          <form onsubmit={(e) => { e.preventDefault(); this.addItem() }}>
            {this.input} <button class="addBtn">Add</button>
          </form>
        </div>

        <ul>
          {this.items.map(this.renderTodoListItem.bind(this))}
        </ul>
      </>
    );
  }
}

customElements.define("x-todo", Lowland.create(TodoList));

function GitHubUser(props, state, ctx) {
  ctx.once(() => {
    ctx.shadow();

    state.username = "tiash-and-cats";
    state.pat = "";

    state.usernameInput = (
      <input
        class="block"
        placeholder="GitHub username"
      />
    );

    state.usernameInput.value = state.username;
  });
  
  const getContent = () => ctx.await(
    "user", // key
    
    // callback to create promise
    () => {
      const headers = {};

      if (state.pat) {
        headers.Authorization =
          `Bearer ${state.pat}`;
      }

      return fetch(
        `https://api.github.com/users/${state.username}`,
        {
          cache: "no-store",
          headers
        }
      ).then(async res => [
        res,
        await res.json()
      ]);
    },
    
    // loading state
    <div class="container">
      <p><span class="loader"></span> Loading user...</p>
    </div>,
    
    // end state
    ([res, user]) => {        
      if (!res.ok) {
        if (user.message) throw new Error(`GitHub error: ${user.message}`);
        
        throw new Error(`GitHub gave an error code ${res.status} and we don't know why`);
      }
      
      return (
        <>
          <img src={user.avatar_url} alt="Avatar" style="width:100%" />
          <div class="container">
            <h4><b>{user.login}</b></h4> 
            <p>{user.bio}</p>
            
            <p>{refresh}</p>
            
            <hr />
            {usernameForm}
      
            <hr />
            {patForm}
          </div>
        </>
      );
    }
  );
  
  const refresh = (
    <button
      class="block"
      onclick={() => ctx.refresh("user") /* await the promise again */}
    >
      Refresh
    </button>
  );
  
  const savePat = (
    <button
      class="block"
      onclick={() => {
        state.pat = patInput.value;
        ctx.refresh("user");
      }}
    >
      Save PAT
    </button>
  );
  const patInput = (
    <input
      class="block"
      type="password"
      placeholder="super secret"
    />
  );
  const patForm = (
    <>
      <p>
        {!state.pat ? "Enter your PAT to get a higher rate limit (it's safe, read the source code):" : "Bad PAT? Re-enter it here."}
      </p>
      <p>{patInput}</p>
      <p>{savePat}</p>
    </>
  );
  
  const saveUsername = (
    <button
      class="block"
      onclick={() => {
        state.username =
          state.usernameInput.value.trim();

        ctx.refresh("user");
      }}
    >
      Load User
    </button>
  );
  
  const usernameForm = (
    <>
      <p>Load a user:</p>
      <p>{state.usernameInput}</p>
      <p>{saveUsername}</p>
    </>
  );
  
  let content;
  try {
    content = getContent();
  } catch (err) {
    content = <div class="container">
      <p style="color: red;">{err}</p>

      <p>{refresh}</p>

      <hr />
      {usernameForm}
    
      <hr />
      {patForm}
    </div>;
  }
  
  return (
    <>
      <style>
        {`
          * { box-sizing: border-box; }
          
          :host {
            font-family: sans-serif;
          }
        
          .card {
            box-shadow: 0 4px 8px 0 rgba(0,0,0,0.2);
            transition: 0.3s;
              width: 300px;
          }

          .card:hover {
            box-shadow: 0 8px 16px 0 rgba(0,0,0,0.2);
          }

          .container {
            padding: 2px 16px;
          }
          
          .block {
            display: block;
            width: 100%;
            padding: 14px 28px;
            font-size: 16px;
          }

          button.block {
            border: none;
            background-color: #04AA6D;
            color: white;
            text-align: center;
            cursor: pointer;
          }

          button.block:hover {
            background-color: #ddd;
            color: black;
          }
          
          .loader {
            display: inline-block;
            position: relative;
            top: 0.115em;
            border: 0.23em solid #e0e0e0;
            border-radius: 50%;
            border-top: 0.23em solid #3498db;
            width: 1em;
            aspect-ratio: 1;
            -webkit-animation: spin 2s linear infinite; /* Safari */
            animation: spin 2s linear infinite;
          }

          /* Safari */
          @-webkit-keyframes spin {
            0% { -webkit-transform: rotate(0deg); }
            100% { -webkit-transform: rotate(360deg); }
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
      
      <div class="card">{content}</div>
    </>
  );
}

customElements.define("gh-user", Lowland.create(GitHubUser));