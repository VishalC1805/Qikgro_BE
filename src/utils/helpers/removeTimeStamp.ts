export const removeTimestamp = (obj: Object) => {
  for (let key in obj) {
    if (
      ((key === 'created_at' || key === 'updated_at' || key === 'delete_at') &&
        obj[key] instanceof Date) ||
      obj[key] === null
    ) {
      delete obj[key];
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      // If the key is 'created_at' and its value is of Date type, remove it
      obj[key] = removeTimestamp(obj[key]);
    }
  }
  return obj;
};

export const removeTimestampWithoutNull = (obj: Object) => {
  for (let key in obj) {
    if (key === 'created_at' || key === 'updated_at' || key === 'delete_at') {
      delete obj[key];
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      // If the key is 'created_at' and its value is of Date type, remove it
      obj[key] = removeTimestamp(obj[key]);
    }
  }
  return obj;
};
