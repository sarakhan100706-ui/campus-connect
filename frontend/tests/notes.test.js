
const test = require('node:test');
const assert = require('node:assert');

const { filterNotes } = require('../noteFilter');

test('should return notes matching the selected course and semester', () => {
    const notes = [
        { title: 'DBMS', course: 'CSE', semester: '4' },
        { title: 'Physics', course: 'ECE', semester: '2' },
        { title: 'Java', course: 'CSE', semester: '4' }
    ];

    const result = filterNotes(notes, 'CSE', '4');

    assert.deepStrictEqual(
        result.map(note => note.title),
        ['DBMS', 'Java']
    );
});
