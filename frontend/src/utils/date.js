export function formatDate(dateString) {
  const date = new Date(dateString);

  // Add 5 hours (5 * 60 * 60 * 1000 ms)
  date.setHours(date.getHours() + 5);

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).slice(-2);

  return `${day}/${month}/${year}`;
}

console.log(formatDate("2025-08-23 20:31:13"));
