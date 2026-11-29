// A view of reactive() does what the list or the dict it follows does, at
// each operation of Python's, a dict's ref read as its value.
import { expect, it } from 'vitest';

import 'vuython/bridge';
import { differences } from './fixtures/fidelity.py';
import { said } from './fixtures/named.py';

it('hands what the container hands, and leaves what it leaves, at each operation of Python', () => {
    expect([...differences()]).toEqual([]);
});

// What CPython 3.14 says of the list and the dict themselves.
it("is named as the container it follows, as Vue's proxy of an array is an Array, what Python says of it naming it, its operators the container's", () => {
    expect([...said()]).toEqual([
        'list',
        'dict',
        'list',
        'dict',
        "unsupported operand type(s) for &: 'list' and 'int'",
        'bad operand type for unary -: \'list\'',
        "unhashable type: 'dict'",
        "'list' object is not callable",
        "unsupported operand type(s) for +: 'dict' and 'dict'",
        ...Array(9).fill(true)
    ]);
});
