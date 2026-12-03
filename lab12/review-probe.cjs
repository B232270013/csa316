// Compare actual validator behavior before/after the Lab 12 review.
const {validateEvent} = require('../src/validation');
const now = Date.parse('2026-01-01T00:00:00Z');
const cases = [
  {id:'impossible-calendar-date', expected:'reject', input:{title:'Meeting', date:'2030-02-30T10:00:00Z'}},
  {id:'locale-date-instead-of-iso', expected:'reject', input:{title:'Meeting', date:'June 1, 2030'}},
  {id:'description-overflow', expected:'reject', input:{title:'Meeting', date:'2030-06-01', description:'x'.repeat(1001)}},
  {id:'trim-before-title-limit', expected:'accept', input:{title:' '+ 'x'.repeat(120) +' ', date:'2030-06-01'}},
];
const results = cases.map(({id, expected, input}) => {
  try {
    const value = validateEvent(input, now);
    return {id, expected, accepted:true, normalized_date:value.date, title_length:value.title.length, description_length:value.description.length};
  } catch (error) {
    return {id, expected, accepted:false, error:error.message, error_type:error.name};
  }
});
console.log(JSON.stringify(results,null,2));
