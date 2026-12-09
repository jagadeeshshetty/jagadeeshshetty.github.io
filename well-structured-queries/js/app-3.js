// The app: icons, SQL engine, lesson content, page shell and start-up (part 3 of 4).
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var no = {
  from: `customers`,
  join: { type: `left`, table: `orders`, on: [`orders.customer_id`, `customers.id`] },
  select: [`customers.name`, { as: `orders`, agg: `count`, of: `orders.id`, w: 64 }],
  groupBy: [`customers.name`],
};

var ro = `SELECT customers.name, COUNT(orders.id) AS orders
FROM customers
LEFT JOIN orders ON orders.customer_id = customers.id
GROUP BY customers.name;`;

var io = `customer_id int REFERENCES customers (id)`;

var ao = (e, t = `ok`) => `<span class="ui-toast tone-${t}">${t === `ok` ? `✓` : `!`} ${e}</span>`;

var oo = {
  id: `foreign-keys`,
  title: `Foreign keys & cascades`,
  ...z(!1),
  tables: [`customers`, `orders`],
  app: ({ db: e, opts: t }) => ({
    url: `shop.app/admin/customers`,
    title: `Customers`,
    subtitle: `${e.customers.rows.length} customers`,
    chips: [{ text: `All customers`, on: !0 }],
    ready: !0,
    error: !1,
    items: e.customers.rows.map((n) => {
      let r = e.orders.rows.filter((e) => e.customer_id === n.id).length;
      return {
        key: `c${n.id}`,
        avatar: L(n.name),
        tone: `a`,
        title: n.name,
        sub: r ? `${r} order${r === 1 ? `` : `s`}` : `no orders`,
        meta: `Delete`,
        warn: t.target === n.id,
      };
    }),
    dialog: t.dialog || null,
    footer: t.toast || null,
    status: t.status || ``,
  }),
  steps: [
    {
      title: `Orders are tied to a customer`,
      tag: `CONCEPT`,
      query: no,
      sql: `-- orders: ${io}
${ro}`,
      hl: [1],
      show: { links: [`fk`] },
      body: `<p>The admin page lists customers with a <b>Delete</b> button on each. Every order points at a customer through <code>customer_id</code>, and here that column is declared a <b>foreign key</b>: <code>REFERENCES customers (id)</code>.</p>
             <p>That makes each line a tether Postgres enforces. An order must always point at a customer who exists. Watch what that means when rows are added and removed at either end.</p>`,
    },
    {
      title: `An order for nobody is refused`,
      tag: `WATCH OUT`,
      ghosts: [
        {
          table: `orders`,
          id: `new`,
          values: { id: 109, customer_id: 9, total: 50 },
          state: `rejected`,
          from: `ui:dialog`,
          bad: [`customer_id`],
        },
      ],
      query: {
        from: `orders`,
        error: `insert or update on table "orders" violates foreign key constraint "orders_customer_id_fkey"`,
      },
      sql: `INSERT INTO orders (id, customer_id, total)
VALUES (109, 9, 50);`,
      hl: [2],
      ui: {
        dialog: {
          title: `New order`,
          text: `Customer #9 · $50`,
          error: `There is no customer #9.`,
          buttons: [`Cancel`, `Create`],
          tone: `warn`,
        },
        status: `insert refused`,
      },
      body: `<p>A bug in the checkout tries to save an order for customer 9. There is no customer 9, so the new row has nothing to tie itself to, and it bounces: <i>violates foreign key constraint "orders_customer_id_fkey"</i>.</p>
             <p>Without the constraint the row would be stored, and the order would belong to nobody: no name on the invoice, missing from every report that joins to customers.</p>`,
    },
    {
      title: `A customer with orders can’t go`,
      tag: `WATCH OUT`,
      query: {
        from: `customers`,
        error: `update or delete on table "customers" violates foreign key constraint "orders_customer_id_fkey" on table "orders"`,
      },
      sql: `DELETE FROM customers
WHERE id = 2;`,
      hl: [1, 2],
      shake: [`customers:2`],
      tether: { "customers:2": `hold` },
      ui: {
        target: 2,
        dialog: {
          title: `Delete Ben?`,
          text: `This can’t be undone.`,
          error: `Ben still has 2 orders, so he can’t be deleted.`,
          buttons: [`Cancel`, `Delete`],
        },
        status: `delete refused`,
      },
      body: `<p>Now the admin clicks <b>Delete</b> on Ben. Two orders are tied to him, and deleting him would leave them pointing at nothing. Postgres refuses, and the tethers hold him in place.</p>
             <p>By default a foreign key protects the parent as well as the child: you can’t remove a row that other rows still depend on. The page shows the refusal inside its confirm dialog.</p>`,
    },
    {
      title: `Nothing points at Dan`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.customers.rows = e.customers.rows.filter((e) => e.id !== 4);
      },
      query: no,
      sql: `DELETE FROM customers
WHERE id = 4;

${ro}`,
      hl: [1, 2],
      ui: { target: null, dialog: null, toast: ao(`Dan deleted`), status: `` },
      body: `<p>Dan has never ordered, so no tether holds him. The <code>DELETE</code> goes through, his row leaves the table, and the page reloads the list without him.</p>
             <p>The rule is only about dependants: a parent row can be deleted as long as nothing points at it.</p>`,
      callouts: [{ at: `customers:4`, text: `no orders, no tethers`, side: `l`, dx: -70, dy: 0, tone: `ok` }],
    },
    {
      title: `Choose to cascade`,
      tag: `PATTERN`,
      sql: `ALTER TABLE orders
  DROP CONSTRAINT orders_customer_id_fkey,
  ADD CONSTRAINT orders_customer_id_fkey
    FOREIGN KEY (customer_id) REFERENCES customers (id)
    ON DELETE CASCADE;`,
      hl: [5],
      tether: { "customers:2": `cascade` },
      ui: {
        target: 2,
        toast: null,
        dialog: {
          title: `Delete Ben?`,
          text: `This can’t be undone.`,
          note: `His 2 orders will be deleted too.`,
          buttons: [`Cancel`, `Delete`],
        },
      },
      body: `<p>Sometimes the children should simply go with their parent. <code>ON DELETE CASCADE</code> changes the rule: deleting a customer now deletes every order tied to them, in the same statement.</p>
             <p>The tethers stay, but they now pull instead of hold. The app can say so before anyone confirms. (Other choices: <code>ON DELETE SET NULL</code> keeps the orders and blanks their <code>customer_id</code>; <code>RESTRICT</code> is the refusal you just saw.)</p>`,
    },
    {
      title: `Delete pulls the orders along`,
      tag: `DB CHANGE`,
      apply: (e) => {
        ((e.customers.rows = e.customers.rows.filter((e) => e.id !== 2)),
          (e.orders.rows = e.orders.rows.filter((e) => e.customer_id !== 2)));
      },
      tether: { "customers:2": `cascade` },
      sql: `DELETE FROM customers
WHERE id = 2;
-- ON DELETE CASCADE also deletes orders 105 and 106

${ro}`,
      hl: [1, 2, 3],
      ui: { target: null, dialog: null, toast: ao(`Ben and his 2 orders deleted`) },
      body: `<p>The admin confirms. One <code>DELETE</code> on <code>customers</code> removes Ben, and the cascade follows his tethers to orders 105 and 106 and removes them too.</p>
             <p>No order is left pointing at nobody. Cascades are convenient and dangerous in equal measure: deleting one row can quietly delete thousands, so use them where the children truly mean nothing without the parent.</p>`,
    },
  ],
};

var so = `-- the cart page re-reads:
SELECT * FROM cart_items;`;

var co = (e, t, n) => `INSERT INTO cart_items (product, qty, price)
VALUES ('${e}', 1, ${t})
ON CONFLICT (product)
${n};`;

var lo = `DO UPDATE SET qty = cart_items.qty + EXCLUDED.qty`;

var uo = (e, t = `ok`) => `<span class="ui-toast tone-${t}">${t === `ok` ? `✓` : `!`} ${e}</span>`;

var fo = {
  id: `upsert`,
  title: `Upserts`,
  schema: {
    cart_items: {
      ...ct.schema.cart_items,
      columns: ct.schema.cart_items.columns.map((e) => (e.name === `product` ? { ...e, w: 132, tags: [`UNIQUE`] } : e)),
    },
  },
  db: ct.db,
  tables: [`cart_items`],
  app: ({ db: e, opts: t }) => {
    let n = t.product || { name: `Lamp`, price: 40 },
      r = e.cart_items.rows.reduce((e, t) => e + t.qty * t.price, 0);
    return {
      url: `shop.app/cart`,
      title: `Your cart`,
      subtitle: `${e.cart_items.rows.length} lines`,
      chips: [{ text: `Free shipping over $100`, on: r >= 100, icon: `package` }],
      ready: !0,
      error: !1,
      items: [
        {
          key: `add`,
          icon: dt[n.name] || `package`,
          tone: `c`,
          title: n.name,
          sub: `$${n.price} · in stock`,
          meta: `+ Add to cart`,
          warn: !!t.failed,
        },
        ...e.cart_items.rows.map((e) => ({
          key: `line${e.id}`,
          avatar: `${e.qty}×`,
          tone: `a`,
          title: e.product,
          sub: `${e.qty} × $${e.price}`,
          meta: `$${e.qty * e.price}`,
        })),
      ],
      footer: `<span>Total</span><b>$${r}</b><span class="pg-sp"></span>${t.toast || ``}`,
      status: t.status || ``,
    };
  },
  steps: [
    {
      title: `Add something that’s already there`,
      tag: `CONCEPT`,
      query: { from: `cart_items` },
      sql: `-- product text UNIQUE
${so}`,
      hl: [1],
      show: { states: !1 },
      body: `<p>The cart has one line per product, and <code>product</code> is <code>UNIQUE</code> so it stays that way. Now the shopper presses <b>Add to cart</b> on the lamp, which is already in the cart.</p>
             <p>What should happen is obvious to a person: the lamp line goes from 1 to 2. To the database, “add” sounds like <code>INSERT</code>. Let’s see where that goes.</p>`,
    },
    {
      title: `A plain INSERT collides`,
      tag: `WATCH OUT`,
      ghosts: [
        {
          table: `cart_items`,
          id: `try`,
          values: { product: `Lamp`, qty: 1, price: 40 },
          state: `rejected`,
          from: `ui:add`,
          bad: [`product`],
        },
      ],
      query: { from: `cart_items`, error: `duplicate key value violates unique constraint "cart_items_product_key"` },
      sql: `INSERT INTO cart_items (product, qty, price)
VALUES ('Lamp', 1, 40);`,
      hl: [2],
      focus: { rows: [`cart_items:1`] },
      ui: { failed: !0, toast: uo(`Couldn’t add the lamp`, `warn`), status: `insert refused` },
      body: `<p>The new row collides with the lamp line on the <code>UNIQUE</code> key and bounces off: <i>duplicate key value violates unique constraint</i>.</p>
             <p>The app could first <code>SELECT</code> to check whether the lamp is there, then choose <code>INSERT</code> or <code>UPDATE</code>. But between the check and the write, another tab can add the same lamp, and one of them fails anyway. The decision has to happen inside one statement.</p>`,
    },
    {
      title: `ON CONFLICT turns it into an update`,
      tag: `PATTERN`,
      apply: (e) => {
        e.cart_items.rows.find((e) => e.product === `Lamp`).qty += 1;
      },
      ghosts: [
        {
          table: `cart_items`,
          id: `try`,
          values: { product: `Lamp`, qty: 1, price: 40 },
          state: `merge`,
          from: `ui:add`,
          to: 1,
        },
      ],
      query: { from: `cart_items` },
      sql: `${co(`Lamp`, 40, lo)}

${so}`,
      hl: [3, 4],
      focus: { rows: [], cols: [`cart_items.qty`] },
      ui: { failed: !1, toast: uo(`Lamp × 2`), status: `` },
      body: `<p><code>ON CONFLICT (product)</code> says what to do if the new row hits that key. <code>DO UPDATE</code> turns the collision into an update of the row it hit: the incoming row flies in, merges, and the lamp’s quantity goes from 1 to 2.</p>
             <p><code>EXCLUDED</code> is the row you tried to insert, so <code>cart_items.qty + EXCLUDED.qty</code> adds the new quantity to the old one. This is an <b>upsert</b>: insert, or update if it’s already there, as one atomic step.</p>`,
      callouts: [{ at: `cart_items:1`, text: `qty 1 → 2`, side: `r`, dx: 60, dy: 0, tone: `ok` }],
    },
    {
      title: `No conflict, plain insert`,
      tag: `QUERY`,
      apply: (e) => {
        e.cart_items.rows.push({ id: 4, product: `Mug`, qty: 1, price: 12 });
      },
      insertFrom: `ui:add`,
      sql: `${co(`Mug`, 12, lo)}

${so}`,
      hl: [1, 2],
      focus: { cols: [] },
      ui: { product: { name: `Mug`, price: 12 }, toast: uo(`Mug added`) },
      body: `<p>The same statement, for a mug that isn’t in the cart yet. There’s nothing to collide with, so the <code>ON CONFLICT</code> part never fires and the row is simply inserted.</p>
             <p>So the app can send one statement for every <b>Add to cart</b> press, without knowing what’s already in the cart.</p>`,
      callouts: [{ at: `cart_items:4`, text: `new line`, side: `r`, dx: 60, dy: 0, tone: `ok` }],
    },
    {
      title: `DO NOTHING ignores repeats`,
      tag: `PATTERN`,
      ghosts: [
        {
          table: `cart_items`,
          id: `try2`,
          values: { product: `Mug`, qty: 1, price: 12 },
          state: `merge`,
          from: `ui:add`,
          to: 4,
        },
      ],
      sql: `${co(`Mug`, 12, `DO NOTHING`)}

${so}`,
      hl: [4],
      ui: { toast: uo(`Already in your cart`) },
      body: `<p>Some buttons should only ever count once, like a double-clicked “Add free gift”. <code>ON CONFLICT … DO NOTHING</code> lets the colliding row dissolve without changing anything, and without an error.</p>
             <p>The mug stays at 1. A retried request or an impatient double click can’t add it twice.</p>`,
    },
  ],
};

var po = { from: `accounts`, select: [`accounts.owner`, `accounts.balance`] };

var mo = (e) => `UPDATE accounts SET balance = balance - ${e} WHERE owner = 'Ava';`;

var ho = (e) => `UPDATE accounts SET balance = balance + ${e} WHERE owner = 'Ben';`;

var go = 700;

var _o = {
  id: `transactions`,
  title: `Transactions`,
  ...It,
  tables: [`accounts`],
  uiLayout: `kpi`,
  app: ({ rows: e, ready: t, opts: n }) => {
    let r = e.reduce((e, t) => e + t.get(`accounts.balance`), 0);
    return {
      url: `bank.app/accounts`,
      title: `Accounts`,
      subtitle: t ? n.subtitle || `What every other session sees` : ``,
      chips: [{ text: n.chip || `Transfer $100 · Ava → Ben`, on: !0 }],
      ready: t,
      items: [
        ...e.map((e) => ({
          key: e.key,
          title: `${e.get(`accounts.owner`)}’s account`,
          value: e.get(`accounts.balance`),
          fmt: { pre: `$` },
          sub: `balance`,
        })),
        {
          key: `total`,
          title: `Bank total`,
          value: r,
          fmt: { pre: `$` },
          sub: r === go ? `adds up` : `$${go - r} missing`,
          warn: r !== go,
        },
      ],
      footer: n.note ? `<span class="ui-toast tone-${n.noteTone || `ok`}">${n.note}</span>` : null,
      status: t ? n.status || `committed data only` : ``,
    };
  },
  steps: [
    {
      title: `A transfer is two updates`,
      tag: `CONCEPT`,
      query: po,
      sql: `-- move $100 from Ava to Ben
${mo(100)}
${ho(100)}`,
      hl: [2, 3],
      show: { states: !1 },
      ui: { note: `Ava wants to send Ben $100`, noteTone: `ok` },
      body: `<p>Ava sends Ben $100. In the database that’s two statements: take $100 off Ava’s balance, add $100 to Ben’s. The bank has $700 in total, and after the transfer it should still have $700.</p>
             <p>Each statement is safe on its own. The question is what happens <i>between</i> them.</p>`,
    },
    {
      title: `A crash in between`,
      tag: `WATCH OUT`,
      apply: (e) => {
        e.accounts.rows.find((e) => e.owner === `Ava`).balance = 400;
      },
      sql: `${mo(100)}
-- 💥 the server crashes here
${ho(100)}  -- never runs`,
      hl: [2],
      ui: { note: `$100 left Ava and never reached Ben`, noteTone: `warn` },
      body: `<p>The first update runs and is saved. Then the server crashes before the second one. Ava has lost $100, Ben never got it, and the bank now holds $600.</p>
             <p>Nothing failed in a way any single statement could notice. Both statements are fine; it’s the pair that has to happen completely or not at all.</p>`,
      callouts: [{ at: `accounts:2`, text: `never updated`, side: `r`, dx: 60, dy: 0, tone: `warn` }],
    },
    {
      title: `BEGIN: nothing is final yet`,
      tag: `PATTERN`,
      apply: (e) => {
        e.accounts.rows.find((e) => e.owner === `Ava`).balance = 500;
      },
      pending: { "accounts:1": { balance: 400 }, "accounts:2": { balance: 300 } },
      sql: `BEGIN;
${mo(100)}
${ho(100)}
-- not committed yet`,
      hl: [1],
      ui: { note: `Transfer in progress…`, noteTone: `ok`, status: `still sees $500 / $200` },
      body: `<p>Someone puts Ava’s $100 back by hand, and the transfer is retried properly. <code>BEGIN</code> starts a <b>transaction</b>: everything after it is one unit of work.</p>
             <p>Both updates have run, but they hang over the rows as ghosts. Only this transaction sees the new balances. The app, like every other session, still reads $500 and $200, and the bank still adds up.</p>`,
      callouts: [{ at: `accounts:1`, text: `uncommitted`, side: `r`, dx: 60, dy: 0, tone: `ok` }],
    },
    {
      title: `COMMIT: both land at once`,
      tag: `PATTERN`,
      apply: (e) => {
        ((e.accounts.rows.find((e) => e.owner === `Ava`).balance = 400),
          (e.accounts.rows.find((e) => e.owner === `Ben`).balance = 300));
      },
      sql: `BEGIN;
${mo(100)}
${ho(100)}
COMMIT;`,
      hl: [4],
      ui: { note: `Sent $100 to Ben`, status: `` },
      body: `<p><code>COMMIT</code> makes both changes real in the same instant. The ghosts become solid, and from now on every session sees $400 and $300.</p>
             <p>There is no moment where another session could see Ava debited but Ben not yet credited. The bank adds up before and after, and never anything in between.</p>`,
    },
    {
      title: `ROLLBACK: neither happens`,
      tag: `PATTERN`,
      pending: { "accounts:1": { balance: 350 }, "accounts:2": { balance: 350 } },
      pendingState: `discarded`,
      sql: `BEGIN;
${mo(50)}
${ho(50)}
-- Ben's account is frozen: cancel
ROLLBACK;`,
      hl: [5],
      ui: { chip: `Transfer $50 · Ava → Ben`, note: `Transfer cancelled, nothing moved`, noteTone: `warn` },
      body: `<p>A second transfer, $50 this time. Both updates run, then the app discovers Ben’s account is frozen and calls <code>ROLLBACK</code>.</p>
             <p>The ghosts dissolve. Neither update ever becomes visible: as far as everyone else can tell, the transfer was never attempted.</p>`,
    },
    {
      title: `A crash inside a transaction`,
      tag: `WATCH OUT`,
      pending: { "accounts:1": { balance: 300 } },
      pendingState: `discarded`,
      sql: `BEGIN;
${mo(100)}
-- 💥 the server crashes here
-- after the restart:
SELECT owner, balance FROM accounts;`,
      hl: [3],
      ui: { chip: `Transfer $100 · Ava → Ben`, note: `Transfer failed; no money moved`, noteTone: `warn` },
      body: `<p>Back to the crash, inside a transaction this time. Ava’s update runs, then the server dies before <code>COMMIT</code>.</p>
             <p>When Postgres restarts, any transaction that never committed is thrown away. Ava still has $400, Ben $300, and the bank still holds $700. Wrap statements that belong together in a transaction, and a crash can only ever leave all of them done or none.</p>`,
    },
  ],
};

var vo = [`Mia`, `Kai`, `Zoe`, `Ben`, `Lia`, `Oli`, `Ava`, `Rex`, `Dan`, `Pia`];

var V = `customers_email_idx`;

var yo = vo.map((e, t) => `customers:${t + 1}`);

var bo = (e) => vo.indexOf(e) + 1;

var xo = 110;

var So = (e) => ({ from: `customers`, where: (t) => t.get(`customers.email`) === e });

var Co = (e) => `SELECT * FROM customers
WHERE email = '${e}';`;

var wo = (e, t, { idx: n = !1, dur: r = 1100 } = {}) => ({
  kind: `slots`,
  title: `work per search`,
  slots: [
    {
      id: `read`,
      text: n ? `entries + rows read` : `rows read`,
      count: e,
      label: String(e),
      countDur: r,
      tone: n ? `b` : `c`,
    },
    {
      id: `big`,
      text: `with 1M customers`,
      count: t,
      label: t.toLocaleString(`en-US`),
      sep: !0,
      countDur: r,
      tone: n ? `b` : `c`,
    },
  ],
  tokens: [],
});

function To(e) {
  let t = vo
      .map((e, t) => ({ id: t + 1, email: `${e.toLowerCase()}@mail.com` }))
      .sort((e, t) => (e.email < t.email ? -1 : 1)),
    n = [],
    r = 0,
    i = t.length - 1;
  for (; r <= i;) {
    let a = (r + i) >> 1;
    if ((n.push(t[a].id), t[a].email === e)) break;
    t[a].email < e ? (r = a + 1) : (i = a - 1);
  }
  return n;
}

var Eo = (e) => {
  let t = To(`${e.toLowerCase()}@mail.com`),
    n = 260 + t.length * 300;
  return {
    scan: [
      { table: V, rows: t.map((e) => `${V}:${e}`), found: [`${V}:${bo(e)}`], stagger: 300 },
      { table: `customers`, rows: [`customers:${bo(e)}`], found: [`customers:${bo(e)}`], start: n + 300, cursor: !1 },
    ],
    pointers: { index: V, rows: [bo(e)], delay: n + 100 },
    aside: wo(t.length + 1, 21, { idx: !0, dur: n }),
  };
};

var Do = {
  id: `index-basics`,
  title: `How an index works`,
  schema: {
    customers: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 56 },
        { name: `email`, w: 120 },
      ],
    },
    [V]: {
      tone: `c`,
      icon: `sort`,
      columns: [
        { name: `email`, w: 120 },
        { name: `row`, w: 46 },
      ],
    },
  },
  db: { customers: { rows: vo.map((e, t) => ({ id: t + 1, name: e, email: `${e.toLowerCase()}@mail.com` })) } },
  indexes: { [V]: { table: `customers`, cols: [`email`] } },
  tables: [`customers`, V],
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/customers`,
    title: `Find a customer`,
    subtitle: n.subtitle || `Search by email`,
    chips: [],
    ready: t,
    items: [
      { key: `q`, input: !0, title: n.q || ``, meta: n.time, slow: !!n.slow },
      ...e.map((e) => ({
        key: e.key,
        avatar: L(e.get(`customers.name`)),
        tone: `a`,
        title: e.get(`customers.name`),
        sub: e.get(`customers.email`),
        meta: `#${e.get(`customers.id`)}`,
      })),
    ],
    status: t ? (e.length ? `1 customer found` : `no match`) : ``,
  }),
  steps: [
    {
      title: `Find one customer`,
      tag: `CONCEPT`,
      query: So(`rex@mail.com`),
      sql: Co(`rex@mail.com`),
      hl: [2],
      tableOrder: [`customers`],
      show: { states: !1 },
      scan: { table: `customers`, rows: yo, found: [`customers:8`], stagger: xo },
      aside: wo(10, 1e6),
      ui: { q: `rex@mail.com`, time: `≈ 300 ms at 1M`, slow: !0 },
      body: `<p>Support types an email into the admin search. Without any help, the database has one way to answer: start at the first row and read every row, checking each email. That’s a <b>sequential scan</b>.</p>
             <p>Rex is row 8, but the scan can’t stop there: as far as Postgres knows, another row might have the same email. Ten rows is nothing. With a million customers it’s a million rows read for every search.</p>`,
    },
    {
      title: `A miss costs just as much`,
      tag: `WATCH OUT`,
      query: So(`sam@mail.com`),
      sql: Co(`sam@mail.com`),
      scan: { table: `customers`, rows: yo, found: [], stagger: xo },
      ui: { q: `sam@mail.com` },
      body: `<p>Search for someone who isn’t there and the scan still reads every row, all the way to the end, to be sure.</p>
             <p>Most searches in a real app are like these: one row wanted out of many. Reading all of them is the slowest possible way to find one.</p>`,
    },
    {
      title: `CREATE INDEX: a sorted copy`,
      tag: `DB CHANGE`,
      tableOrder: [`customers`, V],
      query: So(`rex@mail.com`),
      copied: Object.fromEntries(vo.map((e, t) => [`${V}:${t + 1}`, `customers:${t + 1}`])),
      pointers: { index: V, rows: `all`, delay: 1500 },
      aside: null,
      sql: `CREATE INDEX ${V}
  ON customers (email);`,
      hl: [1, 2],
      ui: { q: `rex@mail.com`, time: `` },
      body: `<p><code>CREATE INDEX</code> builds a second structure next to the table: every email, <b>sorted</b>, each with a pointer to the row it came from. The table itself doesn’t change.</p>
             <p>Sorted is the whole trick. In a sorted list you never have to read everything: you can jump to the middle and tell at once which half your email is in.</p>`,
    },
    {
      title: `Jump straight to the row`,
      tag: `QUERY`,
      ...Eo(`Rex`),
      sql: `${Co(`rex@mail.com`)}
-- uses ${V}`,
      hl: [2, 3],
      ui: { q: `rex@mail.com`, time: `≈ 0.1 ms at 1M`, slow: !1 },
      body: `<p>The same search again. Now Postgres looks in the index: the middle entry is <code>lia@</code>, too early, so it jumps into the second half; then <code>pia@</code>, still early; then <code>rex@</code>. Three looks.</p>
             <p>The entry’s pointer leads straight to row 8. The other nine rows are never touched.</p>`,
    },
    {
      title: `Why it stays fast`,
      tag: `CONCEPT`,
      ...Eo(`Ava`),
      query: So(`ava@mail.com`),
      sql: `${Co(`ava@mail.com`)}
-- uses ${V}`,
      ui: { q: `ava@mail.com` },
      body: `<p>Every look halves what’s left. Ten entries take at most four looks; a thousand take ten; a million take twenty. Doubling the table adds just one more step.</p>
             <p>That’s why an index turns a search that reads a million rows into one that reads about twenty entries and one row. Real indexes are trees rather than one long list, which is the next lesson, but the halving is the same idea.</p>`,
    },
  ],
};

var Oo = [`Ava`, `Ben`, `Cleo`, `Dan`];

var ko = [40, 120, 75, 45, 60, 35, 90, 25, 110, 55, 70, 30, 85, 65, 20, 95, 50, 80];

var Ao = ko.map((e, t) => 101 + t);

var jo = (e, t = ``) => `SELECT * FROM orders
WHERE ${e}${t};`;

var Mo = (e, t) => ({
  kind: `slots`,
  title: `work per lookup`,
  slots: [
    { id: `read`, text: `index nodes read`, count: e, label: String(e), countDur: t, tone: `b` },
    { id: `deep`, text: `levels at 1M orders`, count: 3, label: `3`, tone: `b` },
  ],
  tokens: [],
});

var No = {
  id: `btrees`,
  title: `B-trees`,
  schema: {
    orders: {
      tone: `b`,
      columns: [
        { name: `id`, w: 46 },
        { name: `customer`, w: 74 },
        { name: `total`, w: 52 },
      ],
    },
  },
  db: { orders: { rows: Ao.map((e, t) => ({ id: e, customer: Oo[t % 4], total: ko[t] })) } },
  tables: [`orders`],
  btree: { name: `orders_pkey`, label: `orders_pkey`, count: `18 keys`, keys: Ao, leaf: 3, fanout: 3, kw: 40 },
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/orders`,
    title: `Orders`,
    subtitle: n.subtitle || `Look up by order number`,
    chips: [],
    ready: t,
    items: [
      { key: `q`, input: !0, title: n.q || ``, meta: n.time },
      ...e.map((e) => ({
        key: e.key,
        avatar: L(e.get(`orders.customer`)),
        tone: `b`,
        title: `Order ${e.get(`orders.id`)}`,
        sub: e.get(`orders.customer`),
        meta: `$${e.get(`orders.total`)}`,
      })),
    ],
    status: t ? `${e.length} order${e.length === 1 ? `` : `s`}` : `waiting for a lookup`,
  }),
  steps: [
    {
      title: `An index is a tree`,
      tag: `CONCEPT`,
      query: null,
      tableOrder: [],
      sql: `-- created with the table:
-- id int PRIMARY KEY  →  index orders_pkey`,
      hl: [2],
      ui: { q: `` },
      body: `<p>Last lesson’s index was one sorted list. Real indexes are <b>B-trees</b>: the sorted keys sit at the bottom, in small blocks called <b>leaves</b>, and a few levels of signposts above them say which way to go.</p>
             <p>The root says “below 110, go left”. The next level splits again, and each leaf holds a handful of order numbers with pointers to their rows. The leaves are also chained left to right, in key order.</p>`,
    },
    {
      title: `Three hops to one key`,
      tag: `QUERY`,
      query: { from: `orders`, where: (e) => e.get(`orders.id`) === 114 },
      sql: jo(`id = 114`),
      hl: [2],
      bt: { find: 114 },
      aside: Mo(3, 900),
      ui: { q: `order 114`, time: `3 hops` },
      body: `<p>Looking up order 114 starts at the root: 114 is past 110, so go right. At the next node it’s between 113 and 116, so take the middle branch. That leaf holds 113, 114 and 115, and 114 is there.</p>
             <p>One node per level, top to bottom: three reads, whatever the table’s size. A real node holds hundreds of keys, not two, so three or four levels are enough for millions of rows.</p>`,
    },
    {
      title: `A range walks along the leaves`,
      tag: `QUERY`,
      query: { from: `orders`, where: (e) => e.get(`orders.id`) >= 108 && e.get(`orders.id`) <= 113 },
      sql: jo(`id BETWEEN 108 AND 113`),
      hl: [2],
      bt: { range: [108, 113] },
      aside: Mo(5, 1500),
      ui: { q: `orders 108 – 113`, time: `5 nodes` },
      body: `<p>For a range, the tree is used once: descend to where 108 would be, then stop descending and walk right along the chained leaves, reading keys until one passes 113.</p>
             <p>Two short hops sideways pick up the rest of the range. The leaves being sorted and linked is what makes <code>BETWEEN</code>, <code>&lt;</code> and <code>&gt;</code> cheap.</p>`,
    },
    {
      title: `Sorted for free`,
      tag: `PATTERN`,
      query: { from: `orders`, orderBy: [{ col: `orders.id`, dir: `desc` }], limit: 3 },
      sql: `SELECT * FROM orders
ORDER BY id DESC
LIMIT 3;`,
      hl: [2, 3],
      bt: { range: [116, 118] },
      aside: Mo(3, 900),
      ui: { q: `latest 3 orders`, time: `3 hops` },
      body: `<p>The latest three orders: <code>ORDER BY id DESC LIMIT 3</code>. Without an index, Postgres would read every row and sort them all to keep three.</p>
             <p>With one, the keys are already in order: go down the right edge of the tree to the last leaf and read backwards. Three rows read, no sort at all.</p>`,
    },
  ],
};

var Po = [
  [`Print`, `Art`, 25],
  [`Frame`, `Art`, 40],
  [`Canvas`, `Art`, 90],
  [`Easel`, `Art`, 120],
  [`Pillow`, `Bed`, 30],
  [`Sheet`, `Bed`, 55],
  [`Duvet`, `Bed`, 85],
  [`Quilt`, `Bed`, 110],
  [`Pen`, `Desk`, 5],
  [`Tray`, `Desk`, 20],
  [`Light`, `Desk`, 45],
  [`Chair`, `Desk`, 150],
];

var Fo = Po.map(([, e, t]) => [e, t]);

var Io = (e, t, n) => ({
  kind: `slots`,
  title: `work per search`,
  slots: [
    { id: `nodes`, text: `index nodes read`, count: e, label: String(e), countDur: n, tone: e > 4 ? `c` : `b` },
    { id: `entries`, text: `entries checked`, count: t, label: String(t), countDur: n, tone: e > 4 ? `c` : `b` },
  ],
  tokens: [],
});

var Lo = (e) => `SELECT name, category, price
FROM products
WHERE ${e};`;

var Ro = {
  id: `composite-index`,
  title: `Composite indexes`,
  schema: {
    products: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 66 },
        { name: `category`, w: 76 },
        { name: `price`, w: 52 },
      ],
    },
  },
  db: { products: { rows: Po.map(([e, t, n], r) => ({ id: r + 1, name: e, category: t, price: n })) } },
  tables: [`products`],
  btree: {
    name: `products_category_price_idx`,
    label: `idx (category, price)`,
    count: `12 keys`,
    keys: Fo,
    leaf: 3,
    fanout: 2,
    kw: 62,
    fmt: (e) => `${e[0]}·${e[1]}`,
  },
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/products` + (n.qs || ``),
    title: `Products`,
    subtitle: n.subtitle || ``,
    chips: (n.chips || []).map((e) => ({ text: e, on: !0, icon: `filter` })),
    ready: t,
    items: e.map((e) => ({
      key: e.key,
      icon: `package`,
      tone: `a`,
      title: e.get(`products.name`),
      sub: e.get(`products.category`),
      meta: `$${e.get(`products.price`)}`,
    })),
    status: t ? `${e.length} products` : ``,
  }),
  steps: [
    {
      title: `One index, two columns`,
      tag: `CONCEPT`,
      query: null,
      tableOrder: [],
      sql: `CREATE INDEX products_category_price_idx
  ON products (category, price);`,
      hl: [2],
      body: `<p>The product page filters by category, and often by price within it. One index can cover both: <code>(category, price)</code>. Its keys are pairs, sorted by category first and by price only within the same category.</p>
             <p>It’s a phone book: sorted by last name, then by first name. Read along the leaves and all the Art is together, cheapest first, then all the Bed, then all the Desk.</p>`,
    },
    {
      title: `The first column: a short walk`,
      tag: `QUERY`,
      query: {
        from: `products`,
        where: (e) => e.get(`products.category`) === `Bed`,
        select: [`products.name`, `products.category`, `products.price`],
      },
      sql: Lo(`category = 'Bed'`),
      hl: [3],
      bt: {
        range: [
          [`Bed`, -1 / 0],
          [`Bed`, 1 / 0],
        ],
      },
      aside: Io(4, 6, 1300),
      ui: { chips: [`Bed`], qs: `?category=bed`, subtitle: `Bed` },
      body: `<p>Everything in Bed sits in one stretch of leaves. Postgres descends to where Bed begins and walks right until the category changes.</p>
             <p>This works for exactly the same reason a single-column index would: the first column alone is perfectly sorted.</p>`,
    },
    {
      title: `Both columns: even shorter`,
      tag: `QUERY`,
      query: {
        from: `products`,
        where: (e) => e.get(`products.category`) === `Bed` && e.get(`products.price`) < 60,
        select: [`products.name`, `products.category`, `products.price`],
      },
      sql: Lo(`category = 'Bed'
  AND price < 60`),
      hl: [3, 4],
      bt: {
        range: [
          [`Bed`, -1 / 0],
          [`Bed`, 59.99],
        ],
      },
      aside: Io(3, 3, 900),
      ui: { chips: [`Bed`, `Under $60`], qs: `?category=bed&max=60`, subtitle: `Bed under $60` },
      body: `<p>Add a price limit and the range gets narrower. Within Bed the prices are sorted too, so the walk stops at the first one that’s $60 or more.</p>
             <p>An equality on the first column, then a range on the second: that’s the shape a composite index serves best.</p>`,
    },
    {
      title: `The second column alone can’t use it`,
      tag: `WATCH OUT`,
      query: {
        from: `products`,
        where: (e) => e.get(`products.price`) < 50,
        select: [`products.name`, `products.category`, `products.price`],
      },
      sql: Lo(`price < 50`),
      hl: [3],
      bt: { scan: !0, match: (e) => e[1] < 50, stagger: 260 },
      aside: Io(4, 12, 1100),
      ui: { chips: [`Under $50`], qs: `?max=50`, subtitle: `Everything under $50` },
      body: `<p>Now filter on price alone. Cheap things are scattered: a few at the start of Art, one in Bed, three at the start of Desk. The tree’s signposts are about categories, so there is nothing to descend by.</p>
             <p>The only way to use the index is to read every leaf, which is no better than scanning the table. This is the <b>leftmost-prefix rule</b>: an index on <code>(a, b)</code> helps with <code>a</code>, or <code>a</code> and <code>b</code>, but not <code>b</code> on its own. A price search needs its own index on <code>(price)</code>.</p>`,
    },
  ],
};

var zo = `products_name_idx`;

var H = `products_price_idx`;

var Bo = [
  [`Lamp`, 40],
  [`Desk`, 120],
  [`Chair`, 75],
  [`Mug`, 12],
  [`Rug`, 60],
  [`Shelf`, 90],
  [`Vase`, 35],
  [`Stool`, 45],
];

var Vo = (e, t) => ({
  tone: `c`,
  icon: `sort`,
  columns: [
    { name: e, w: t },
    { name: `row`, w: 42 },
  ],
});

var Ho = { from: `products` };

var Uo = `-- the admin list re-reads:
SELECT * FROM products;`;

var Wo = (e, t) => ({ kind: `slots`, title: e, slots: t.map((e) => ({ ...e, label: String(e.count) })), tokens: [] });

var Go = {
  id: `index-cost`,
  title: `The cost of indexes`,
  schema: {
    products: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 60 },
        { name: `price`, w: 52 },
      ],
    },
    [zo]: Vo(`name`, 60),
    [H]: Vo(`price`, 52),
  },
  db: { products: { rows: Bo.map(([e, t], n) => ({ id: n + 1, name: e, price: t })) } },
  indexes: { [zo]: { table: `products`, cols: [`name`] }, [H]: { table: `products`, cols: [`price`] } },
  tables: [zo, `products`, H],
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/products` + (n.qs || ``),
    title: `Products`,
    subtitle: n.subtitle || `Admin`,
    chips: [],
    ready: t,
    items: [
      ...(n.q ? [{ key: `q`, input: !0, title: n.q, meta: n.time }] : []),
      ...e.map((e) => ({
        key: e.key,
        icon: dt[e.get(`products.name`)] || `package`,
        tone: `a`,
        title: e.get(`products.name`),
        sub: `#${e.get(`products.id`)}`,
        meta: `$${e.get(`products.price`)}`,
      })),
    ],
    status: t ? `${e.length} products` : ``,
  }),
  steps: [
    {
      title: `Every index is another copy`,
      tag: `CONCEPT`,
      query: Ho,
      sql: `CREATE INDEX ${zo} ON products (name);
CREATE INDEX ${H} ON products (price);`,
      hl: [1, 2],
      show: { states: !1 },
      pointers: { index: H, rows: `all`, delay: 500 },
      aside: Wo(`to keep in step`, [{ id: `n`, text: `structures holding each row`, count: 3, tone: `c` }]),
      body: `<p>The admin wants products searchable by name and filterable by price, so the table has two indexes. Each one is a sorted copy of a column, with a pointer back to the row.</p>
             <p>Reads get faster. But every copy has to stay exactly in step with the table, on every change, forever. That’s the price.</p>`,
    },
    {
      title: `One INSERT, three writes`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.products.rows.push({ id: 9, name: `Bowl`, price: 18 });
      },
      copied: { [`${zo}:9`]: `products:9`, [`${H}:9`]: `products:9` },
      pointers: null,
      sql: `INSERT INTO products (id, name, price)
VALUES (9, 'Bowl', 18);

${Uo}`,
      hl: [1, 2],
      aside: Wo(`cost of one INSERT`, [
        { id: `w`, text: `writes`, count: 3, tone: `c` },
        { id: `w5`, text: `with 5 indexes`, count: 6, tone: `c` },
      ]),
      body: `<p>Adding one product means writing the row, then slotting an entry into <i>each</i> index at its sorted place: Bowl goes first by name, and second by price.</p>
             <p>One <code>INSERT</code>, three writes. A table with five indexes pays six. On a table that’s written much more than it’s read, like a log, every index slows down every write.</p>`,
      callouts: [{ at: `products:9`, text: `one row…`, side: `l`, dx: -60, dy: 0, tone: `ok` }],
    },
    {
      title: `An UPDATE can move entries`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.products.rows.find((e) => e.name === `Lamp`).price = 95;
      },
      sql: `UPDATE products SET price = 95
WHERE name = 'Lamp';

${Uo}`,
      hl: [1, 2],
      focus: { cols: [`products.price`] },
      aside: Wo(`cost of this UPDATE`, [{ id: `w`, text: `writes`, count: 2, tone: `c` }]),
      body: `<p>The lamp goes up to $95. The row changes, and its entry in the price index has to move from between $35 and $45 to after $90, to keep the index sorted.</p>
             <p>The name index doesn’t care: the lamp’s name didn’t change. So this update costs two writes. Updating a column that many indexes include costs more.</p>`,
    },
    {
      title: `Most rows match: skip the index`,
      tag: `WATCH OUT`,
      query: { from: `products`, where: (e) => e.get(`products.price`) > 15 },
      sql: `SELECT * FROM products
WHERE price > 15;
-- planner: Seq Scan on products`,
      hl: [2, 3],
      focus: { cols: [] },
      scan: { table: `products`, rows: Bo.map((e, t) => `products:${t + 1}`).concat(`products:9`), stagger: 100 },
      aside: Wo(`two ways to answer`, [
        { id: `seq`, text: `scan: rows read in order`, count: 9, tone: `b`, countDur: 900 },
        { id: `idx`, text: `index: entries + jumps`, count: 17, tone: `c`, countDur: 900 },
      ]),
      ui: { q: `price > 15`, time: `scan`, subtitle: `Filtered`, qs: `?min=15` },
      body: `<p>A filter for everything over $15 matches eight of the nine products. Using the price index would mean reading eight entries and then jumping to eight rows scattered around the table.</p>
             <p>Reading the whole table in order is cheaper, so Postgres’s planner ignores the index and scans. An index helps when it narrows things down a lot; when most rows match, it’s just extra work.</p>`,
    },
    {
      title: `Few rows match: use it`,
      tag: `PATTERN`,
      query: { from: `products`, where: (e) => e.get(`products.price`) > 100 },
      sql: `SELECT * FROM products
WHERE price > 100;
-- planner: Index Scan using ${H}`,
      hl: [2, 3],
      scan: [
        { table: H, rows: [`${H}:2`], found: [`${H}:2`], stagger: 250 },
        { table: `products`, rows: [`products:2`], found: [`products:2`], start: 900, cursor: !1 },
      ],
      pointers: { index: H, rows: [2], delay: 650 },
      aside: Wo(`two ways to answer`, [
        { id: `seq`, text: `scan: rows read in order`, count: 9, tone: `c`, countDur: 600 },
        { id: `idx`, text: `index: entries + jumps`, count: 2, tone: `b`, countDur: 600 },
      ]),
      ui: { q: `price > 100`, time: `index`, qs: `?min=100` },
      body: `<p>Over $100, only the desk matches. Now the index wins easily: go to the end of the price index, read one entry, follow one pointer.</p>
             <p>The planner makes this choice for every query, from statistics about how values are spread. Same table, same index, different filters, different plans. The last lesson shows how to see which one it picked.</p>`,
    },
  ],
};

var Ko = z(!0);

var qo = `2026-04-01`;

var Jo = {
  from: `orders`,
  join: { type: `inner`, table: `customers`, on: [`orders.customer_id`, `customers.id`] },
  where: (e) => e.get(`orders.placed_at`) >= qo,
  select: [`customers.name`, { as: `spent`, agg: `sum`, of: `orders.total`, w: 64 }],
  groupBy: [`customers.name`],
  orderBy: [{ col: `spent`, dir: `desc` }],
  limit: 10,
};

var Yo = `SELECT customers.name, SUM(orders.total) AS spent
FROM orders
JOIN customers ON customers.id = orders.customer_id
WHERE orders.placed_at >= '${qo}'
GROUP BY customers.name
ORDER BY spent DESC
LIMIT 10;`;

var Xo = ({ analyze: e = !1, indexed: t = !1 } = {}) => {
  let n = (t) => (e ? t : void 0),
    r = t
      ? {
          id: `orders`,
          label: `Index Scan on orders`,
          sub: `using orders_placed_at_idx`,
          rows: `38,500 rows`,
          ms: n(48),
          fixed: e,
        }
      : {
          id: `orders`,
          label: `Seq Scan on orders`,
          sub: `Filter: placed_at >= '${qo}'`,
          rows: e ? `38,500 of 2M` : `38,500 rows`,
          ms: n(1710),
          slow: e,
        },
    i = [
      { id: `limit`, label: `Limit`, sub: `10 rows`, rows: `10 rows`, ms: n(0.1), msLabel: `0.1 ms`, depth: 0 },
      { id: `sort`, label: `Sort`, sub: `spent DESC`, rows: `2,140 rows`, ms: n(12), depth: 1 },
      { id: `agg`, label: `HashAggregate`, sub: `Group by customers.name`, rows: `2,140 rows`, ms: n(60), depth: 2 },
      {
        id: `join`,
        label: `Hash Join`,
        sub: `orders.customer_id = customers.id`,
        rows: `38,500 rows`,
        ms: n(95),
        depth: 3,
      },
      { ...r, depth: 4 },
      { id: `hash`, label: `Hash`, sub: `build a lookup of customers`, rows: `50,000 rows`, ms: n(7), depth: 4 },
      {
        id: `customers`,
        label: `Seq Scan on customers`,
        sub: `every customer`,
        rows: `50,000 rows`,
        ms: n(24),
        depth: 5,
      },
    ],
    a = i.reduce((e, t) => e + (t.ms || 0), 0);
  return {
    title: e ? `EXPLAIN ANALYZE` : `EXPLAIN`,
    total: e ? `${Math.round(a).toLocaleString(`en-US`)} ms` : `estimates only`,
    slowTotal: e && !t,
    run: e,
    nodes: i,
  };
};

var Zo = {
  id: `query-plan`,
  title: `Reading a query plan`,
  ...Ko,
  schema: {
    customers: { ...Ko.schema.customers, countLabel: `50,000 rows` },
    orders: { ...Ko.schema.orders, countLabel: `2,000,000 rows` },
  },
  tables: [`customers`, `orders`],
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/reports/top-customers`,
    title: `Top customers`,
    subtitle: t ? `April, by spend` : ``,
    chips: [],
    ready: t,
    items: [
      { key: `q`, input: !0, title: `page load`, meta: n.time, slow: !!n.slow },
      ...e.map((e, t) => ({
        key: e.key,
        avatar: L(e.get(`customers.name`)),
        tone: `a`,
        title: e.get(`customers.name`),
        sub: `#${t + 1} this month`,
        meta: `$${e.get(`spent`)}`,
      })),
    ],
    status: (t && n.status) || ``,
  }),
  steps: [
    {
      title: `A slow page`,
      tag: `CONCEPT`,
      query: Jo,
      sql: Yo,
      hl: [4],
      plan: null,
      ui: { time: `1.9 s`, slow: !0, status: `slow` },
      body: `<p>The <b>Top customers</b> report takes almost two seconds to load. The tables here show a few sample rows, but the real ones hold 50,000 customers and two million orders.</p>
             <p>The query looks reasonable. To find out where the time goes, don’t guess: ask Postgres how it runs the query.</p>`,
    },
    {
      title: `EXPLAIN shows the plan`,
      tag: `QUERY`,
      sql: `EXPLAIN
${Yo}`,
      hl: [1],
      plan: Xo(),
      body: `<p><code>EXPLAIN</code> prints the <b>plan</b>: the steps Postgres will take, as a tree. Read it from the bottom up. Data starts at the leaves (scans of the two tables), flows up through the join and the grouping, and leaves through the <code>Limit</code> at the top.</p>
             <p>Each step shows how many rows the planner <i>expects</i>. These are estimates from table statistics; nothing has run yet.</p>`,
    },
    {
      title: `EXPLAIN ANALYZE times each step`,
      tag: `QUERY`,
      sql: `EXPLAIN ANALYZE
${Yo}`,
      hl: [1],
      plan: Xo({ analyze: !0 }),
      body: `<p><code>EXPLAIN ANALYZE</code> really runs the query and reports what happened at every step: actual rows and time. The steps light up in the order they run, bottom up.</p>
             <p>One step dominates. The <b>Seq Scan on orders</b> reads all two million orders to keep the 38,500 from April: 1.7 seconds of the 1.9. Everything above it is quick. That’s the step to fix.</p>`,
      callouts: [{ at: `pn:orders`, text: `90% of the time`, side: `r`, dx: 46, dy: 0, tone: `warn` }],
    },
    {
      title: `Fix the slow step, check again`,
      tag: `PATTERN`,
      sql: `CREATE INDEX orders_placed_at_idx
  ON orders (placed_at);

EXPLAIN ANALYZE
${Yo}`,
      hl: [1, 2],
      plan: Xo({ analyze: !0, indexed: !0 }),
      ui: { time: `0.25 s`, slow: !1, status: `fast` },
      body: `<p>An index on <code>placed_at</code> lets Postgres jump to April’s orders instead of reading them all. Run <code>EXPLAIN ANALYZE</code> again to confirm the planner uses it.</p>
             <p>It does: the scan became an <b>Index Scan</b> taking 48 ms, and the page loads in a quarter of a second. That’s the loop: measure, find the expensive step, fix it, measure again.</p>`,
    },
  ],
};

var Qo = [`Ava`, `Ben`, `Cleo`, `Dan`, `Eve`, `Finn`];

var $o = `' OR '1'='1`;

var es = [{ t: `SELECT name, email FROM customers` }];

var ts = (e) => ({
  from: `customers`,
  where: (t) => t.get(`customers.name`) === e,
  select: [`customers.name`, `customers.email`],
});

var ns = (e, t, n) => ({
  kind: `sqltext`,
  first: !0,
  title: `query the app sends`,
  lines: [es, [{ t: `WHERE name = '` }, { t: e, k: t, key: `input`, from: `ui:q` }, { t: `'` }], [{ t: n, k: `note` }]],
});

var rs = (e) => ({
  kind: `sqltext`,
  first: !0,
  title: `query + parameters the app sends`,
  lines: [
    es,
    [{ t: `WHERE name = ` }, { t: `$1`, k: `code` }],
    [{ t: `$1 =` }, { t: e, k: `param`, key: `input`, from: `ui:q` }],
  ],
});

var is = {
  id: `sql-injection`,
  title: `SQL injection & parameters`,
  schema: {
    customers: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 56 },
        { name: `email`, w: 124 },
      ],
    },
  },
  db: { customers: { rows: Qo.map((e, t) => ({ id: t + 1, name: e, email: `${e.toLowerCase()}@mail.com` })) } },
  tables: [`customers`],
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/support/lookup`,
    title: `Customer lookup`,
    subtitle: `Find a customer by name`,
    chips: [],
    ready: t,
    items: [
      { key: `q`, input: !0, title: n.q, meta: n.leak ? `${e.length} found` : ``, slow: !!n.leak },
      ...e.map((e) => ({
        key: e.key,
        avatar: L(e.get(`customers.name`)),
        tone: `a`,
        title: e.get(`customers.name`),
        sub: e.get(`customers.email`),
        warn: !!n.leak,
        badge: n.leak ? { text: `leaked`, tone: `null` } : null,
      })),
    ],
    empty: { title: `No customer by that name`, text: `` },
    status: t ? (n.leak ? `every email on the page` : `${e.length} found`) : ``,
  }),
  steps: [
    {
      title: `The app glues text into SQL`,
      tag: `CONCEPT`,
      query: ts(`Ava`),
      sql: `// in the app
const sql = "SELECT name, email FROM customers " +
            "WHERE name = '" + input + "'";
db.query(sql);`,
      hl: [3],
      aside: ns(`Ava`, `input`, `-- the input is pasted into the text`),
      ui: { q: `Ava` },
      body: `<p>The support tool has a lookup box. Its code builds the query by gluing strings together: the start of the query, then whatever was typed, then a closing quote.</p>
             <p>Type <code>Ava</code> and the result is a perfectly normal query. The typed text lands between the quotes, Postgres compares names against it, and Ava comes back.</p>`,
    },
    {
      title: `Input that rewrites the query`,
      tag: `WATCH OUT`,
      query: { from: `customers`, where: () => !0, select: [`customers.name`, `customers.email`] },
      aside: ns($o, `inject`, `-- name = '' OR '1'='1'  is always true`),
      ui: { q: $o, leak: !0 },
      body: `<p>Now someone types <code>${$o}</code>. Glued in, the first quote closes the string early, and the rest is no longer text: it’s SQL. The condition becomes <code>name = '' OR '1'='1'</code>, which is true for every row.</p>
             <p>The <code>WHERE</code> gate swings open and every customer’s email floods onto the page. With a little more typing the same hole can read other tables, change data or drop them. This is <b>SQL injection</b>.</p>`,
      callouts: [{ at: `sq:input`, text: `became part of the query`, side: `b`, dy: 34, tone: `warn` }],
    },
    {
      title: `Parameters keep data as data`,
      tag: `PATTERN`,
      query: ts($o),
      sql: `// in the app
db.query(
  "SELECT name, email FROM customers WHERE name = $1",
  [input]
);`,
      hl: [3, 4],
      aside: rs($o),
      ui: { q: $o, leak: !1 },
      body: `<p>The fix is not to clean up the input, but to stop mixing it into the text. The query is sent with a placeholder, <code>$1</code>, and the value travels separately as a <b>parameter</b>.</p>
             <p>Postgres reads the query’s shape first, then fills <code>$1</code> in as a sealed value. However many quotes it contains, it can only ever be a name to compare against. Nobody is called <code>${$o}</code>, so nothing comes back.</p>`,
    },
    {
      title: `Same code for every search`,
      tag: `PATTERN`,
      query: ts(`Ava`),
      aside: rs(`Ava`),
      ui: { q: `Ava` },
      body: `<p>Normal searches work exactly as before: the sealed value <code>Ava</code> matches Ava.</p>
             <p>Every database library has placeholders (<code>$1</code>, <code>?</code> or <code>:name</code>), and ORMs use them for you. The rule is simple: never build SQL by pasting in text a user could have typed. Parameters also let Postgres reuse the plan for repeated queries, so they’re faster too.</p>`,
    },
  ],
};

var as = { from: `orders`, select: [`orders.id`, `orders.customer_id`, `orders.total`] };

var os = {
  from: `orders`,
  join: { type: `inner`, table: `customers`, on: [`orders.customer_id`, `customers.id`] },
  select: [`orders.id`, `customers.name`, `orders.total`],
};

var ss = 170;

var cs = (e, t, n = 600) => ({
  kind: `slots`,
  title: `queries per page load`,
  slots: [
    { id: `n`, text: `queries sent`, count: e, label: String(e), countDur: n, tone: e > 2 ? `c` : `b` },
    { id: `big`, text: `with 100 orders`, count: t, label: String(t), countDur: n, tone: e > 2 ? `c` : `b` },
  ],
  tokens: [],
});

var ls = (e, t = 300) => ({
  kind: `query`,
  from: `ui`,
  to: `tbl:${e}`,
  fromSide: `l`,
  toSide: `r`,
  bend: 60,
  delay: t,
});

var us = ({ db: e }) =>
  e.orders.rows.map((e, t) => ({
    kind: `query`,
    from: `ui:orders:${e.id}`,
    to: `row:customers:${e.customer_id}`,
    delay: 1300 + t * ss,
    bend: 50,
  }));

var ds = {
  id: `n-plus-one`,
  title: `N+1 queries`,
  ...z(!1),
  tables: [`customers`, `orders`],
  app: ({ rows: e, ready: t, opts: n, db: r }) => ({
    url: `shop.app/admin/orders`,
    title: `Orders`,
    subtitle: n.subtitle || `All orders, with the customer’s name`,
    chips: [],
    ready: t,
    items: [
      { key: `q`, input: !0, title: `page load`, meta: n.time, slow: !!n.slow },
      ...e.map((e) => {
        let t = e.get(`orders.customer_id`),
          i = e.get(`customers.name`) ?? (n.names ? r.customers.rows.find((e) => e.id === t)?.name : null);
        return {
          key: `orders:${e.get(`orders.id`)}`,
          avatar: i ? L(i) : `?`,
          tone: `a`,
          title: `Order ${e.get(`orders.id`)}`,
          sub: i || `customer #${t}`,
          meta: `$${e.get(`orders.total`)}`,
        };
      }),
    ],
    status: (t && n.status) || ``,
  }),
  steps: [
    {
      title: `One query for the list`,
      tag: `CONCEPT`,
      query: as,
      sql: `SELECT id, customer_id, total
FROM orders;`,
      hl: [1, 2],
      show: { states: !1 },
      extraLinks: () => [ls(`orders`)],
      aside: cs(1, 1),
      ui: { time: `1 query`, status: `8 cards, no names yet` },
      body: `<p>The orders page shows each order with the customer’s name. The first query is fine: one round trip fetches the whole list.</p>
             <p>But orders only store <code>customer_id</code>. To print names, the page still needs something from <code>customers</code>, and how it gets them is where pages quietly get slow.</p>`,
    },
    {
      title: `One more query per card`,
      tag: `WATCH OUT`,
      sql: `SELECT id, customer_id, total FROM orders;
-- then, for every card:
SELECT name FROM customers WHERE id = $1;  -- × 8`,
      hl: [2, 3],
      extraLinks: (e) => [ls(`orders`), ...us(e)],
      aside: cs(9, 101, 1360),
      ui: { names: !0, time: `9 queries`, slow: !0, status: `1 + 8 queries` },
      body: `<p>A typical loop: for each order, look up its customer. Each card sends its own small query, and the requests rain down on <code>customers</code> one after another.</p>
             <p>That’s the <b>N+1</b> pattern: one query for the list, plus one per row. Each is fast, but every one is a round trip. With 100 orders it’s 101 queries, and ORMs do this behind your back when you touch <code>order.customer.name</code> in a loop.</p>`,
    },
    {
      title: `One query with a JOIN`,
      tag: `PATTERN`,
      query: os,
      sql: `SELECT orders.id, customers.name, orders.total
FROM orders
JOIN customers ON customers.id = orders.customer_id;`,
      hl: [3],
      show: { links: [`match`] },
      extraLinks: () => [ls(`orders`)],
      aside: cs(1, 1),
      ui: { names: !1, time: `1 query`, slow: !1, status: `one round trip` },
      body: `<p>Ask for the names in the same query. The join pairs every order with its customer inside the database, and the page gets everything it needs in one round trip.</p>
             <p>One arrow instead of nine, and still one with 100 orders or 10,000. The cards look exactly the same.</p>`,
    },
    {
      title: `Or two queries with IN`,
      tag: `PATTERN`,
      query: as,
      sql: `SELECT id, customer_id, total FROM orders;
SELECT id, name FROM customers
WHERE id IN (1, 2, 3);`,
      hl: [2, 3],
      show: { links: [] },
      extraLinks: () => [ls(`orders`, 300), ls(`customers`, 700)],
      aside: cs(2, 2),
      ui: { names: !0, time: `2 queries`, status: `two round trips` },
      body: `<p>When a join is awkward (the names come from another service, or the ORM loads related rows separately), fetch them in one batch instead: collect the customer ids from the list, then one query with <code>IN</code>.</p>
             <p>Two queries no matter how many cards. ORMs call this <b>eager loading</b> (<code>include</code>, <code>prefetch_related</code>, <code>joinedload</code>): turn it on for any list that shows related data.</p>`,
    },
  ],
};

var fs = [`Lamp`, `Desk`, `Chair`, `Mug`, `Rug`, `Shelf`, `Vase`, `Stool`, `Bowl`, `Clock`, `Plant`, `Frame`];

var ps = [{ col: `products.id`, dir: `desc` }];

var ms = (e) => ({ from: `products`, orderBy: ps, limit: 4, offset: e });

var hs = (e) => `SELECT * FROM products
ORDER BY id DESC
LIMIT 4${e ? ` OFFSET ${e}` : ``};`;

var gs = {
  id: `pagination`,
  title: `Pagination that holds up`,
  schema: {
    products: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 64 },
      ],
    },
  },
  db: { products: { rows: fs.map((e, t) => ({ id: t + 1, name: e })) } },
  tables: [`products`],
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/new?page=${n.page || 1}`,
    title: `New arrivals`,
    subtitle: t ? `Page ${n.page || 1}${n.seen?.length ? ` · page 1 showed #${n.seen.join(`, #`)}` : ``}` : ``,
    chips: [1, 2, 3].map((e) => ({ text: `Page ${e}`, on: (n.page || 1) === e })),
    ready: t,
    items: e.map((e) => {
      let t = e.get(`products.id`),
        r = n.seen?.includes(t);
      return {
        key: e.key,
        icon: `package`,
        tone: `a`,
        title: e.get(`products.name`),
        sub: `#${t}`,
        warn: r,
        badge: r ? { text: `again`, tone: `null` } : null,
      };
    }),
    footer: n.note ? `<span class="ui-toast tone-${n.noteTone || `warn`}">${n.note}</span>` : null,
    status: t ? `${e.length} products` : ``,
  }),
  steps: [
    {
      title: `Page 1: the newest four`,
      tag: `CONCEPT`,
      query: ms(0),
      sql: hs(0),
      hl: [2, 3],
      show: { cut: !0, states: !1 },
      ui: { page: 1 },
      body: `<p>The <b>New arrivals</b> list shows products newest first, four at a time, loading the next page as you scroll. Page 1 is the top four rows: products 12 to 9.</p>
             <p>The result card keeps every row and draws the page as a window between cut lines, so you can see which rows a page gets.</p>`,
    },
    {
      title: `Page 2: skip four with OFFSET`,
      tag: `QUERY`,
      query: ms(4),
      sql: hs(4),
      hl: [3],
      ui: { page: 2 },
      body: `<p>The usual way to get page 2 is <code>OFFSET 4</code>: sort the same way, skip the first four rows, take the next four. Products 8 to 5.</p>
             <p>The window is defined by position: “rows 5 to 8 of whatever the list is right now”. That works as long as the list doesn’t change between pages.</p>`,
    },
    {
      title: `A new product shifts everything`,
      tag: `WATCH OUT`,
      apply: (e) => {
        e.products.rows.push({ id: 13, name: `Kettle` });
      },
      sql: `INSERT INTO products (id, name) VALUES (13, 'Kettle');

-- you scroll on, and the page asks:
${hs(4)}`,
      hl: [1],
      ui: { page: 2, seen: [12, 11, 10, 9], note: `Bowl showed up twice` },
      body: `<p>You’ve read page 1 when a new product is added. Every row slides down one place, but the window stays where it was. When you scroll to page 2, its first row is product 9, which was the last thing on page 1.</p>
             <p>You see Bowl twice, and product 5 has been pushed to page 3. On a busy feed this happens constantly.</p>`,
      callouts: [{ at: `products:9`, text: `slid into page 2`, side: `l`, dx: -60, dy: 0, tone: `warn` }],
    },
    {
      title: `A removed product hides another`,
      tag: `WATCH OUT`,
      apply: (e) => {
        e.products.rows = e.products.rows.filter((e) => e.id !== 10);
      },
      sql: `-- page 1 showed 13, 12, 11, 10; then:
DELETE FROM products WHERE id = 10;

${hs(4)}`,
      hl: [2],
      ui: { page: 2, seen: null, note: `Bowl (#9) was never shown` },
      body: `<p>The opposite happens when something is removed. Start again from a fresh page 1 (13 to 10), then product 10 sells out and disappears. Every row below it slides <i>up</i> one place.</p>
             <p>Page 2 now starts at product 8. Product 9 moved up into page 1’s window after you’d already left it, so you never see it at all.</p>`,
      callouts: [{ at: `products:9`, text: `never shown`, side: `l`, dx: -60, dy: 0, tone: `warn` }],
    },
    {
      title: `Keyset: carry on after the last row`,
      tag: `PATTERN`,
      query: { from: `products`, where: (e) => e.get(`products.id`) < 9, orderBy: ps, limit: 4 },
      sql: `-- page 1 (13, 12, 11, 9) ended at id 9
SELECT * FROM products
WHERE id < 9
ORDER BY id DESC
LIMIT 4;`,
      hl: [3],
      show: { states: !0 },
      badges: { "products:9": { text: `last seen`, tone: `ok` } },
      ui: { page: 2, note: `Nothing repeated, nothing skipped`, noteTone: `ok` },
      body: `<p>Instead of counting rows to skip, remember where you stopped: page 1 ended at product 9, so page 2 is “the newest four with an id below 9”. That’s <b>keyset pagination</b>.</p>
             <p>The page is anchored to a row, not a position. Products can be added above or removed elsewhere and page 2 is still 8 to 5. It’s faster too: the primary-key index jumps straight to id 9, while <code>OFFSET 10000</code> has to read and throw away ten thousand rows.</p>`,
    },
  ],
};

var _s = { from: `products`, where: (e) => e.get(`products.id`) === 1, select: [`products.name`, `products.stock`] };

var vs = (e, t) => [
  { key: `ha`, head: !0, lane: 0, avatar: `A`, tone: `a`, title: `Ava’s window` },
  { key: `hb`, head: !0, lane: 1, avatar: `B`, tone: `b`, title: `Ben’s window` },
  ...e.map((e, t) => ({ key: `a${t}`, lane: 0, row: t, ...e })),
  ...t.map((e, t) => ({ key: `b${t}`, lane: 1, row: t, ...e })),
];

var ys = { title: `Lamp: 1 left`, sub: `SELECT stock → 1` };

var bs = (e) => () => e.map(([e, t]) => ({ kind: `query`, from: `ui:${e}`, to: `row:products:1`, delay: t, bend: 50 }));

var xs = {
  id: `two-users`,
  title: `Two users at once`,
  schema: {
    products: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 56 },
        { name: `stock`, w: 56 },
      ],
    },
    orders: {
      tone: `b`,
      columns: [
        { name: `id`, w: 38 },
        { name: `product`, w: 64 },
        { name: `buyer`, w: 56 },
      ],
    },
  },
  db: {
    products: {
      rows: [
        { id: 1, name: `Lamp`, stock: 1 },
        { id: 2, name: `Desk`, stock: 3 },
      ],
    },
    orders: { rows: [] },
  },
  tables: [`products`, `orders`],
  uiLayout: `lanes`,
  app: ({ ready: e, opts: t }) => ({
    url: `shop.app/lamp`,
    title: `Desk lamp · $40`,
    subtitle: `Two shoppers, the same moment`,
    chips: [],
    ready: e,
    items: vs(t.a || [], t.b || []),
    status: t.status || ``,
  }),
  steps: [
    {
      title: `Two shoppers, one lamp left`,
      tag: `CONCEPT`,
      query: _s,
      sql: `-- Ava's page and Ben's page, at the same moment:
SELECT stock FROM products WHERE id = 1;  -- 1
SELECT stock FROM products WHERE id = 1;  -- 1`,
      hl: [2, 3],
      show: { states: !1 },
      extraLinks: bs([
        [`a0`, 1300],
        [`b0`, 1450],
      ]),
      ui: { a: [ys], b: [ys], status: `both see 1 left` },
      body: `<p>One desk lamp is left. Ava and Ben open its page at the same moment, and each page asks the database for the stock. Both get the same answer: 1.</p>
             <p>Each window now holds its own copy of that number, and nothing tells either of them when it stops being true.</p>`,
    },
    {
      title: `Both buy it`,
      tag: `WATCH OUT`,
      apply: (e) => {
        ((e.products.rows[0].stock = 0),
          e.orders.rows.push({ id: 1, product: `Lamp`, buyer: `Ava` }, { id: 2, product: `Lamp`, buyer: `Ben` }));
      },
      query: { from: `orders` },
      sql: `-- each page: "1 left, so set it to 1 - 1"
UPDATE products SET stock = 0 WHERE id = 1;  -- Ava
INSERT INTO orders VALUES (1, 'Lamp', 'Ava');
UPDATE products SET stock = 0 WHERE id = 1;  -- Ben
INSERT INTO orders VALUES (2, 'Lamp', 'Ben');`,
      hl: [2, 4],
      show: { states: !0 },
      extraLinks: bs([
        [`a1`, 1300],
        [`b1`, 1450],
      ]),
      ui: {
        a: [ys, { title: `Bought! ✓`, sub: `UPDATE … SET stock = 0`, state: `ok` }],
        b: [ys, { title: `Bought! ✓`, sub: `UPDATE … SET stock = 0`, state: `ok` }],
        status: `sold one lamp twice`,
      },
      body: `<p>Both press <b>Buy</b>. Each page worked out the new stock itself, 1 − 1 = 0, and writes that number back. Both updates succeed, both orders are saved, and both shoppers see a confirmation.</p>
             <p>The stock says 0, but two orders exist for one lamp. Ben’s update overwrote Ava’s with the same stale arithmetic. This is a <b>lost update</b>, and it only shows up when two people act at once.</p>`,
      callouts: [{ at: `table:orders`, text: `two orders, one lamp`, side: `tr`, dx: 30, dy: -30, tone: `warn` }],
    },
    {
      title: `Let the database do the sum`,
      tag: `PATTERN`,
      apply: (e) => {
        ((e.products.rows[0].stock = 1), (e.orders.rows = []));
      },
      rewind: !0,
      pending: { "products:1": { stock: 0 } },
      query: _s,
      sql: `-- rewind: 1 lamp, no orders. Both pages now send:
UPDATE products SET stock = stock - 1
WHERE id = 1 AND stock > 0;
-- Ava's runs first; Ben's has to wait for her row`,
      hl: [2, 3],
      extraLinks: bs([
        [`a1`, 1300],
        [`b1`, 1450],
      ]),
      ui: {
        a: [ys, { title: `Buying…`, sub: `UPDATE 1 row (not committed)`, state: `wait` }],
        b: [ys, { title: `Waiting…`, sub: `Ava’s update holds the row`, state: `wait` }],
        status: `Ben waits`,
      },
      body: `<p>Rewind, and change what the pages send. Instead of computing the stock themselves, they ask the database to do it: <code>SET stock = stock - 1</code>, and only <code>WHERE … stock &gt; 0</code>.</p>
             <p>Ava’s update gets there first and changes the row, still uncommitted. Ben’s update has to change the same row, so Postgres makes it wait until Ava’s transaction is done.</p>`,
    },
    {
      title: `The second update finds nothing`,
      tag: `PATTERN`,
      apply: (e) => {
        ((e.products.rows[0].stock = 0), e.orders.rows.push({ id: 1, product: `Lamp`, buyer: `Ava` }));
      },
      sql: `-- Ava commits: stock is 0, her order is saved.
-- Ben's update wakes up and checks again:
UPDATE products SET stock = stock - 1
WHERE id = 1 AND stock > 0;   -- UPDATE 0
-- 0 rows changed: Ben's page says "Sold out"`,
      hl: [4, 5],
      extraLinks: () => [],
      ui: {
        a: [ys, { title: `Bought! ✓`, sub: `UPDATE 1 · order saved`, state: `ok` }],
        b: [ys, { title: `Sold out`, sub: `UPDATE 0 · nothing to buy`, state: `warn` }],
        status: `one lamp, one order`,
      },
      body: `<p>Ava commits: the stock is 0 and her order is saved. Ben’s update wakes up, re-checks <code>stock &gt; 0</code> against the new value, and matches no row: <code>UPDATE 0</code>.</p>
             <p>His page sees that nothing changed and shows <b>Sold out</b> instead of taking his money. One lamp, one order. The rule of thumb: never read a value, change it in the app and write it back; let one statement check and change it together.</p>`,
    },
  ],
};

var Ss = [
  { id: 1, fullname: `Ava Stone`, email: `ava@mail.com` },
  { id: 2, fullname: `Ben Ortiz`, email: `ben@mail.com` },
  { id: 3, fullname: `Cleo Park`, email: `cleo@mail.com` },
];

var Cs = {
  id: { name: `id`, w: 38 },
  fullname: { name: `fullname`, w: 88 },
  name: { name: `name`, w: 88 },
  email: { name: `email`, w: 112 },
};

var ws = (...e) => ({ users: { tone: `a`, columns: e.map((e) => Cs[e]) } });

var Ts = (e) => ({ from: `users`, where: (e) => e.get(`users.id`) === 1, select: [`users.${e}`] });

var Es = [
  `app v1 reads fullname`,
  `ADD COLUMN name`,
  `copy fullname → name`,
  `app v2 reads name`,
  `DROP COLUMN fullname`,
];

var Ds = (e, t) =>
  Es.map((t, n) => ({
    key: `t${n}`,
    avatar: n < e ? `✓` : n === e ? `▶` : String(n + 1),
    tone: n < e ? `b` : `c`,
    title: t,
    sub: n < e ? `done` : n === e ? `now` : `next`,
    muted: n > e,
  }));

var Os = {
  id: `live-schema`,
  title: `Changing a live schema`,
  schema: ws(`id`, `fullname`, `email`),
  db: { users: { rows: Ss } },
  tables: [`users`],
  app: ({ rows: e, ready: t, error: n, opts: r }) => {
    let i = r.v || 1,
      a = e[0]?.get(i === 1 ? `users.fullname` : `users.name`);
    return {
      url: `shop.app/account`,
      title: `Live site + deploy`,
      subtitle: `app v${i} is serving`,
      chips: [],
      ready: !0,
      error: !1,
      items: [
        n
          ? { key: `page`, avatar: `!`, tone: `c`, title: `500 · page broken`, sub: n, warn: !0 }
          : {
              key: `page`,
              avatar: `✓`,
              tone: `b`,
              title: `Hello, ${a ?? `…`}`,
              sub: `account page · reads ${i === 1 ? `fullname` : `name`}`,
            },
        ...(r.steps || []),
      ],
      status: n ? `live page down` : `live page OK`,
    };
  },
  steps: [
    {
      title: `The live app reads fullname`,
      tag: `CONCEPT`,
      query: Ts(`fullname`),
      sql: `-- app v1, on every page view:
SELECT fullname FROM users WHERE id = $1;`,
      hl: [2],
      show: { states: !1 },
      ui: { v: 1, steps: Ds(0) },
      body: `<p>The account page greets people by <code>fullname</code>. The team wants to rename the column to <code>name</code>. The app is live: requests arrive every second, from code that says <code>fullname</code>.</p>
             <p>A migration and a new app version can’t go live at the same instant. Something always runs first, and whatever runs in between must still work.</p>`,
    },
    {
      title: `Rename in one go: the page breaks`,
      tag: `WATCH OUT`,
      schema: ws(`id`, `name`, `email`),
      apply: (e) => {
        e.users.rows = e.users.rows.map(({ fullname: e, ...t }) => ({ ...t, name: e }));
      },
      query: { from: `users`, error: `column "fullname" does not exist` },
      sql: `ALTER TABLE users RENAME COLUMN fullname TO name;

-- app v1 is still running:
SELECT fullname FROM users WHERE id = $1;`,
      hl: [1, 4],
      ui: {
        steps: [
          { key: `tx`, avatar: `!`, tone: `c`, title: `RENAME COLUMN ran`, sub: `app v2 still deploying…`, warn: !0 },
        ],
      },
      body: `<p>The quick way: rename the column, then deploy the app that uses the new name. The rename takes milliseconds, and from that moment every request from the old app fails: <i>column "fullname" does not exist</i>.</p>
             <p>The site is down until the new version finishes rolling out, and any old server still running keeps failing. Doing it the other way round breaks the new app instead.</p>`,
    },
    {
      title: `Expand: add the new column`,
      tag: `PATTERN`,
      schema: ws(`id`, `fullname`, `email`, `name`),
      apply: (e) => {
        e.users.rows = Ss.map((e) => ({ ...e, name: null }));
      },
      rewind: !0,
      query: Ts(`fullname`),
      sql: `-- rewind, and go in small safe steps:
ALTER TABLE users ADD COLUMN name text;`,
      hl: [2],
      ui: { steps: Ds(1) },
      body: `<p>Rewind and go in steps that each leave the live app working. First, <b>expand</b>: add <code>name</code> next to <code>fullname</code>. Adding a column with no default is instant and changes nothing for v1, which never asks for it.</p>
             <p>The new column is empty for now. The old app keeps reading <code>fullname</code>, and the page stays up.</p>`,
    },
    {
      title: `Copy the data across`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.users.rows.forEach((e) => (e.name = e.fullname));
      },
      sql: `UPDATE users SET name = fullname;
-- (and keep both in step for new sign-ups until v2 is out)`,
      hl: [1],
      ui: { steps: Ds(2) },
      body: `<p>Next, fill the new column from the old one. On a big table you’d do it in batches so no single statement locks too much at once.</p>
             <p>Until the switch, writes must keep both columns in step, by having the app write both or with a trigger. The page still reads <code>fullname</code> and still works.</p>`,
    },
    {
      title: `Switch the app over`,
      tag: `DB CHANGE`,
      query: Ts(`name`),
      sql: `-- deploy app v2:
SELECT name FROM users WHERE id = $1;`,
      hl: [2],
      ui: { v: 2, steps: Ds(3) },
      body: `<p>Now deploy the app version that reads <code>name</code>. Both columns hold the same values, so it doesn’t matter which servers have the new code yet: old and new versions both work while the rollout happens.</p>`,
    },
    {
      title: `Contract: drop the old column`,
      tag: `PATTERN`,
      schema: ws(`id`, `email`, `name`),
      apply: (e) => {
        e.users.rows = e.users.rows.map(({ fullname: e, ...t }) => t);
      },
      sql: `-- once nothing reads fullname any more:
ALTER TABLE users DROP COLUMN fullname;`,
      hl: [2],
      ui: { steps: Ds(5) },
      body: `<p>Finally, <b>contract</b>: when no running code mentions <code>fullname</code>, drop it. The rename is complete, and at no point was the page broken.</p>
             <p>It takes four deploys instead of one. This <b>expand, migrate, contract</b> pattern is how renames, type changes and splitting columns are done on databases that can’t go offline.</p>`,
    },
  ],
};

var ks = [
  { id: 101, customer: `Ava`, city: `Paris`, item: `Lamp`, total: 40 },
  { id: 102, customer: `Ben`, city: `Oslo`, item: `Desk`, total: 120 },
  { id: 103, customer: `Ava`, city: `Paris`, item: `Rug`, total: 60 },
  { id: 104, customer: `Cleo`, city: `Lima`, item: `Mug`, total: 12 },
  { id: 105, customer: `Ben`, city: `Oslo`, item: `Vase`, total: 35 },
  { id: 106, customer: `Ava`, city: `Paris`, item: `Chair`, total: 75 },
];

var As = [
  { id: 1, name: `Ava`, city: `Paris` },
  { id: 2, name: `Ben`, city: `Oslo` },
  { id: 3, name: `Cleo`, city: `Lima` },
];

var js = (e) => As.find((t) => t.name === e).id;

var Ms = { from: `orders_wide`, select: [`orders_wide.customer`, `orders_wide.city`], distinct: !0 };

var Ns = {
  from: `orders`,
  join: { type: `inner`, table: `customers`, on: [`orders.customer_id`, `customers.id`] },
  select: [`orders.id`, `customers.name`, `customers.city`, `orders.item`],
};

var Ps = { from: `customers`, select: [`customers.name`, `customers.city`] };

var Fs = {
  id: `normalization`,
  title: `Normalization`,
  schema: {
    orders_wide: {
      tone: `c`,
      columns: [
        { name: `id`, w: 46 },
        { name: `customer`, w: 74 },
        { name: `city`, w: 54 },
        { name: `item`, w: 54 },
        { name: `total`, w: 52 },
      ],
    },
    customers: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 56 },
        { name: `city`, w: 54 },
      ],
    },
    orders: {
      tone: `b`,
      columns: [
        { name: `id`, w: 46 },
        { name: `customer_id`, w: 96 },
        { name: `item`, w: 54 },
        { name: `total`, w: 52 },
      ],
    },
  },
  db: { orders_wide: { rows: ks }, customers: { rows: [] }, orders: { rows: [] } },
  fk: { from: `orders.customer_id`, to: `customers.id` },
  tables: [`orders_wide`, `customers`, `orders`],
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: n.orders ? `shop.app/admin/orders` : `shop.app/admin/customers`,
    title: n.orders ? `Orders` : `Customers`,
    subtitle: t ? (n.orders ? `Where each order ships` : `Where we ship to`) : ``,
    chips: [],
    ready: t,
    items: e.map((t) => {
      if (n.orders)
        return {
          key: t.key,
          avatar: L(t.get(`customers.name`)),
          tone: `b`,
          title: `Order ${t.get(`orders.id`)} · ${t.get(`orders.item`)}`,
          sub: `${t.get(`customers.name`)} · ships to ${t.get(`customers.city`)}`,
          meta: t.get(`customers.city`),
        };
      let r = t.get(`orders_wide.customer`) ?? t.get(`customers.name`),
        i = t.get(`orders_wide.city`) ?? t.get(`customers.city`),
        a = e.filter((e) => (e.get(`orders_wide.customer`) ?? e.get(`customers.name`)) === r).length > 1;
      return {
        key: `${r}:${i}`,
        avatar: L(r),
        tone: `a`,
        title: r,
        sub: `ships to ${i}`,
        warn: a,
        badge: a ? { text: `which one?`, tone: `null` } : null,
      };
    }),
    footer: n.note ? `<span class="ui-toast tone-${n.noteTone || `warn`}">${n.note}</span>` : null,
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `One table for everything`,
      tag: `CONCEPT`,
      query: Ms,
      sql: `SELECT DISTINCT customer, city
FROM orders_wide;`,
      hl: [1],
      tableOrder: [`orders_wide`],
      marks: { "orders_wide.city": `Paris` },
      body: `<p>The first version of the shop kept everything in one table: each order with the customer’s name and city written out in full. The customers page lists who we ship to with <code>DISTINCT</code>.</p>
             <p>Look at the table: Ava’s city is stored three times, Ben’s twice. Nothing is wrong yet. But one fact (where Ava lives) now lives in three places, and nothing makes them agree.</p>`,
    },
    {
      title: `Update one copy, and the copies disagree`,
      tag: `WATCH OUT`,
      apply: (e) => {
        e.orders_wide.rows.find((e) => e.id === 106).city = `Lyon`;
      },
      sql: `-- Ava moves; support edits her latest order:
UPDATE orders_wide SET city = 'Lyon' WHERE id = 106;

SELECT DISTINCT customer, city FROM orders_wide;`,
      hl: [2],
      marks: {},
      ui: { note: `Ava lives in Paris and Lyon?` },
      body: `<p>Ava moves to Lyon, and support changes the city on her latest order. The other two rows still say Paris.</p>
             <p>Now the database holds two answers to one question, and the customers page shows Ava twice. Which address do we ship to? This is an <b>update anomaly</b>: changing a fact means finding and changing every copy of it.</p>`,
      callouts: [{ at: `orders_wide:106`, text: `one copy changed`, side: `r`, dx: 60, dy: 0, tone: `warn` }],
    },
    {
      title: `Delete an order, forget a customer`,
      tag: `WATCH OUT`,
      apply: (e) => {
        e.orders_wide.rows = e.orders_wide.rows.filter((e) => e.id !== 104);
      },
      sql: `-- Cleo cancels her only order:
DELETE FROM orders_wide WHERE id = 104;

SELECT DISTINCT customer, city FROM orders_wide;`,
      hl: [2],
      ui: { note: `Cleo is gone too` },
      body: `<p>Cleo cancels her only order. Deleting that row deletes the only place her name and city were stored, so she vanishes from the customers page as well.</p>
             <p>The reverse is just as bad: a new customer can’t be recorded until they’ve ordered something. Facts about customers are trapped inside rows about orders.</p>`,
    },
    {
      title: `Split it: one fact, one place`,
      tag: `PATTERN`,
      rewind: !0,
      apply: (e) => {
        ((e.customers.rows = As.map((e) => ({ ...e }))),
          (e.orders.rows = ks.map((e) => ({ id: e.id, customer_id: js(e.customer), item: e.item, total: e.total }))),
          (e.orders_wide.rows = []));
      },
      tableOrder: [`customers`, `orders`],
      copied: {
        "customers:1": `orders_wide:101`,
        "customers:2": `orders_wide:102`,
        "customers:3": `orders_wide:105`,
        ...Object.fromEntries(ks.map((e) => [`orders:${e.id}`, `orders_wide:${e.id}`])),
      },
      query: Ps,
      sql: `CREATE TABLE customers (id int PRIMARY KEY, name text, city text);
CREATE TABLE orders (
  id int PRIMARY KEY,
  customer_id int REFERENCES customers (id),
  item text, total int
);`,
      hl: [1, 4],
      show: { links: [`fk`] },
      ui: { note: null },
      body: `<p>Start again with two tables. Facts about a customer go in <code>customers</code>, once each. Facts about an order go in <code>orders</code>, which points at its customer by <code>customer_id</code> instead of copying their details.</p>
             <p>The wide table splits in two: three customer rows, six order rows, and a line from each order to the one row that knows the customer’s city. Splitting tables so each fact is stored once is called <b>normalization</b>.</p>`,
    },
    {
      title: `Now one update is enough`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.customers.rows.find((e) => e.id === 1).city = `Lyon`;
      },
      query: Ns,
      sql: `UPDATE customers SET city = 'Lyon' WHERE id = 1;

-- every order reads the city through the join:
SELECT orders.id, customers.name, customers.city, orders.item
FROM orders JOIN customers ON customers.id = orders.customer_id;`,
      hl: [1],
      ui: { orders: !0, note: `One row changed; every order agrees`, noteTone: `ok` },
      body: `<p>Ava moves again. This time there is exactly one place to change: her row in <code>customers</code>. All three of her orders read the city through their link, so every one of them shows Lyon at once.</p>
             <p>And Cleo can cancel her order without being forgotten: her customer row doesn’t depend on it. The price is a join whenever you want orders and cities together, which is what joins are for.</p>`,
    },
  ],
};

var Is = [`Ava`, `Ben`, `Cleo`, `Dan`];

var Ls = [
  { id: 1, title: `Math`, room: `A1` },
  { id: 2, title: `Art`, room: `B2` },
  { id: 3, title: `Music`, room: `C3` },
];

var Rs = [
  [1, 1],
  [1, 2],
  [2, 1],
  [3, 3],
  [4, 1],
  [4, 3],
];

var zs = { type: `inner`, table: `enrolments`, on: [`enrolments.student_id`, `students.id`] };

var Bs = { type: `inner`, table: `courses`, on: [`courses.id`, `enrolments.course_id`] };

var Vs = (e) => ({
  from: `students`,
  joins: [zs, Bs],
  where: e ? (t) => t.get(`students.name`) === e : void 0,
  select: [`students.name`, `courses.title`, `courses.room`],
});

var Hs = {
  id: `many-to-many`,
  title: `One-to-many & many-to-many`,
  schema: {
    students: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 56 },
        { name: `course_id`, w: 86 },
      ],
    },
    courses: {
      tone: `b`,
      columns: [
        { name: `id`, w: 38 },
        { name: `title`, w: 60 },
        { name: `room`, w: 50 },
      ],
    },
    enrolments: {
      tone: `c`,
      columns: [
        { name: `id`, w: 38 },
        { name: `student_id`, w: 92 },
        { name: `course_id`, w: 86 },
      ],
    },
  },
  db: {
    students: { rows: Is.map((e, t) => ({ id: t + 1, name: e, course_id: [1, 1, 3, 1][t] })) },
    courses: { rows: Ls },
    enrolments: { rows: [] },
  },
  fk: [
    { from: `students.course_id`, to: `courses.id` },
    { from: `enrolments.student_id`, to: `students.id` },
    { from: `enrolments.course_id`, to: `courses.id` },
  ],
  tables: [`students`, `enrolments`, `courses`],
  app: ({ rows: e, ready: t, error: n, opts: r }) => ({
    url: `school.app/${r.path || `timetable`}`,
    title: r.title || `Timetables`,
    subtitle: (t && r.subtitle) || ``,
    chips: r.chip ? [{ text: r.chip, on: !0 }] : [],
    ready: t,
    error: n,
    items: e.map((e) => ({
      key: e.key,
      avatar: L(r.byCourse ? e.get(`courses.title`) : e.get(`students.name`)),
      tone: r.byCourse ? `b` : `a`,
      title: r.byCourse ? e.get(`students.name`) : (e.get(`courses.title`) ?? `—`),
      sub: r.byCourse
        ? `in ${e.get(`courses.title`)}`
        : `${e.get(`students.name`)}${e.get(`courses.room`) ? ` · room ${e.get(`courses.room`)}` : ``}`,
      meta: e.get(`courses.room`) ?? ``,
    })),
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `One-to-many: a key on the many side`,
      tag: `CONCEPT`,
      tableOrder: [`students`, `courses`],
      query: {
        from: `students`,
        join: { type: `inner`, table: `courses`, on: [`students.course_id`, `courses.id`] },
        select: [`students.name`, `courses.title`, `courses.room`],
      },
      sql: `-- students: course_id int REFERENCES courses (id)
SELECT students.name, courses.title, courses.room
FROM students
JOIN courses ON courses.id = students.course_id;`,
      hl: [1, 4],
      show: { links: [`fk`] },
      ui: { subtitle: `Each student’s course` },
      body: `<p>A school app starts simple: each student takes one course. That’s <b>one-to-many</b>: one course has many students, each student has one course. The key goes on the “many” side: <code>students.course_id</code> points at the course.</p>
             <p>Three students point at Math, one at Music. It’s the same shape as orders pointing at customers.</p>`,
    },
    {
      title: `A student takes two courses`,
      tag: `WATCH OUT`,
      badges: { "students:1": { text: `Math and Art?`, tone: `warn` } },
      sql: `-- Ava also signs up for Art. Where does it go?
UPDATE students SET course_id = 2 WHERE id = 1;  -- replaces Math
-- course_id = '1,2'?  course_id_2?  Neither works.`,
      hl: [2, 3],
      focus: { rows: [`students:1`], cols: [`students.course_id`] },
      ui: { subtitle: `Ava wants Math and Art` },
      body: `<p>Then Ava signs up for Art as well. Her row has one <code>course_id</code> cell, and it can only hold one course. Writing 2 there would drop her from Math.</p>
             <p>The tempting fixes are both traps. A text list like <code>'1,2'</code> can’t be joined, checked by a foreign key or indexed. Extra columns (<code>course_id_2</code>, <code>_3</code>…) cap the number of courses and make every query check them all. Students and courses are <b>many-to-many</b>: neither side can hold the key.</p>`,
    },
    {
      title: `A table of pairs`,
      tag: `PATTERN`,
      schema: {
        students: {
          tone: `a`,
          columns: [
            { name: `id`, w: 38 },
            { name: `name`, w: 56 },
          ],
        },
      },
      apply: (e) => {
        ((e.students.rows = e.students.rows.map(({ course_id: e, ...t }) => t)),
          (e.enrolments.rows = Rs.map(([e, t], n) => ({ id: n + 1, student_id: e, course_id: t }))));
      },
      tableOrder: [`students`, `enrolments`, `courses`],
      query: Vs(null),
      sql: `CREATE TABLE enrolments (
  id int PRIMARY KEY,
  student_id int REFERENCES students (id),
  course_id  int REFERENCES courses (id),
  UNIQUE (student_id, course_id)
);`,
      hl: [1, 3, 4, 5],
      focus: { rows: [], cols: [] },
      ui: { subtitle: `Every enrolment` },
      body: `<p>Give the relationship its own table. Each row of <code>enrolments</code> is one pair: this student takes this course. It holds two foreign keys, one pointing each way, and <code>UNIQUE</code> stops the same pair being entered twice.</p>
             <p>Ava has two rows, so she takes two courses. Math appears in three rows, so it has three students. Any number on either side, and the student and course tables stay exactly as they were. This is a <b>junction table</b>.</p>`,
    },
    {
      title: `Ava’s timetable`,
      tag: `QUERY`,
      query: Vs(`Ava`),
      sql: `SELECT students.name, courses.title, courses.room
FROM students
JOIN enrolments ON enrolments.student_id = students.id
JOIN courses    ON courses.id = enrolments.course_id
WHERE students.name = 'Ava';`,
      hl: [3, 4],
      show: { links: [`match`] },
      ui: { title: `Ava’s timetable`, subtitle: `Math in A1, Art in B2`, chip: `Ava`, path: `students/1` },
      body: `<p>To read across, join twice: from the student to their enrolments, and from each enrolment to its course. Ava’s two pairs lead to Math and Art.</p>
             <p>The junction table sits in the middle of every question about the relationship. It costs one extra join, and it can hold any number of links.</p>`,
    },
    {
      title: `Read it from the other side`,
      tag: `PATTERN`,
      query: {
        from: `courses`,
        joins: [
          { type: `inner`, table: `enrolments`, on: [`enrolments.course_id`, `courses.id`] },
          { type: `inner`, table: `students`, on: [`students.id`, `enrolments.student_id`] },
        ],
        where: (e) => e.get(`courses.title`) === `Math`,
        select: [`courses.title`, `students.name`, `courses.room`],
      },
      sql: `SELECT courses.title, students.name
FROM courses
JOIN enrolments ON enrolments.course_id = courses.id
JOIN students   ON students.id = enrolments.student_id
WHERE courses.title = 'Math';`,
      hl: [5],
      ui: { title: `Math class list`, subtitle: `Room A1`, chip: `Math`, path: `courses/1`, byCourse: !0 },
      body: `<p>The same table answers the question the other way round: who is in Math? Start from the course, through its enrolments, to the students: Ava, Ben and Dan.</p>
             <p>Junction tables are everywhere: products and orders (order lines), users and groups (memberships), posts and tags. They often grow columns of their own, like a grade or a joined-on date, because those facts belong to the pair, not to either side.</p>`,
    },
  ],
};

var U = `ava@old.com`;

var Us = `ava@new.com`;

var Ws = [
  { id: 1, email: U, name: `Ava` },
  { id: 2, email: `ben@mail.com`, name: `Ben` },
];

var Gs = [
  { id: 101, customer_email: U, total: 40 },
  { id: 102, customer_email: `ben@mail.com`, total: 120 },
  { id: 103, customer_email: U, total: 75 },
  { id: 104, customer_email: U, total: 90 },
];

var Ks = {
  customers: {
    tone: `a`,
    columns: [
      { name: `email`, w: 106, tags: [`PK`] },
      { name: `name`, w: 50 },
    ],
  },
  orders: {
    tone: `b`,
    columns: [
      { name: `id`, w: 46 },
      { name: `customer_email`, w: 124 },
      { name: `total`, w: 52 },
    ],
  },
};

var qs = {
  customers: {
    tone: `a`,
    columns: [
      { name: `id`, w: 62, tags: [`PK`] },
      { name: `email`, w: 110 },
      { name: `name`, w: 50 },
    ],
  },
  orders: {
    tone: `b`,
    columns: [
      { name: `id`, w: 46 },
      { name: `customer_id`, w: 106 },
      { name: `total`, w: 52 },
    ],
  },
};

var Js = (e) => ({
  from: `customers`,
  join: {
    type: `left`,
    table: `orders`,
    on: [`orders.${e}`, `customers.${e === `customer_email` ? `email` : `id`}`],
  },
  where: (e) => e.get(`customers.name`) === `Ava`,
  select: [`customers.name`, `orders.id`, `orders.total`],
});

var Ys = (e) => ({
  kind: `slots`,
  title: `one email change`,
  slots: [{ id: `n`, text: `rows rewritten`, count: e, label: String(e), tone: e > 1 ? `c` : `b` }],
  tokens: [],
});

var Xs = {
  id: `choosing-keys`,
  title: `Choosing keys`,
  schema: Ks,
  db: { customers: { rows: Ws }, orders: { rows: Gs } },
  fk: [
    { from: `orders.customer_email`, to: `customers.email` },
    { from: `orders.customer_id`, to: `customers.id` },
  ],
  tables: [`customers`, `orders`],
  app: ({ rows: e, ready: t, opts: n }) => {
    let r = e.filter((e) => e.get(`orders.id`) != null);
    return {
      url: `shop.app/account/orders`,
      title: `Ava’s orders`,
      subtitle: t ? `${r.length} order${r.length === 1 ? `` : `s`}` : ``,
      chips: [{ text: n.email || U, on: !0 }],
      ready: t,
      items: r.map((e) => ({
        key: e.key,
        avatar: L(`Ava`),
        tone: `a`,
        title: `Order ${e.get(`orders.id`)}`,
        sub: `Ava`,
        meta: `$${e.get(`orders.total`)}`,
      })),
      empty: { title: `No orders yet`, text: `Your 3 orders are gone`, icon: `inbox` },
      status: t ? (r.length ? `${r.length} orders` : `orders missing`) : ``,
    };
  },
  steps: [
    {
      title: `Customers keyed by email`,
      tag: `CONCEPT`,
      query: Js(`customer_email`),
      sql: `-- customers: email text PRIMARY KEY
-- orders: customer_email text
SELECT customers.name, orders.id, orders.total
FROM customers
LEFT JOIN orders ON orders.customer_email = customers.email
WHERE customers.name = 'Ava';`,
      hl: [1, 2],
      show: { links: [`fk`] },
      body: `<p>An email is unique per customer, so this shop made it the primary key, and each order stores the email of whoever placed it. Ava’s account page joins on it to list her three orders.</p>
             <p>The keys are coloured by value: every order carrying <code>${U}</code> matches Ava’s row in colour, and a line ties each one to her.</p>`,
    },
    {
      title: `Ava changes her email`,
      tag: `WATCH OUT`,
      apply: (e) => {
        e.customers.rows.find((e) => e.id === 1).email = Us;
      },
      orphans: !0,
      sql: `UPDATE customers SET email = '${Us}'
WHERE email = '${U}';

-- her account page asks again:
SELECT customers.name, orders.id, orders.total
FROM customers
LEFT JOIN orders ON orders.customer_email = customers.email
WHERE customers.name = 'Ava';`,
      hl: [1, 2],
      badges: {
        "orders:101": { text: `no match`, tone: `warn` },
        "orders:103": { text: `no match`, tone: `warn` },
        "orders:104": { text: `no match`, tone: `warn` },
      },
      ui: { email: Us },
      body: `<p>Ava gets a new email address and updates her profile. Her key changes, but her three orders still say <code>${U}</code>, which now belongs to nobody. Their lines dangle: they point at the table and find no row.</p>
             <p>Her account page shows no orders. (With a foreign key declared, Postgres would have refused the update instead, leaving Ava stuck with her old email.)</p>`,
    },
    {
      title: `Cascading the change`,
      tag: `PATTERN`,
      apply: (e) => {
        e.orders.rows.filter((e) => e.customer_email === U).forEach((e) => (e.customer_email = Us));
      },
      aside: Ys(4),
      sql: `-- orders.customer_email REFERENCES customers (email)
--   ON UPDATE CASCADE
UPDATE customers SET email = '${Us}'
WHERE email = '${U}';   -- + 3 order rows`,
      hl: [2],
      body: `<p><code>ON UPDATE CASCADE</code> follows the change into every row that points at the old value. Her three orders are rewritten, and the lines reconnect.</p>
             <p>It works, but one profile edit just rewrote four rows, and would rewrite every invoice, review and log line that stores her email. And a key that people can see and change, like an email, will change.</p>`,
    },
    {
      title: `A key that means nothing`,
      tag: `PATTERN`,
      schema: qs,
      rewind: !0,
      apply: (e) => {
        ((e.customers.rows = Ws.map((e) => ({ ...e }))),
          (e.orders.rows = Gs.map(({ customer_email: e, ...t }) => ({ ...t, customer_id: e === U ? 1 : 2 }))));
      },
      query: Js(`customer_id`),
      aside: null,
      sql: `-- customers: id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
--            email text UNIQUE
-- orders: customer_id int REFERENCES customers (id)`,
      hl: [1, 2, 3],
      ui: { email: U },
      body: `<p>Start again with a plain number as the key. <code>id</code> is generated by the database, shown to nobody, and means nothing, so there is never a reason to change it. Orders point at the id.</p>
             <p>The email is still unique (a <code>UNIQUE</code> constraint keeps that rule), but it’s just a column now, like the name.</p>`,
    },
    {
      title: `Change the email again`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.customers.rows.find((e) => e.id === 1).email = Us;
      },
      aside: Ys(1),
      sql: `UPDATE customers SET email = '${Us}'
WHERE id = 1;`,
      hl: [1, 2],
      ui: { email: Us },
      body: `<p>Ava changes her email again. One cell in one row changes. Her orders point at id 1, which didn’t move, so every line stays connected and her account page still lists all three.</p>
             <p>That’s why most tables use a generated id (or a UUID) as the primary key, and keep real-world identifiers like emails, usernames and product codes as unique columns that are free to change.</p>`,
    },
  ],
};

var Zs = [
  [`1/5`, `2026-01-05`],
  [`2/14`, `2026-02-14`],
  [`9/1`, `2026-09-01`],
  [`10/2`, `2026-10-02`],
  [`11/20`, `2026-11-20`],
];

var Qs = {
  orders: {
    tone: `b`,
    columns: [
      { name: `id`, w: 46 },
      { name: `placed`, w: 78, tags: [`TEXT`] },
      { name: `total`, w: 52 },
    ],
  },
};

var $s = {
  orders: {
    tone: `b`,
    columns: [
      { name: `id`, w: 46 },
      { name: `placed`, w: 112, tags: [`DATE`] },
      { name: `total`, w: 52 },
    ],
  },
};

var ec = {
  cart: {
    tone: `a`,
    columns: [
      { name: `id`, w: 38 },
      { name: `item`, w: 70 },
      { name: `price`, w: 92, tags: [`FLOAT`] },
    ],
  },
};

var tc = {
  cart: {
    tone: `a`,
    columns: [
      { name: `id`, w: 38 },
      { name: `item`, w: 70 },
      { name: `price`, w: 104, tags: [`NUMERIC`], fmt: `dec2` },
    ],
  },
};

var nc = {
  from: `orders`,
  select: [`orders.id`, `orders.placed`, `orders.total`],
  orderBy: [{ col: `orders.placed`, dir: `desc` }],
};

var rc = (e) => (typeof e == `number` ? String(e) : e);

var ic = {
  id: `data-types`,
  title: `Data types`,
  schema: { ...Qs, ...ec },
  db: {
    orders: { rows: Zs.map(([e], t) => ({ id: 101 + t, placed: e, total: [40, 120, 75, 60, 90][t] })) },
    cart: {
      rows: [
        { id: 1, item: `Sticker`, price: 0.1 },
        { id: 2, item: `Pin`, price: 0.2 },
      ],
    },
  },
  tables: [`orders`, `cart`],
  app: ({ rows: e, ready: t, opts: n }) => {
    if (n.cart) {
      let r = e[0]?.get(`total`);
      return {
        url: `shop.app/checkout`,
        title: `Checkout`,
        subtitle: `Sticker + Pin`,
        chips: [{ text: `Coupon: pay exactly $0.30, get a gift`, on: !0 }],
        ready: t,
        items: e.map((e) => ({
          key: e.key,
          icon: `cart`,
          tone: `a`,
          title: `Total: $${n.gift ? r.toFixed(2) : rc(r)}`,
          sub: n.gift ? `Coupon applied: free gift ✓` : `Coupon not applied: total isn’t $0.30`,
          warn: !n.gift,
        })),
        status: t ? (n.gift ? `coupon works` : `coupon refused`) : ``,
      };
    }
    return {
      url: `shop.app/admin/orders` + (n.qs || ``),
      title: n.title || `Latest orders`,
      subtitle: t ? n.subtitle || `Newest first` : ``,
      chips: n.chip ? [{ text: n.chip, on: !0, icon: `filter` }] : [],
      ready: t,
      items: e.map((e, t) => ({
        key: e.key,
        avatar: String(t + 1),
        tone: `b`,
        title: `Order ${e.get(`orders.id`)}`,
        sub: `placed ${e.get(`orders.placed`)}`,
        meta: `$${e.get(`orders.total`)}`,
        warn: !!n.wrongFirst && t === 0,
      })),
      empty: { title: `No orders`, text: n.emptyText || `` },
      status: t ? `${e.length} orders` : ``,
    };
  },
  steps: [
    {
      title: `Dates stored as text sort as text`,
      tag: `WATCH OUT`,
      tableOrder: [`orders`],
      query: nc,
      sql: `-- placed text  ('month/day')
SELECT id, placed, total
FROM orders
ORDER BY placed DESC;`,
      hl: [1, 4],
      ui: { wrongFirst: !0, subtitle: `Newest first?` },
      body: `<p>Someone stored order dates as text, the way people write them: <code>9/1</code>, <code>10/2</code>. The admin page lists the latest orders first, and the top one is from September, though November’s order is right there.</p>
             <p>Text sorts character by character. <code>'9'</code> comes after <code>'1'</code>, so <code>'9/1'</code> sorts above <code>'11/20'</code> and <code>'10/2'</code>. To Postgres these are strings; it has no idea they’re dates.</p>`,
      callouts: [{ at: `res:orders:103`, text: `Sep above Nov`, side: `r`, dx: 70, dy: 0, tone: `warn` }],
    },
    {
      title: `Comparisons go wrong too`,
      tag: `WATCH OUT`,
      query: { ...nc, where: (e) => e.get(`orders.placed`) >= `9/1` },
      sql: `SELECT id, placed, total
FROM orders
WHERE placed >= '9/1'
ORDER BY placed DESC;`,
      hl: [3],
      ui: {
        wrongFirst: !1,
        title: `Orders since September`,
        subtitle: `From 9/1 on`,
        chip: `Since Sep 1`,
        qs: `?since=9/1`,
        emptyText: ``,
      },
      body: `<p>“Orders since September 1st” should be three orders. Comparing text, <code>'10/2' &gt;= '9/1'</code> is false, because <code>'1'</code> is less than <code>'9'</code>. October and November drop out, and the page shows one order.</p>
             <p>No error, just wrong answers. And nothing stops someone typing <code>'13/45'</code> or <code>'next week'</code> into the column.</p>`,
    },
    {
      title: `Use the date type`,
      tag: `PATTERN`,
      schema: $s,
      apply: (e) => {
        e.orders.rows.forEach((e) => (e.placed = Zs.find(([t]) => t === e.placed)[1]));
      },
      query: { ...nc, where: (e) => e.get(`orders.placed`) >= `2026-09-01` },
      sql: `ALTER TABLE orders
  ALTER COLUMN placed TYPE date
  USING to_date(placed || '/2026', 'MM/DD/YYYY');

SELECT id, placed, total FROM orders
WHERE placed >= '2026-09-01'
ORDER BY placed DESC;`,
      hl: [2, 3],
      ui: { subtitle: `From Sep 1 on` },
      body: `<p>Convert the column to <code>date</code>. Postgres now stores real dates, sorts them by time, compares them as dates, and refuses anything that isn’t one.</p>
             <p>November comes first and all three autumn orders are back. The same goes for <code>timestamptz</code> for moments in time, <code>int</code> for counts and <code>boolean</code> for yes/no: the type is a rule the database keeps for you.</p>`,
    },
    {
      title: `Money in floating point`,
      tag: `WATCH OUT`,
      tableOrder: [`cart`],
      query: { from: `cart`, select: [{ as: `total`, agg: `sum`, of: `cart.price`, w: 160 }] },
      sql: `-- price float
SELECT SUM(price) AS total FROM cart;  -- 0.1 + 0.2

-- the coupon check:
-- total = 0.30 ?`,
      hl: [1, 2],
      ui: { cart: !0, gift: !1 },
      body: `<p>Prices were stored as <code>float</code>. A sticker for $0.10 and a pin for $0.20 add up to… <code>0.30000000000000004</code>.</p>
             <p>Floating point stores numbers in binary, and most decimal fractions (like 0.1) can’t be written exactly in binary, just as ⅓ can’t be written exactly in decimal. The tiny error is enough for the “exactly $0.30” coupon check to fail, and over many sums the pennies drift.</p>`,
    },
    {
      title: `Use numeric for money`,
      tag: `PATTERN`,
      schema: tc,
      query: {
        from: `cart`,
        select: [
          { as: `total`, agg: `sum`, of: `cart.price`, w: 160, fmt: `dec2`, wrap: (e) => Math.round(e * 100) / 100 },
        ],
      },
      sql: `ALTER TABLE cart
  ALTER COLUMN price TYPE numeric(10, 2);

SELECT SUM(price) AS total FROM cart;  -- 0.30`,
      hl: [2, 4],
      ui: { gift: !0 },
      body: `<p><code>numeric(10, 2)</code> stores decimal numbers exactly, with two digits after the point. 0.10 + 0.20 is exactly 0.30, and the coupon works.</p>
             <p>Use <code>numeric</code> (or whole cents in an <code>int</code>) for money and anything else that must add up to the penny; keep <code>float</code> for measurements where a tiny error doesn’t matter.</p>`,
    },
  ],
};

var ac = [
  { id: 1, name: `Ava`, city: `Paris` },
  { id: 2, name: `Ben`, city: `Oslo` },
  { id: 3, name: `Cleo`, city: `Paris` },
];

var oc = [
  { id: 1, name: `Lamp`, category: `Lighting` },
  { id: 2, name: `Desk`, category: `Furniture` },
  { id: 3, name: `Chair`, category: `Furniture` },
];

var sc = [
  { id: 101, customer_id: 1, product_id: 1, total: 40 },
  { id: 102, customer_id: 2, product_id: 2, total: 120 },
  { id: 103, customer_id: 1, product_id: 3, total: 75 },
  { id: 104, customer_id: 3, product_id: 1, total: 45 },
  { id: 105, customer_id: 2, product_id: 1, total: 60 },
  { id: 106, customer_id: 1, product_id: 2, total: 90 },
];

var cc = [101, 103, 106];

var lc = (e) =>
  e.orders.rows.map((t) => ({
    id: t.id,
    city: e.customers.rows.find((e) => e.id === t.customer_id).city,
    category: e.products.rows.find((e) => e.id === t.product_id).category,
    total: t.total,
  }));

var uc = { as: `revenue`, agg: `sum`, of: `orders.total`, w: 70 };

var dc = {
  from: `orders`,
  joins: [
    { type: `inner`, table: `customers`, on: [`customers.id`, `orders.customer_id`] },
    { type: `inner`, table: `products`, on: [`products.id`, `orders.product_id`] },
  ],
  select: [`customers.city`, `products.category`, uc],
  groupBy: [`customers.city`, `products.category`],
  orderBy: [{ col: `revenue`, dir: `desc` }],
};

var fc = {
  from: `sales_report`,
  select: [`sales_report.city`, `sales_report.category`, { ...uc, of: `sales_report.total` }],
  groupBy: [`sales_report.city`, `sales_report.category`],
  orderBy: [{ col: `revenue`, dir: `desc` }],
};

var pc = `SELECT city, category, SUM(total) AS revenue
FROM sales_report
GROUP BY city, category
ORDER BY revenue DESC;`;

var mc = (e, t) => ({
  kind: `slots`,
  title: `cost`,
  slots: [
    { id: `read`, text: `joins per report`, count: e, label: String(e), tone: e ? `c` : `b` },
    { id: `write`, text: `rows written when Ava moves`, count: t, label: String(t), tone: t > 1 ? `c` : `b` },
  ],
  tokens: [],
});

var hc = {
  id: `denormalize`,
  title: `When to denormalize`,
  schema: {
    customers: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 50 },
        { name: `city`, w: 54 },
      ],
    },
    orders: {
      tone: `b`,
      columns: [
        { name: `id`, w: 46 },
        { name: `customer_id`, w: 96 },
        { name: `product_id`, w: 86 },
        { name: `total`, w: 50 },
      ],
    },
    products: {
      tone: `a`,
      columns: [
        { name: `id`, w: 38 },
        { name: `name`, w: 50 },
        { name: `category`, w: 88 },
      ],
    },
    sales_report: {
      tone: `c`,
      columns: [
        { name: `id`, w: 46 },
        { name: `city`, w: 54 },
        { name: `category`, w: 88 },
        { name: `total`, w: 50 },
      ],
    },
  },
  db: { customers: { rows: ac }, orders: { rows: sc }, products: { rows: oc }, sales_report: { rows: [] } },
  fk: [
    { from: `orders.customer_id`, to: `customers.id` },
    { from: `orders.product_id`, to: `products.id` },
  ],
  tables: [`customers`, `orders`, `products`, `sales_report`],
  uiLayout: `table`,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/reports/sales`,
    title: `Sales by city`,
    subtitle: (t && n.subtitle) || ``,
    chips: [],
    ready: t,
    head: [`City`, `Category`, `Revenue`],
    colsW: [86, 104, 70],
    items: e.map((e) => {
      let t = e.values[0],
        r = e.values[1];
      return {
        key: `${t}·${r}`,
        cols: [t, r, `$${e.values[2]}`],
        warn: !!n.stale && t === `Paris` && n.stale.includes(r),
      };
    }),
    footer: n.note ? `<span class="ui-toast tone-${n.noteTone || `warn`}">${n.note}</span>` : null,
    status: t ? `${e.length} rows` : ``,
  }),
  steps: [
    {
      title: `A report built from joins`,
      tag: `CONCEPT`,
      tableOrder: [`customers`, `orders`, `products`],
      query: dc,
      sql: `SELECT customers.city, products.category,
       SUM(orders.total) AS revenue
FROM orders
JOIN customers ON customers.id = orders.customer_id
JOIN products  ON products.id = orders.product_id
GROUP BY customers.city, products.category
ORDER BY revenue DESC;`,
      hl: [4, 5],
      show: { links: [`match`] },
      aside: mc(2, 1),
      ui: { subtitle: `Revenue per city and category` },
      body: `<p>The sales report groups revenue by the customer’s city and the product’s category. In a normalized design those live in different tables, so every load joins orders to customers and to products, then groups.</p>
             <p>With six orders that’s nothing. With fifty million, and a dashboard that reloads every minute, those joins are the expensive part, every single time.</p>`,
    },
    {
      title: `Store a flattened copy`,
      tag: `PATTERN`,
      apply: (e) => {
        e.sales_report.rows = lc(e);
      },
      tableOrder: [`customers`, `orders`, `products`, `sales_report`],
      copied: Object.fromEntries(sc.map((e) => [`sales_report:${e.id}`, `orders:${e.id}`])),
      query: fc,
      sql: `CREATE TABLE sales_report AS
SELECT orders.id, customers.city, products.category, orders.total
FROM orders
JOIN customers ON customers.id = orders.customer_id
JOIN products  ON products.id = orders.product_id;

${pc}`,
      hl: [1, 2, 8],
      show: { links: [] },
      aside: mc(0, 1),
      body: `<p>Do the joins once and keep the answer: <code>sales_report</code> stores every order with its city and category copied in. The report reads one table with no joins at all.</p>
             <p>That’s <b>denormalizing</b>: deliberately storing a fact in more than one place, to make a read cheaper. The cities that normalization carefully stored once are copied again.</p>`,
    },
    {
      title: `The copy goes stale`,
      tag: `WATCH OUT`,
      apply: (e) => {
        e.customers.rows.find((e) => e.id === 1).city = `Lyon`;
      },
      sql: `UPDATE customers SET city = 'Lyon' WHERE id = 1;

-- the report still reads the copy:
${pc}`,
      hl: [1],
      badges: Object.fromEntries(cc.map((e) => [`sales_report:${e}`, { text: `still Paris`, tone: `warn` }])),
      ui: { stale: [`Furniture`, `Lighting`], note: `Ava’s orders are counted in Paris, not Lyon` },
      body: `<p>Ava moves to Lyon. Her row in <code>customers</code> changes, but nothing touches <code>sales_report</code>: her three orders there still say Paris.</p>
             <p>The report is now wrong, and it doesn’t look wrong. This is exactly the update anomaly normalization was there to prevent, invited back on purpose.</p>`,
    },
    {
      title: `Every change must reach every copy`,
      tag: `PATTERN`,
      apply: (e) => {
        e.sales_report.rows.filter((e) => cc.includes(e.id)).forEach((e) => (e.city = `Lyon`));
      },
      sql: `-- in the same transaction as the customer update
-- (or in a trigger on customers):
UPDATE sales_report SET city = 'Lyon'
WHERE id IN (SELECT id FROM orders WHERE customer_id = 1);

${pc}`,
      hl: [3, 4],
      aside: mc(0, 4),
      ui: { stale: null, note: `Report fixed: 1 change, 4 writes`, noteTone: `ok` },
      body: `<p>To keep the copy honest, every write that changes a city must also update the copies: in the same transaction, or in a trigger on <code>customers</code>. One move now writes four rows.</p>
             <p>And it’s easy to miss a path: an admin tool, a bulk import, a fix run by hand. Each one has to know the copy exists.</p>`,
    },
    {
      title: `Or rebuild it on a schedule`,
      tag: `PATTERN`,
      scan: { table: `sales_report`, rows: sc.map((e) => `sales_report:${e.id}`), stagger: 120 },
      sql: `CREATE MATERIALIZED VIEW sales_report AS
SELECT orders.id, customers.city, products.category, orders.total
FROM orders
JOIN customers ON customers.id = orders.customer_id
JOIN products  ON products.id = orders.product_id;

-- every hour:
REFRESH MATERIALIZED VIEW sales_report;`,
      hl: [1, 8],
      aside: mc(0, 1),
      ui: { note: `Up to an hour old, never inconsistent`, noteTone: `ok` },
      body: `<p>A simpler deal for reports: a <b>materialized view</b> is a stored copy of a query’s result that Postgres rebuilds when you say <code>REFRESH</code>. Writes stay simple (one row when Ava moves), and the report is at most an hour out of date.</p>
             <p>So: normalize by default, and denormalize only where a read is too slow to compute every time, and you’ve decided how the copy stays correct, whether by updating every copy or by accepting a refresh delay.</p>`,
    },
  ],
};

var gc = [
  {
    n: `01`,
    title: `Tables & Queries`,
    lessons: [
      { lesson: Fr },
      { lesson: Lr },
      { lesson: Hr },
      { lesson: Er },
      { lesson: kr },
      { lesson: Ur },
      { lesson: qr },
      { lesson: ei },
    ],
  },
  {
    n: `02`,
    title: `Joins`,
    lessons: [
      { lesson: Ut },
      { lesson: Bt },
      { lesson: Yt },
      { lesson: en },
      { lesson: rn },
      { lesson: sn },
      { lesson: pn },
      { lesson: vn },
    ],
  },
  {
    n: `03`,
    title: `Aggregation`,
    lessons: [
      { lesson: En },
      { lesson: Pn },
      { lesson: Vn },
      { lesson: Jn },
      { lesson: nr },
      { lesson: cr },
      { lesson: mr },
      { lesson: wr },
    ],
  },
  {
    n: `04`,
    title: `Subqueries, CTEs & Sets`,
    lessons: [
      { lesson: li },
      { lesson: hi },
      { lesson: wi },
      { lesson: Ni },
      { lesson: Bi },
      { lesson: Wi },
      { lesson: Yi },
    ],
  },
  {
    n: `05`,
    title: `Window Functions`,
    lessons: [{ lesson: na }, { lesson: ha }, { lesson: Ta }, { lesson: Na }, { lesson: Va }, { lesson: Xa }],
  },
  {
    n: `06`,
    title: `Changing Data`,
    lessons: [{ lesson: Mr }, { lesson: to }, { lesson: oo }, { lesson: fo }, { lesson: _o }],
  },
  {
    n: `07`,
    title: `Indexes & Performance`,
    lessons: [{ lesson: Do }, { lesson: No }, { lesson: Ro }, { lesson: Go }, { lesson: Zo }],
  },
  {
    n: `08`,
    title: `Databases in Real Apps`,
    lessons: [{ lesson: is }, { lesson: ds }, { lesson: gs }, { lesson: xs }, { lesson: Os }],
  },
  {
    n: `09`,
    title: `Designing Tables`,
    lessons: [{ lesson: Fs }, { lesson: Hs }, { lesson: Xs }, { lesson: ic }, { lesson: hc }],
  },
];

gc.flatMap((e) => e.lessons.filter((e) => e.lesson).map((t) => ({ ...t.lesson, chapter: e })));

var _c = gc.reduce((e, t) => e + t.lessons.length, 0);

var W = (e, t) => `${e}:${t.id}`;

var G = (e, t) => {
  let [n, r] = t.split(`.`),
    i = e[n];
  return i == null ? null : (i[r] ?? null);
};

function vc(e) {
  return Object.keys(e)
    .sort()
    .map((t) => (e[t] ? W(t, e[t]) : `${t}:∅`))
    .join(`+`);
}

var yc = {
  count: (e, t) => (t ? e.length : e.filter((e) => e != null).length),
  sum: (e) => (e.some((e) => e != null) ? e.reduce((e, t) => e + (t ?? 0), 0) : null),
  avg: (e) => {
    let t = e.filter((e) => e != null);
    return t.length ? t.reduce((e, t) => e + t, 0) / t.length : null;
  },
  min: (e) => e.filter((e) => e != null).reduce((e, t) => (e == null || t < e ? t : e), null),
  max: (e) => e.filter((e) => e != null).reduce((e, t) => (e == null || t > e ? t : e), null),
};

function bc(e, t, n) {
  let { op: r, queries: i } = n.set,
    a = i.map((n) => xc(e, t, n));
  if (a.some((e) => e.error)) return { ...a.find((e) => e.error), set: r };
  let [o, s] = a,
    c = [...new Set(a.flatMap((e) => e.tables))],
    l = Object.assign({}, ...a.map((e) => e.base)),
    u = (e) => JSON.stringify(e.values),
    d = (e) => (t) => ({ ...t, ownCols: e.columns, merged: [] }),
    f = o.rows.map(d(o)),
    p = s.rows.map(d(s)),
    m = new Map();
  p.forEach((e) => m.set(u(e), [...(m.get(u(e)) || []), e]));
  let h = [];
  f.forEach((e) => (m.get(u(e)) || []).forEach((t) => h.push([e.sources[0], t.sources[0]])));
  let g = {},
    _ = (e) => {
      let t = new Map();
      return e.filter((e) => {
        let n = t.get(u(e));
        return n ? (n.merged.push(e.key), (g[e.key] = n.key), !1) : (t.set(u(e), e), !0);
      });
    },
    v;
  if (
    (r === `union all`
      ? (v = [...f, ...p])
      : r === `union`
        ? (v = _([...f, ...p]))
        : r === `intersect`
          ? ((v = _(f).filter((e) => m.has(u(e)))),
            v.forEach((e) =>
              m.get(u(e)).forEach((t) => {
                (e.merged.push(t.key), (g[t.key] = e.key));
              }),
            ))
          : (v = _(f).filter((e) => !m.has(u(e)))),
    n.orderBy?.length)
  ) {
    let e = (e) => o.columns.findIndex((t) => t.ref === e || t.as === e || t.col === e);
    v = v
      .map((e, t) => ({ r: e, i: t }))
      .sort((t, r) => {
        for (let i of n.orderBy) {
          let n = t.r.values[e(i.col)],
            a = r.r.values[e(i.col)];
          if (n !== a) return (n < a ? -1 : 1) * (i.dir === `desc` ? -1 : 1);
        }
        return t.i - r.i;
      })
      .map((e) => e.r);
  }
  let y = new Map([...f, ...p].map((e) => [e.key, e.sources])),
    b = new Set(v.map((e) => e.key)),
    x = new Set();
  [...f, ...p].forEach((e) => (b.has(e.key) || b.has(g[e.key])) && y.get(e.key).forEach((e) => x.add(e)));
  let S = {};
  return (
    a.forEach((e) =>
      Object.entries(e.srcState).forEach(([e, t]) => {
        S[e] = t === `match` ? (x.has(e) ? `match` : `out`) : t;
      }),
    ),
    {
      tables: c,
      base: l,
      columns: o.columns.map((e) => ({ ...e })),
      rows: v.map((e) => ({ ...e, cut: null })),
      matches: h,
      probes: [],
      srcState: S,
      mergedInto: g,
      dropped: [],
      grouped: !1,
      offset: 0,
      limit: null,
      set: r,
    }
  );
}

function xc(e, t, n) {
  if (n.set) return bc(e, t, n);
  let r = n.from,
    i = [r],
    a = { [r]: r },
    o = [],
    s = [],
    c = [],
    l = new Set(),
    u = new Set(),
    d = (t) => ({ ...t, db: e, get: (e) => G(t, e) });
  if (n.joins) {
    o = e[r].rows.map((e) => ({ [r]: e }));
    let t = new Set();
    for (let r of n.joins) {
      let n = r.as || r.table;
      ((a[n] = r.table), i.push(n));
      let [c, l] = r.on,
        [u, f] = c.split(`.`),
        [p, m] = l.split(`.`),
        [h, g, _] = u === n ? [f, p, m] : [m, u, f],
        v = [];
      for (let i of o) {
        let a = i[g]?.[_],
          o = a == null ? [] : e[r.table].rows.filter((e) => e[h] === a && (!r.and || r.and(d({ ...i, [n]: e }))));
        for (let e of o) {
          v.push({ ...i, [n]: e });
          let r = `${W(g, i[g])}~${W(n, e)}`;
          t.has(r) || (t.add(r), s.push([W(g, i[g]), W(n, e)]));
        }
        !o.length && r.type === `left` && v.push({ ...i, [n]: null });
      }
      o = v;
    }
  } else if (n.join) {
    let t = n.join.as || n.join.table;
    ((a[t] = n.join.table), i.push(t));
    let c = n.join.type || `inner`,
      f,
      p;
    if (c !== `cross`) {
      let [e, t] = n.join.on,
        [i, a] = e.split(`.`),
        [, o] = t.split(`.`);
      ((f = i === r ? a : o), (p = i === r ? o : a));
    }
    let m = (e, i) =>
      c === `cross` || (e[f] != null && e[f] === i[p] && (!n.join.and || n.join.and(d({ [r]: e, [t]: i }))));
    for (let n of e[r].rows) {
      let i = !1;
      for (let c of e[a[t]].rows)
        m(n, c) && (o.push({ [r]: n, [t]: c }), s.push([W(r, n), W(t, c)]), l.add(W(r, n)), u.add(W(t, c)), (i = !0));
      i || (c !== `left` && c !== `full`) || o.push({ [r]: n, [t]: null });
    }
    if (c === `right` || c === `full`) for (let n of e[a[t]].rows) u.has(W(t, n)) || o.push({ [r]: null, [t]: n });
  } else if (n.exists) {
    let t = n.exists.table;
    ((a[t] = t), i.push(t));
    let [s, d] = n.exists.on,
      [f, p] = s.split(`.`),
      [, m] = d.split(`.`),
      h = f === r ? p : m,
      g = f === r ? m : p;
    for (let i of e[r].rows) {
      let a = e[t].rows.find((e) => i[h] != null && i[h] === e[g]);
      (c.push({ from: W(r, i), to: a ? W(t, a) : null }),
        a && (l.add(W(r, i)), u.add(W(t, a))),
        !!a != !!n.exists.not && o.push({ [r]: i }));
    }
  } else o = e[r].rows.map((e) => ({ [r]: e }));
  if (n.error)
    return {
      tables: i,
      base: a,
      columns: [],
      rows: [],
      matches: [],
      probes: [],
      srcState: {},
      mergedInto: {},
      groups: [],
      dropped: [],
      offset: 0,
      limit: null,
      error: n.error,
    };
  let f = new Set();
  o.forEach((e) => i.forEach((t) => e[t] && f.add(W(t, e[t]))));
  let p = n.where ? o.filter((e) => n.where(d(e))) : o.slice(),
    m = new Set();
  p.forEach((e) => i.forEach((t) => e[t] && m.add(W(t, e[t]))));
  let h = [],
    g = (e) => t[e] || t[a[e]];
  for (let e of n.select || [`*`]) {
    if (typeof e == `object` && e.ref) {
      let [t, n] = e.ref.split(`.`),
        r = g(t).columns.find((e) => e.name === n);
      h.push({ table: t, col: n, as: e.as, w: e.w ?? r?.w ?? 70, fmt: r?.fmt, ref: e.ref, label: e.as });
      continue;
    }
    if (typeof e == `object`) {
      h.push({
        table: `=`,
        col: e.as,
        as: e.as,
        w: e.w ?? 80,
        fmt: e.fmt,
        expr: e.expr,
        case: e.case,
        else: e.else,
        agg: e.agg,
        of: e.of,
        filter: e.filter,
        wrapAgg: e.wrap,
        post: !!e.post,
        win: e.win,
        partitionBy: e.partitionBy || [],
        wOrder: e.orderBy || [],
        frame: e.frame || null,
        offset: e.offset ?? 1,
        dflt: e.default ?? null,
        from: e.from || (e.win ? [] : e.of && e.of !== `*` ? [e.of] : []),
        fill: !!e.fill,
        ref: e.key || `=.${e.as}`,
      });
      continue;
    }
    let [t, a] = e.includes(`.`) ? e.split(`.`) : [null, e];
    if (a === `*`)
      for (let e of t ? [t] : n.exists ? [r] : i)
        for (let t of g(e).columns) h.push({ table: e, col: t.name, w: t.w, fmt: t.fmt, ref: `${e}.${t.name}` });
    else {
      let e = g(t).columns.find((e) => e.name === a);
      h.push({ table: t, col: a, w: e?.w ?? 70, fmt: e?.fmt, ref: `${t}.${a}` });
    }
  }
  let _ = h.map((e) => e.as || e.col);
  h.forEach((e) => {
    e.label ||
      ((e.label = e.table !== `=` && _.filter((t) => t === e.col).length > 1 ? `${e.table}.${e.col}` : e.col),
      e.label.length > 10 && e.label.includes(`.`) && (e.w = Math.max(e.w, e.label.length * 7 + 14)));
  });
  let v = (e) => ({
      tables: i,
      base: a,
      columns: [],
      rows: [],
      matches: s,
      probes: c,
      srcState: {},
      mergedInto: {},
      groups: [],
      dropped: [],
      offset: 0,
      limit: null,
      error: e,
    }),
    y = (t) => {
      let n = {},
        r = { ...t, db: e, get: (e) => (e.startsWith(`=.`) ? (n[e.slice(2)] ?? null) : G(t, e)) },
        i = [],
        a = [];
      return (
        h.forEach((e) => {
          let o;
          if (e.case) {
            let t = e.case.find((e) => e.when(r));
            ((o = t ? t.then : (e.else ?? null)), a.push(t ? t.id : e.else === void 0 ? `none` : `else`));
          } else
            e.win || e.post
              ? ((o = null), a.push(void 0))
              : ((o = e.expr ? e.expr(r) : G(t, `${e.table}.${e.col}`)), a.push(void 0));
          (i.push(o), e.as && (n[e.as] = o));
        }),
        { c: t, values: i, gates: a, merged: [] }
      );
    },
    b = (e, t) => {
      let n = h.findIndex((e) => e.as && (e.as === t || `=.${e.as}` === t));
      return n >= 0 ? e.values[n] : G(e.c, t);
    },
    x = (e) => (t, n) => {
      for (let r of e) {
        let e = b(t, r.col),
          i = b(n, r.col);
        if (e === i) continue;
        let a = r.dir === `desc`;
        return e == null ? (a ? -1 : 1) : i == null ? (a ? 1 : -1) : (e < i ? -1 : 1) * (a ? -1 : 1);
      }
      return 0;
    },
    S = (t) => {
      let r = (e) => e.key || vc(e.c);
      for (let e of h.filter((e) => e.win)) {
        let i = h.indexOf(e),
          a = new Map();
        for (let n of t) {
          let t = e.partitionBy.map((e) => b(n, e)),
            r = JSON.stringify(t);
          (a.has(r) || a.set(r, { vals: t, rows: [] }), a.get(r).rows.push(n));
        }
        for (let [t, o] of a) {
          let a = e.wOrder,
            s = a.length
              ? o.rows
                  .map((e, t) => ({ e, i: t }))
                  .sort((e, t) => x(a)(e.e, t.e) || e.i - t.i)
                  .map((e) => e.e)
              : o.rows.slice(),
            c = (e) => JSON.stringify(a.map((t) => b(e, t.col))),
            l = {},
            u = {},
            d = [],
            f = 0;
          (s.forEach((e, t) => {
            let n = c(e);
            (n in l || ((l[n] = t), f++), (u[n] = t), d.push(f));
          }),
            s.forEach((f, p) => {
              let m = c(f),
                h = null,
                g = [],
                _ = null;
              if (e.win === `row_number`) h = p + 1;
              else if (e.win === `rank`) h = l[m] + 1;
              else if (e.win === `dense_rank`) h = d[p];
              else if (e.win === `lag` || e.win === `lead`) {
                let t = s[e.win === `lag` ? p - e.offset : p + e.offset];
                ((h = t ? b(t, e.of) : e.dflt), (_ = t ? r(t) : null));
              } else {
                let t = 0,
                  n = s.length - 1;
                e.frame
                  ? ((t = Math.max(0, p + e.frame[0])), (n = Math.min(s.length - 1, p + e.frame[1])))
                  : a.length && (n = u[m]);
                let i = s.slice(t, n + 1),
                  o = e.of === `*`;
                ((h = yc[e.win](o ? i.map(() => 1) : i.map((t) => b(t, e.of)), o)), (g = i.map(r)));
              }
              ((f.values[i] = h),
                (f.win = { ...(f.win || {}), [e.as]: { part: t, i: p, members: g, from: _, ties: u[m] - l[m] + 1 } }),
                e.partitionBy.length &&
                  !f.band &&
                  n.bands !== !1 &&
                  (f.band = { id: t, label: o.vals.map((e) => String(e)).join(` · `) }));
            }));
        }
      }
      t.forEach((t) => {
        let r = {};
        (h.forEach((e, n) => e.as && (r[e.as] = t.values[n])),
          h.forEach((n, i) => {
            n.post &&
              ((t.values[i] = n.expr({
                ...t.c,
                db: e,
                get: (e) => (e.startsWith(`=.`) ? (r[e.slice(2)] ?? null) : G(t.c, e)),
              })),
              (r[n.as] = t.values[i]));
          }),
          n.qualify &&
            (t.qcut = !n.qualify({
              ...t.c,
              db: e,
              get: (e) => (e.startsWith(`=.`) ? (r[e.slice(2)] ?? null) : (r[e] ?? G(t.c, e))),
            })));
      });
    },
    C = !!n.groupBy || h.some((e) => e.agg),
    w,
    T = [],
    E = [];
  if (C) {
    let t = n.groupBy || [],
      r = (e) => t.includes(e.ref) || (e.as && t.includes(e.as)),
      i = h.find((e) => !e.agg && !e.post && !r(e));
    if (i)
      return v(
        `column "${i.table === `=` ? i.as : `${i.table}.${i.col}`}" must appear in the GROUP BY clause or be used in an aggregate function`,
      );
    let a = (n) => {
        let r = { ...n, db: e, get: (e) => G(n, e) };
        return t.map((e) => {
          let t = h.find((t) => t.as === e);
          return t?.expr ? t.expr(r) : G(n, e);
        });
      },
      o = new Map();
    if (!n.groupBy) o.set(`[]`, { keyVals: [], combos: p });
    else
      for (let e of p) {
        let t = a(e),
          n = JSON.stringify(t);
        (o.has(n) || o.set(n, { keyVals: t, combos: [] }), o.get(n).combos.push(e));
      }
    for (let [t, r] of o) {
      let i = r.combos[0] || {},
        a = {},
        o = {
          db: e,
          members: r.combos,
          get: (e) => (e.startsWith(`=.`) ? (a[e.slice(2)] ?? null) : G(i, e)),
          count: () => r.combos.length,
          sum: (e) => yc.sum(r.combos.map((t) => G(t, e))),
          avg: (e) => yc.avg(r.combos.map((t) => G(t, e))),
        },
        s = h.map((t) => {
          let n;
          if (t.agg) {
            let e = t.filter ? r.combos.filter((e) => t.filter(d(e))) : r.combos,
              i = t.of === `*`;
            ((n = yc[t.agg](i ? e.map(() => 1) : e.map((e) => G(e, t.of)), i)), t.wrapAgg && (n = t.wrapAgg(n)));
          } else
            n = t.post
              ? t.expr(o)
              : t.expr
                ? t.expr({ ...i, db: e, get: (e) => (e.startsWith(`=.`) ? (a[e.slice(2)] ?? null) : G(i, e)) })
                : G(i, `${t.table}.${t.col}`);
          return (t.as && (a[t.as] = n), n);
        }),
        c = r.keyVals.length ? r.keyVals.map((e) => String(e)).join(` · `) : `all`,
        l = {
          c: i,
          values: s,
          gates: h.map(() => void 0),
          merged: [],
          group: { id: c, keyVals: r.keyVals, combos: r.combos },
          key: `grp:${t}`,
        };
      n.having && !n.having({ ...o, get: (e) => (e.startsWith(`=.`) ? (a[e.slice(2)] ?? null) : G(i, e)) })
        ? E.push(l)
        : T.push(l);
    }
    w = T.slice();
  } else ((w = p.map(y)), S(w));
  let D = {};
  if (n.distinct) {
    let e = new Map();
    w = w.filter((t) => {
      let n = JSON.stringify(t.values),
        r = e.get(n);
      return r ? (r.merged.push(vc(t.c)), (D[vc(t.c)] = vc(r.c)), !1) : (e.set(n, t), !0);
    });
  }
  let O = (e, t) => {
    let n = h.findIndex((e) => e.as && (e.as === t || `=.${e.as}` === t));
    return n >= 0 ? e.values[n] : G(e.c, t);
  };
  n.orderBy &&
    n.orderBy.length &&
    (w = w
      .map((e, t) => ({ e, i: t }))
      .sort((e, t) => {
        for (let r of n.orderBy) {
          let n = O(e.e, r.col),
            i = O(t.e, r.col),
            a = r.dir === `desc`;
          if (n === i) continue;
          if (n == null) return a ? -1 : 1;
          if (i == null) return a ? 1 : -1;
          let o = n < i ? -1 : 1;
          return a ? -o : o;
        }
        return e.i - t.i;
      })
      .map((e) => e.e));
  let k = n.offset || 0,
    ee = n.limit ?? 1 / 0,
    te = new Map(h.filter((e) => e.table !== `=`).map((e) => [`${e.table}.${e.col}`, h.indexOf(e)])),
    A = (e, t) => {
      let n = t < k ? `before` : t >= k + ee ? `after` : null,
        r = e.group
          ? [...new Set(e.group.combos.flatMap((e) => i.filter((t) => e[t]).map((t) => W(t, e[t]))))]
          : i.filter((t) => e.c[t]).map((t) => W(t, e.c[t]));
      return {
        key: e.key || vc(e.c),
        parts: e.c,
        sources: r,
        values: e.values,
        gates: e.gates,
        merged: e.merged,
        group: e.group || null,
        cut: e.qcut ? `qualify` : n,
        band: e.band || null,
        win: e.win || null,
        get: (t) => {
          if (!t.includes(`.`) || t.startsWith(`=.`)) {
            let n = h.findIndex((e) => e.as === t.replace(`=.`, ``));
            return n >= 0 ? e.values[n] : null;
          }
          let n = te.get(t);
          return n == null ? null : e.values[n];
        },
      };
    },
    j = w.map(A),
    M = {};
  for (let t of i)
    for (let i of e[a[t]].rows) {
      let e = W(t, i);
      if (n.exists && t !== r) {
        M[e] = u.has(e) ? `match` : `nomatch`;
        continue;
      }
      let a = !n.join || (t === r ? l.has(e) : u.has(e));
      M[e] = m.has(e) ? (a ? `match` : `kept`) : f.has(e) ? `out` : `nomatch`;
    }
  return {
    tables: i,
    base: a,
    columns: h,
    rows: j,
    matches: s,
    probes: c,
    srcState: M,
    mergedInto: D,
    dropped: E.map((e, t) => A(e, t)),
    grouped: C,
    offset: k,
    limit: n.limit ?? null,
    bands: j.some((e) => e.band),
    cutLabel: n.cutLabel || null,
  };
}

var Sc = (e) => structuredClone(e);

var Cc = { result: !0, ui: !0, states: !0, links: [], cut: !1 };

function wc(e, t, n) {
  let r = e ? e.columns.findIndex((e) => e.table === `=` && e.as === t) : -1,
    i = {};
  if (r < 0) return i;
  for (let t of e.rows) {
    let e = t.sources.find((e) => e.startsWith(n + `:`));
    e && (i[e] = t.gates[r]);
  }
  return i;
}

function Tc(e) {
  let t = Sc(e.db),
    n = { query: null, sql: ``, show: { ...Cc }, ui: {}, lanes: null, aside: null, derived: null },
    r = null,
    i = {},
    a = !1,
    o = [];
  e.steps.forEach((s, c) => {
    let l = t,
      u = null;
    (s.apply && ((t = Sc(t)), (u = s.apply(t) ?? null)), s.rewind && (l = t));
    for (let [n, r] of Object.entries(e.indexes || {}))
      t[n] = {
        rows: t[r.table].rows
          .slice()
          .sort((e, t) => {
            for (let n of r.cols) if (e[n] !== t[n]) return e[n] == null ? 1 : t[n] == null || e[n] < t[n] ? -1 : 1;
            return e.id - t.id;
          })
          .map((e) => ({ id: e.id, ...Object.fromEntries(r.cols.map((t) => [t, e[t]])), row: e.id })),
      };
    let d = s.query === void 0 ? n.query : s.query,
      f = { ...n.show, ...(s.show || {}) },
      p = s.sql ?? n.sql,
      m = { ...n.ui, ...(s.ui || {}) },
      h = { cols: [], rows: [], ...(s.focus || {}) },
      g = s.lanes === void 0 ? n.lanes : s.lanes,
      _ = s.aside === void 0 ? n.aside : s.aside,
      v = s.derived === void 0 ? n.derived : s.derived,
      y = t,
      b = s.schema === void 0 ? n.schema || e.schema : { ...(n.schema || e.schema), ...s.schema },
      x = b,
      S = [],
      C = {};
    if (v) {
      ((y = { ...t }), (x = { ...b }));
      for (let [e, t] of Object.entries(v)) {
        if (t.rows) {
          let n = t.rows(y);
          ((y[e] = { rows: n.map(({ _members: e, ...t }) => t) }),
            (x[e] = { tone: t.tone || `c`, label: t.label || e, icon: t.icon, columns: t.columns }),
            S.push({ name: e, members: Object.fromEntries(n.map((t) => [W(e, t), t._members || []])) }),
            n.forEach((e) => (e._members || []).forEach((e) => (C[e] = `match`))));
          continue;
        }
        let n = xc(y, x, t.query),
          r = n.columns.map((e) => ({ name: e.as || e.col, w: e.w, fmt: e.fmt })),
          i = n.rows.map((e) => Object.fromEntries([[`id`, e.values[0]], ...r.map((t, n) => [t.name, e.values[n]])]));
        ((y[e] = { rows: i }),
          (x[e] = { tone: t.tone || x[t.query.from]?.tone || `c`, label: t.label || e, icon: t.icon, columns: r }),
          S.push({ name: e, members: Object.fromEntries(n.rows.map((t) => [W(e, { id: t.values[0] }), t.sources])) }),
          Object.assign(C, n.srcState));
      }
    }
    let w = s.run !== !1,
      T = d ? xc(w || !r ? y : r.db, x, d) : null;
    d && w && (r = { db: y });
    let E = new Set();
    if (d && !w) {
      let e = new Map(xc(y, x, d).rows.map((e) => [e.key, JSON.stringify(e.values)]));
      T.rows.forEach((t) => e.get(t.key) !== JSON.stringify(t.values) && E.add(t.key));
    }
    let D = {};
    if (g)
      for (let t of e.tables) {
        let e = b[t].columns.map((e) => e.name),
          n = e;
        if (Array.isArray(g)) n = g.filter((e) => e.startsWith(t + `.`)).map((e) => e.split(`.`)[1]);
        else if (g === `query` && T) {
          let r = new Set();
          (T.columns.forEach((e) => {
            (e.table === t && r.add(e.col),
              (e.from || []).forEach((e) => e.startsWith(t + `.`) && r.add(e.split(`.`)[1])));
          }),
            (n = e.filter((e) => r.has(e))));
        }
        D[t] = n;
      }
    let O = {};
    T && f.result && T.rows.forEach((e) => e.sources.forEach((t) => (O[t] ||= []).push(e.key)));
    let k = s.badges;
    if (!k && T?.probes?.length && f.states) {
      let e = !!d.exists?.not;
      k = Object.fromEntries(
        T.probes.map((t) => [t.from, !!t.to === e ? { text: `✗`, tone: `warn` } : { text: `✓`, tone: `ok` }]),
      );
    }
    let ee =
        d?.join?.as && d.join.as !== d.join.table && e.tables.includes(d.join.table)
          ? [{ name: d.join.as, base: d.join.table }]
          : [],
      te = [
        ...e.tables.map((e) => ({ name: e, base: e })),
        ...ee,
        ...S.map((e) => ({ name: e.name, base: e.name, derived: e })),
      ].map(({ name: t, base: r, derived: i }) => {
        let a = x[r],
          o = y[r].rows,
          u = (l[r] || y[r]).rows,
          d = new Set(o.map((e) => W(t, e))),
          p = new Set(((n.schema || e.schema)[r] || a).columns.map((e) => e.name)),
          m = new Map(u.map((e) => [W(t, e), e])),
          g = o.map((e) => {
            let n = W(t, e),
              r = m.get(n),
              o = r ? a.columns.filter((t) => p.has(t.name) && r[t.name] !== e[t.name]).map((e) => e.name) : [],
              l = `idle`;
            return (
              T && f.states && T.tables.includes(t) ? (l = T.srcState[n] || `idle`) : f.states && C[n] && (l = C[n]),
              {
                key: n,
                values: e,
                state: l,
                isNew: !r && c > 0,
                changed: o,
                focus: h.rows.includes(n),
                groups: O[n] || [],
                badge: k?.[n] || null,
                members: i ? i.members[n] || [] : null,
                copiedFrom: s.copied?.[n] || null,
                from: !r && s.insertFrom ? s.insertFrom : null,
                pending: s.pending?.[n] || null,
                pendingState: s.pending?.[n] ? s.pendingState || `pending` : null,
                blocked: !!s.shake?.includes(n),
              }
            );
          });
        return (
          u.forEach((e, n) => {
            let r = W(t, e);
            d.has(r) ||
              g.splice(Math.min(n, g.length), 0, {
                key: r,
                values: e,
                state: `deleted`,
                isNew: !1,
                changed: [],
                focus: !1,
                groups: [],
              });
          }),
          {
            name: t,
            derived: !!i,
            icon: a.icon || null,
            cloneOf: t === r ? null : r,
            label: t === r ? a.label || t : `${r} AS ${t}`,
            tone: t === r ? a.tone : `b`,
            columns: a.columns,
            rows: g,
            hlCols: h.cols.filter((e) => e.startsWith(t + `.`)).map((e) => e.split(`.`)[1]),
            lanes: D[t] || null,
            marks: Object.fromEntries(
              Object.entries(s.marks || {})
                .filter(([e]) => e.startsWith(t + `.`))
                .map(([e, t]) => [e.split(`.`)[1], t]),
            ),
            ghosts: (s.ghosts || []).filter((e) => e.table === t),
            scan:
              []
                .concat(s.scan || [])
                .filter((e) => e.table === t)
                .map((e) => ({ ...e, id: c }))[0] || null,
            countLabel: a.countLabel || null,
          }
        );
      }),
      A = null;
    if (T) {
      let n = f.result ? (f.cut ? T.rows : T.rows.filter((e) => !e.cut)) : [];
      if (
        ((A = {
          visible: f.result,
          columns: T.columns.map((e) => ({ ...e, hl: h.cols.includes(e.ref), mark: s.marks?.[e.ref] })),
          rows: n,
          tables: T.tables,
          count: T.rows.filter((e) => !e.cut).length,
          total: T.rows.length,
          offset: T.offset,
          limit: T.limit,
          showCut: f.cut && f.result,
          merged: T.mergedInto,
          grid: null,
          grouped: !!T.grouped,
          error: T.error || null,
          bands: !!T.bands && f.result,
          cutLabel: T.cutLabel,
          frame: s.frame || null,
          stagger: s.stagger ?? e.winStagger ?? 90,
        }),
        f.grid && d.join?.type === `cross`)
      ) {
        let [e, n] = T.tables,
          r = (e) => Object.fromEntries(t[T.base[e]].rows.map((e, t) => [e.id, t]));
        A.grid = { a: e, b: n, ai: r(e), bi: r(n), na: t[T.base[e]].rows.length, nb: t[T.base[n]].rows.length };
      }
    }
    let j = null;
    if (_?.kind === `buckets`) {
      let e = _.table,
        t = [],
        n = [],
        r = (r, i) => {
          let a = r.group.id;
          (t.push({ id: a, text: _.label ? _.label(r) : a, label: _.value ? _.value(r) : null, ok: i, tone: `c` }),
            r.group.combos.forEach((t) => t[e] && n.push({ key: W(e, t[e]), text: _.token(t[e]), slot: a, ok: i })));
        };
      (T && !T.error && f.result && (T.rows.forEach((e) => r(e, !0)), T.dropped.forEach((e) => r(e, !1))),
        (j = { ..._, kind: `slots`, first: !0, buckets: !0, slots: t, tokens: n }));
    } else if (_?.kind === `sqltext`) j = _;
    else if (_?.tokens) j = { ..._, table: null };
    else if (_) {
      let n = _.table || e.tables[0],
        r = typeof _.assign == `string` ? wc(T, _.assign.replace(/^case:/, ``), n) : null,
        i = t[n].rows
          .map((e) => ({
            key: W(n, e),
            text: _.token(e),
            slot: r ? r[W(n, e)] : _.assign?.(e),
            value: _.value?.(e),
            tone: _.tone?.(e),
          }))
          .filter((e) => (_.kind === `range` ? e.value != null : e.slot != null));
      j = { ..._, table: n, tokens: i };
    }
    let M = A && A.visible ? A.rows.filter((e) => !e.cut) : [],
      N = e.app({
        rows: M,
        ready: !!(A && A.visible && f.ui),
        error: A?.visible ? A.error : null,
        opts: m,
        db: t,
        step: c,
      });
    A?.visible && A.error && f.ui && N.error !== !1 && ((N.error ??= A.error), (N.status = `query failed`));
    let P = [],
      ne = f.links || [];
    if (ne.includes(`fk`) && e.fk) {
      let n = (e) => [...t[e].rows, ...(l[e]?.rows || []).filter((n) => !t[e].rows.some((e) => e.id === n.id))];
      for (let r of [].concat(e.fk)) {
        let [e, i] = r.from.split(`.`),
          [a, o] = r.to.split(`.`);
        if (t[e] && t[a])
          for (let t of n(e)) {
            if (t[i] == null) continue;
            let r = n(a).find((e) => e[o] === t[i]);
            if (!r) {
              s.orphans &&
                P.push({
                  raw: !0,
                  kind: `fk`,
                  cls: `is-broken`,
                  key: `fk:${W(e, t)}:${i}`,
                  from: `row:${W(e, t)}`,
                  to: `tbl:${a}`,
                  bend: 40,
                  dashed: !0,
                  delay: 500,
                  groups: [],
                });
              continue;
            }
            let c = W(a, r);
            P.push({
              kind: `fk`,
              key: `fk:${W(e, t)}:${i}`,
              from: W(e, t),
              to: c,
              cls: s.tether?.[c] ? `is-${s.tether[c]}` : ``,
              groups: O[W(e, t)] || [],
            });
          }
      }
    }
    if (
      (ne.includes(`match`) &&
        T &&
        T.matches.forEach(([e, t]) => {
          let n = T.rows.find((n) => n.sources.includes(e) && n.sources.includes(t));
          P.push({ kind: `match`, key: `m:${e}~${t}`, from: e, to: t, groups: n ? [n.key] : [] });
        }),
      ne.includes(`feed`) &&
        A &&
        M.forEach((e) => P.push({ kind: `feed`, key: `feed:${e.key}`, from: e.key, to: e.key, groups: [e.key] })),
      T?.probes &&
        f.states &&
        T.probes.forEach(
          (e) =>
            e.to && P.push({ kind: `probe`, key: `pr:${e.from}`, from: e.from, to: e.to, groups: O[e.from] || [] }),
        ),
      ne.includes(`reach`) && A?.visible && !A.error)
    ) {
      let e = new Set(A.rows.map((e) => e.key));
      A.rows.forEach((t, n) => {
        T.columns.forEach((r) => {
          let i = r.win && t.win?.[r.as];
          if (!i?.from || !e.has(i.from) || (f.reach && !f.reach.includes(r.as))) return;
          let a = T.columns.some((e) => e.ref === r.of);
          P.push({
            raw: !0,
            kind: `reach`,
            key: `rch:${t.key}:${r.as}`,
            from: a ? `cell:${i.from}:${r.of}` : `rowbg:${i.from}`,
            to: `cell:${t.key}:${r.ref}`,
            fromSide: `r`,
            toSide: `l`,
            bend: 24,
            delay: 600 + n * A.stagger,
            groups: [t.key],
          });
        });
      });
    }
    s.frame &&
      A?.visible &&
      !A.error &&
      P.push({
        raw: !0,
        kind: `frame`,
        key: `wframe`,
        from: `wframe`,
        to: `cell:${s.frame.row}:=.${s.frame.col}`,
        fromSide: `r`,
        toSide: `l`,
        bend: 22,
        delay: 700,
        groups: [],
      });
    let re = { ...(s.timing || {}) };
    if (
      (re.ui == null &&
        A?.visible &&
        !A.error &&
        T.columns.some((e) => e.win) &&
        (re.ui = Math.max(950, 260 + A.stagger * A.rows.length + 500)),
      e.uiLayout === `line` && N.ready && !N.error)
    ) {
      let e = N.items.filter((e) => e.point != null),
        t = (re.ui ?? 950) + 300;
      e.slice(1).forEach((n, r) =>
        P.push({
          raw: !0,
          kind: `line`,
          key: `ln:${e[r].key}~${n.key}`,
          from: `uidot:${e[r].key}`,
          to: `uidot:${n.key}`,
          fromSide: `c`,
          toSide: `c`,
          bend: 0,
          arrow: !1,
          delay: t + r * 70,
          groups: [],
        }),
      );
    }
    if (s.pointers && e.indexes?.[s.pointers.index]) {
      let n = e.indexes[s.pointers.index],
        r = s.pointers.rows === `all` ? null : new Set(s.pointers.rows);
      (t[s.pointers.index]?.rows || []).forEach((e, t) => {
        (!r || r.has(e.id)) &&
          P.push({
            raw: !0,
            kind: `ptr`,
            key: `ptr:${s.pointers.index}:${e.id}`,
            from: `row:${s.pointers.index}:${e.id}`,
            to: `row:${n.table}:${e.id}`,
            bend: 40,
            delay: (s.pointers.delay ?? 400) + (r ? 0 : t * 40),
            groups: [],
          });
      });
    }
    (s.extraLinks &&
      s
        .extraLinks({ db: y, res: T })
        .forEach((e, t) => P.push({ raw: !0, key: `x:${e.kind}:${e.from}~${e.to}~${t}`, groups: [], ...e })),
      o.push({
        index: c,
        title: s.title,
        tag: s.tag || `CONCEPT`,
        body: s.body,
        sql: p,
        hl: s.hl || [],
        db: t,
        tables: te,
        result: A,
        ui: N,
        links: P,
        show: f,
        callouts: s.callouts || [],
        affected: u,
        cut: f.cut,
        stale: E,
        aside: j,
        packet: s.packet || null,
        bt: s.bt ? { ...s.bt, id: c } : null,
        plan: s.plan === void 0 ? n.plan : s.plan,
        timing: re,
        prevMerged: i,
        prevGrid: a,
        tableOrder: s.tableOrder === void 0 ? n.tableOrder : s.tableOrder,
      }),
      (i = A?.merged || {}),
      (a = !!A?.grid),
      (n = {
        query: d,
        sql: p,
        show: f,
        ui: m,
        lanes: g,
        aside: _,
        derived: v,
        tableOrder: s.tableOrder === void 0 ? n.tableOrder : s.tableOrder,
        plan: s.plan === void 0 ? n.plan : s.plan,
        schema: b,
      }));
  });
  let s = [...new Set(o.flatMap((e) => e.tables.map((e) => e.name)))],
    c = { "=": `c` };
  return (
    o.forEach((e) => e.tables.forEach((e) => (c[e.name] = e.tone))),
    {
      def: e,
      models: o,
      dims: {
        tables: Object.fromEntries(
          s.map((e) => [
            e,
            Math.max(
              ...o.map((t) => {
                let n = t.tables.find((t) => t.name === e);
                return (n?.rows.length || 0) + (n?.ghosts.filter((e) => e.state !== `merge`).length || 0);
              }),
              1,
            ),
          ]),
        ),
        resultMinW: e.resultW || 0,
        resultRows: Math.max(1, ...o.map((e) => (e.result ? (e.result.error ? 3 : e.result.rows.length) : 0))),
        resultWidth: Math.max(...o.map((e) => (e.result ? e.result.columns.reduce((e, t) => e + t.w, 0) : 0)), 220),
        uiItems: Math.max(1, ...o.map((e) => e.ui.items.length)),
        uiBodyH: Math.max(...o.map((t) => fe(e.uiLayout, t.ui.items, t.ui))),
        cut: o.some((e) => e.result?.showCut),
        resultExtra: Math.max(0, ...o.map((e) => (e.result?.visible ? ue(e.result).total : 0))),
      },
      tones: c,
    }
  );
}

var Ec = 650;

var Dc = 860;

var Oc = 650;

var kc = (e) => ({ x: e.x, y: e.y, w: e.w, h: e.h });

var Ac = (e) => [e.x + e.w / 2, e.y + e.h / 2];

var jc = (e, [t, n]) => t >= e.x && t <= e.x + e.w && n >= e.y && n <= e.y + e.h;

var Mc = (e) => {
  let t = e.filter(Boolean);
  if (!t.length) return null;
  let n = Math.min(...t.map((e) => e.x)),
    r = Math.min(...t.map((e) => e.y));
  return { x: n, y: r, w: Math.max(...t.map((e) => e.x + e.w)) - n, h: Math.max(...t.map((e) => e.y + e.h)) - r };
};

var Nc = (e, t, n) => {
  let [r, i] = Ac(e),
    a = Math.max(e.w, t),
    o = Math.max(e.h, n);
  return { x: r - a / 2, y: i - o / 2, w: a, h: o };
};

var Pc = { "zone:db": 0, "zone:res": 1, "zone:ui": 2 };

var Fc = { "zone:db": 0, "zone:res": 260, "zone:ui": 950 };

function Ic(e, t, { jump: n = !1, fits: r = () => !0 } = {}) {
  let i = new Map(t.nodes.map((e) => [e.key, e])),
    a = t.nodes.filter((e) => e.kind === `zone`).map((e) => ({ key: e.key, r: kc(e) })),
    o = t.nodes.filter((e) => e.kind === `slab`).map((e) => ({ key: e.key, r: kc(e) })),
    s = (e) => a.find((t) => jc(t.r, Ac(e)))?.key || `free`,
    c = (e) => o.filter((t) => jc(t.r, Ac(e))).sort((e, t) => e.r.w * e.r.h - t.r.w * t.r.h)[0]?.r || null,
    l = (t) =>
      Mc(
        []
          .concat(t.enterFrom || [])
          .map((t) => (i.get(t) ? kc(i.get(t)) : e.get(t)?.cur))
          .filter(Boolean),
      ) || (t.enterAt ? kc(t.enterAt) : null),
    u = [];
  for (let n of t.nodes) {
    if (n.kind === `zone`) continue;
    let t = e.get(n.key),
      r = kc(n),
      i = null;
    if (!t || t.exiting) i = l(n);
    else {
      let e = t.spec || t.cur,
        i = Math.abs(e.x - r.x) > 2 || Math.abs(e.y - r.y) > 2 || Math.abs(e.w - r.w) > 2 || Math.abs(e.h - r.h) > 2,
        a = !t.spec || (n.html !== void 0 && n.html !== t.spec.html) || n.cls !== t.spec.cls || n.kind !== t.spec.kind;
      if ((!i && !a) || (n.kind === `slab` && !i)) continue;
    }
    u.push({ key: n.key, kind: n.kind, t: n.delay || 0, r, from: i });
  }
  let d = [...e].filter(([e, t]) => !i.has(e) && !t.exiting);
  d.forEach(([e, t]) => {
    let n = t.spec ? kc(t.spec) : { ...t.cur };
    u.push({ key: e, exit: !0, t: Fc[s(n)] ?? 0, r: n });
  });
  let f = (e) => {
      let [t, n] = Ac(e),
        r = (e) => Math.hypot(Math.max(e.r.x - t, 0, t - e.r.x - e.r.w), Math.max(e.r.y - n, 0, n - e.r.y - e.r.h));
      return a.slice().sort((e, t) => r(e) - r(t))[0]?.key;
    },
    p = [],
    m = new Map(),
    h = (e) => (
      m.has(e) || (m.set(e, { zone: e, t0: 1 / 0, exitT: 1 / 0, events: [], rank: Pc[e] ?? 1 }), p.push(m.get(e))),
      m.get(e)
    ),
    g = [];
  for (let e of u) {
    let t = s(e.r);
    if (t === `free`) g.push(e);
    else {
      let n = h(t);
      (n.events.push(e), e.exit ? (n.exitT = Math.min(n.exitT, e.t)) : (n.t0 = Math.min(n.t0, e.t)));
    }
  }
  for (let e of m.values())
    ((e.onlyExits = e.t0 === 1 / 0),
      e.onlyExits && ((e.t0 = e.exitT), (e.host = Mc(e.events.map((e) => c(e.r)))), (e.silent = !e.host)));
  for (let e of g) {
    let t = f(e.r),
      n = e.from ? f(e.from) : t;
    if (t === `zone:ui` && m.has(`zone:ui`)) {
      let t = m.get(`zone:ui`);
      (t.events.push(e), (t.extra = Mc([t.extra, e.r])));
    } else p.push({ zone: `free`, t0: e.t, events: [e], rank: n === `zone:ui` ? -0.5 : (Pc[n] ?? 1) + 0.5 });
  }
  p.sort((e, t) => e.t0 - t.t0 || e.rank - t.rank);
  let _ = (e) => a.find((t) => t.key === e)?.r;
  for (let e of p) {
    let t = _(e.zone),
      n = e.events.filter((e) => e.from && (!t || !jc(t, Ac(e.from))));
    e.travel = e.zone === `free` || n.length >= Math.max(1, e.events.length * 0.3);
  }
  let v = n ? 0 : -1 / 0,
    y = 0,
    b = 0;
  p.forEach((e, t) => {
    if (e.silent) {
      ((e.offset = Math.max(y, b - e.t0)), (e.start = e.t0 + e.offset));
      return;
    }
    let r = Number.isFinite(v) ? (e.travel ? v : v + Ec) : n ? 0 : Ec;
    ((y = Math.max(y, r - e.t0)),
      (e.offset = y),
      (e.start = e.t0 + y),
      (b = e.start),
      (v = e.start + (e.travel ? Dc : 0) + Oc));
  });
  let x = new Map();
  p.forEach((e) => e.events.forEach((t) => x.set(t.key, e.offset)));
  let S = new Map(p.filter((e) => e.zone !== `free`).map((e) => [e.zone, e.offset])),
    C = (e) => x.get(e.key) ?? S.get(s(kc(e))) ?? 0,
    w = { ...t, nodes: t.nodes.map((e) => (e.kind === `zone` ? e : { ...e, delay: (e.delay || 0) + C(e) })) },
    T = (e) => {
      let t = i.get(e);
      return t ? C(t) : 0;
    };
  ((w.links = (t.links || []).map((e) => ({ ...e, delay: (e.delay || 0) + Math.max(T(e.from?.node), T(e.to?.node)) }))),
    (w.callouts = (t.callouts || []).map((e) => ({ ...e, delay: (e.delay ?? 500) + T(e.node) }))));
  let E = Object.fromEntries(d.map(([e]) => [e, x.get(e) ?? 0])),
    D = [];
  for (let e of p) {
    if (e.silent) continue;
    let t;
    if (e.onlyExits)
      ((t = r(e.host) ? e.host : Nc(Mc(e.events.map((e) => e.r)), 300, 220)),
        D.push({ at: e.start - Ec, rect: t, dur: Ec }));
    else {
      if (e.zone === `free`) {
        let n = e.events[0];
        (n.from && D.push({ at: e.start - Ec, rect: Nc(n.from, 340, 240), dur: Ec }), (t = Nc(n.r, 340, 240)));
      } else {
        let n = e.events.filter((t) => !t.exit || e.events.every((e) => e.exit)),
          i = Mc(n.map((e) => (e.kind === `slab` ? e.r : c(e.r) || e.r))),
          a = Mc(n.map((e) => e.r));
        ((t = i && r(i) ? i : Nc(a, 300, 220)), e.extra && r(Mc([t, e.extra])) && (t = Mc([t, e.extra])));
      }
      D.push(e.travel ? { at: e.start + 60, rect: t, dur: Dc } : { at: e.start - Ec, rect: t, dur: Ec });
    }
  }
  if (!D.length) {
    let e = t.nodes.find((e) => e.key === `ui`);
    e && D.push({ at: 0, rect: kc(e) });
  }
  return (
    n && D.length && (D[0].at = 0),
    D.forEach((e) => (e.at = Math.max(0, e.at))),
    {
      frame: w,
      shots: D,
      exitDelay: E,
      end: Math.max(0, ...p.filter((e) => !e.silent).map((e) => e.start)),
      groups: p.map((e) => ({
        zone: e.zone,
        t0: e.t0,
        start: e.start,
        travel: e.travel,
        n: e.events.length,
        keys: e.events.slice(0, 4).map((e) => e.key),
      })),
    }
  );
}
