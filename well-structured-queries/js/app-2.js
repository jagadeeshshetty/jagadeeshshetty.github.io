// The app: icons, SQL engine, lesson content, page shell and start-up (part 2 of 4).
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var Hn = { type: `inner`, table: `orders`, on: [`orders.customer_id`, `customers.id`] };

var Un = { type: `inner`, table: `payments`, on: [`payments.customer_id`, `customers.id`] };

var Wn = { as: `ordered`, agg: `sum`, of: `orders.total`, w: 74 };

var Gn = { as: `paid`, agg: `sum`, of: `payments.amount`, w: 62 };

var Kn = {
  as: `owes`,
  expr: (e) => e.get(`=.ordered`) - e.get(`=.paid`),
  post: !0,
  from: [`=.ordered`, `=.paid`],
  w: 60,
};

var qn = (e, t, n, r) => ({
  label: `${r}: ${e}`,
  query: {
    from: e,
    select: [`${e}.customer_id`, { as: n, agg: `sum`, of: `${e}.${t}`, w: 74 }],
    groupBy: [`${e}.customer_id`],
  },
});

var Jn = {
  id: `row-explosion`,
  title: `Row explosion`,
  ...wt,
  tables: [`orders`, `customers`, `payments`],
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/balances`,
    title: `Balances`,
    subtitle: t ? `What each customer owes` : `Waiting for the totals…`,
    chips: [{ text: `All customers`, on: !0 }],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`ordered`) ?? e.get(`o.ordered`),
        r = e.get(`paid`) ?? e.get(`p.paid`),
        i = e.get(`owes`);
      return {
        key: e.key,
        avatar: L(e.get(`customers.name`)),
        tone: `a`,
        title: e.get(`customers.name`),
        sub: r == null ? `ordered $${t}` : `ordered $${t} · paid $${r}`,
        meta: i == null ? `$${t}` : i ? `owes $${i}` : `settled`,
        warn: !!i && n.wrong,
        badge: i && n.wrong ? { text: `wrong`, tone: `null` } : null,
      };
    }),
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `What each customer ordered`,
      tag: `CONCEPT`,
      query: { from: `customers`, joins: [Hn], select: [`customers.name`, Wn], groupBy: [`customers.name`] },
      sql: `SELECT customers.name,
       SUM(orders.total) AS ordered
FROM customers
JOIN orders ON orders.customer_id = customers.id
GROUP BY customers.name;`,
      hl: [2, 5],
      show: { links: [`match`] },
      aside: {
        kind: `buckets`,
        title: `GROUP BY`,
        table: `orders`,
        col: `orders.total`,
        token: (e) => `$${e.total}`,
        value: (e) => `$${e.get(`ordered`)}`,
      },
      body: `<p>The balances page shows what each customer ordered and what they paid. Ordered is easy: join orders to customers and total them per customer.</p>
             <p>Ava ordered $115, Ben $60 and Cleo $120. Every order lands in exactly one bucket, so every total is right.</p>`,
    },
    {
      title: `Join the payments as well`,
      tag: `WATCH OUT`,
      query: { from: `customers`, joins: [Hn, Un], select: [`customers.name`, `orders.total`, `payments.amount`] },
      sql: `SELECT customers.name, orders.total,
       payments.amount
FROM customers
JOIN orders   ON orders.customer_id = customers.id
JOIN payments ON payments.customer_id = customers.id;`,
      hl: [5],
      aside: null,
      show: { ui: !1 },
      body: `<p>To add what they paid, the query joins <code>payments</code> too, before totalling anything. Look at what the join produces: every order is paired with every payment of the same customer.</p>
             <p>Ava has 2 orders and 3 payments, so she gets 2 × 3 = 6 rows. Each of her orders now appears three times, and each payment twice.</p>`,
      callouts: [{ at: `customers:1`, text: `2 orders × 3 payments = 6 rows`, side: `t`, dy: -40, tone: `warn` }],
    },
    {
      title: `The totals come out too big`,
      tag: `WATCH OUT`,
      query: {
        from: `customers`,
        joins: [Hn, Un],
        select: [`customers.name`, Wn, Gn, Kn],
        groupBy: [`customers.name`],
      },
      sql: `SELECT customers.name,
       SUM(orders.total)     AS ordered,
       SUM(payments.amount)  AS paid,
       SUM(orders.total) - SUM(payments.amount) AS owes
FROM customers
JOIN orders   ON orders.customer_id = customers.id
JOIN payments ON payments.customer_id = customers.id
GROUP BY customers.name;`,
      hl: [2, 3],
      show: { ui: !0, links: [] },
      ui: { wrong: !0 },
      body: `<p>Totalling those rows counts every repeat. Ava’s orders are added up three times ($345 instead of $115) and her payments twice ($230 instead of $115), so the page says she owes $115 when she owes nothing. Cleo looks $120 in debt for the same reason.</p>
             <p>No error, no warning: just confident, wrong numbers. This is the most common way a dashboard lies.</p>`,
      callouts: [{ at: `ui:grp:["Ava"]`, text: `should be settled`, side: `l`, dx: -84, dy: 0, tone: `warn` }],
    },
    {
      title: `Total each side first`,
      tag: `PATTERN`,
      derived: { o: qn(`orders`, `total`, `ordered`, `o`), p: qn(`payments`, `amount`, `paid`, `p`) },
      query: {
        from: `customers`,
        joins: [
          { type: `inner`, table: `o`, on: [`o.customer_id`, `customers.id`] },
          { type: `inner`, table: `p`, on: [`p.customer_id`, `customers.id`] },
        ],
        select: [
          `customers.name`,
          `o.ordered`,
          `p.paid`,
          { as: `owes`, expr: (e) => e.get(`o.ordered`) - e.get(`p.paid`), from: [`o.ordered`, `p.paid`], w: 60 },
        ],
      },
      sql: `SELECT customers.name, o.ordered, p.paid,
       o.ordered - p.paid AS owes
FROM customers
JOIN (SELECT customer_id, SUM(total) AS ordered
      FROM orders GROUP BY customer_id) AS o
  ON o.customer_id = customers.id
JOIN (SELECT customer_id, SUM(amount) AS paid
      FROM payments GROUP BY customer_id) AS p
  ON p.customer_id = customers.id;`,
      hl: [4, 5, 7, 8],
      ui: { wrong: !1 },
      body: `<p>The fix is to total each side on its own <i>before</i> joining. Each subquery boils its table down to one row per customer, shown here as two small trays; then the join pairs one customer with one orders total and one payments total.</p>
             <p>One row per customer on every side means nothing can multiply. Ava ordered $115, paid $115, and is settled.</p>`,
    },
  ],
};

var Yn = { type: `inner`, table: `customers`, on: [`orders.customer_id`, `customers.id`] };

var Xn = { as: `revenue`, agg: `sum`, of: `orders.total`, w: 72 };

var Zn = (e) => e.get(`orders.total`) >= 50;

var Qn = (e) => e.sum(`orders.total`) > 150;

var $n = (e = {}) => ({
  from: `orders`,
  join: Yn,
  select: [`customers.name`, Xn],
  groupBy: [`customers.name`],
  orderBy: [{ col: `revenue`, dir: `desc` }],
  ...e,
});

var er = (e, t) => `SELECT customers.name,
       SUM(orders.total) AS revenue
FROM orders
JOIN customers ON customers.id = orders.customer_id${e ? `\nWHERE ${e}` : ``}
GROUP BY customers.name${t ? `\nHAVING ${t}` : ``}
ORDER BY revenue DESC;`;

var tr = {
  kind: `buckets`,
  title: `GROUP BY customers.name`,
  table: `orders`,
  col: `orders.total`,
  token: (e) => `$${e.total}`,
  value: (e) => `$${e.get(`revenue`)}`,
};

var nr = {
  id: `where-having`,
  title: `WHERE vs HAVING`,
  ...z(!1),
  tables: [`customers`, `orders`],
  uiLayout: `bars`,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/vip`,
    title: n.title || `Revenue per customer`,
    subtitle: t ? n.subtitle || `` : `Loading…`,
    chips: (n.chips || [`All orders`]).map((e) => ({ text: e, on: !0, icon: `filter` })),
    ready: t,
    items: e.map((e) => ({ key: e.key, title: e.get(`customers.name`), value: e.get(`revenue`), fmt: { pre: `$` } })),
    empty: { title: `No customers`, text: `` },
    status: t ? R(e.length, `bars`) : ``,
  }),
  steps: [
    {
      title: `Revenue per customer`,
      tag: `CONCEPT`,
      query: $n(),
      sql: er(),
      hl: [5],
      aside: tr,
      ui: { scale: 205 },
      body: `<p>The admin wants a <b>VIP list</b>: customers who have spent more than $150. Start from the familiar query: orders grouped into one bucket per customer, totalled, biggest first.</p>
             <p>There are two ways to cut this down, and they work at different moments: one before the rows reach the buckets, one after.</p>`,
    },
    {
      title: `WHERE filters rows, before the buckets`,
      tag: `QUERY`,
      query: $n({ where: Zn }),
      sql: er(`orders.total >= 50`),
      hl: [5],
      focus: { cols: [`orders.total`] },
      ui: { chips: [`orders ≥ $50`], subtitle: `Counting only orders of $50 or more` },
      body: `<p><code>WHERE orders.total &gt;= 50</code> looks at one row at a time, before any grouping. The four small orders are struck out and never reach a bucket.</p>
             <p>Every customer still has a bucket, just with fewer orders in it, so the totals shrink: Ava $165, Cleo $120, Ben $60. WHERE changes <i>what gets added up</i>.</p>`,
    },
    {
      title: `HAVING filters buckets, after`,
      tag: `QUERY`,
      query: $n({ having: Qn }),
      sql: er(``, `SUM(orders.total) > 150`),
      hl: [6],
      focus: { cols: [] },
      ui: { title: `VIP customers`, chips: [`spent > $150`], subtitle: `Customers who spent more than $150` },
      body: `<p><code>HAVING SUM(orders.total) &gt; 150</code> runs <i>after</i> the buckets are totalled, and judges each bucket as a whole. All the orders arrive; then Ben’s bucket, at $95, is crossed out.</p>
             <p>That’s the VIP list: Ava and Cleo. HAVING can test aggregates because, by the time it runs, they exist.</p>`,
    },
    {
      title: `WHERE can’t see totals`,
      tag: `WATCH OUT`,
      query: $n({ error: `aggregate functions are not allowed in WHERE` }),
      sql: er(`SUM(orders.total) > 150`),
      hl: [5],
      body: `<p>Putting the condition in <code>WHERE</code> instead fails outright. WHERE runs on single rows before any buckets exist, so there is no sum for it to compare yet.</p>
             <p>A test on one row’s values goes in WHERE; a test on a group’s totals goes in HAVING.</p>`,
    },
    {
      title: `Both, each in its place`,
      tag: `PATTERN`,
      query: $n({ where: Zn, having: Qn }),
      sql: er(`orders.total >= 50`, `SUM(orders.total) > 150`),
      hl: [5, 7],
      ui: {
        title: `VIP customers`,
        chips: [`orders ≥ $50`, `spent > $150`],
        subtitle: `Big spenders, counting big orders only`,
      },
      body: `<p>Together: WHERE first throws away the small orders, then the buckets are totalled, then HAVING throws away buckets of $150 or less.</p>
             <p>Ava still clears $150 with her big orders alone ($165). Cleo’s bucket falls to $120 without her small orders, so this time she is crossed out too.</p>`,
    },
  ],
};

var rr = { as: `reviews`, agg: `count`, of: `*`, w: 70 };

var ir = { as: `rated`, agg: `count`, of: `reviews.stars`, w: 60 };

var ar = { as: `avg_stars`, agg: `avg`, of: `reviews.stars`, w: 86, fmt: `dec2` };

var or = { "reviews:3": { text: `skipped`, tone: `warn` }, "reviews:5": { text: `skipped`, tone: `warn` } };

var sr = {
  reviews: { title: `Reviews`, sub: `COUNT(*)` },
  rated: { title: `With stars`, sub: `COUNT(stars)` },
  avg_stars: { title: `Rating`, fmt: { pre: `★ `, dec: 2 } },
  naive: { title: `Rating`, fmt: { pre: `★ `, dec: 2 } },
};

var cr = {
  id: `count-null`,
  title: `COUNT(*) vs COUNT(column)`,
  ...Tt,
  tables: [`reviews`],
  cells: !0,
  copy: !0,
  uiLayout: `kpi`,
  app: ({ rows: e, ready: t, opts: n }) => {
    let r = e[0];
    return {
      url: `shop.app/products/lamp`,
      title: `Desk lamp · reviews`,
      subtitle: t ? `Summary at the top of the page` : `Loading…`,
      chips: [{ text: `All reviews`, on: !0 }],
      ready: t,
      items: (n.tiles || []).map((e) => ({
        key: e,
        from: e,
        group: r?.key,
        title: sr[e].title,
        value: r?.get(e),
        fmt: sr[e].fmt,
        sub: (n.subs || {})[e] || sr[e].sub,
        warn: e === `naive`,
      })),
      status: t ? `1 row → ${(n.tiles || []).length} tile${(n.tiles || []).length === 1 ? `` : `s`}` : ``,
    };
  },
  steps: [
    {
      title: `COUNT(*) counts rows`,
      tag: `QUERY`,
      query: { from: `reviews`, select: [rr] },
      sql: `SELECT COUNT(*) AS reviews
FROM reviews;`,
      hl: [1],
      ui: { tiles: [`reviews`] },
      body: `<p>The product page shows a review summary. Six people reviewed the desk lamp; two of them wrote a comment but left no star rating, so their <code>stars</code> are <code>NULL</code>.</p>
             <p><code>COUNT(*)</code> counts rows, whatever is in them. Every review is counted: 6.</p>`,
    },
    {
      title: `COUNT(stars) skips NULLs`,
      tag: `QUERY`,
      query: { from: `reviews`, select: [rr, ir] },
      sql: `SELECT COUNT(*)     AS reviews,
       COUNT(stars) AS rated
FROM reviews;`,
      hl: [2],
      focus: { cols: [`reviews.stars`] },
      badges: or,
      ui: { tiles: [`reviews`, `rated`] },
      body: `<p><code>COUNT(stars)</code> counts only the rows where <code>stars</code> has a value. Cleo’s and Eve’s NULLs are skipped, so it says 4.</p>
             <p>Same table, same rows, two different counts. <code>COUNT(*)</code> answers “how many rows?”; <code>COUNT(column)</code> answers “how many rows have this filled in?”.</p>`,
    },
    {
      title: `AVG skips them too`,
      tag: `QUERY`,
      query: { from: `reviews`, select: [rr, ir, ar] },
      sql: `SELECT COUNT(*)     AS reviews,
       COUNT(stars) AS rated,
       AVG(stars)   AS avg_stars
FROM reviews;`,
      hl: [3],
      ui: { tiles: [`reviews`, `rated`, `avg_stars`], subs: { avg_stars: `18 stars ÷ 4 rated` } },
      body: `<p><code>AVG(stars)</code> works the same way: it adds up the stars that exist, 18, and divides by how many there are, 4. The rating is ★ 4.50.</p>
             <p>Every aggregate except <code>COUNT(*)</code> ignores NULLs. That’s usually what you want: a review with no stars says nothing about the rating.</p>`,
    },
    {
      title: `A hand-made average`,
      tag: `WATCH OUT`,
      query: {
        from: `reviews`,
        select: [rr, ir, { as: `naive`, agg: `sum`, of: `reviews.stars`, wrap: (e) => e / 6, w: 86, fmt: `dec2` }],
      },
      sql: `SELECT COUNT(*)     AS reviews,
       COUNT(stars) AS rated,
       SUM(stars)::numeric / COUNT(*) AS naive
FROM reviews;`,
      hl: [3],
      badges: { "reviews:3": { text: `counted`, tone: `warn` }, "reviews:5": { text: `counted`, tone: `warn` } },
      ui: { tiles: [`reviews`, `rated`, `naive`], subs: { naive: `18 stars ÷ 6 reviews` } },
      body: `<p>Someone computes the average by hand: total stars divided by <code>COUNT(*)</code>. The two comment-only reviews now count as zeros, and the lamp drops to ★ 3.00.</p>
             <p>Nothing errors; the number is just lower than it should be. Whenever you divide by a count, check which count you mean.</p>`,
      callouts: [{ at: `ui:naive`, text: `counts 2 reviews as 0 stars`, side: `b`, dy: 44, tone: `warn` }],
    },
  ],
};

var lr = (e, t = {}) => ({
  as: e.toLowerCase(),
  agg: `sum`,
  of: `sales.units`,
  filter: (t) => t.get(`sales.month`) === e,
  w: 50,
  ...t,
});

var ur = [`sales.product`, lr(`Jan`), lr(`Feb`), lr(`Mar`)];

var dr = [
  `sales.product`,
  ...[`Jan`, `Feb`, `Mar`].map((e) => lr(e, { wrap: (e) => e ?? 0 })),
  { as: `total`, agg: `sum`, of: `sales.units`, w: 56 },
];

var fr = (e) => ({ from: `sales`, select: e, groupBy: [`sales.product`], orderBy: [{ col: `sales.product` }] });

var pr = `SELECT product,
  SUM(units) FILTER (WHERE month = 'Jan') AS jan,
  SUM(units) FILTER (WHERE month = 'Feb') AS feb,
  SUM(units) FILTER (WHERE month = 'Mar') AS mar
FROM sales
GROUP BY product
ORDER BY product;`;

var mr = {
  id: `pivot`,
  title: `Pivoting`,
  ...Et,
  tables: [`sales`],
  cells: !0,
  copy: !0,
  uiLayout: `table`,
  app: ({ rows: e, ready: t, opts: n }) => {
    let r = n.wide,
      i = r ? [`Product`, `Jan`, `Feb`, `Mar`, ...(n.total ? [`Total`] : [])] : [`Product`, `Month`, `Units`],
      a = r ? (n.total ? [86, 44, 44, 44, 52] : [96, 54, 54, 54]) : [110, 80, 80];
    return {
      url: `shop.app/admin/reports/units`,
      title: `Units sold, Q1`,
      subtitle: t ? (r ? `One row per product` : `One row per product and month`) : `Loading…`,
      chips: [{ text: r ? `Grid` : `List`, on: !0 }],
      ready: t,
      head: i,
      colsW: a,
      items: e.map((e) => ({
        key: e.key,
        cols: r
          ? [e.get(`sales.product`), e.get(`jan`), e.get(`feb`), e.get(`mar`), ...(n.total ? [e.get(`total`)] : [])]
          : [e.get(`sales.product`), e.get(`sales.month`), e.get(`sales.units`)],
      })),
      status: t ? R(e.length, `lines`) : ``,
    };
  },
  steps: [
    {
      title: `One row per product per month`,
      tag: `CONCEPT`,
      query: {
        from: `sales`,
        select: [`sales.product`, `sales.month`, `sales.units`],
        orderBy: [{ col: `sales.product` }],
      },
      sql: `SELECT product, month, units
FROM sales
ORDER BY product;`,
      hl: [1],
      body: `<p>The sales table stores one row per product per month, which is the right way to store it: a new month is just new rows. The quarterly report shows it the same way, as a long list.</p>
             <p>What the shop actually wants is a grid: products down the side, months across the top. Turning rows into columns like that is called <b>pivoting</b>.</p>`,
    },
    {
      title: `FILTER makes one column per month`,
      tag: `QUERY`,
      query: fr(ur),
      sql: pr,
      hl: [2, 3, 4, 6],
      ui: { wide: !0 },
      body: `<p>Group by product, then build each month’s column with its own aggregate: <code>SUM(units) FILTER (WHERE month = 'Jan')</code> only adds up the January rows in the bucket.</p>
             <p>Watch each value leave its row and swing into its month’s column. Three rows per product become one row with three columns. (Without FILTER, <code>SUM(CASE WHEN month = 'Jan' THEN units END)</code> does the same.)</p>`,
    },
    {
      title: `A month with no rows is NULL`,
      tag: `WATCH OUT`,
      hl: [3],
      focus: { cols: [`=.feb`] },
      body: `<p>The rug sold nothing in February, so it has no February row at all. Its <code>feb</code> column sums an empty set and comes back <code>NULL</code>, not 0.</p>
             <p>The report shows a hole in the grid. In a pivot, a missing combination of row and column always turns into NULL.</p>`,
      callouts: [{ at: `cell:grp:["Rug"]:=.feb`, text: `no February row`, side: `b`, dy: 40, tone: `warn` }],
    },
    {
      title: `Fill the holes, add a total`,
      tag: `PATTERN`,
      query: fr(dr),
      sql: `SELECT product,
  COALESCE(SUM(units) FILTER (WHERE month = 'Jan'), 0) AS jan,
  COALESCE(SUM(units) FILTER (WHERE month = 'Feb'), 0) AS feb,
  COALESCE(SUM(units) FILTER (WHERE month = 'Mar'), 0) AS mar,
  SUM(units) AS total
FROM sales
GROUP BY product
ORDER BY product;`,
      hl: [2, 3, 4, 5],
      focus: { cols: [] },
      ui: { wide: !0, total: !0 },
      body: `<p><code>COALESCE(…, 0)</code> turns the empty February into a 0, because for units sold, nothing really is zero. A plain <code>SUM(units)</code> with no filter adds a total column, since it sees every row in the bucket.</p>
             <p>The report is a proper grid now. The table underneath hasn’t changed at all: pivoting only reshapes the result.</p>`,
    },
  ],
};

var hr = { type: `inner`, table: `customers`, on: [`orders.customer_id`, `customers.id`] };

var gr = (e) => ({ as: e, agg: `sum`, of: `orders.total`, w: 72 });

var _r = (e) => e.get(`orders.total`) >= 40;

var vr = (e) => e.sum(`orders.total`) > 100;

var yr = [`orders.id`, `customers.name`, `orders.total`];

var br = [
  [`from`, `FROM … JOIN`],
  [`where`, `WHERE`],
  [`group`, `GROUP BY`],
  [`having`, `HAVING`],
  [`select`, `SELECT`],
  [`order`, `ORDER BY`],
  [`limit`, `LIMIT`],
];

var xr = {
  from: `8 rows`,
  where: `6 rows`,
  group: `3 groups`,
  having: `2 groups`,
  select: `2 rows`,
  order: `2 rows`,
  limit: `1 row`,
};

var Sr = (e, { error: t = null, notes: n = {} } = {}) => {
  let r = br.findIndex(([t]) => t === e);
  return {
    kind: `slots`,
    first: !0,
    title: `the order Postgres runs it in`,
    slots: br.map(([e, i], a) => ({
      id: e,
      text: i,
      label: n[e] || (a <= r && !t ? xr[e] : null),
      tone: n[e] ? `a` : `c`,
      ok: t !== e,
    })),
    tokens: [{ key: `cursor`, text: t ? `✗ stopped` : `rows ▶`, slot: e, tone: t ? `warn` : `c` }],
  };
};

var Cr = `SELECT customers.name,
       SUM(orders.total) AS revenue
FROM orders
JOIN customers ON customers.id = orders.customer_id
WHERE orders.total >= 40
GROUP BY customers.name
HAVING SUM(orders.total) > 100
ORDER BY revenue DESC
LIMIT 1;`;

var wr = {
  id: `query-order`,
  title: `The order a query runs in`,
  ...z(!1),
  tables: [`customers`, `orders`],
  app: ({ rows: e, ready: t }) => ({
    url: `shop.app/admin`,
    title: `Top customer`,
    subtitle: t ? `Biggest spender, counting orders of $40 or more` : `Waiting for the query to finish…`,
    chips: [{ text: `This quarter`, on: !0 }],
    ready: t,
    items: e.map((e) => ({
      key: e.key,
      avatar: L(e.get(`customers.name`)),
      tone: `a`,
      title: e.get(`customers.name`),
      sub: `top spender`,
      meta: `$${e.get(`revenue`)}`,
      badge: { text: `#1`, tone: `c` },
    })),
    status: t ? `${e.length} row → ${e.length} card` : ``,
  }),
  steps: [
    {
      title: `Written top to bottom, run in another order`,
      tag: `CONCEPT`,
      query: { from: `orders`, join: hr, select: yr },
      sql: Cr,
      hl: [3, 4],
      show: { ui: !1 },
      aside: Sr(`from`),
      body: `<p>Here’s a complete query for the dashboard’s “top customer” card. You write it starting with <code>SELECT</code>, but Postgres doesn’t run it in that order. The rows ride a conveyor through the clauses in the order on the left.</p>
             <p>First stop: <code>FROM … JOIN</code> builds the rows to work on, all 8 orders, each paired with its customer. The page is still waiting; it only ever sees what comes off the end.</p>`,
    },
    {
      title: `WHERE filters single rows`,
      tag: `QUERY`,
      query: { from: `orders`, join: hr, select: yr, where: _r },
      hl: [5],
      aside: Sr(`where`),
      body: `<p>Next, <code>WHERE</code> tests each row on its own and drops the orders under $40. Six rows go on.</p>
             <p>Nothing is grouped yet and nothing is named yet: WHERE only sees columns that exist in the tables.</p>`,
    },
    {
      title: `GROUP BY fills the buckets`,
      tag: `QUERY`,
      query: {
        from: `orders`,
        join: hr,
        select: [`customers.name`, gr(`sum`)],
        groupBy: [`customers.name`],
        where: _r,
      },
      hl: [6],
      aside: Sr(`group`),
      body: `<p><code>GROUP BY</code> sorts the six rows into one bucket per customer, and the sums are worked out per bucket. Three groups go on.</p>
             <p>From here on, the query deals in buckets, not rows: every later step sees one row per customer.</p>`,
    },
    {
      title: `HAVING filters whole buckets`,
      tag: `QUERY`,
      query: {
        from: `orders`,
        join: hr,
        select: [`customers.name`, gr(`sum`)],
        groupBy: [`customers.name`],
        where: _r,
        having: vr,
      },
      hl: [7],
      aside: Sr(`having`),
      body: `<p><code>HAVING</code> drops the buckets whose total is $100 or less. Ben’s $60 goes; Ava and Cleo go on.</p>
             <p>It runs after grouping, which is why it can test <code>SUM(…)</code>, and before <code>SELECT</code>, which is why it has to spell the sum out instead of using a name for it.</p>`,
    },
    {
      title: `SELECT shapes and names the columns`,
      tag: `QUERY`,
      query: {
        from: `orders`,
        join: hr,
        select: [`customers.name`, gr(`revenue`)],
        groupBy: [`customers.name`],
        where: _r,
        having: vr,
      },
      hl: [1, 2],
      aside: Sr(`select`),
      body: `<p>Only now does <code>SELECT</code> run. It picks the output columns and gives them their names: the sum becomes <code>revenue</code>.</p>
             <p>Although it’s written first, SELECT is nearly the last thing to happen. Any name it invents doesn’t exist for the clauses that ran before it.</p>`,
    },
    {
      title: `ORDER BY, then LIMIT`,
      tag: `RESULT`,
      query: {
        from: `orders`,
        join: hr,
        select: [`customers.name`, gr(`revenue`)],
        groupBy: [`customers.name`],
        where: _r,
        having: vr,
        orderBy: [{ col: `revenue`, dir: `desc` }],
        limit: 1,
      },
      hl: [8, 9],
      show: { ui: !0 },
      aside: Sr(`limit`),
      body: `<p><code>ORDER BY revenue DESC</code> sorts what’s left, and it <i>can</i> use the name <code>revenue</code>, because SELECT has already run. <code>LIMIT 1</code> keeps the top row.</p>
             <p>One row comes off the end of the conveyor, and the page finally gets its answer: Ava, $205.</p>`,
    },
    {
      title: `Why WHERE can’t use the alias`,
      tag: `WATCH OUT`,
      query: { from: `orders`, join: hr, select: [], error: `column "revenue" does not exist` },
      sql: `SELECT customers.name,
       SUM(orders.total) AS revenue
FROM orders
JOIN customers ON customers.id = orders.customer_id
WHERE revenue > 100
GROUP BY customers.name
ORDER BY revenue DESC
LIMIT 1;`,
      hl: [5],
      aside: Sr(`where`, { error: `where`, notes: { select: `defines revenue` } }),
      body: `<p>A tempting shortcut: filter with <code>WHERE revenue &gt; 100</code>. Postgres stops at the WHERE station: <code>revenue</code> doesn’t exist yet. It’s defined at SELECT, four stations further down the line.</p>
             <p>That’s the rule behind many confusing errors. WHERE and HAVING can’t use SELECT’s names; ORDER BY can. When in doubt, walk the conveyor.</p>`,
    },
  ],
};

var Tr = (e) => ({
  key: e.key,
  icon: lt[e.get(`products.category`)] || `package`,
  tone: `a`,
  title: e.get(`products.name`),
  sub: e.get(`products.category`),
  meta: `$${e.get(`products.price`)}`,
  metaSub: `★ ${e.get(`products.rating`)}`,
});

var Er = {
  id: `where`,
  title: `Filtering with WHERE`,
  ...st,
  tables: [`products`],
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/products`,
    title: `Products`,
    subtitle: t ? `${e.length} of 6 products` : ``,
    chips: n.chips || [{ text: `All`, on: !0 }],
    ready: t,
    items: e.map(Tr),
    empty: { title: `No products match`, text: `Try removing a filter` },
    status: t ? R(e.length, `cards`) : `waiting for a query`,
  }),
  steps: [
    {
      title: `Every row comes back`,
      tag: `CONCEPT`,
      query: { from: `products` },
      sql: `SELECT *
FROM products;`,
      hl: [1, 2],
      body: `<p>The shop’s product page starts simple: show everything we sell. It asks for every row of <code>products</code>, and all six come back.</p>
             <p>One row becomes one card, in the order the database handed them over. Nothing is filtered yet, so the table, the result and the page all hold the same six products.</p>`,
    },
    {
      title: `WHERE tests each row`,
      tag: `QUERY`,
      query: { from: `products`, where: (e) => e.get(`products.price`) < 80 },
      sql: `SELECT *
FROM products
WHERE price < 80;`,
      hl: [3],
      focus: { cols: [`products.price`] },
      ui: { chips: [{ text: `Under $80`, on: !0, icon: `filter` }] },
      body: `<p>A shopper taps <b>Under $80</b>. The page doesn’t filter anything itself. It asks again, this time with <code>WHERE price &lt; 80</code>.</p>
             <p>The database walks the table one row at a time and asks each the same yes-or-no question. The $40 lamp passes, the $120 desk doesn’t. Only the rows that answered yes reach the result, so only they become cards. The desk and the shelf are still in the table; the page just never hears about them.</p>`,
      callouts: [
        { at: `products:2`, text: `120 < 80 ✗`, side: `r`, dx: 70, dy: -4, tone: `warn` },
        { at: `products:1`, text: `40 < 80 ✓`, side: `r`, dx: 70, dy: -10, tone: `ok` },
      ],
    },
    {
      title: `AND: both must pass`,
      tag: `QUERY`,
      query: { from: `products`, where: (e) => e.get(`products.price`) < 80 && e.get(`products.rating`) >= 4.5 },
      sql: `SELECT *
FROM products
WHERE price < 80
  AND rating >= 4.5;`,
      hl: [3, 4],
      focus: { cols: [`products.price`, `products.rating`] },
      ui: {
        chips: [
          { text: `Under $80`, on: !0, icon: `filter` },
          { text: `★ 4.5+`, on: !0 },
        ],
      },
      body: `<p>The shopper adds a second filter, <b>★ 4.5 and up</b>. With both chips on, the query joins the two tests with <code>AND</code>, and a row has to pass both.</p>
             <p>The chair and the rug are cheap enough, but their ratings fall short, so they drop out. Each extra <code>AND</code> can only shrink the result. Two products are left, and the page shrinks to two cards.</p>`,
      callouts: [{ at: `products:3`, text: `4.1 ≥ 4.5 ✗`, side: `r`, dx: 70, dy: -4, tone: `warn` }],
    },
    {
      title: `OR: either may pass`,
      tag: `QUERY`,
      query: {
        from: `products`,
        where: (e) => e.get(`products.category`) === `Furniture` || e.get(`products.price`) < 20,
      },
      sql: `SELECT *
FROM products
WHERE category = 'Furniture'
   OR price < 20;`,
      hl: [3, 4],
      focus: { cols: [`products.category`, `products.price`] },
      ui: {
        chips: [
          { text: `Furniture`, on: !0 },
          { text: `or under $20`, on: !0 },
        ],
      },
      body: `<p>A different shopper wants furniture, or anything small enough to be a gift. <code>OR</code> lets a row in if either test passes.</p>
             <p>All three pieces of furniture get in on the first test, and the $12 mug gets in on the second. Where <code>AND</code> narrows the result, <code>OR</code> widens it: four products, four cards.</p>`,
    },
    {
      title: `IN: one of a list`,
      tag: `QUERY`,
      query: { from: `products`, where: (e) => [`Lighting`, `Decor`].includes(e.get(`products.category`)) },
      sql: `SELECT *
FROM products
WHERE category IN ('Lighting', 'Decor');`,
      hl: [3],
      focus: { cols: [`products.category`] },
      ui: {
        chips: [
          { text: `Lighting`, on: !0 },
          { text: `Decor`, on: !0 },
        ],
      },
      aside: {
        kind: `slots`,
        title: `category IN ('Lighting', 'Decor')`,
        col: `products.category`,
        token: (e) => e.category,
        assign: (e) => ([`Lighting`, `Decor`].includes(e.category) ? e.category : `other`),
        slots: [
          { id: `Lighting`, text: `'Lighting'` },
          { id: `Decor`, text: `'Decor'` },
          { id: `other`, text: `anything else`, ok: !1 },
        ],
      },
      body: `<p>The shopper ticks two categories, Lighting and Decor. <code>IN</code> tests whether a value is one of a list, so each product’s category is checked against the two allowed values.</p>
             <p>The lamp’s and the rug’s categories land in their slots and pass; everything else falls into “anything else” and drops out. It’s a shorter way to write <code>category = 'Lighting' OR category = 'Decor'</code>.</p>`,
    },
    {
      title: `BETWEEN: a range`,
      tag: `QUERY`,
      query: { from: `products`, where: (e) => e.get(`products.price`) >= 40 && e.get(`products.price`) <= 90 },
      sql: `SELECT *
FROM products
WHERE price BETWEEN 40 AND 90;`,
      hl: [3],
      focus: { cols: [`products.price`] },
      ui: { chips: [{ text: `$40 – $90`, on: !0, icon: `filter` }] },
      aside: {
        kind: `range`,
        title: `price BETWEEN 40 AND 90`,
        col: `products.price`,
        min: 0,
        max: 130,
        tick: 20,
        lo: 40,
        hi: 90,
        token: (e) => `$${e.price}`,
        value: (e) => e.price,
      },
      body: `<p>A price slider sets a range from $40 to $90. <code>BETWEEN 40 AND 90</code> keeps every price inside it, and both ends count: the $40 lamp and the $90 shelf are in.</p>
             <p>Each price drops onto the number line. The ones inside the band pass; the $12 mug and the $120 desk fall outside it.</p>`,
    },
    {
      title: `LIKE: matching text`,
      tag: `QUERY`,
      query: { from: `products`, where: (e) => e.get(`products.name`).includes(`ug`) },
      sql: `SELECT *
FROM products
WHERE name LIKE '%ug%';`,
      hl: [3],
      focus: { cols: [`products.name`] },
      marks: { "products.name": `ug` },
      aside: null,
      ui: { chips: [{ text: `ug`, on: !0, icon: `search` }] },
      body: `<p>The shopper types <b>ug</b> into the search box, and the page asks for names <code>LIKE '%ug%'</code>. <code>%</code> stands for any run of characters, so this means “ug anywhere in the name”.</p>
             <p>The matching letters light up: Mug and Rug pass, and nothing else contains “ug”. In Postgres <code>LIKE</code> is case-sensitive; <code>ILIKE</code> ignores case, which is usually what a search box wants.</p>`,
    },
  ],
};

var Dr = [`products.name`, `products.price`, `products.rating`];

var Or = (e) =>
  `<span>Page</span><span class="pg${e === 1 ? ` on` : ``}">1</span><span class="pg${e === 2 ? ` on` : ``}">2</span><span class="pg-sp"></span><span class="ui-btn">Next →</span>`;

var kr = {
  id: `order-limit`,
  title: `ORDER BY & LIMIT`,
  ...st,
  tables: [`products`],
  app: ({ rows: e, ready: t, opts: n, db: r }) => ({
    url: `shop.app/products` + (n.qs || ``),
    title: n.title || `Products`,
    subtitle: t ? `Showing ${e.length} of ${r.products.rows.length}` : ``,
    chips: [
      { text: n.sort || `Sort: none`, on: !!n.sort, icon: `sort` },
      ...(n.limit ? [{ text: n.limit, on: !0 }] : []),
    ],
    ready: t,
    items: e.map((e) => {
      let t = r.products.rows.find((t) => t.name === e.get(`products.name`));
      return {
        key: e.key,
        icon: lt[t?.category] || `package`,
        tone: `a`,
        title: e.get(`products.name`),
        sub: t?.category,
        meta: `$${e.get(`products.price`)}`,
        metaSub: `★ ${e.get(`products.rating`)}`,
      };
    }),
    footer: n.page ? Or(n.page) : ``,
    status: t ? R(e.length, `cards`) : `waiting for a query`,
  }),
  steps: [
    {
      title: `Rows have no promised order`,
      tag: `CONCEPT`,
      query: { from: `products`, select: Dr },
      sql: `SELECT name, price, rating
FROM products;`,
      hl: [1, 2],
      show: { states: !1 },
      body: `<p>The product list asks for each product’s name, price and rating, and shows them in whatever order they arrive.</p>
             <p>Without <code>ORDER BY</code>, that order is the database’s choice. It often looks like the order rows were added, but nothing guarantees it, and it can change as the table grows or rows are updated. A page that needs a particular order has to ask for one.</p>`,
      callouts: [{ at: `result`, text: `order not guaranteed`, side: `tr`, dx: 30, dy: -34, tone: `ink` }],
    },
    {
      title: `Same query, different order`,
      tag: `WATCH OUT`,
      apply: (e) => {
        let t = e.products.rows,
          n = t.findIndex((e) => e.id === 3),
          r = { ...t[n], price: 70 };
        e.products.rows = [...t.slice(0, n), ...t.slice(n + 1), r];
      },
      sql: `-- the chair goes on sale:
UPDATE products SET price = 70 WHERE id = 3;

-- later, the product list asks again:
SELECT name, price, rating
FROM products;`,
      hl: [2],
      body: `<p>The chair goes on sale. Postgres doesn’t overwrite a row in place: an update writes a new version of the row in a free spot, here at the end of the table.</p>
             <p>Run the same query again and the chair comes back last. Nothing about the query changed, yet the page’s order did. The order you happened to see was never one you could rely on.</p>`,
      callouts: [{ at: `products:3`, text: `moved by the UPDATE`, side: `r`, dx: 84, dy: 0, tone: `warn` }],
    },
    {
      title: `ORDER BY sorts the result`,
      tag: `QUERY`,
      query: { from: `products`, select: Dr, orderBy: [{ col: `products.price`, dir: `asc` }] },
      sql: `SELECT name, price, rating
FROM products
ORDER BY price;`,
      hl: [3],
      focus: { cols: [`products.price`] },
      ui: { sort: `Price: low → high`, qs: `?sort=price` },
      body: `<p>A shopper picks <b>Price: low → high</b>. The page sends the same query with <code>ORDER BY price</code> on the end. Ascending is the default, so the $12 mug comes first and the $120 desk last.</p>
             <p>Watch the table on the left: it doesn’t move. Sorting rearranges the result on its way out, never the stored data. The page simply lists the result from top to bottom.</p>`,
      callouts: [{ at: `table:products`, text: `the table never moves`, side: `tl`, dx: -10, dy: -40, tone: `ink` }],
    },
    {
      title: `DESC flips the direction`,
      tag: `QUERY`,
      query: { from: `products`, select: Dr, orderBy: [{ col: `products.price`, dir: `desc` }] },
      sql: `SELECT name, price, rating
FROM products
ORDER BY price DESC;`,
      hl: [3],
      ui: { sort: `Price: high → low`, qs: `?sort=-price` },
      body: `<p>Switching the sort to <b>high → low</b> adds one word, <code>DESC</code>, and the same six rows come back from the most expensive down.</p>
             <p>The cards on the page trade places to match the new order, but none appear and none disappear. Sorting changes where rows sit, never which rows you get.</p>`,
    },
    {
      title: `LIMIT keeps the first n`,
      tag: `QUERY`,
      query: { from: `products`, select: Dr, orderBy: [{ col: `products.price`, dir: `desc` }], limit: 3 },
      sql: `SELECT name, price, rating
FROM products
ORDER BY price DESC
LIMIT 3;`,
      hl: [4],
      show: { cut: !0 },
      ui: { sort: `Price: high → low`, limit: `Top 3`, title: `Top 3 priciest`, qs: `?sort=-price&limit=3` },
      body: `<p>The home page has room for a <b>Top 3 priciest</b> strip, not the whole catalogue. <code>LIMIT 3</code> tells the database to stop after the first three rows of the sorted result.</p>
             <p>Everything below the line is cut before it leaves the database, so the page receives three rows and can only draw three cards. Less data travels, and the page can’t show more than it asked for.</p>`,
      callouts: [{ at: `cut:lim`, text: `everything below is dropped`, side: `r`, dx: 96, dy: 0, tone: `warn` }],
    },
    {
      title: `Sort first, then cut`,
      tag: `CONCEPT`,
      query: { from: `products`, select: Dr, orderBy: [{ col: `products.rating`, dir: `desc` }], limit: 3 },
      sql: `SELECT name, price, rating
FROM products
ORDER BY rating DESC
LIMIT 3;`,
      hl: [3, 4],
      focus: { cols: [`products.rating`] },
      ui: { sort: `Rating: high → low`, limit: `Top 3`, title: `Top rated`, qs: `?sort=-rating&limit=3` },
      body: `<p>Switch the strip to <b>Top rated</b> and a different three products appear. The database always sorts first and cuts second, so changing the <code>ORDER BY</code> changes which rows land above the line.</p>
             <p>That’s why <code>LIMIT</code> nearly always comes with an <code>ORDER BY</code>. Without one, “the first three” just means three rows in no particular order.</p>`,
    },
    {
      title: `OFFSET skips ahead`,
      tag: `PATTERN`,
      query: { from: `products`, select: Dr, orderBy: [{ col: `products.price`, dir: `desc` }], limit: 3, offset: 3 },
      sql: `SELECT name, price, rating
FROM products
ORDER BY price DESC
LIMIT 3 OFFSET 3;`,
      hl: [4],
      focus: { cols: [`products.price`] },
      ui: { sort: `Price: high → low`, limit: `Page 2`, title: `Products`, page: 2, qs: `?sort=-price&page=2` },
      body: `<p>Page 2 of the catalogue is the same sorted list, seen through a window further down. <code>OFFSET 3</code> skips the first three rows, and <code>LIMIT 3</code> takes the next three: the rug, the lamp and the mug.</p>
             <p>Each click on <b>Next</b> slides the window down one page while the sort stays put. That’s how most paginated lists work.</p>`,
    },
  ],
};

var Ar = `-- the cart page re-reads:
SELECT * FROM cart_items;`;

var jr = {
  tone: `b`,
  columns: [
    { name: `id`, w: 38 },
    { name: `order_id`, w: 76 },
    { name: `product`, w: 72 },
    { name: `qty`, w: 44 },
    { name: `price`, w: 52 },
  ],
};

var Mr = {
  id: `changing-data`,
  title: `INSERT, UPDATE, DELETE`,
  schema: { ...ct.schema, order_items: jr },
  db: { ...ct.db, order_items: { rows: [] } },
  tables: [`cart_items`, `order_items`],
  app: ({ rows: e, ready: t, opts: n }) => {
    let r = n.order ? `order_items` : `cart_items`,
      i = e.reduce((e, t) => e + t.get(`${r}.qty`) * t.get(`${r}.price`), 0);
    return {
      url: n.order ? `shop.app/orders/501` : `shop.app/cart`,
      title: n.order ? `Order 501 confirmed` : `Your cart`,
      subtitle: t ? `${e.length} item${e.length === 1 ? `` : `s`}${n.order ? ` bought` : ``}` : ``,
      chips: n.order
        ? [{ text: `Thanks for your order`, on: !0, icon: `check` }]
        : [{ text: `Free shipping over $100`, on: i >= 100, icon: `package` }],
      ready: t,
      items: e.map((e) => ({
        key: e.key,
        avatar: String(e.get(`${r}.qty`)) + `×`,
        tone: n.order ? `b` : `a`,
        title: e.get(`${r}.product`),
        sub: `${e.get(`${r}.qty`)} × $${e.get(`${r}.price`)}`,
        meta: `$${e.get(`${r}.qty`) * e.get(`${r}.price`)}`,
      })),
      empty: { title: `Your cart is empty`, text: `Every row is gone`, icon: `cart` },
      footer: n.order
        ? `<span>Paid</span><b>$${i}</b>`
        : `<span>Total</span><b>$${i}</b><span class="pg-sp"></span><span class="ui-btn${e.length ? `` : ` off`}">Checkout</span>`,
      status: t ? R(e.length, `cards`) : `loading`,
    };
  },
  steps: [
    {
      title: `The cart is a table`,
      tag: `CONCEPT`,
      query: { from: `cart_items` },
      sql: Ar,
      hl: [2],
      show: { states: !1, links: [`feed`] },
      body: `<p>Your cart page is <code>SELECT * FROM cart_items</code> drawn as cards: one row per line in the cart, with the total added up underneath. Next to it, <code>order_items</code> will hold what people actually buy; it’s empty so far.</p>
             <p>Every button on that page ends in one of three statements. <code>INSERT</code> adds a row, <code>UPDATE</code> changes one and <code>DELETE</code> removes one. The page never edits itself. It changes the table, then reads it back.</p>`,
    },
    {
      title: `INSERT adds a row`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.cart_items.rows.push({ id: 4, product: `Mug`, qty: 1, price: 12 });
      },
      sql: `INSERT INTO cart_items (id, product, qty, price)
VALUES (4, 'Mug', 1, 12);

${Ar}`,
      hl: [1, 2],
      body: `<p>You click <b>Add to cart</b> on a mug, and the app runs an <code>INSERT</code>. A new row lands in <code>cart_items</code>.</p>
             <p>Then the page reads the cart again. The new row flows into the result, becomes a new card, and the total goes up by $12.</p>`,
      callouts: [{ at: `cart_items:4`, text: `1 row inserted`, side: `r`, dx: 70, dy: -8, tone: `ok` }],
    },
    {
      title: `UPDATE changes values`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.cart_items.rows.find((e) => e.id === 1).qty = 3;
      },
      sql: `UPDATE cart_items
SET qty = 3
WHERE id = 1;

${Ar}`,
      hl: [1, 2, 3],
      focus: { cols: [`cart_items.qty`] },
      body: `<p>You raise the lamp’s quantity to 3, and the app runs an <code>UPDATE</code>. <code>WHERE id = 1</code> picks the row, and <code>SET qty = 3</code> says what changes.</p>
             <p>It’s the same row with the same key; only the value differs. So the lamp’s card stays where it is and shows the new number, and the total is worked out again from the new quantity.</p>`,
      callouts: [{ at: `cart_items:1`, text: `qty 1 → 3`, side: `r`, dx: 70, dy: -8, tone: `ok` }],
    },
    {
      title: `DELETE removes rows`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.cart_items.rows = e.cart_items.rows.filter((e) => e.id !== 2);
      },
      sql: `DELETE FROM cart_items
WHERE id = 2;

${Ar}`,
      hl: [1, 2],
      focus: { cols: [] },
      body: `<p>You tap the bin next to the desk, and the app runs <code>DELETE</code> with <code>WHERE id = 2</code>. That row is gone from the table.</p>
             <p>With no row there’s nothing in the result to draw, so the card disappears and the total drops by $120.</p>`,
      callouts: [{ at: `cart_items:2`, text: `1 row deleted`, side: `r`, dx: 70, dy: -8, tone: `warn` }],
    },
    {
      title: `INSERT … SELECT copies rows`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.order_items.rows = e.cart_items.rows.map((e, t) => ({
          id: t + 1,
          order_id: 501,
          product: e.product,
          qty: e.qty,
          price: e.price,
        }));
      },
      copied: { "order_items:1": `cart_items:1`, "order_items:2": `cart_items:3`, "order_items:3": `cart_items:4` },
      timing: { result: 1100, ui: 1800 },
      query: { from: `order_items`, where: (e) => e.get(`order_items.order_id`) === 501 },
      sql: `INSERT INTO order_items (order_id, product, qty, price)
SELECT 501, product, qty, price
FROM cart_items;

-- the confirmation page reads:
SELECT * FROM order_items WHERE order_id = 501;`,
      hl: [1, 2, 3],
      ui: { order: !0 },
      body: `<p>You press <b>Checkout</b>. Instead of <code>VALUES</code>, this <code>INSERT</code> takes its rows from a <code>SELECT</code>: every line of the cart is copied into <code>order_items</code> in one statement, with the order number added to each.</p>
             <p>The copies keep the price you paid. If the lamp costs more next week, this order still says $40. The confirmation page reads the new rows.</p>`,
      callouts: [{ at: `table:order_items`, text: `3 rows copied in`, side: `tr`, dx: 30, dy: -30, tone: `ok` }],
    },
    {
      title: `No WHERE means every row`,
      tag: `WATCH OUT`,
      apply: (e) => {
        e.cart_items.rows = [];
      },
      query: { from: `cart_items` },
      sql: `DELETE FROM cart_items;

${Ar}`,
      hl: [1],
      ui: { order: !1 },
      body: `<p>Now the cart can go. Here, with one shopper, <code>DELETE FROM cart_items</code> is what checkout wants. But a real <code>cart_items</code> holds every shopper’s cart, and the statement should be <code>DELETE … WHERE cart_id = 7</code>.</p>
             <p>Leave out the <code>WHERE</code> and it applies to every row in the table: every cart in the shop, emptied. <code>UPDATE</code> without <code>WHERE</code> is just as dangerous. Before running either, ask exactly which rows it will touch.</p>`,
      callouts: [{ at: `table:cart_items`, text: `3 rows deleted`, side: `tr`, dx: 40, dy: -34, tone: `warn` }],
    },
  ],
};

var Nr = `SELECT * FROM products;`;

var Pr = { at: `db`, text: `SELECT * FROM products` };

var Fr = {
  id: `app-db`,
  title: `How apps talk to databases`,
  ...st,
  tables: [`products`],
  copy: !0,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/products`,
    title: `Products`,
    subtitle: t ? `${e.length} products` : `Loading…`,
    chips: [{ text: `All`, on: !0 }],
    ready: t,
    items: e.map((e) => ({
      key: e.key,
      icon: lt[e.get(`products.category`)] || `package`,
      tone: `a`,
      title: e.get(`products.name`),
      sub: e.get(`products.category`),
      meta: `$${e.get(`products.price`)}`,
      metaSub: `★ ${e.get(`products.rating`)}`,
    })),
    status: t ? R(e.length, `cards`) : n.status,
  }),
  steps: [
    {
      title: `A page with nothing to show`,
      tag: `CONCEPT`,
      query: null,
      sql: `-- the product page is open,
-- but it hasn't asked for anything yet`,
      hl: [],
      ui: { status: `nothing loaded yet` },
      body: `<p>You open the shop’s product page. Its frame is there, the title, the filter chip and the empty card slots, but it has no products to put in them.</p>
             <p>The products live in a table, <code>products</code>, inside the database: a separate program that may run on another machine entirely. The page can’t reach into that table. It has to ask.</p>`,
    },
    {
      title: `The page sends a query`,
      tag: `QUERY`,
      query: { from: `products` },
      sql: Nr,
      hl: [1],
      show: { result: !1, ui: !1, links: [`wire`] },
      packet: Pr,
      ui: { status: `waiting for rows…` },
      body: `<p>To get its products, the page sends a query over its connection to the database: <code>SELECT * FROM products</code>. It’s plain text, a request for every column of every row.</p>
             <p>The database receives it, works out what it needs and reads the table; the rows it reads light up. The page is still waiting, because nothing has come back yet.</p>`,
    },
    {
      title: `Rows come back`,
      tag: `RESULT`,
      show: { result: !0, ui: !0 },
      packet: { at: `app`, text: `6 rows` },
      body: `<p>The database answers with rows: a copy of each one it read, packed into a result. The table itself is untouched.</p>
             <p>The page turns each row of the result into a card, in the order they arrived. That’s the whole exchange: the page asks, the database answers with rows, and the page draws what it got.</p>`,
    },
    {
      title: `The data changes underneath`,
      tag: `DB CHANGE`,
      apply: (e) => {
        ((e.products.rows.find((e) => e.id === 1).price = 35),
          e.products.rows.push({ id: 7, name: `Vase`, category: `Decor`, price: 30, rating: 4.4 }));
      },
      run: !1,
      sql: `-- meanwhile, someone at the shop runs:
UPDATE products SET price = 35 WHERE id = 1;
INSERT INTO products
  VALUES (7, 'Vase', 'Decor', 30, 4.4);`,
      hl: [2, 3, 4],
      body: `<p>While you’re looking at the page, someone at the shop puts the lamp on sale and adds a vase. Both changes land in the table straight away.</p>
             <p>Your page doesn’t notice. It still shows the answer it got earlier: the lamp at $40, and no vase. A page only knows what its last query returned.</p>`,
      callouts: [
        { at: `ui:products:1`, text: `still shows $40`, side: `l`, dx: -80, dy: 0, tone: `warn` },
        { at: `products:7`, text: `not on the page`, side: `r`, dx: 80, dy: 0, tone: `warn` },
      ],
    },
    {
      title: `Refresh asks again`,
      tag: `QUERY`,
      packet: Pr,
      timing: { result: 650, ui: 1350 },
      sql: `-- you refresh the page:
${Nr}`,
      hl: [2],
      body: `<p>You refresh. The page sends the same query again, and this time the answer reflects the table as it is now.</p>
             <p>The lamp’s card shows the sale price, and a seventh card appears for the vase. Nobody edited the page; it asked again and drew the new answer.</p>`,
    },
  ],
};

var Ir = `CREATE TABLE products (
  id       INT PRIMARY KEY,
  name     TEXT,
  category TEXT,
  price    INT,
  rating   NUMERIC
);`;

var Lr = {
  id: `tables`,
  title: `Tables, rows & columns`,
  ...st,
  tables: [`products`],
  copy: !0,
  uiLayout: `grid`,
  app: ({ rows: e, ready: t }) => ({
    url: `shop.app`,
    title: `Shop`,
    subtitle: t ? `${e.length} products` : `Nothing to show yet`,
    chips: [{ text: `All products`, on: !0 }],
    ready: t,
    items: e.map((e) => ({
      key: e.key,
      icon: lt[e.get(`products.category`)] || `package`,
      tone: `a`,
      title: e.get(`products.name`),
      sub: e.get(`products.category`),
      meta: `$${e.get(`products.price`)}`,
    })),
    status: t ? R(e.length, `tiles`) : `waiting for a query`,
  }),
  steps: [
    {
      title: `A table holds one kind of thing`,
      tag: `CONCEPT`,
      query: null,
      sql: Ir,
      hl: [1],
      body: `<p>The shop keeps everything it sells in one table, <code>products</code>. A table holds one kind of thing, and every row in it has the same shape.</p>
             <p>The storefront on the right is empty for now. It’s waiting to be told what the shop sells, and the only place that knows is this table.</p>`,
    },
    {
      title: `Columns are the facts`,
      tag: `CONCEPT`,
      lanes: `*`,
      hl: [2, 3, 4, 5, 6],
      body: `<p>Each column is one fact about a product: its id, name, category, price and rating. A column has a name and a type, so every price is a whole number and every name is text.</p>
             <p>The columns are fixed when the table is created. Every product has exactly these five facts, no more and no fewer, even if one of them is unknown.</p>`,
    },
    {
      title: `Rows are the things`,
      tag: `CONCEPT`,
      lanes: null,
      hl: [2],
      focus: { rows: [`products:3`] },
      body: `<p>Each row is one product. Read across a row and you get everything the shop knows about it: product 3 is a chair, it’s furniture, it costs $75 and it’s rated 4.1.</p>
             <p>The <code>id</code> column gives every row a number no other row has. Even if two products shared a name, the shop could always point at exactly one of them.</p>`,
      callouts: [{ at: `products:3`, text: `one row, one chair`, side: `r`, dx: 84, dy: 0 }],
    },
    {
      title: `A query copies rows out`,
      tag: `QUERY`,
      query: { from: `products` },
      sql: `SELECT * FROM products;`,
      hl: [1],
      focus: { rows: [] },
      body: `<p>The storefront asks for every product with <code>SELECT * FROM products</code>. Watch the rows: the database doesn’t hand over the originals. It copies them into a new result, and the table stays exactly as it was.</p>
             <p>The result is shaped like a table too, with columns and rows of its own. The storefront turns each of its rows into a tile.</p>`,
      callouts: [{ at: `table:products`, text: `still all here`, side: `tr`, dx: 30, dy: -34, tone: `ok` }],
    },
  ],
};

var Rr = (e) => e.get(`cart_items.qty`);

var zr = (e) => e.get(`cart_items.price`);

var Br = { as: `total`, expr: (e) => Rr(e) * zr(e), from: [`cart_items.qty`, `cart_items.price`], w: 64 };

var Vr = (e, t) => (t || !Number.isInteger(e) ? `$${e.toFixed(2)}` : `$${e}`);

var Hr = {
  id: `select`,
  title: `SELECT`,
  ...ut,
  tables: [`cart_items`],
  cells: !0,
  copy: !0,
  app: ({ rows: e, ready: t, opts: n }) => {
    let r = (e) => e.get(`total`) ?? Rr(e) * zr(e),
      i = e.reduce((e, t) => e + r(t), 0);
    return {
      url: `shop.app/checkout`,
      title: `Checkout`,
      subtitle: t ? `${e.length} lines` : ``,
      chips: [{ text: `Pay in 3`, on: e.some((e) => e.get(`per_payment`) != null), icon: `cart` }],
      ready: t,
      items: e.map((e) => {
        let t = e.get(`per_payment`);
        return {
          key: e.key,
          icon: dt[e.get(`cart_items.product`)] || `package`,
          tone: `a`,
          title: e.get(`cart_items.product`),
          sub: Rr(e) == null ? `line total` : `${Rr(e)} × $${zr(e)}`,
          meta: Vr(r(e)),
          metaSub: t == null ? `` : `3 × ${Vr(t, n.dec)}`,
        };
      }),
      footer: `<span>Total</span><b>${Vr(i)}</b>`,
      status: t ? R(e.length, `lines`) : ``,
    };
  },
  steps: [
    {
      title: `SELECT * sends everything`,
      tag: `CONCEPT`,
      query: { from: `cart_items` },
      sql: `SELECT *
FROM cart_items;`,
      hl: [1],
      lanes: `query`,
      body: `<p>The checkout page needs three things per line: the product, how many, and the price. It asks with <code>SELECT *</code>, which means every column, so it also gets <code>id</code>, which it never shows.</p>
             <p>With four short rows that costs nothing. On a real table with wide text columns and thousands of rows, every unused column is data read, sent and thrown away.</p>`,
    },
    {
      title: `Name the columns you need`,
      tag: `QUERY`,
      query: { from: `cart_items`, select: [`cart_items.product`, `cart_items.qty`, `cart_items.price`] },
      sql: `SELECT product, qty, price
FROM cart_items;`,
      hl: [1],
      body: `<p>Listing the columns, <code>SELECT product, qty, price</code>, asks for exactly those. In the table the <code>id</code> lane fades, and in the result its cells fold away while the rest slide together.</p>
             <p>The rows are the same four; only their shape changed. The page looks identical, because it never used <code>id</code> in the first place.</p>`,
    },
    {
      title: `Compute a new column`,
      tag: `QUERY`,
      query: { from: `cart_items`, select: [`cart_items.product`, Br] },
      sql: `SELECT product,
       qty * price AS total
FROM cart_items;`,
      hl: [2],
      body: `<p>The page wants a total per line. Instead of fetching quantity and price and multiplying in the app, the query can do it: <code>qty * price AS total</code>.</p>
             <p>For each row, the two cells slide together and become one new cell. <code>AS</code> names the new column, and the page reads <code>total</code> like any other.</p>`,
    },
    {
      title: `Split it three ways`,
      tag: `WATCH OUT`,
      query: {
        from: `cart_items`,
        select: [
          `cart_items.product`,
          Br,
          { as: `per_payment`, expr: (e) => Math.trunc(e.get(`=.total`) / 3), from: [`=.total`], w: 100 },
        ],
      },
      sql: `SELECT product,
       qty * price AS total,
       qty * price / 3 AS per_payment
FROM cart_items;`,
      hl: [3],
      body: `<p>The checkout adds <b>Pay in 3</b>, so the query divides each total by 3. The lamp comes back as 13, and three payments of $13 make $39. A dollar has gone missing.</p>
             <p><code>qty * price</code> and <code>3</code> are both whole numbers, and in Postgres dividing one whole number by another gives a whole number: the remainder is simply dropped.</p>`,
      callouts: [
        { at: `cell:cart_items:1:=.per_payment`, text: `3 × 13 = 39`, side: `r`, dx: 76, dy: 0, tone: `warn` },
      ],
    },
    {
      title: `Cast before you divide`,
      tag: `QUERY`,
      query: {
        from: `cart_items`,
        select: [
          `cart_items.product`,
          Br,
          {
            as: `per_payment`,
            expr: (e) => Math.round((e.get(`=.total`) / 3) * 100) / 100,
            from: [`=.total`],
            w: 100,
            fmt: `dec2`,
          },
        ],
      },
      sql: `SELECT product,
       qty * price AS total,
       ROUND((qty * price)::numeric / 3, 2)
         AS per_payment
FROM cart_items;`,
      hl: [3, 4],
      ui: { dec: !0 },
      body: `<p>Turning one side into a decimal first, <code>(qty * price)::numeric / 3</code>, makes Postgres keep the fraction, and <code>ROUND(…, 2)</code> trims it to cents.</p>
             <p>The lamp’s payments come back as $13.33. The values change in place: same rows, same columns, just the right numbers.</p>`,
      callouts: [
        { at: `cell:cart_items:1:=.per_payment`, text: `3 × 13.33 ≈ 40`, side: `r`, dx: 80, dy: 0, tone: `ok` },
      ],
    },
  ],
};

var Ur = {
  id: `distinct`,
  title: `DISTINCT`,
  ...st,
  tables: [`products`],
  cells: !0,
  copy: !0,
  uiLayout: `chips`,
  app: ({ rows: e, ready: t }) => ({
    url: `shop.app`,
    title: `Shop by category`,
    subtitle: t ? `${e.length} chips` : ``,
    chips: [],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`products.category`),
        n = e.get(`products.price`);
      return { key: e.key, icon: lt[t] || `package`, title: n == null ? t : `${t} · $${n}` };
    }),
    status: t ? R(e.length, `chips`) : ``,
  }),
  steps: [
    {
      title: `Duplicates on the page`,
      tag: `PROBLEM`,
      query: { from: `products`, select: [`products.category`] },
      sql: `SELECT category
FROM products;`,
      hl: [1],
      body: `<p>The storefront wants a row of category chips, so it asks for <code>SELECT category FROM products</code>. One row comes back per product, six in all.</p>
             <p>Three of those products are furniture, so <b>Furniture</b> shows up three times in the chip bar. The query did exactly what it was asked; it just wasn’t asked the right thing.</p>`,
      callouts: [{ at: `ui:products:6`, text: `Furniture, three times`, side: `b`, dy: 40, tone: `warn` }],
    },
    {
      title: `DISTINCT merges duplicates`,
      tag: `QUERY`,
      query: { from: `products`, select: [`products.category`], distinct: !0 },
      sql: `SELECT DISTINCT category
FROM products;`,
      hl: [1],
      body: `<p><code>SELECT DISTINCT category</code> removes repeated rows from the result. The three Furniture rows slide onto each other and merge into one, and the badge shows how many it stands for.</p>
             <p>Four categories are left, so four chips. The table still has six products; only the result was deduplicated.</p>`,
    },
    {
      title: `DISTINCT compares whole rows`,
      tag: `WATCH OUT`,
      query: { from: `products`, select: [`products.category`, `products.price`], distinct: !0 },
      sql: `SELECT DISTINCT category, price
FROM products;`,
      hl: [1],
      body: `<p>Someone adds the price to the query, <code>SELECT DISTINCT category, price</code>, and the duplicates are back. DISTINCT compares entire rows, and no two products share both a category and a price.</p>
             <p>The merged row splits back into three. For one row per category plus something about its products, you need <code>GROUP BY</code>, which comes in a later chapter.</p>`,
    },
    {
      title: `One chip per category, in order`,
      tag: `QUERY`,
      query: {
        from: `products`,
        select: [`products.category`],
        distinct: !0,
        orderBy: [{ col: `products.category` }],
      },
      sql: `SELECT DISTINCT category
FROM products
ORDER BY category;`,
      hl: [3],
      body: `<p>Back to one column, plus <code>ORDER BY category</code> to put the chips in alphabetical order. DISTINCT runs before ORDER BY, so the database sorts four rows rather than six.</p>
             <p>That’s the chip bar the storefront wanted: every category once, in an order that won’t change from one visit to the next.</p>`,
    },
  ],
};

var Wr = (e) => e.get(`customers.points`);

var Gr = [`customers.name`, `customers.city`, `customers.points`];

var Kr = { "customers:2": { text: `?`, tone: `warn` }, "customers:4": { text: `?`, tone: `warn` } };

var qr = {
  id: `null`,
  title: `NULL`,
  ...ft,
  tables: [`customers`],
  cells: !0,
  copy: !0,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/rewards` + (n.qs || ``),
    title: n.title || `Rewards`,
    subtitle: t ? `${e.length} customer${e.length === 1 ? `` : `s`}` : ``,
    chips: n.chip ? [{ text: n.chip, on: !0, icon: `filter` }] : [{ text: `Everyone`, on: !0 }],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`points`) ?? e.get(`customers.points`);
      return {
        key: e.key,
        avatar: L(e.get(`customers.name`)),
        tone: t == null ? `null` : `a`,
        title: e.get(`customers.name`),
        sub: e.get(`customers.city`),
        meta: t == null ? `—` : `${t} pts`,
        muted: t == null,
        badge: n.badge ? { text: n.badge, tone: `c` } : null,
      };
    }),
    empty: { title: `Nobody here`, text: `` },
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `NULL means no value`,
      tag: `CONCEPT`,
      query: { from: `customers`, select: Gr },
      sql: `SELECT name, city, points
FROM customers;`,
      hl: [1],
      body: `<p>The rewards page lists each customer with their points. Ben and Dan never joined the programme, so their points are <code>NULL</code>: no value at all, shown hatched.</p>
             <p>NULL isn’t zero and it isn’t empty text. It means “unknown” or “missing”, and SQL treats it differently from every real value, as the next two steps show.</p>`,
    },
    {
      title: `= 0 leaves them out`,
      tag: `QUERY`,
      query: { from: `customers`, select: Gr, where: (e) => Wr(e) === 0 },
      sql: `SELECT name, city, points
FROM customers
WHERE points = 0;`,
      hl: [3],
      focus: { cols: [`customers.points`] },
      badges: Kr,
      ui: { title: `Starter bonus`, chip: `points = 0`, badge: `+10 pts`, qs: `?points=0` },
      body: `<p>The shop gives a starter bonus to everyone on zero points: <code>WHERE points = 0</code>. Cleo qualifies.</p>
             <p>Ben and Dan don’t. Asking whether NULL equals 0 gets the answer “unknown”, marked <b>?</b>, and WHERE only keeps rows whose answer is a clear yes.</p>`,
    },
    {
      title: `<> 0 leaves them out too`,
      tag: `WATCH OUT`,
      query: { from: `customers`, select: Gr, where: (e) => Wr(e) != null && Wr(e) !== 0 },
      sql: `SELECT name, city, points
FROM customers
WHERE points <> 0;`,
      hl: [3],
      badges: Kr,
      ui: { title: `Points holders`, chip: `points <> 0`, badge: null, qs: `?points=any` },
      body: `<p>Flip the test to <code>points &lt;&gt; 0</code> and you’d expect everyone else. You get Ava and Eve, but Ben and Dan are missing again: NULL isn’t “not 0” either, it’s unknown.</p>
             <p>Between them, the two queries return three customers out of five. Any comparison with NULL, even <code>NULL = NULL</code>, comes out unknown, and the row quietly drops out.</p>`,
      callouts: [
        { at: `table:customers`, text: `1 + 2 = 3 of 5 customers`, side: `tr`, dx: 30, dy: -34, tone: `warn` },
      ],
    },
    {
      title: `IS NULL catches them`,
      tag: `QUERY`,
      query: { from: `customers`, select: Gr, where: (e) => Wr(e) == null },
      sql: `SELECT name, city, points
FROM customers
WHERE points IS NULL;`,
      hl: [3],
      ui: { title: `Invite to rewards`, chip: `points IS NULL`, badge: `Invite`, qs: `?points=none` },
      body: `<p>To find the missing values you have to ask for them directly. <code>IS NULL</code> gives a plain yes or no, and Ben and Dan come back.</p>
             <p>The page uses it to list everyone worth inviting to the programme. <code>IS NOT NULL</code> is the opposite test, and the right way to say “has points”.</p>`,
    },
    {
      title: `COALESCE fills the gaps`,
      tag: `QUERY`,
      query: {
        from: `customers`,
        select: [
          `customers.name`,
          `customers.city`,
          {
            as: `points`,
            key: `customers.points`,
            expr: (e) => Wr(e) ?? 0,
            from: [`customers.points`],
            fill: !0,
            w: 62,
          },
        ],
      },
      sql: `SELECT name, city,
       COALESCE(points, 0) AS points
FROM customers;`,
      hl: [2],
      focus: { cols: [] },
      ui: { title: `Rewards`, chip: null, badge: null, qs: `` },
      body: `<p>Back on the full list, the page would rather show 0 than a blank. <code>COALESCE(points, 0)</code> returns the first of its arguments that isn’t NULL, so real points pass through and the gaps get 0.</p>
             <p>The hatched cells fill in as the fallback slides into place. The table still holds NULL; only the result shows 0.</p>`,
    },
  ],
};

var Jr = (e) => e.get(`products.price`);

var Yr = {
  budget: { id: `budget`, when: (e) => Jr(e) < 50, then: `Budget` },
  mid: { id: `mid`, when: (e) => Jr(e) < 100, then: `Mid` },
};

var B = {
  budget: { id: `budget`, text: `price < 50`, label: `Budget`, tone: `b` },
  mid: { id: `mid`, text: `price < 100`, label: `Mid`, tone: `c` },
  else: { id: `else`, text: `ELSE`, label: `Premium`, tone: `a` },
  none: { id: `none`, text: `no match`, label: `NULL`, tone: `null`, ok: !1 },
};

var Xr = { Budget: `b`, Mid: `c`, Premium: `a` };

var Zr = (e, t) => ({ as: `tier`, case: e, ...(t === void 0 ? {} : { else: t }), w: 84 });

var Qr = (e) => ({
  kind: `slots`,
  title: `CASE … END AS tier`,
  col: `products.price`,
  token: (e) => `$${e.price}`,
  assign: `case:tier`,
  slots: e,
});

var $r = [`products.name`, `products.price`];

var ei = {
  id: `case`,
  title: `CASE`,
  ...st,
  tables: [`products`],
  cells: !0,
  copy: !0,
  uiLayout: `grid`,
  app: ({ rows: e, ready: t }) => ({
    url: `shop.app`,
    title: `Shop`,
    subtitle: t ? `${e.length} products` : ``,
    chips: [{ text: `All products`, on: !0 }],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`tier`),
        n = e.get(`products.price`);
      return {
        key: e.key,
        icon: dt[e.get(`products.name`)] || `package`,
        tone: `a`,
        title: e.get(`products.name`),
        sub: ``,
        meta: `$${n}`,
        badge: t ? { text: t, tone: Xr[t] } : null,
      };
    }),
    status: t ? R(e.length, `tiles`) : ``,
  }),
  steps: [
    {
      title: `A label the table doesn’t have`,
      tag: `CONCEPT`,
      query: { from: `products`, select: $r },
      sql: `SELECT name, price
FROM products;`,
      hl: [1],
      body: `<p>The storefront wants a badge on every tile: Budget, Mid or Premium. There’s no such column in <code>products</code>; the label depends on the price.</p>
             <p>The query can work it out on the way out. A <code>CASE</code> expression checks a list of rules in order and returns the label of the first rule that fits.</p>`,
    },
    {
      title: `CASE checks the rules in order`,
      tag: `QUERY`,
      query: { from: `products`, select: [...$r, Zr([Yr.budget, Yr.mid], `Premium`)] },
      sql: `SELECT name, price,
  CASE
    WHEN price < 50  THEN 'Budget'
    WHEN price < 100 THEN 'Mid'
    ELSE 'Premium'
  END AS tier
FROM products;`,
      hl: [2, 3, 4, 5, 6],
      timing: { ui: 1500 },
      aside: Qr([B.budget, B.mid, B.else]),
      body: `<p>Each price slides down the rules from the top: under $50 is Budget, under $100 is Mid, anything else is Premium. It stops at the first rule it fits, and that label is stamped into a new <code>tier</code> column.</p>
             <p>The lamp and the mug are Budget; the chair, the rug and the shelf are Mid; only the desk falls through to Premium.</p>`,
    },
    {
      title: `The first match wins`,
      tag: `WATCH OUT`,
      query: { from: `products`, select: [...$r, Zr([Yr.mid, Yr.budget], `Premium`)] },
      sql: `SELECT name, price,
  CASE
    WHEN price < 100 THEN 'Mid'
    WHEN price < 50  THEN 'Budget'
    ELSE 'Premium'
  END AS tier
FROM products;`,
      hl: [3, 4],
      timing: { ui: 1500 },
      aside: Qr([B.mid, { ...B.budget, empty: !0 }, B.else]),
      body: `<p>Swap the first two rules and the Budget tier disappears. A $12 mug is under $100, so the Mid rule catches it before the Budget rule is ever checked.</p>
             <p>CASE stops looking as soon as a rule matches, so put the most specific rules first and the most general ones last.</p>`,
    },
    {
      title: `No match and no ELSE`,
      tag: `WATCH OUT`,
      query: { from: `products`, select: [...$r, Zr([Yr.budget, Yr.mid])] },
      sql: `SELECT name, price,
  CASE
    WHEN price < 50  THEN 'Budget'
    WHEN price < 100 THEN 'Mid'
  END AS tier
FROM products;`,
      hl: [5],
      timing: { ui: 1500 },
      aside: Qr([B.budget, B.mid, B.none]),
      body: `<p>Drop the <code>ELSE</code> and a product that fits no rule gets <code>NULL</code>. The $120 desk falls past the last rule, and its tile loses its badge.</p>
             <p><code>ELSE</code> is the safety net. Without it, every value you didn’t plan for turns into a NULL the page has to cope with.</p>`,
    },
  ],
};

var ti = (e) => e.products.rows.reduce((e, t) => e + t.price, 0) / e.products.rows.length;

var ni = (e) => (Number.isInteger(e) ? `${e}` : e.toFixed(2));

var ri = {
  sub: {
    label: `subquery`,
    tone: `a`,
    columns: [{ name: `avg`, w: 70, fmt: `dec2` }],
    rows: (e) => [{ id: 1, avg: ti(e), _members: e.products.rows.map((e) => `products:${e.id}`) }],
  },
};

var ii = {
  sub: {
    label: `subquery`,
    tone: `a`,
    columns: [{ name: `price`, w: 60 }],
    rows: (e) =>
      e.products.rows
        .filter((e) => e.category === `Furniture`)
        .map((e) => ({ id: e.id, price: e.price, _members: [`products:${e.id}`] })),
  },
};

var ai = (e, t = !0) => ({
  kind: `slots`,
  first: !0,
  title: `outer query`,
  slots: [{ id: `where`, text: `WHERE price >`, ok: t }],
  tokens: e,
});

var oi = (e) => [{ key: `avg`, text: ni(ti(e)), slot: `where`, tone: `c`, from: `row:sub:1` }];

var si = {
  from: `products`,
  where: (e) => e.get(`products.price`) > e.db.sub.rows[0].avg,
  select: [`products.name`, `products.category`, `products.price`],
};

var ci = `SELECT name, category, price
FROM products
WHERE price > (SELECT AVG(price)
               FROM products);`;

var li = {
  id: `subquery`,
  title: `Subqueries`,
  ...st,
  tables: [`products`],
  uiLayout: `grid`,
  app: ({ rows: e, ready: t, error: n, opts: r }) => ({
    url: `shop.app/premium`,
    title: `Premium picks`,
    subtitle: t ? r.sub || `Priced above our average` : r.wait || ``,
    chips: [{ text: `Above average price`, on: !0, icon: `filter` }],
    ready: t,
    error: n,
    items: e.map((e) => ({
      key: e.key,
      icon: lt[e.get(`products.category`)] || `package`,
      tone: `a`,
      title: e.get(`products.name`),
      sub: e.get(`products.category`),
      meta: `$${e.get(`products.price`)}`,
    })),
    status: t ? R(e.length, `cards`) : r.wait ? `waiting for one number` : ``,
  }),
  steps: [
    {
      title: `One number first`,
      tag: `CONCEPT`,
      query: {
        from: `products`,
        select: [{ as: `avg_price`, agg: `avg`, of: `products.price`, w: 84, fmt: `dec2` }],
      },
      sql: `SELECT AVG(price) AS avg_price
FROM products;`,
      hl: [1],
      show: { ui: !1 },
      ui: { wait: `Needs the average price first` },
      body: `<p>The shop wants a <b>Premium picks</b> page: every product that costs more than the average. That takes two questions, and the second can’t be asked until the first one is answered.</p>
             <p>The first question is easy. <code>AVG(price)</code> folds all six prices into one number: $66.17. The page has nothing to draw yet; it’s waiting for the second question.</p>`,
    },
    {
      title: `The inner query runs first`,
      tag: `QUERY`,
      derived: ri,
      query: si,
      sql: ci,
      hl: [3, 4],
      show: { ui: !0 },
      aside: ai(oi(st.db)),
      body: `<p>Instead of copying $66.17 into the query by hand, the query asks for it. The part in brackets is a <b>subquery</b>: a whole <code>SELECT</code> inside another one.</p>
             <p>Postgres runs it first, in its own little tray. Its single answer flies into the outer <code>WHERE</code>, which then reads <code>price &gt; 66.17</code> and tests each product like any other filter. Desk, Chair and Shelf make the page.</p>`,
      callouts: [{ at: `tok:avg`, text: `one row, one value`, side: `r`, dx: 60, dy: 0, tone: `ok` }],
    },
    {
      title: `The number keeps up`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.products.rows.find((e) => e.id === 2).price = 200;
      },
      aside: ai([{ key: `avg`, text: `79.50`, slot: `where`, tone: `c`, from: `row:sub:1` }]),
      sql: `UPDATE products SET price = 200 WHERE id = 2;

-- the page asks again:
${ci}`,
      hl: [1],
      focus: { cols: [`products.price`] },
      body: `<p>The desk goes up to $200. Nobody edits the premium page, but the next time it loads, the subquery runs again and gets a new answer: the average is now $79.50.</p>
             <p>The chip in the <code>WHERE</code> changes, so the line moves. The $75 chair was above the old average and is below the new one, so it drops off the page. A number typed into the query by hand would still say 66.17.</p>`,
      callouts: [{ at: `products:3`, text: `75 < 79.50: out`, side: `r`, dx: 50, dy: 0, tone: `warn` }],
    },
    {
      title: `Only one value fits`,
      tag: `WATCH OUT`,
      derived: ii,
      query: { from: `products`, error: `more than one row returned by a subquery used as an expression` },
      aside: ai(
        [
          [2, 200],
          [3, 75],
          [6, 90],
        ].map(([e, t]) => ({
          key: `p${e}`,
          text: String(t),
          slot: `where`,
          tone: `warn`,
          ok: !1,
          from: `row:sub:${e}`,
        })),
        !1,
      ),
      sql: `SELECT name, category, price
FROM products
WHERE price > (SELECT price
               FROM products
               WHERE category = 'Furniture');`,
      hl: [3, 4, 5],
      focus: { cols: [] },
      body: `<p>Someone changes the page to “pricier than our furniture”. Now the subquery returns three prices, and <code>price &gt;</code> needs exactly one. Bigger than which?</p>
             <p>Postgres refuses: <i>more than one row returned by a subquery used as an expression</i>. A subquery in that spot must come back with one row and one column. Ask for <code>MAX(price)</code> to get one value, or use <code>IN</code> when you really mean a list.</p>`,
      callouts: [{ at: `slot:where`, text: `three values, one slot`, side: `r`, dx: 40, dy: -30, tone: `warn` }],
    },
  ],
};

var ui = {
  as: `last_order`,
  expr: (e) => {
    let t = e.db.orders.rows.filter((t) => t.customer_id === e.get(`customers.id`));
    return t.length ? t.reduce((e, t) => (t.placed_at > e ? t.placed_at : e), t[0].placed_at) : null;
  },
  from: [`customers.id`],
  w: 130,
};

var di = (e) => ({ from: `customers`, ...(e ? { where: e } : {}), select: [`customers.name`, ui] });

var fi = (e = ``) => `SELECT name,
       (SELECT MAX(placed_at)
        FROM orders
        WHERE orders.customer_id = customers.id)
         AS last_order
FROM customers${e ? `\n${e}` : ``};`;

var pi = ({ db: e, res: t }) =>
  t.rows.flatMap((t, n) => {
    let r = Number(t.sources.find((e) => e.startsWith(`customers:`)).split(`:`)[1]);
    return e.orders.rows
      .filter((e) => e.customer_id === r)
      .map((e) => ({ kind: `scan`, from: `row:customers:${r}`, to: `row:orders:${e.id}`, delay: 250 + n * 160 }));
  });

var mi = (e, t) => ({
  kind: `slots`,
  title: `work per page load`,
  slots: [
    { id: `runs`, text: `inner query runs`, count: e, label: String(e), tone: e > 1 ? `b` : `c` },
    { id: `read`, text: `order rows read`, count: t, label: String(t), tone: e > 1 ? `b` : `c` },
  ],
  tokens: [],
});

var hi = {
  id: `correlated`,
  title: `Correlated subqueries`,
  ...z(!0),
  tables: [`customers`, `orders`],
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/customers` + (n.qs || ``),
    title: `Customers`,
    subtitle: t ? `with their latest order` : ``,
    chips: n.chips || [{ text: `Everyone`, on: !0 }],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`last_order`);
      return {
        key: e.key,
        avatar: L(e.get(`customers.name`)),
        tone: `a`,
        title: e.get(`customers.name`),
        sub: t ? `last ordered` : `no orders yet`,
        meta: t ? Ct(t.slice(0, 10)) : `—`,
        metaSub: t ? t.slice(11) : ``,
        muted: !t,
      };
    }),
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `A subquery that looks outside`,
      tag: `CONCEPT`,
      query: di((e) => e.get(`customers.id`) === 1),
      sql: fi(`WHERE id = 1`),
      hl: [2, 3, 4],
      show: { links: [] },
      extraLinks: pi,
      aside: mi(1, 8),
      ui: { chips: [{ text: `Ava`, on: !0 }], qs: `/1` },
      body: `<p>Ava’s page in the admin shows when she last ordered. The subquery finds it with <code>MAX(placed_at)</code>, but look at its <code>WHERE</code>: it compares against <code>customers.id</code>, which belongs to the <i>outer</i> query.</p>
             <p>That makes it <b>correlated</b>. It can’t run once up front like last lesson’s average, because its answer depends on which customer is asking. For Ava it finds her three orders and keeps the latest, Apr 2.</p>`,
    },
    {
      title: `It runs again for every row`,
      tag: `QUERY`,
      query: di(null),
      sql: fi(),
      hl: [6],
      extraLinks: pi,
      aside: mi(4, 32),
      ui: { chips: null, qs: `` },
      body: `<p>Now the list shows every customer. The outer query reads four customers, and for each one the inner query is asked again with that customer’s <code>id</code>: four runs, one after another.</p>
             <p>With no index on <code>customer_id</code>, each run reads all 8 orders to find the right ones: 32 rows read for a list of 4. Dan has no orders, so his run finds nothing and <code>MAX</code> gives NULL.</p>`,
      callouts: [{ at: `slot:runs`, text: `one run per customer`, side: `r`, dx: 40, dy: -26, tone: `warn` }],
    },
    {
      title: `More customers, more runs`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.customers.rows.push({ id: 5, name: `Eve` }, { id: 6, name: `Finn` });
      },
      sql: `INSERT INTO customers (id, name)
VALUES (5, 'Eve'), (6, 'Finn');

-- the page asks again:
${fi()}`,
      hl: [1, 2],
      extraLinks: pi,
      aside: mi(6, 48),
      body: `<p>Two people sign up. They haven’t ordered anything, yet the page now does more work: six customers means six runs, and 48 order rows read.</p>
             <p>The cost grows with customers <i>times</i> orders. That is fine for a handful of rows and painful for a real shop with thousands of each, where it turns into millions of row reads for one page.</p>`,
      callouts: [{ at: `customers:6`, text: `+2 runs`, side: `l`, dx: -60, dy: 0, tone: `warn` }],
    },
    {
      title: `Rewrite it as a join`,
      tag: `PATTERN`,
      derived: {
        last: {
          label: `last`,
          query: {
            from: `orders`,
            select: [`orders.customer_id`, { as: `last_order`, agg: `max`, of: `orders.placed_at`, w: 130 }],
            groupBy: [`orders.customer_id`],
          },
        },
      },
      query: {
        from: `customers`,
        join: { type: `left`, table: `last`, on: [`last.customer_id`, `customers.id`] },
        select: [`customers.name`, { ref: `last.last_order`, as: `last_order` }],
      },
      sql: `SELECT customers.name, last.last_order
FROM customers
LEFT JOIN (SELECT customer_id,
                  MAX(placed_at) AS last_order
           FROM orders
           GROUP BY customer_id) AS last
  ON last.customer_id = customers.id;`,
      hl: [3, 4, 5, 6],
      show: { links: [`match`] },
      aside: mi(1, 8),
      body: `<p>The same question can be asked the other way round. Read the orders <b>once</b>, keep the latest per customer with <code>GROUP BY</code>, and join that small tray to the customers.</p>
             <p>One run, 8 rows read, whether there are 6 customers or 6,000. The <code>LEFT JOIN</code> keeps Dan, Eve and Finn with NULL, exactly like the subquery did. Same page, a fraction of the work.</p>`,
    },
  ],
};

var gi = {
  label: `WITH totals`,
  query: {
    from: `orders`,
    select: [`orders.customer_id`, { as: `spent`, agg: `sum`, of: `orders.total`, w: 62 }],
    groupBy: [`orders.customer_id`],
  },
};

var _i = {
  label: `avg_total`,
  tone: `c`,
  query: { from: `totals`, select: [{ as: `avg`, agg: `avg`, of: `totals.spent`, w: 74, fmt: `dec2` }] },
};

var vi = (e) => ({
  label: `big`,
  tone: `c`,
  query: { from: `totals`, where: e, select: [`totals.customer_id`, `totals.spent`] },
});

var yi = (e) => e.get(`totals.spent`) > 150;

var bi = (e) => e.get(`totals.spent`) > e.db.avg_total.rows[0].avg;

var xi = (e) => ({
  from: e,
  join: { type: `inner`, table: `customers`, on: [`customers.id`, `${e}.customer_id`] },
  select: [`customers.name`, `${e}.spent`],
  orderBy: [{ col: `${e}.spent`, dir: `desc` }],
});

var Si =
  (e, t) =>
  ({ db: n }) =>
    n[t].rows.map((n, r) => ({
      kind: `lookup`,
      from: `row:${e}:${n.id}`,
      to: `row:${t}:${n.id}`,
      fromSide: `l`,
      toSide: `l`,
      bend: 46,
      delay: 400 + r * 120,
    }));

var Ci = `WITH totals AS (
  SELECT customer_id, SUM(total) AS spent
  FROM orders
  GROUP BY customer_id
)`;

var wi = {
  id: `cte`,
  title: `CTEs`,
  ...z(!1),
  tables: [`customers`, `orders`],
  uiLayout: `bars`,
  resultW: 250,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/reports/big-spenders`,
    title: n.title || `Big spenders`,
    subtitle: t ? n.subtitle || `` : `Loading…`,
    chips: [{ text: n.chip || `All time`, on: !0, icon: `filter` }],
    ready: t,
    items: e.map((e) => ({
      key: e.get(`customers.name`),
      title: e.get(`customers.name`),
      value: e.values[1],
      fmt: { pre: `$` },
    })),
    empty: { title: `Nobody yet`, text: `` },
    status: t ? R(e.length, `bars`) : ``,
  }),
  steps: [
    {
      title: `Give the first step a name`,
      tag: `CONCEPT`,
      derived: { totals: gi },
      query: xi(`totals`),
      sql: `${Ci}
SELECT customers.name, totals.spent
FROM totals
JOIN customers ON customers.id = totals.customer_id
ORDER BY totals.spent DESC;`,
      hl: [1, 2, 3, 4, 5],
      ui: { scale: 220, title: `Spend per customer`, subtitle: `Every customer who ordered`, chip: `All time` },
      body: `<p>The admin wants a <b>Big spenders</b> report. Before anyone can be called big, the report needs what each customer has spent, so that’s the first step.</p>
             <p><code>WITH totals AS (…)</code> runs a query and gives its answer a name. The tray it fills is a table that only lives while this statement runs, and the rest of the query reads it like any other table: here, joined to customers for their names.</p>`,
    },
    {
      title: `Chain a second step`,
      tag: `QUERY`,
      derived: { totals: gi, big: vi(yi) },
      query: xi(`big`),
      extraLinks: Si(`totals`, `big`),
      sql: `${Ci},
big AS (
  SELECT * FROM totals
  WHERE spent > 150
)
SELECT customers.name, big.spent
FROM big
JOIN customers ON customers.id = big.customer_id
ORDER BY big.spent DESC;`,
      hl: [6, 7, 8, 9],
      ui: { title: `Big spenders`, subtitle: `Spent more than $150` },
      body: `<p>Now pick the big ones. A second named step, <code>big</code>, reads from <code>totals</code> as if it were a table, and keeps customers over $150.</p>
             <p>Read top to bottom, the query is a recipe: first the totals, then the big ones, then the names. The same thing written as subqueries inside subqueries works too, but it reads inside out.</p>`,
      callouts: [{ at: `big:1`, text: `reads totals`, side: `r`, dx: 40, dy: -20, tone: `ok` }],
    },
    {
      title: `Use a step twice`,
      tag: `PATTERN`,
      derived: { totals: gi, avg_total: _i, big: vi(bi) },
      extraLinks: Si(`totals`, `big`),
      sql: `${Ci},
avg_total AS (
  SELECT AVG(spent) AS avg FROM totals
),
big AS (
  SELECT totals.* FROM totals, avg_total
  WHERE spent > avg_total.avg
)
SELECT customers.name, big.spent
FROM big
JOIN customers ON customers.id = big.customer_id
ORDER BY big.spent DESC;`,
      hl: [6, 7, 8, 10, 11],
      ui: { subtitle: `Above the average customer` },
      body: `<p>“$150” was a guess. Better: anyone above the average customer. That needs <code>totals</code> twice, once to work out the average and once to compare against it.</p>
             <p>A named step can be read as often as you like. <code>avg_total</code> folds the totals into $163.33, and <code>big</code> keeps whoever beats it. Ava and Cleo still make the cut.</p>`,
      callouts: [
        { at: `avg_total:163.33333333333334`, text: `(205 + 95 + 190) / 3`, side: `r`, dx: 40, dy: 0, tone: `ok` },
      ],
    },
    {
      title: `Every step runs again`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.orders.rows.push({ id: 109, customer_id: 2, total: 100 });
      },
      extraLinks: Si(`totals`, `big`),
      sql: `INSERT INTO orders (id, customer_id, total)
VALUES (109, 2, 100);

-- the report runs the same WITH … again`,
      hl: [1, 2],
      body: `<p>Ben places a $100 order. The report doesn’t store any of its steps: the next time it runs, every tray is filled again from scratch.</p>
             <p>Ben’s total rises to $195, which lifts the average to $196.67. He still isn’t above it, and now Cleo, at $190, isn’t either. One new row moved every step of the chain, and the report shows only Ava.</p>`,
      callouts: [{ at: `orders:109`, text: `new order`, side: `r`, dx: 50, dy: 0, tone: `ok` }],
    },
  ],
};

function Ti(e, t, n) {
  let r = [],
    i = e.employees.rows.filter(t);
  for (; i.length && r.length < n;) {
    r.push(i);
    let t = new Set(i.map((e) => e.id));
    i = e.employees.rows.filter((e) => t.has(e.manager_id));
  }
  return { rounds: r, level: new Map(r.flatMap((e, t) => e.map((e) => [e.id, t + 1]))), stopped: r.length < n };
}

var Ei = (e) => e.manager_id == null;

var Di = (e) => e.name === `Noah`;

var Oi = (e, t) => ({
  from: `employees`,
  where: (n) => Ti(n.db, e, t).level.has(n.get(`employees.id`)),
  select: [
    `employees.name`,
    { as: `level`, expr: (n) => Ti(n.db, e, t).level.get(n.get(`employees.id`)), from: [], w: 52 },
  ],
});

var ki = (e, t, n) => {
  let { rounds: r, stopped: i } = Ti(e, t, n),
    a = r.map((e, t) => ({ id: `r${t + 1}`, text: t ? `round ${t + 1}` : `anchor`, tone: `c` }));
  return (
    i && a.push({ id: `stop`, text: `round ${r.length + 1}`, tone: `c` }),
    {
      kind: `slots`,
      first: !0,
      title: `WITH RECURSIVE chain`,
      slots: a,
      tokens: [
        ...r.flatMap((e, t) =>
          e.map((e) => ({
            key: `e${e.id}`,
            text: e.name,
            slot: `r${t + 1}`,
            tone: `c`,
            from: `row:employees:${e.id}`,
          })),
        ),
        ...(i ? [{ key: `none`, text: `nobody`, slot: `stop`, tone: `null` }] : []),
      ],
    }
  );
};

var Ai =
  (e, t) =>
  ({ db: n }) => {
    let { level: r } = Ti(n, e, t),
      i = [];
    return (
      n.employees.rows.forEach((e) => {
        if (!r.has(e.id) || !r.has(e.manager_id)) return;
        let t = r.get(e.id) * 140;
        (i.push({
          kind: `lookup`,
          from: `tok:e${e.manager_id}`,
          to: `tok:e${e.id}`,
          fromSide: `b`,
          toSide: `t`,
          bend: 18,
          delay: 500 + t,
        }),
          i.push({
            kind: `tree`,
            from: `ui:employees:${e.manager_id}`,
            to: `ui:employees:${e.id}`,
            fromSide: `b`,
            toSide: `t`,
            bend: 22,
            arrow: !1,
            delay: 1500 + t,
          }));
      }),
      i
    );
  };

var ji = (e) => `WITH RECURSIVE chain AS (
  SELECT id, name, 1 AS level
  FROM employees
  WHERE ${e}
  UNION ALL
  SELECT e.id, e.name, chain.level + 1
  FROM employees e
  JOIN chain ON e.manager_id = chain.id
)
SELECT name, level FROM chain;`;

var Mi = (e, t) => ({ query: Oi(e, t), aside: ki(ht.db, e, t), extraLinks: Ai(e, t) });

var Ni = {
  id: `recursive`,
  title: `Recursive CTEs`,
  ...ht,
  tables: [`employees`],
  uiLayout: `tree`,
  app: ({ rows: e, ready: t, opts: n, db: r }) => ({
    url: `company.app/org` + (n.qs || ``),
    title: n.title || `Org chart`,
    subtitle: t ? `${e.length} ${e.length === 1 ? `person` : `people`}` : ``,
    chips: [{ text: n.chip || `Whole company`, on: !0 }],
    ready: t,
    items: e.map((e) => {
      let t = r.employees.rows.find((t) => `employees:${t.id}` === e.key);
      return { key: e.key, level: e.get(`level`) - 1, avatar: L(t.name), tone: `a`, title: t.name, sub: t.role };
    }),
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `Start with the CEO`,
      tag: `CONCEPT`,
      ...Mi(Ei, 1),
      sql: ji(`manager_id IS NULL`),
      hl: [2, 3, 4],
      body: `<p>The company wants an org chart. The table only knows who each person’s direct manager is, and nobody knows in advance how deep the chart goes. A plain join reaches one level; this needs as many as there are.</p>
             <p><code>WITH RECURSIVE</code> builds the answer in rounds. The first part, the <b>anchor</b>, runs once and finds where to start: whoever has no manager. That’s Maya, at level 1.</p>`,
    },
    {
      title: `Each round finds the next level`,
      tag: `QUERY`,
      ...Mi(Ei, 2),
      hl: [6, 7, 8],
      body: `<p>The part after <code>UNION ALL</code> is the <b>recursive step</b>. It joins <code>employees</code> to the rows found in the round before: anyone whose <code>manager_id</code> points at Maya.</p>
             <p>Noah and Olga turn up, at level 2. They join the chain, and the org chart grows a row.</p>`,
    },
    {
      title: `And the next`,
      tag: `QUERY`,
      ...Mi(Ei, 3),
      hl: [6, 7, 8],
      body: `<p>The same step runs again, but only on what the last round found: who reports to Noah or Olga? Pete and Quinn report to Noah, and Rosa to Olga.</p>
             <p>Each round only looks one level down. Rounds repeat as often as the data needs; the query never says how many.</p>`,
    },
    {
      title: `A round that finds nobody`,
      tag: `QUERY`,
      ...Mi(Ei, 4),
      hl: [8],
      body: `<p>Round four asks who reports to Pete, Quinn or Rosa. Nobody does, so the round comes back empty, and that is what stops the recursion.</p>
             <p>Everything the rounds found, stacked together, is <code>chain</code>. Six people on three levels, from a table that only ever stored one manager per row.</p>`,
      callouts: [{ at: `slot:stop`, text: `empty round ends it`, side: `r`, dx: 30, dy: -26, tone: `warn` }],
    },
    {
      title: `Start anywhere`,
      tag: `PATTERN`,
      ...Mi(Di, 3),
      sql: ji(`name = 'Noah'`),
      hl: [4],
      ui: { title: `Noah’s team`, chip: `Under Noah`, qs: `/noah` },
      body: `<p>The anchor decides where the tree starts. Anchor on Noah instead of the CEO, and the same recursive step walks down from him: Pete and Quinn, then a round that finds nobody.</p>
             <p>That’s the page for one manager’s team. The same pattern answers “every category under Furniture” or “every reply in this thread”: anything that points at its own table.</p>`,
    },
  ],
};

var Pi = {
  active_products: {
    label: `active_products`,
    icon: `eye`,
    tone: `a`,
    query: {
      from: `products`,
      where: (e) => e.get(`products.active`),
      select: [`products.id`, `products.name`, `products.price`],
    },
  },
};

var Fi = [`products.id`, `products.name`, `products.price`, `products.active`];

var Ii = `CREATE VIEW active_products AS
  SELECT id, name, price
  FROM products
  WHERE active;`;

var Li = ({ db: e }) =>
  e.active_products.rows.map((e, t) => ({
    kind: `scan`,
    from: `row:products:${e.id}`,
    to: `row:active_products:${e.id}`,
    delay: 300 + t * 90,
  }));

var Ri = { from: `active_products`, where: (e) => e.get(`active_products.price`) < 50 };

var zi = `SELECT * FROM active_products
WHERE price < 50;`;

var Bi = {
  id: `views`,
  title: `Views`,
  ...Dt,
  tables: [`products`],
  uiLayout: `grid`,
  app: ({ rows: e, ready: t, error: n, opts: r }) => ({
    url: r.url || `shop.app`,
    title: r.title || `Shop`,
    subtitle: t ? r.subtitle || `Everything on sale` : ``,
    chips: r.deals
      ? [
          { text: `All`, on: !1 },
          { text: `Under $50`, on: !0, icon: `filter` },
        ]
      : [
          { text: `All`, on: !0 },
          { text: `Under $50`, on: !1 },
        ],
    ready: t,
    error: n,
    items: e.map((e) => ({
      key: e.values[1],
      icon: dt[e.values[1]] || `package`,
      tone: `a`,
      title: e.values[1],
      sub: `in stock`,
      meta: `$${e.values[2]}`,
    })),
    empty: { title: `No products`, text: `` },
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `A filter every page repeats`,
      tag: `CONCEPT`,
      query: {
        from: `products`,
        where: (e) => e.get(`products.active`),
        select: [`products.id`, `products.name`, `products.price`],
      },
      sql: `SELECT id, name, price
FROM products
WHERE active;`,
      hl: [1, 3],
      lanes: Fi,
      body: `<p>The shop page lists what’s on sale. Two rules come with that: skip products that are switched off (<code>active</code> is false), and never send <code>cost</code> to the browser, because that’s what the shop pays.</p>
             <p>The search page, the deals page and the sitemap need the same two rules. Copy this query into each, and sooner or later one copy forgets the <code>WHERE</code>, or picks up <code>cost</code>.</p>`,
    },
    {
      title: `Save the query as a view`,
      tag: `QUERY`,
      derived: Pi,
      query: { from: `active_products` },
      extraLinks: Li,
      sql: `${Ii}

SELECT * FROM active_products;`,
      hl: [1, 2, 3, 4, 6],
      body: `<p><code>CREATE VIEW</code> saves the query under a name. From then on, pages read <code>active_products</code> as if it were a table, and the rules live in one place.</p>
             <p>A view stores no rows of its own. It’s a lens over <code>products</code>: each time a page reads it, Postgres runs the saved query and shows what’s in the table right now. Through it, only active products and only three columns are visible.</p>`,
      callouts: [
        {
          at: `table:active_products`,
          text: `no rows stored: a saved query`,
          side: `tr`,
          dx: 30,
          dy: -30,
          tone: `ok`,
        },
      ],
    },
    {
      title: `A second page, same view`,
      tag: `QUERY`,
      query: Ri,
      extraLinks: Li,
      sql: `-- the deals page
${zi}`,
      hl: [2, 3],
      ui: { deals: !0, url: `shop.app/deals`, title: `Deals`, subtitle: `Under $50` },
      body: `<p>The deals page reads the same view and adds its own filter: <code>price &lt; 50</code>. It doesn’t mention <code>active</code> or <code>cost</code> at all; the view already took care of both.</p>
             <p>The lamp and the mug make it. Every page built on <code>active_products</code> starts from the same, already-safe rows.</p>`,
    },
    {
      title: `Change the table, the view follows`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.products.rows.find((e) => e.id === 1).active = !1;
      },
      extraLinks: Li,
      sql: `UPDATE products SET active = false
WHERE id = 1;

-- the deals page reads the view again:
${zi}`,
      hl: [1, 2],
      body: `<p>The lamp sells out, and someone switches it off in <code>products</code>. Nobody touches the view or the pages.</p>
             <p>The next read runs the saved query again, the lamp no longer passes <code>WHERE active</code>, and it’s gone from the view and from every page that reads it: the deals page here, and the shop page too.</p>`,
      callouts: [{ at: `products:1`, text: `switched off`, side: `l`, dx: -60, dy: 0, tone: `warn` }],
    },
    {
      title: `New rows show up too`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.products.rows.push({ id: 7, name: `Vase`, price: 30, cost: 9, active: !0 });
      },
      extraLinks: Li,
      sql: `INSERT INTO products (id, name, price, cost, active)
VALUES (7, 'Vase', 30, 9, true);

-- the deals page reads the view again:
${zi}`,
      hl: [1, 2],
      body: `<p>A new $30 vase is added to <code>products</code>, switched on. There’s nothing to refresh: the view is the query, and the query now finds the vase.</p>
             <p>It appears in the view and lands on the deals page next to the mug. Write to the table, read through the view.</p>`,
      callouts: [{ at: `products:7`, text: `new row`, side: `l`, dx: -60, dy: 0, tone: `ok` }],
    },
    {
      title: `What the view leaves out`,
      tag: `WATCH OUT`,
      query: { from: `active_products`, error: `column "cost" does not exist` },
      extraLinks: Li,
      sql: `SELECT name, cost
FROM active_products;`,
      hl: [1],
      focus: { cols: [`products.cost`] },
      body: `<p>A new margin widget asks the view for <code>cost</code>. The column is right there in <code>products</code>, but the view never selected it, so through the view it doesn’t exist.</p>
             <p>Postgres says so: <i>column "cost" does not exist</i>. That’s the point. A page that should only see public columns can be given the view instead of the table, and it can’t reach what the view leaves out.</p>`,
    },
  ],
};

var Vi = (e) => ({
  set: {
    op: e,
    queries: [
      { from: `customers`, select: [`customers.email`] },
      { from: `suppliers`, select: [`suppliers.email`] },
    ],
  },
});

var Hi = (e) => ({
  set: {
    op: e,
    queries: [
      { from: `customers`, select: [`customers.name`, `customers.email`] },
      { from: `suppliers`, select: [`suppliers.company`, `suppliers.email`] },
    ],
  },
});

var Ui = (e, t = `email`, n = `email`) => `SELECT ${t} FROM customers
${e}
SELECT ${n} FROM suppliers;`;

var Wi = {
  id: `union`,
  title: `UNION & UNION ALL`,
  ...Ot,
  tables: [`customers`, `suppliers`],
  app: ({ rows: e, ready: t, error: n, opts: r }) => {
    let i = e.map((e) => e.values[e.values.length - 1]);
    return {
      url: `shop.app/admin/newsletter`,
      title: `Newsletter`,
      subtitle: t ? r.subtitle || `Who gets this week’s email` : ``,
      chips: [{ text: r.chip || `Customers`, on: !0 }],
      ready: t,
      error: n,
      items: e.map((e, t) => {
        let n = e.sources[0].split(`:`)[0],
          r = i.filter((e) => e === i[t]).length > 1,
          a = e.values.length > 1 ? e.values[0] : null;
        return {
          key: e.key,
          avatar: L(a || i[t]),
          tone: n === `customers` ? `a` : `b`,
          title: a || i[t],
          sub: a ? i[t] : n === `customers` ? `customer` : `supplier`,
          warn: r,
          badge: r ? { text: `sent twice`, tone: `null` } : null,
        };
      }),
      status: t ? R(e.length, `recipients`) : ``,
    };
  },
  steps: [
    {
      title: `One list of recipients`,
      tag: `CONCEPT`,
      query: { from: `customers`, select: [`customers.email`] },
      sql: `SELECT email FROM customers;`,
      hl: [1],
      body: `<p>The shop sends a weekly newsletter. So far it goes to customers, so the list is one simple query: every customer’s email.</p>
             <p>Now suppliers should get it too. Their emails live in a different table with different columns, and a join would pair the two tables up side by side. What the list needs is the two piles stacked into one.</p>`,
    },
    {
      title: `UNION ALL stacks the results`,
      tag: `QUERY`,
      query: Vi(`union all`),
      sql: Ui(`UNION ALL`),
      hl: [2, 3],
      show: { links: [`match`] },
      ui: { chip: `Customers + suppliers` },
      body: `<p><code>UNION ALL</code> runs both queries and stacks the second result under the first. Each needs the same number of columns, and here each gives one: an email. Three plus three is six rows.</p>
             <p>But look at the line between the tables: Ava is a customer <i>and</i> runs Ava Studio, a supplier, with the same address. <code>UNION ALL</code> keeps every row, so she’s on the list twice and gets the newsletter twice.</p>`,
      callouts: [{ at: `ui:suppliers:2`, text: `same address twice`, side: `l`, dx: -70, dy: 0, tone: `warn` }],
    },
    {
      title: `UNION removes duplicates`,
      tag: `QUERY`,
      query: Vi(`union`),
      sql: Ui(`UNION`),
      hl: [2],
      body: `<p>Drop the <code>ALL</code>. Plain <code>UNION</code> stacks the results and then removes rows that are exact copies, like <code>DISTINCT</code> over the whole pile.</p>
             <p>The two <code>ava@mail.com</code> rows are identical, so they merge into one. Five rows, five emails, nobody gets it twice. Use <code>UNION ALL</code> when copies matter or can’t happen; it skips the duplicate check and is faster.</p>`,
    },
    {
      title: `Whole rows, matched by position`,
      tag: `WATCH OUT`,
      query: Hi(`union`),
      sql: Ui(`UNION`, `name, email`, `company, email`),
      hl: [1, 3],
      show: { links: [] },
      ui: { subtitle: `Names and emails` },
      body: `<p>The page now wants a name next to each email. Customers have <code>name</code>, suppliers have <code>company</code>; <code>UNION</code> doesn’t care about names. The first column goes under the first column, the second under the second, and the headings come from the first query.</p>
             <p>And duplicates are judged on the whole row. “Ava, ava@mail.com” and “Ava Studio, ava@mail.com” aren’t the same row, so both stay, and the double email is back. Union only the columns that define a duplicate.</p>`,
      callouts: [{ at: `ui:suppliers:2`, text: `different row, same email`, side: `l`, dx: -70, dy: 0, tone: `warn` }],
    },
    {
      title: `The column counts must match`,
      tag: `WATCH OUT`,
      query: { from: `customers`, error: `each UNION query must have the same number of columns` },
      sql: Ui(`UNION`, `name, email`, `email`),
      hl: [1, 3],
      body: `<p>Leave the second query with one column and the first with two, and there’s nothing to stack: which column would the supplier emails go under?</p>
             <p>Postgres stops: <i>each UNION query must have the same number of columns</i>. The types have to line up too: a number can’t sit under text. Both rules make sense once you picture the second result sliding under the first.</p>`,
    },
  ],
};

var Gi = { from: `wishlist`, select: [`wishlist.product`] };

var Ki = { from: `purchases`, select: [`purchases.product`] };

var qi = (e, t, n) => ({ set: { op: e, queries: [t, n] } });

var Ji = (e, t, n) => `SELECT product FROM ${e}
${t}
SELECT product FROM ${n};`;

var Yi = {
  id: `intersect-except`,
  title: `INTERSECT & EXCEPT`,
  ...kt,
  tables: [`wishlist`, `purchases`],
  uiLayout: `grid`,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/me/` + (n.path || `wishlist`),
    title: n.title || `Your wishlist`,
    subtitle: (t && n.subtitle) || ``,
    chips: [
      { text: `Wishlist`, on: !n.path },
      { text: `Bought`, on: n.path === `bought` },
      { text: `Still to buy`, on: n.path === `todo` },
    ],
    ready: t,
    items: e.map((e) => ({
      key: e.values[0],
      icon: dt[e.values[0]] || `package`,
      tone: e.sources[0].startsWith(`wishlist`) ? `a` : `b`,
      title: e.values[0],
      sub: n.note || `on your wishlist`,
    })),
    empty: { title: `Nothing here`, text: `` },
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `Two lists of products`,
      tag: `CONCEPT`,
      query: Gi,
      sql: `SELECT product FROM wishlist;`,
      hl: [1],
      ui: { subtitle: `4 things you want` },
      body: `<p>Ava keeps a wishlist, and the shop knows what she has bought. Her account page wants two smarter views: wishes she has already bought, and wishes still to buy.</p>
             <p>Both are questions about two lists at once. <code>UNION</code> put two results together; <code>INTERSECT</code> and <code>EXCEPT</code> compare them.</p>`,
    },
    {
      title: `INTERSECT keeps the overlap`,
      tag: `QUERY`,
      query: qi(`intersect`, Gi, Ki),
      sql: Ji(`wishlist`, `INTERSECT`, `purchases`),
      hl: [2],
      show: { links: [`match`] },
      ui: { path: `bought`, title: `Already bought`, subtitle: `Wished for and bought`, note: `bought ✓` },
      body: `<p><code>INTERSECT</code> runs both queries and keeps only rows that appear in <b>both</b> results. The lamp and the mug are on each list, so each pair meets in the middle and one copy remains.</p>
             <p>The rug and the vase only exist on the wishlist, and the chair only in purchases, so all three drop out. The page shows what she wanted and already has.</p>`,
    },
    {
      title: `EXCEPT subtracts`,
      tag: `QUERY`,
      query: qi(`except`, Gi, Ki),
      sql: Ji(`wishlist`, `EXCEPT`, `purchases`),
      hl: [2],
      ui: { path: `todo`, title: `Still to buy`, subtitle: `Wished for, not bought yet`, note: `on your wishlist` },
      body: `<p><code>EXCEPT</code> starts from the first result and removes every row that also appears in the second. The lamp and the mug are crossed off because she bought them.</p>
             <p>What’s left is the useful list: the rug and the vase. Like <code>UNION</code>, both <code>INTERSECT</code> and <code>EXCEPT</code> compare whole rows and drop duplicates, unless you add <code>ALL</code>.</p>`,
    },
    {
      title: `Order matters for EXCEPT`,
      tag: `WATCH OUT`,
      query: qi(`except`, Ki, Gi),
      sql: Ji(`purchases`, `EXCEPT`, `wishlist`),
      hl: [1, 3],
      ui: {
        path: `bought`,
        title: `Bought, never wished for`,
        subtitle: `Surprise purchases`,
        note: `bought anyway`,
      },
      body: `<p>Swap the two queries and the question changes. <code>purchases EXCEPT wishlist</code> starts from what she bought and removes what she wished for: only the chair is left.</p>
             <p><code>INTERSECT</code> gives the same answer either way round, like <code>UNION</code>. <code>EXCEPT</code> doesn’t: the first query is the list you keep, the second is the list you cross off.</p>`,
    },
    {
      title: `Buy the rug`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.purchases.rows.push({ id: 4, product: `Rug` });
      },
      query: qi(`except`, Gi, Ki),
      sql: `INSERT INTO purchases (id, product)
VALUES (4, 'Rug');

-- the page asks again:
${Ji(`wishlist`, `EXCEPT`, `purchases`)}`,
      hl: [1, 2],
      ui: { path: `todo`, title: `Still to buy`, subtitle: `Wished for, not bought yet`, note: `on your wishlist` },
      body: `<p>Ava buys the rug, so a row lands in <code>purchases</code>. Nothing on the wishlist changes.</p>
             <p>The next time the page asks, the rug has a twin in the second list, so <code>EXCEPT</code> crosses it off. Only the vase is still to buy.</p>`,
      callouts: [{ at: `purchases:4`, text: `new purchase`, side: `r`, dx: 50, dy: 0, tone: `ok` }],
    },
  ],
};

var Xi = { type: `inner`, table: `customers`, on: [`orders.customer_id`, `customers.id`] };

var Zi = [`orders.id`, `customers.name`, `orders.total`];

var Qi = { as: `all_total`, win: `sum`, of: `orders.total`, w: 80 };

var $i = { as: `customer_total`, win: `sum`, of: `orders.total`, partitionBy: [`customers.name`], w: 120 };

var ea = (e) => ({
  as: `pct`,
  expr: (t) => Math.round((100 * t.get(`orders.total`)) / t.get(`=.${e}`)),
  post: !0,
  w: 50,
});

var ta = (e, t = `orders.id`) => `SELECT orders.id, customers.name, orders.total,
       ${e.join(`,
       `)}
FROM orders
JOIN customers ON customers.id = orders.customer_id
ORDER BY ${t};`;

var na = {
  id: `window-vs-group`,
  title: `Windows vs GROUP BY`,
  ...z(!1),
  tables: [`customers`, `orders`],
  cells: !0,
  copy: !0,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/orders`,
    title: n.title || `Orders`,
    subtitle: (t && n.subtitle) || ``,
    chips: [{ text: n.chip || `All orders`, on: !0 }],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`customers.name`);
      if (n.grouped)
        return { key: e.key, avatar: L(t), tone: `a`, title: t, sub: `all their orders`, meta: `$${e.get(`spent`)}` };
      let r = e.get(`pct`),
        i = e.get(`customer_total`) ?? e.get(`all_total`);
      return {
        key: e.key,
        avatar: L(t),
        tone: `a`,
        title: `Order ${e.get(`orders.id`)}`,
        sub: i == null ? t : `${t} · of $${i}${n.mine ? ` ${t} spent` : ` in total`}`,
        meta: `$${e.get(`orders.total`)}`,
        metaSub: r == null ? `` : `${r}%`,
      };
    }),
    status: t ? R(e.length, n.grouped ? `cards` : `orders`) : ``,
  }),
  steps: [
    {
      title: `GROUP BY folds the rows away`,
      tag: `CONCEPT`,
      query: {
        from: `orders`,
        join: Xi,
        select: [`customers.name`, { as: `spent`, agg: `sum`, of: `orders.total`, w: 64 }],
        groupBy: [`customers.name`],
      },
      sql: `SELECT customers.name, SUM(orders.total) AS spent
FROM orders
JOIN customers ON customers.id = orders.customer_id
GROUP BY customers.name;`,
      hl: [1, 4],
      ui: { grouped: !0, title: `Orders`, subtitle: `Wanted: each order, with its share` },
      body: `<p>The orders page should show every order next to what share of its customer’s spending it is. That needs two things on one row: the order, and a total across several orders.</p>
             <p><code>GROUP BY</code> can make the total, but it folds each customer’s orders into a single row to do it. Three rows come back, and the eight orders are gone.</p>`,
    },
    {
      title: `A window keeps every row`,
      tag: `QUERY`,
      query: { from: `orders`, join: Xi, select: [...Zi, Qi] },
      sql: ta([`SUM(orders.total) OVER () AS all_total`]),
      hl: [2],
      ui: { grouped: !1, subtitle: `Every order, and the total of all orders` },
      body: `<p>Add <code>OVER</code> after the <code>SUM</code> and it becomes a <b>window function</b>. It still adds up many rows, but instead of folding them away it writes the answer <i>beside</i> each row.</p>
             <p>The empty brackets mean the window is every row of the result, so each of the eight orders gets the same $490. Nothing is grouped: eight rows went in, eight came out.</p>`,
      callouts: [{ at: `hcell:=.all_total`, text: `written beside each row`, side: `t`, dy: -34, tone: `ok` }],
    },
    {
      title: `Compare each row with the total`,
      tag: `QUERY`,
      query: { from: `orders`, join: Xi, select: [...Zi, Qi, ea(`all_total`)] },
      sql: ta([
        `SUM(orders.total) OVER () AS all_total`,
        `ROUND(100.0 * orders.total
             / SUM(orders.total) OVER ()) AS pct`,
      ]),
      hl: [3, 4],
      ui: { subtitle: `Each order’s share of all revenue` },
      body: `<p>Because the total sits on the same row as the order, ordinary arithmetic can use both. Order 102 is $120 of $490: 24% of all revenue.</p>
             <p>With <code>GROUP BY</code> this would take a second query, or a join back to a totals subquery. The window does it in place.</p>`,
    },
    {
      title: `One window per customer`,
      tag: `PATTERN`,
      query: {
        from: `orders`,
        join: Xi,
        select: [...Zi, $i, ea(`customer_total`)],
        orderBy: [{ col: `customers.name` }, { col: `orders.id` }],
      },
      sql: ta(
        [
          `SUM(orders.total) OVER (PARTITION BY customers.name)
         AS customer_total`,
          `ROUND(100.0 * orders.total
             / SUM(orders.total) OVER (PARTITION BY customers.name))
         AS pct`,
        ],
        `customers.name, orders.id`,
      ),
      hl: [2, 3, 4, 5, 6, 7],
      ui: { mine: !0, subtitle: `Each order’s share of its customer’s spending`, chip: `By customer` },
      body: `<p>The page wanted each order’s share of <i>its customer’s</i> spending. <code>PARTITION BY customers.name</code> splits the window: each row only adds up the rows of the same customer.</p>
             <p>The rows settle into one band per customer, and each band writes its own total: $205 for Ava, $95 for Ben, $190 for Cleo. Order 102 is now 63% of Cleo’s spending. Same rows as before; only the window changed.</p>`,
    },
  ],
};

var ra = { type: `inner`, table: `customers`, on: [`orders.customer_id`, `customers.id`] };

var ia = { partitionBy: [`customers.name`] };

var aa = { as: `orders`, win: `count`, of: `*`, ...ia, w: 60 };

var oa = { as: `spent`, win: `sum`, of: `orders.total`, ...ia, w: 60 };

var sa = { as: `avg`, win: `avg`, of: `orders.total`, ...ia, w: 70, fmt: `dec2` };

var ca = {
  as: `vs_avg`,
  expr: (e) => Math.round((e.get(`orders.total`) - e.get(`=.avg`)) * 100) / 100,
  post: !0,
  w: 66,
  fmt: `dec2`,
};

var la = { as: `month`, expr: (e) => e.get(`orders.placed_at`).slice(0, 7), from: [`orders.placed_at`], w: 70 };

var ua = { as: `month_total`, win: `sum`, of: `orders.total`, partitionBy: [`month`], w: 96 };

var da = {
  as: `pct`,
  expr: (e) => Math.round((100 * e.get(`orders.total`)) / e.get(`=.month_total`)),
  post: !0,
  w: 46,
};

var fa = [{ col: `customers.name` }, { col: `orders.id` }];

var pa = (e, t = ``) => `SELECT orders.id, customers.name, orders.total,
       ${e.join(`,
       `)}
FROM orders
JOIN customers ON customers.id = orders.customer_id${t}
WINDOW w AS (PARTITION BY customers.name)
ORDER BY customers.name, orders.id;`;

var ma = (e) => (Number.isInteger(e) ? `$${e}` : `$${e.toFixed(2)}`);

var ha = {
  id: `partition-by`,
  title: `PARTITION BY`,
  ...z(!0),
  tables: [`customers`, `orders`],
  cells: !0,
  copy: !0,
  app: ({ rows: e, ready: t, error: n, opts: r }) => ({
    url: `shop.app/admin/orders` + (r.qs || ``),
    title: r.title || `Orders`,
    subtitle: (t && r.subtitle) || ``,
    chips: [{ text: r.chip || `By customer`, on: !0 }],
    ready: t,
    error: n,
    items: e.map((e) => {
      let t = e.get(`customers.name`),
        n = e.get(`orders.total`);
      if (r.month)
        return {
          key: e.key,
          avatar: L(t),
          tone: `a`,
          title: `Order ${e.get(`orders.id`)}`,
          sub: `${e.get(`month`)} · of $${e.get(`month_total`)}`,
          meta: `$${n}`,
          metaSub: `${e.get(`pct`)}%`,
        };
      let i = e.get(`avg`),
        a = r.flag && i != null && n > i;
      return {
        key: e.key,
        avatar: L(t),
        tone: `a`,
        title: `Order ${e.get(`orders.id`)}`,
        sub:
          e.get(`orders`) == null
            ? `${t} usually spends ${ma(i)}`
            : `${t} · ${e.get(`orders`)} orders, ${ma(e.get(`spent`))}`,
        meta: `$${n}`,
        badge: a ? { text: `big for them`, tone: `c` } : null,
      };
    }),
    status: t ? R(e.length, `orders`) : ``,
  }),
  steps: [
    {
      title: `Each band gets its own numbers`,
      tag: `CONCEPT`,
      query: {
        from: `orders`,
        join: ra,
        select: [`orders.id`, `customers.name`, `orders.total`, aa, oa, sa],
        orderBy: fa,
      },
      sql: pa([`COUNT(*)    OVER w AS orders`, `SUM(total)  OVER w AS spent`, `AVG(total)  OVER w AS avg`]),
      hl: [2, 3, 4, 7],
      body: `<p>Support staff want each order shown with some context about its customer: how many orders they’ve placed, what they’ve spent, what they usually spend.</p>
             <p><code>PARTITION BY customers.name</code> cuts the rows into one band per customer, and every window function works inside its own band. <code>WINDOW w AS (…)</code> names the window once, so three functions can share it. Each band writes its count, total and average beside every one of its rows.</p>`,
      callouts: [{ at: `pband:["Ben"]`, text: `Ben’s band: 2 orders`, side: `l`, dx: -70, dy: 0, tone: `ok` }],
    },
    {
      title: `Compare a row with its own band`,
      tag: `PATTERN`,
      query: {
        from: `orders`,
        join: ra,
        select: [`orders.id`, `customers.name`, `orders.total`, sa, ca],
        orderBy: fa,
      },
      sql: pa([`AVG(total) OVER w AS avg`, `total - AVG(total) OVER w AS vs_avg`]),
      hl: [2, 3],
      ui: { flag: !0, subtitle: `Flag orders that are big for that customer` },
      body: `<p>Now the page flags orders that are unusually big <i>for that customer</i>. Each row subtracts its band’s average from its own total.</p>
             <p>Cleo’s $120 order is $56.67 above her usual, and Ava’s $90 is $21.67 above hers. Ben’s $60 is big for Ben, even though it would be ordinary for Cleo: each row is only measured against its own band.</p>`,
    },
    {
      title: `Partition by something else`,
      tag: `QUERY`,
      query: {
        from: `orders`,
        join: ra,
        select: [`orders.id`, `customers.name`, la, `orders.total`, ua, da],
        orderBy: [{ col: `month` }, { col: `orders.id` }],
      },
      sql: `SELECT orders.id, customers.name,
       TO_CHAR(placed_at, 'YYYY-MM') AS month,
       orders.total,
       SUM(total) OVER m AS month_total,
       ROUND(100.0 * total / SUM(total) OVER m) AS pct
FROM orders
JOIN customers ON customers.id = orders.customer_id
WINDOW m AS (PARTITION BY TO_CHAR(placed_at, 'YYYY-MM'))
ORDER BY month, orders.id;`,
      hl: [2, 4, 5, 8],
      ui: { month: !0, chip: `By month`, subtitle: `Each order’s share of its month`, qs: `?by=month` },
      body: `<p>The finance view wants each order’s share of its <i>month</i> instead. Same rows, a different <code>PARTITION BY</code>: the month an order was placed.</p>
             <p>The bands break up and re-form. March gets five orders worth $340, April three worth $150, and every share is worked out within its month. A partition can be any expression, not just a column.</p>`,
    },
    {
      title: `Windows can’t filter rows`,
      tag: `WATCH OUT`,
      query: { from: `orders`, join: ra, error: `window functions are not allowed in WHERE` },
      sql: `SELECT orders.id, customers.name, orders.total
FROM orders
JOIN customers ON customers.id = orders.customer_id
WHERE SUM(total) OVER (PARTITION BY customers.name) > 150;`,
      hl: [4],
      ui: { month: !1, chip: `Big customers`, subtitle: `Orders from customers who spent over $150`, qs: `?min=150` },
      body: `<p>Someone tries to show only orders from customers who spent over $150, by putting the window in <code>WHERE</code>. Postgres refuses: <i>window functions are not allowed in WHERE</i>.</p>
             <p>Order matters again. <code>WHERE</code> decides which rows exist; windows run later, over the rows that survived. To filter on a window’s result, compute it in a subquery or CTE and filter outside it. That’s the next lesson’s pattern.</p>`,
    },
  ],
};

var ga = [{ col: `players.score`, dir: `desc` }];

var _a = [{ col: `players.score`, dir: `desc` }, { col: `players.time` }];

var va = { as: `row_number`, win: `row_number`, orderBy: ga, w: 92 };

var ya = { as: `rank`, win: `rank`, orderBy: ga, w: 52 };

var ba = { as: `dense_rank`, win: `dense_rank`, orderBy: ga, w: 92 };

var xa = [`players.player`, `players.score`];

var Sa = (e, t = {}) => ({
  from: `players`,
  select: [...xa, ...e],
  orderBy: [{ col: `players.score`, dir: `desc` }, { col: `players.id` }],
  ...t,
});

var Ca = (e, t = `score DESC`) => `SELECT player, score${
  e.length
    ? `,
       ` +
      e.join(`,
       `)
    : ``
}
FROM players
ORDER BY ${t};`;

var wa = { 1: `c`, 2: `b`, 3: `a` };

var Ta = {
  id: `ranking`,
  title: `ROW_NUMBER, RANK, DENSE_RANK`,
  ...At,
  tables: [`players`],
  cells: !0,
  copy: !0,
  winStagger: 150,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `game.app/leaderboard`,
    title: `Leaderboard`,
    subtitle: t ? n.subtitle || `This week` : ``,
    chips: [{ text: n.chip || `This week`, on: !0 }],
    ready: t,
    items: e.map((t) => {
      let r = n.pos ? t.get(n.pos) : null,
        i = n.pos && e.filter((e) => e.get(n.pos) === r).length > 1;
      return {
        key: t.key,
        avatar: r == null ? L(t.get(`players.player`)) : `${r}`,
        tone: wa[r] || `a`,
        title: t.get(`players.player`),
        sub: n.showTime ? `finished in ${t.get(`players.time`)}` : n.pos ? `place ${r}` : `no place yet`,
        meta: `${t.get(`players.score`)} pts`,
        badge: i ? { text: `tied`, tone: `null` } : null,
      };
    }),
    status: t ? R(e.length, `players`) : ``,
  }),
  steps: [
    {
      title: `Sorted, but no places`,
      tag: `CONCEPT`,
      query: Sa([]),
      sql: Ca([]),
      hl: [3],
      ui: { subtitle: `Places are missing` },
      body: `<p>The game’s leaderboard sorts players by score, but it also needs to print each player’s place: 1st, 2nd, 3rd. Sorting alone doesn’t give you a number to show.</p>
             <p>Look at the scores, though. Lia and Max both have 950, and Oli and Pia both have 900. Whatever numbers we hand out, the ties are where the choices are.</p>`,
    },
    {
      title: `ROW_NUMBER counts the rows`,
      tag: `QUERY`,
      query: Sa([va]),
      sql: Ca([`ROW_NUMBER() OVER (ORDER BY score DESC) AS row_number`]),
      hl: [2],
      ui: { pos: `row_number`, subtitle: `ROW_NUMBER: 1, 2, 3, 4, 5, 6, 7` },
      body: `<p><code>ROW_NUMBER()</code> numbers the rows in the window’s order: 1, 2, 3, and so on, every row a new number. The <code>ORDER BY</code> inside <code>OVER</code> decides who comes first.</p>
             <p>But Lia and Max have the same score, and one of them still gets 2nd and the other 3rd. Which one is up to Postgres, and it can change between runs. That isn’t fair for a leaderboard.</p>`,
      callouts: [
        {
          at: `cell:players:3:=.row_number`,
          text: `same score, different place`,
          side: `r`,
          dx: 70,
          dy: 0,
          tone: `warn`,
        },
      ],
    },
    {
      title: `RANK shares places, then skips`,
      tag: `QUERY`,
      query: Sa([ya]),
      sql: Ca([`RANK() OVER (ORDER BY score DESC) AS rank`]),
      hl: [2],
      ui: { pos: `rank`, subtitle: `RANK: 1, 2, 2, 4, 5, 5, 7` },
      body: `<p><code>RANK()</code> gives tied rows the same number. Lia and Max are both 2nd, so the next player, Noa, is 4th: there is no 3rd place, because two people share 2nd.</p>
             <p>That’s how sports tables work. Oli and Pia share 5th and Rex is 7th. The gap after a tie tells you how many people are ahead of you.</p>`,
    },
    {
      title: `DENSE_RANK leaves no gaps`,
      tag: `QUERY`,
      query: Sa([ba]),
      sql: Ca([`DENSE_RANK() OVER (ORDER BY score DESC) AS dense_rank`]),
      hl: [2],
      ui: { pos: `dense_rank`, subtitle: `DENSE_RANK: 1, 2, 2, 3, 4, 4, 5` },
      body: `<p><code>DENSE_RANK()</code> also gives ties the same number, but doesn’t skip any afterwards. Noa is 3rd and Rex is 5th.</p>
             <p>It counts distinct scores rather than players, which suits a question like “which score tier is this?” better than “how many people beat me?”.</p>`,
    },
    {
      title: `All three side by side`,
      tag: `PATTERN`,
      query: Sa([va, ya, ba]),
      sql: `SELECT player, score,
       ROW_NUMBER() OVER w AS row_number,
       RANK()       OVER w AS rank,
       DENSE_RANK() OVER w AS dense_rank
FROM players
WINDOW w AS (ORDER BY score DESC)
ORDER BY score DESC;`,
      hl: [2, 3, 4, 6],
      ui: { pos: `rank`, subtitle: `Shown with RANK` },
      body: `<p>Run all three over the same window and the difference is only at the ties. Without ties the three columns would be identical.</p>
             <p>Pick by what the number means to the reader. A unique position (pagination, picking exactly one row) is <code>ROW_NUMBER</code>; a fair place is <code>RANK</code>; a tier is <code>DENSE_RANK</code>. The leaderboard uses <code>RANK</code>.</p>`,
    },
    {
      title: `Break the tie on purpose`,
      tag: `PATTERN`,
      query: {
        from: `players`,
        select: [...xa, `players.time`, { ...va, orderBy: _a }, { ...ya, orderBy: _a }],
        orderBy: _a,
      },
      sql: `SELECT player, score, time,
       ROW_NUMBER() OVER w AS row_number,
       RANK()       OVER w AS rank
FROM players
WINDOW w AS (ORDER BY score DESC, time)
ORDER BY score DESC, time;`,
      hl: [5],
      ui: { pos: `rank`, showTime: !0, subtitle: `Ties go to the faster player` },
      body: `<p>If the game has a fair tie-breaker, put it in the window’s <code>ORDER BY</code>. With <code>score DESC, time</code>, a faster finish wins: Max (2:58) beats Lia (3:12), and Pia beats Oli.</p>
             <p>Now no two rows are peers, so <code>ROW_NUMBER</code> and <code>RANK</code> agree, and the leaderboard no longer depends on luck.</p>`,
    },
  ],
};

var Ea = { partitionBy: [`products.category`], orderBy: [{ col: `products.sold`, dir: `desc` }] };

var Da = { as: `rn`, win: `row_number`, ...Ea, w: 40 };

var Oa = { as: `rnk`, win: `rank`, ...Ea, w: 46 };

var ka = [`products.name`, `products.category`, `products.sold`];

var Aa = (e) => [{ col: `products.category` }, { col: e }, { col: `products.id` }];

var ja = (e) => `SELECT name, category, sold,
       ${e}() OVER (PARTITION BY category
                    ORDER BY sold DESC) AS ${e === `RANK` ? `rnk` : `rn`}
FROM products`;

var Ma = (e, t) => `SELECT * FROM (
  ${ja(e).split(`
`).join(`
  `)}
) AS ranked
WHERE ${t}
ORDER BY category, ${e === `RANK` ? `rnk` : `rn`};`;

var Na = {
  id: `top-n`,
  title: `Top N per group`,
  ...jt,
  tables: [`products`],
  cells: !0,
  copy: !0,
  winStagger: 70,
  app: ({ rows: e, ready: t, error: n, opts: r }) => ({
    url: `shop.app/best-sellers` + (r.qs || ``),
    title: r.title || `Best sellers`,
    subtitle: (t && r.subtitle) || ``,
    chips: [{ text: r.chip || `Every category`, on: !0 }],
    ready: t,
    error: n,
    items: e.map((e) => {
      let t = e.get(r.pos || `rn`);
      return {
        key: e.key,
        icon: Mt[e.get(`products.name`)] || `package`,
        tone: t === 1 ? `c` : `a`,
        title: e.get(`products.name`),
        sub: t == null ? e.get(`products.category`) : `#${t} in ${e.get(`products.category`)}`,
        meta: `${e.get(`products.sold`)} sold`,
      };
    }),
    status: t ? R(e.length, `cards`) : ``,
  }),
  steps: [
    {
      title: `Number the rows in each band`,
      tag: `CONCEPT`,
      query: { from: `products`, select: [...ka, Da], orderBy: Aa(`rn`) },
      sql: `${ja(`ROW_NUMBER`)}
ORDER BY category, rn;`,
      hl: [2, 3],
      ui: { subtitle: `Wanted: the top 2 of every category` },
      body: `<p>The shop’s <b>Best sellers</b> page shows the top two products of every category. Sorting by <code>sold</code> and taking a <code>LIMIT</code> won’t do: that’s the top two of the whole shop, and the kitchen would take both places.</p>
             <p>First, number the products <i>within</i> each category. <code>PARTITION BY category</code> makes a band per category, and <code>ROW_NUMBER()</code> restarts at 1 in each band, counting down from the best seller.</p>`,
    },
    {
      title: `WHERE can’t see the number yet`,
      tag: `WATCH OUT`,
      query: { from: `products`, error: `column "rn" does not exist` },
      sql: `${ja(`ROW_NUMBER`)}
WHERE rn <= 2;`,
      hl: [5],
      body: `<p>The obvious next line is <code>WHERE rn &lt;= 2</code>. It fails: <i>column "rn" does not exist</i>.</p>
             <p><code>WHERE</code> runs before the window functions and before <code>SELECT</code> names anything, so at that moment there is no <code>rn</code>. The number only exists once the query has finished.</p>`,
    },
    {
      title: `Filter outside, cut every band`,
      tag: `PATTERN`,
      query: {
        from: `products`,
        select: [...ka, Da],
        orderBy: Aa(`rn`),
        qualify: (e) => e.get(`rn`) <= 2,
        cutLabel: `rn <= 2`,
      },
      sql: Ma(`ROW_NUMBER`, `rn <= 2`),
      hl: [1, 6, 7],
      show: { cut: !0 },
      ui: { subtitle: `The top 2 of every category` },
      body: `<p>So wrap it. The inner query numbers every product; the outer query treats that result as a table, where <code>rn</code> is an ordinary column, and keeps <code>rn &lt;= 2</code>.</p>
             <p>A cut line drops into every band at once: two products survive in each category, whatever its size. This is the pattern behind “latest order per customer”, “top 3 posts per tag” and “newest version of each document”.</p>`,
    },
    {
      title: `A tie at the cut`,
      tag: `WATCH OUT`,
      callouts: [
        { at: `rowbg:products:7`, text: `tied with Desk, cut anyway`, side: `l`, dx: -80, dy: 0, tone: `warn` },
      ],
      body: `<p>Look at Furniture. Desk and Stool both sold 40, so they tie for second place. <code>ROW_NUMBER</code> must still give them different numbers, so one of them is 2 and the other is 3, and the cut drops Stool.</p>
             <p>Nothing about Stool made it lose. It’s an accident of row order, and it can change the next time the query runs.</p>`,
    },
    {
      title: `RANK keeps the tie together`,
      tag: `PATTERN`,
      query: {
        from: `products`,
        select: [...ka, Oa],
        orderBy: Aa(`rnk`),
        qualify: (e) => e.get(`rnk`) <= 2,
        cutLabel: `rnk <= 2`,
      },
      sql: Ma(`RANK`, `rnk <= 2`),
      hl: [3, 7],
      ui: { pos: `rnk`, subtitle: `The top 2 places of every category` },
      body: `<p>Switch to <code>RANK()</code> and Desk and Stool share 2nd place, so both pass <code>rnk &lt;= 2</code>. Furniture now shows three products.</p>
             <p>Decide which you mean: exactly two per category (<code>ROW_NUMBER</code>, plus a tie-breaker in the <code>ORDER BY</code> so the choice isn’t random), or everyone in the top two places (<code>RANK</code>).</p>`,
    },
    {
      title: `Just the winner of each band`,
      tag: `PATTERN`,
      query: {
        from: `products`,
        select: [...ka, Da],
        orderBy: Aa(`rn`),
        qualify: (e) => e.get(`rn`) === 1,
        cutLabel: `rn = 1`,
      },
      sql: Ma(`ROW_NUMBER`, `rn = 1`),
      hl: [7],
      ui: {
        pos: `rn`,
        title: `Category champions`,
        subtitle: `The best seller of every category`,
        chip: `#1 only`,
        qs: `?top=1`,
      },
      body: `<p>With <code>rn = 1</code> the same query keeps one row per band: the best seller of each category.</p>
             <p>That’s the general answer to “the first, latest or biggest row per group”. Change the window’s <code>ORDER BY</code> to <code>placed_at DESC</code> and partition orders by customer, and you get each customer’s latest order, in one pass.</p>`,
    },
  ],
};

var Pa = [{ col: `revenue.id` }];

var Fa = [`revenue.month`, `revenue.revenue`];

var Ia = { as: `running`, win: `sum`, of: `revenue.revenue`, orderBy: Pa, w: 70 };

var La = { ...Ia, frame: [-1 / 0, 0] };

var Ra = { as: `avg_3`, win: `avg`, of: `revenue.revenue`, orderBy: Pa, frame: [-2, 0], w: 70, fmt: `dec2` };

var za = { as: `qtd`, win: `sum`, of: `revenue.revenue`, partitionBy: [`revenue.quarter`], orderBy: Pa, w: 56 };

var Ba = (e, t = []) => ({ from: `revenue`, select: [...t, ...Fa, ...(e ? [e] : [])], orderBy: Pa });

var Va = {
  id: `running-totals`,
  title: `Running totals & moving averages`,
  ...Pt(),
  tables: [`revenue`],
  cells: !0,
  copy: !0,
  winStagger: 190,
  uiLayout: `line`,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/revenue` + (n.qs || ``),
    title: n.title || `Revenue`,
    subtitle: (t && n.subtitle) || ``,
    chips: [{ text: n.chip || `Jan – Jun`, on: !0 }],
    ready: t,
    scale: n.scale,
    items: e.map((e) => ({
      key: e.key,
      title: e.get(`revenue.month`),
      value: e.get(`revenue.revenue`),
      point: e.get(n.line || `revenue.revenue`),
      fmt: { pre: `$` },
    })),
    status: t ? R(e.length, `points`) : ``,
  }),
  steps: [
    {
      title: `Revenue, month by month`,
      tag: `CONCEPT`,
      query: Ba(null),
      sql: `SELECT month, revenue
FROM revenue
ORDER BY id;`,
      hl: [1],
      ui: { scale: 200, subtitle: `Each month on its own` },
      body: `<p>The revenue page charts six months. Month by month, the line jumps around: a good March, a slow April. What the owner really asks is “how much have we made so far this year?”</p>
             <p>That’s a <b>running total</b>: for each month, the sum of that month and every month before it. Each row needs to see the rows above it.</p>`,
    },
    {
      title: `A running total`,
      tag: `QUERY`,
      query: Ba(Ia),
      sql: `SELECT month, revenue,
       SUM(revenue) OVER (ORDER BY id) AS running
FROM revenue
ORDER BY id;`,
      hl: [2],
      frame: { row: `revenue:3`, col: `running` },
      ui: { scale: 800, line: `running`, subtitle: `Revenue so far this year` },
      body: `<p>Put an <code>ORDER BY</code> inside <code>OVER</code> and the window changes shape: each row now sums only the rows up to itself, in that order. The values are written one row at a time, each with one more month flowing in.</p>
             <p>The bracket shows March’s window: Jan, Feb and Mar, so $360. By June it’s $780. The line on the page only ever climbs, and the monthly columns shrink underneath it.</p>`,
    },
    {
      title: `The frame, spelled out`,
      tag: `CONCEPT`,
      query: Ba(La),
      sql: `SELECT month, revenue,
       SUM(revenue) OVER (
         ORDER BY id
         ROWS BETWEEN UNBOUNDED PRECEDING
                  AND CURRENT ROW
       ) AS running
FROM revenue
ORDER BY id;`,
      hl: [4, 5],
      frame: { row: `revenue:6`, col: `running` },
      body: `<p>The rows a window function reads for one row are its <b>frame</b>. With an <code>ORDER BY</code> and nothing else, Postgres uses everything from the first row up to the current one. Writing it out changes nothing here, but it shows the frame is something you can set.</p>
             <p>For June the frame is all six rows. (One difference: the default also pulls in rows that <i>tie</i> with the current one on the <code>ORDER BY</code>; <code>ROWS</code> counts rows strictly.)</p>`,
    },
    {
      title: `A moving average`,
      tag: `PATTERN`,
      query: Ba(Ra),
      sql: `SELECT month, revenue,
       AVG(revenue) OVER (
         ORDER BY id
         ROWS BETWEEN 2 PRECEDING
                  AND CURRENT ROW
       ) AS avg_3
FROM revenue
ORDER BY id;`,
      hl: [2, 4, 5],
      frame: { row: `revenue:4`, col: `avg_3` },
      ui: { scale: 200, line: `avg_3`, subtitle: `3-month moving average` },
      body: `<p>Change the frame to <code>2 PRECEDING</code> and it holds at most three rows: this month and the two before. Swap <code>SUM</code> for <code>AVG</code> and each row is the average of its last three months.</p>
             <p>April’s frame is Feb, Mar and Apr: $116.67. The line steadies: the slow April and the strong March soften each other, so the trend shows through the noise.</p>`,
    },
    {
      title: `The frame slides`,
      tag: `CONCEPT`,
      frame: { row: `revenue:6`, col: `avg_3` },
      body: `<p>Every row has its own three-row frame, so as you go down the table the frame slides with you. June’s window is Apr, May and Jun.</p>
             <p>At the top there isn’t enough history: January’s frame is just January, and February’s is two months. A moving average is shakier at the start of the data, which is worth remembering before you read too much into its first points.</p>`,
    },
    {
      title: `Restart each quarter`,
      tag: `PATTERN`,
      query: Ba(za, [`revenue.quarter`]),
      sql: `SELECT quarter, month, revenue,
       SUM(revenue) OVER (
         PARTITION BY quarter
         ORDER BY id
       ) AS qtd
FROM revenue
ORDER BY id;`,
      hl: [3],
      frame: { row: `revenue:5`, col: `qtd` },
      ui: { scale: 500, line: `qtd`, subtitle: `Quarter to date`, chip: `Q1 + Q2` },
      body: `<p>Add <code>PARTITION BY quarter</code> and the running total starts over in every quarter: “quarter to date”. Each band runs its own total, and a frame never crosses into another band.</p>
             <p>May’s frame is just Apr and May, so $280. On the chart the line climbs through Q1 to $360, drops back to April’s $110, and climbs again.</p>`,
    },
  ],
};

var Ha = [{ col: `revenue.id` }];

var Ua = [`revenue.month`, `revenue.revenue`];

var Wa = { as: `prev`, win: `lag`, of: `revenue.revenue`, orderBy: Ha, w: 50 };

var Ga = { as: `next`, win: `lead`, of: `revenue.revenue`, orderBy: Ha, w: 50 };

var Ka = { as: `prev_month`, win: `lag`, of: `revenue.month`, orderBy: Ha, w: 92 };

var qa = {
  as: `change`,
  expr: (e) => (e.get(`=.prev`) == null ? null : e.get(`revenue.revenue`) - e.get(`=.prev`)),
  post: !0,
  w: 62,
};

var Ja = (...e) => ({ from: `revenue`, select: [...Ua, ...e], orderBy: Ha });

var Ya = (e) => (e > 0 ? `▲ $${e}` : e < 0 ? `▼ $${-e}` : `= $0`);

var Xa = {
  id: `lag-lead`,
  title: `LAG & LEAD`,
  ...Pt(!0),
  tables: [`revenue`],
  cells: !0,
  copy: !0,
  winStagger: 200,
  app: ({ rows: e, ready: t, opts: n }) => ({
    url: `shop.app/admin/revenue/monthly`,
    title: `Monthly sales`,
    subtitle: (t && n.subtitle) || ``,
    chips: [{ text: n.chip || `Jan – Jun`, on: !0 }],
    ready: t,
    items: e.map((e) => {
      let t = e.get(`change`),
        r = e.get(`prev`),
        i = e.get(`next`),
        a = e.get(`prev_month`),
        o = `$${e.get(`revenue.revenue`)} in revenue`;
      return (
        n.show === `prev` && (o = r == null ? `first month: nothing before it` : `month before: $${r}`),
        n.show === `next` && (o = i == null ? `last month: nothing after it` : `month after: $${i}`),
        n.show === `change` &&
          (o = t == null ? `first month` : `$${e.get(`revenue.revenue`)}${a ? `, vs ${a}` : ` vs the month before`}`),
        {
          key: e.key,
          avatar: e.get(`revenue.month`).slice(0, 1),
          tone: `a`,
          title: e.get(`revenue.month`),
          sub: o,
          meta: n.show === `change` ? (t == null ? `—` : Ya(t)) : `$${e.get(`revenue.revenue`)}`,
          trend: n.show === `change` && t != null ? (t > 0 ? `up` : t < 0 ? `down` : null) : null,
          warn: !!n.warnKey && e.key === n.warnKey,
        }
      );
    }),
    status: t ? R(e.length, `rows`) : ``,
  }),
  steps: [
    {
      title: `Reach back one row`,
      tag: `CONCEPT`,
      query: Ja(Wa),
      sql: `SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY id) AS prev
FROM revenue
ORDER BY id;`,
      hl: [2],
      show: { links: [`reach`] },
      ui: { show: `prev`, subtitle: `Each month, and the one before it` },
      body: `<p>The monthly sales page should show whether each month went up or down. To know that, a row needs a value from <i>another</i> row: the month before.</p>
             <p><code>LAG(revenue)</code> reaches back one row in the window’s order and copies that row’s revenue across. February gets January’s $120. January has nothing before it, so it gets NULL.</p>`,
    },
    {
      title: `Up or down from last month`,
      tag: `QUERY`,
      query: Ja(Wa, qa),
      sql: `SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY id) AS prev,
       revenue - LAG(revenue) OVER (ORDER BY id)
         AS change
FROM revenue
ORDER BY id;`,
      hl: [3, 4],
      ui: { show: `change`, subtitle: `Change from the month before` },
      body: `<p>With last month’s figure on the same row, the change is a subtraction. The page turns it into arrows: February is down $30, March up $60.</p>
             <p>January’s change is NULL, because anything minus NULL is NULL. The page shows a dash instead of pretending it was zero.</p>`,
    },
    {
      title: `LEAD looks ahead`,
      tag: `QUERY`,
      query: Ja(Ga),
      sql: `SELECT month, revenue,
       LEAD(revenue) OVER (ORDER BY id) AS next
FROM revenue
ORDER BY id;`,
      hl: [2],
      ui: { show: `next`, subtitle: `Each month, and the one after it` },
      body: `<p><code>LEAD</code> is the mirror image: it reads forward instead of back. Each month gets the revenue of the month after it, and the last month gets NULL.</p>
             <p>Both take an optional distance and a default: <code>LAG(revenue, 12, 0)</code> reaches back twelve rows, the same month last year, and uses 0 when there’s no such row.</p>`,
    },
    {
      title: `The row before, not the month before`,
      tag: `WATCH OUT`,
      query: Ja(Ka, Wa, qa),
      sql: `SELECT month, revenue,
       LAG(month)   OVER (ORDER BY id) AS prev_month,
       LAG(revenue) OVER (ORDER BY id) AS prev,
       revenue - LAG(revenue) OVER (ORDER BY id)
         AS change
FROM revenue
ORDER BY id;`,
      hl: [2],
      show: { reach: [`prev_month`] },
      ui: { show: `change`, subtitle: `Change from the month before?`, warnKey: `revenue:5` },
      body: `<p>Look closer: there is no April. Nothing sold that month, so the table has no row for it. <code>LAG</code> doesn’t know about calendars; it just takes the previous <i>row</i>.</p>
             <p>So May is compared with March and shows ▲ $20, labelled as if it were month-on-month. Listing <code>prev_month</code> next to it makes the gap visible.</p>`,
      callouts: [
        { at: `cell:revenue:5:=.prev_month`, text: `April is missing`, side: `r`, dx: 70, dy: 0, tone: `warn` },
      ],
    },
    {
      title: `Give every month a row`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.revenue.rows.splice(3, 0, { id: 4, month: `Apr`, revenue: 0 });
      },
      sql: `INSERT INTO revenue (id, month, revenue)
VALUES (4, 'Apr', 0);

-- the page asks again:
SELECT month, revenue,
       LAG(month)   OVER (ORDER BY id) AS prev_month,
       LAG(revenue) OVER (ORDER BY id) AS prev,
       revenue - LAG(revenue) OVER (ORDER BY id) AS change
FROM revenue
ORDER BY id;`,
      hl: [1, 2],
      ui: { subtitle: `Change from the month before`, warnKey: null },
      body: `<p>The fix is in the data: every month needs a row, even one with no sales. Here April is added with $0. In practice you’d join to a list of months (Postgres can make one with <code>generate_series</code>) instead of storing empty rows.</p>
             <p>Now each row’s previous row really is the previous month. April is down $150 from March, and May is up $170 from April.</p>`,
      callouts: [{ at: `revenue:4`, text: `Apr: $0`, side: `l`, dx: -60, dy: 0, tone: `ok` }],
    },
  ],
};

var Za = `ui:submit`;

var Qa = (e) => `INSERT INTO users (id, email, name, age)
VALUES (${e.id}, ${e.email == null ? `NULL` : `'${e.email}'`}, ${e.name == null ? `NULL` : `'${e.name}'`}, ${e.age})
RETURNING id, name;`;

var $a = `CREATE TABLE users (
  id    int  PRIMARY KEY,
  email text UNIQUE NOT NULL,
  name  text NOT NULL,
  age   int  CHECK (age >= 13)
);`;

var eo = (e, t, n) => ({
  ghosts: [{ table: `users`, id: `try`, values: e, state: `rejected`, from: Za, bad: t }],
  query: { from: `users`, error: n },
});

var to = {
  id: `constraints`,
  title: `Keys & constraints`,
  ...Ft,
  tables: [`users`],
  uiLayout: `form`,
  app: ({ rows: e, opts: t }) => {
    let n = t.form || {},
      r = t.errors || {},
      i = t.ok && e[0];
    return {
      url: `shop.app/signup`,
      title: `Create your account`,
      subtitle: `It takes a minute`,
      chips: [],
      ready: !0,
      error: !1,
      items: [
        { key: `email`, title: `Email`, value: n.email, placeholder: `you@example.com`, error: r.email },
        { key: `name`, title: `Name`, value: n.name, placeholder: `Your name`, error: r.name },
        { key: `age`, title: `Age`, value: n.age, placeholder: `18`, error: r.age },
        { key: `submit`, button: !0, title: `Sign up` },
        ...(i
          ? [
              {
                key: `welcome`,
                banner: `ok`,
                title: `Welcome, ${e[0].get(`users.name`)}!`,
                sub: `Your account number is ${e[0].get(`users.id`)}.`,
              },
            ]
          : []),
      ],
      status: t.status || ``,
    };
  },
  steps: [
    {
      title: `The table keeps the rules`,
      tag: `CONCEPT`,
      query: null,
      sql: $a,
      hl: [2, 3, 4, 5],
      show: { states: !1 },
      ui: { status: `waiting for a sign-up` },
      body: `<p>The sign-up form collects an email, a name and an age. The app can check them, but the table has the last word: its columns carry <b>constraints</b>, rules Postgres checks on every row it is asked to store.</p>
             <p><code>PRIMARY KEY</code>: every <code>id</code> is different. <code>UNIQUE</code>: no two accounts share an email. <code>NOT NULL</code>: a name must be given. <code>CHECK</code>: age must be 13 or more. The tags in the table’s header show which rule sits on which column.</p>`,
    },
    {
      title: `A sign-up that passes`,
      tag: `DB CHANGE`,
      apply: (e) => {
        e.users.rows.push({ id: 4, email: `dan@mail.com`, name: `Dan`, age: 19 });
      },
      insertFrom: Za,
      query: { from: `users`, where: (e) => e.get(`users.id`) === 4, select: [`users.id`, `users.name`] },
      sql: Qa({ id: 4, email: `dan@mail.com`, name: `Dan`, age: 19 }),
      hl: [1, 2, 3],
      ui: { form: { email: `dan@mail.com`, name: `Dan`, age: `19` }, ok: !0, status: `account created` },
      body: `<p>Dan fills in the form and presses <b>Sign up</b>. The row is checked against every rule: a new id, an email nobody has, a name, an age over 13. All pass, so it’s stored.</p>
             <p><code>RETURNING id, name</code> hands back the stored row in the same round trip, so the page can greet Dan by his account number without asking again.</p>`,
      callouts: [{ at: `users:4`, text: `every rule passed`, side: `r`, dx: 60, dy: 0, tone: `ok` }],
    },
    {
      title: `A taken email bounces off`,
      tag: `WATCH OUT`,
      ...eo(
        { id: 5, email: `ava@mail.com`, name: `Ava B`, age: 22 },
        [`email`],
        `duplicate key value violates unique constraint "users_email_key"`,
      ),
      sql: Qa({ id: 5, email: `ava@mail.com`, name: `Ava B`, age: 22 }),
      hl: [2],
      focus: { rows: [`users:1`] },
      badges: { "users:1": { text: `already here`, tone: `warn` } },
      ui: {
        form: { email: `ava@mail.com`, name: `Ava B`, age: `22` },
        ok: !1,
        errors: { email: `An account with this email already exists` },
        status: `sign-up refused`,
      },
      body: `<p>Someone signs up with <code>ava@mail.com</code>, which Ava already uses. The row reaches the table and is turned away: <i>duplicate key value violates unique constraint "users_email_key"</i>.</p>
             <p>Nothing is stored, and the app turns the error into a message under the email field. Even if two people press <b>Sign up</b> in the same instant, only one of them gets the email: the check happens in the database, not in the browser.</p>`,
    },
    {
      title: `NOT NULL wants a value`,
      tag: `WATCH OUT`,
      ...eo(
        { id: 5, email: `eli@mail.com`, name: null, age: 25 },
        [`name`],
        `null value in column "name" of relation "users" violates not-null constraint`,
      ),
      sql: Qa({ id: 5, email: `eli@mail.com`, name: null, age: 25 }),
      hl: [2],
      ui: {
        form: { email: `eli@mail.com`, name: ``, age: `25` },
        errors: { name: `Please tell us your name` },
        status: `sign-up refused`,
      },
      body: `<p>Eli leaves the name empty, and the app sends NULL. The row bounces again, this time off <code>NOT NULL</code>: <i>null value in column "name" … violates not-null constraint</i>.</p>
             <p>Every constraint is a promise about every row in the table. Code that reads <code>users.name</code> can trust it is never missing, because no row without one ever got in.</p>`,
    },
    {
      title: `CHECK tests the value`,
      tag: `WATCH OUT`,
      ...eo(
        { id: 5, email: `fay@mail.com`, name: `Fay`, age: 9 },
        [`age`],
        `new row for relation "users" violates check constraint "users_age_check"`,
      ),
      sql: Qa({ id: 5, email: `fay@mail.com`, name: `Fay`, age: 9 }),
      hl: [2],
      ui: {
        form: { email: `fay@mail.com`, name: `Fay`, age: `9` },
        errors: { age: `You must be 13 or older` },
        status: `sign-up refused`,
      },
      body: `<p>Fay says she is 9. <code>CHECK (age &gt;= 13)</code> is a condition every row must satisfy, and 9 doesn’t: <i>new row for relation "users" violates check constraint "users_age_check"</i>.</p>
             <p>The same rule would stop an <code>UPDATE</code> that set someone’s age to 9 later. A CHECK can test anything about the row: positive prices, an end date after the start date, a status from a fixed list.</p>`,
    },
    {
      title: `Let the database pick the id`,
      tag: `PATTERN`,
      apply: (e) => {
        e.users.rows.push({ id: 5, email: `fay@mail.com`, name: `Fay`, age: 14 });
      },
      ghosts: [],
      insertFrom: Za,
      query: { from: `users`, where: (e) => e.get(`users.id`) === 5, select: [`users.id`, `users.name`] },
      sql: `-- id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY
INSERT INTO users (email, name, age)
VALUES ('fay@mail.com', 'Fay', 14)
RETURNING id, name;`,
      hl: [1, 2, 4],
      ui: { form: { email: `fay@mail.com`, name: `Fay`, age: `14` }, errors: {}, ok: !0, status: `account created` },
      body: `<p>So far the app chose each id itself. If two sign-ups picked 5 at once, the second would bounce off the <code>PRIMARY KEY</code> exactly like the duplicate email did.</p>
             <p>Instead, declare the column <code>GENERATED ALWAYS AS IDENTITY</code> and leave <code>id</code> out of the <code>INSERT</code>. Postgres hands out the next number, never the same one twice, and <code>RETURNING</code> tells the app which one it got.</p>`,
      callouts: [{ at: `users:5`, text: `id 5, chosen by Postgres`, side: `r`, dx: 60, dy: 0, tone: `ok` }],
    },
  ],
};
