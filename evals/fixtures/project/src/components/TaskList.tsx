export function TaskList({ tasks }: { tasks: { id: string; title: string }[] }) {
  return <ul>{tasks.map(t => <li key={t.id}>{t.title}</li>)}</ul>
}
