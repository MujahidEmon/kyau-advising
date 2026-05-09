export const calculateAverageCgpa = (results = []) => {
  if (!results.length) return 0;

  const total = results.reduce((sum, result) => sum + Number(result.cgpa || 0), 0);
  return Number((total / results.length).toFixed(2));
};
