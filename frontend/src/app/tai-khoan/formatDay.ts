export const formatDay = (isoDate: string) => isoDate.slice(0, 10).split('-').reverse().join('/');
