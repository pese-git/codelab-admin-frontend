export async function enableMocking() {
  return import('./browser').then((module) => module.enableMocking());
}
