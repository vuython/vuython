// A view of reactive() does what the list or the dict it follows does, at
// each operation of Python's, a dict's ref read as its value.
import { expect, it } from 'vitest';

import 'vuython/bridge';
import { differences } from './fixtures/fidelity.py';

it('hands what the container hands, and leaves what it leaves, at each operation of Python', () => {
    expect([...differences()]).toEqual([]);
});
