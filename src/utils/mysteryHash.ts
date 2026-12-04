const SALT = 'ar00sa-myst3ry-2026';

const ACCEPTED_HASHES = new Set<string>([
  '29e391dd70ab6c01',
  '733404bc8a40d630',
  '599ea6c380f8f957',
  '652ec4628a59dfb6',
  '421699ab5b3c702f',
  '0fb476fa99112a3e',
  '52775c61291afa75',
  '02eab2c828ad46ec',
  'c41e58a88ece4d44',
  'b303ba46ffe26ea2',
  'bc3885a55293eb31',
  '5a30e346ed3095e2',
  'd43ba400400a4c2c',
  '51317ea0832e35ec',
  'a45526e4a95b4bb8',
  '86b4c2a85dd416bc',
  '981a2a938dfcb4b7',
  '10adaaf26ac8dcd6',
  '3c127cfb27a28467',
  'd526a43eb757c6e2',
  '4ae32220543f91d4',
  '6b9a1e2de9b82a51',
  'c56f79be8f9880e2',
  '804d821c547c8200',
  '2563e788d7e650bc',
]);

function computeHash(raw: string): string {
  const norm = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const str = `${SALT}:${norm}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  );
}

export function isCorrectMysteryGuess(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;
  return ACCEPTED_HASHES.has(computeHash(trimmed));
}
