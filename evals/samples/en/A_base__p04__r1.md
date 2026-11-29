Usually no. For 20 items, the render cost is negligible (microseconds), and `useMemo` itself has overhead: the dependency comparison, the memory to hold the cached value, and extra code to read and maintain.

**When it's not worth it**
- Cheap work like `.map`, `.filter`, or `.sort` over ~20 items.
- Building JSX for the list. Memoizing the elements rarely helps unless the parent re-renders often and the children are also wrapped in `React.memo`.

**When it can be worth it**
- The per-item computation is genuinely expensive (heavy parsing, big nested loops, formatting with `Intl` objects created per call).
- You pass the result as a prop to a `React.memo` child, or into another hook's dependency array, and need a stable reference.
- A profiler shows the component is a real bottleneck.

**Practical rule:** write it without `useMemo`, and add it only if the React DevTools Profiler shows a measurable problem or you need referential stability. If you're on the React Compiler, you don't need to hand-write it at all, since it memoizes automatically.

One caveat: if each list item is itself a heavy component (images, charts, deep trees), the cost is in re-rendering those, so `React.memo` on the item component is usually the better lever than `useMemo` on the list.

If you share the component, I can say whether anything in it is worth memoizing.
