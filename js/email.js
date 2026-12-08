const PARTI = ['moc.liamg', 'urdnaxelauivilbocai'];
export function emailAddress() {
  const [domeniu, utilizator] = PARTI.map((p) => [...p].reverse().join(''));
  return `${utilizator}@${domeniu}`;
}
