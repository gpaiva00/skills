No, useMemo is usually not worth it for a list of 20 items. React can render 20 simple items in well under a millisecond, and the memo itself has a cost: it stores the value, compares the dependency array on every render, and adds code to read.

Use useMemo only in these cases:

1. The work inside it is truly expensive, such as heavy sorting, filtering, or parsing on a large input. Measure first with the React Profiler or `console.time`.
2. The result is passed as a prop to a child wrapped in `React.memo`, or used in another hook's dependency array. Here the memo keeps the reference stable so the child does not re-render.
3. Each of the 20 items is itself costly to render, for example it holds a chart or a large subtree. In that case, `React.memo` on the item component helps more than useMemo on the list.

If none of these apply, write the plain `items.map(...)` and leave it. You can add memoization later if the Profiler shows a real problem. Also note that the React Compiler, if your project uses it, adds this kind of memoization for you, so manual useMemo is even less needed.
